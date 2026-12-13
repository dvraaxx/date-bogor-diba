/* Photobooth LDR: rangkai semua bagian. */
import { STAGE, PHOTO, PERSON_DEFAULT } from './config.js';
import { $, canvas, toast, store, randCode, clamp } from './util.js';
import { Person } from './people.js';
import { clearBgCache } from './backgrounds.js';
import * as vision from './vision.js';
import * as cam from './camera.js';
import * as net from './net.js';
import * as scene from './scene.js';
import * as fx from './effects.js';
import * as capture from './capture.js';
import { initUI, refresh, paintThumbs, paintPucker } from './ui.js';

const saved = store.get('me') || {};
const cfg = {
  ts: 0,
  bg: 'kamar',
  order: [0, 1],
  front: 1,
  light: true,
  fx: true,
  people: [{ ...PERSON_DEFAULT }, { ...PERSON_DEFAULT }],
};
let mySlot = 0;
let me = new Person(0);
let partner = new Person(1);
let room = null;            // { room, b, slot }
let peerOnline = false;
let linkState = 'solo';
let partnerFrameNew = false;
const remoteVideo = document.createElement('video');
remoteVideo.muted = true;
remoteVideo.playsInline = true;
remoteVideo.setAttribute('playsinline', '');

const stage = $('#stage');
stage.width = STAGE.w;
stage.height = STAGE.h;
const sg = stage.getContext('2d');

const partnerSlot = () => 1 - mySlot;
const hasPartner = () => partner.ready && net.connected();
const partnerName = () => cfg.people[partnerSlot()].name || 'Pasangan';
const myName = () => cfg.people[mySlot].name || 'Kamu';

/* ---------- simpan & sinkron pengaturan ---------- */

let sendTimer = null;
function changed(fromSlider = false) {
  cfg.ts = Date.now();
  store.set('me', { ...cfg.people[mySlot] });
  clearTimeout(sendTimer);
  sendTimer = setTimeout(() => net.sendData('ctl', { t: 'cfg', cfg }), fromSlider ? 120 : 0);
  if (!fromSlider) refresh();
}

function adoptCfg(remote) {
  if (!remote || remote.ts <= cfg.ts) return;
  const mine = cfg.people[mySlot];
  Object.assign(cfg, remote);
  // nama & pengaturan potongan sendiri tetap punya kita
  cfg.people[mySlot] = { ...cfg.people[mySlot], name: mine.name, sens: mine.sens, soft: mine.soft, kiss: mine.kiss };
  refresh();
}

/* ---------- pasangan ---------- */

function onData(m, label) {
  if (m.t === 'lm') partner.unpack(m);
  else if (m.t === 'cfg') adoptCfg(m.cfg);
  else if (m.t === 'hi') {
    cfg.people[m.slot] = { ...PERSON_DEFAULT, ...m.person };
    if (mySlot === 0) changed();
    else refresh();
    paintStatus();
  } else if (m.t === 'shoot') startShoot(m.mode, true);
}

function onOpen(label) {
  if (label === 'ctl') {
    net.sendData('ctl', { t: 'hi', slot: mySlot, person: cfg.people[mySlot] });
    if (mySlot === 0) setTimeout(() => net.sendData('ctl', { t: 'cfg', cfg }), 200);
  }
}

function onTrack(stream) {
  remoteVideo.srcObject = stream;
  remoteVideo.play().catch(() => {});
  const watch = () => {
    partnerFrameNew = true;
    remoteVideo.requestVideoFrameCallback(watch);
  };
  if (remoteVideo.requestVideoFrameCallback) remoteVideo.requestVideoFrameCallback(watch);
}

function updatePartnerFrame() {
  if (!net.connected() || remoteVideo.readyState < 2) { partner.ready = false; return; }
  if (remoteVideo.requestVideoFrameCallback && !partnerFrameNew) return;
  partnerFrameNew = false;
  const vw = remoteVideo.videoWidth, vh = remoteVideo.videoHeight;
  if (!vw || !vh) return;
  const half = Math.floor(vw / 2);
  const f = partner.frame;
  if (f.width !== half || f.height !== vh) { f.width = half; f.height = vh; }
  f.getContext('2d').drawImage(remoteVideo, 0, 0, half, vh, 0, 0, half, vh);
  partner.maskFromVideo(remoteVideo, half, half, vh, 192);
  partner.buildLayer(cfg.people[partner.slot], scene.ambientFor(cfg));
  partner.ready = true;
}

const handlers = {
  onPeer: (on) => { peerOnline = on; paintStatus(); },
  onState: (s) => {
    linkState = s;
    if (s === 'connected') toast(`Nyambung sama ${partnerName()} 💞`);
    if (s !== 'connected') partner.ready = false;
    paintStatus();
    refresh();
  },
  onTrack, onData, onOpen,
};

async function createRoom() {
  if (room) { showInvite(true); return; }
  const btn = $('#inviteBtn');
  btn.disabled = true;
  const code = randCode();
  try {
    const b = await net.join({ room: code, slot: 0, stream: cam.getSendStream, handlers });
    room = { room: code, b, slot: 0 };
    store.set('room', room);
    history.replaceState(null, '', `?room=${code}&b=${b}${devParam()}`);
    linkState = 'waiting';
    showInvite(true);
    paintStatus();
  } catch (e) {
    toast('Gagal nyambung ke server. Cek internet terus coba lagi ya', 4000);
  }
  btn.disabled = false;
}

async function joinRoom(code, b) {
  const prev = store.get('room');
  const slot = prev && prev.room === code ? prev.slot : 1;
  setSlot(slot);
  try {
    const used = await net.join({ room: code, slot, b, stream: cam.getSendStream, handlers });
    room = { room: code, b: used, slot };
    store.set('room', room);
    linkState = 'connecting';
    paintStatus();
  } catch (e) {
    toast('Gagal nyambung ke server. Cek internet terus muat ulang ya', 4000);
  }
}

function setSlot(slot) {
  if (slot === mySlot) return;
  const mine = cfg.people[mySlot];
  cfg.people[slot] = mine;
  cfg.people[1 - slot] = { ...PERSON_DEFAULT };
  mySlot = slot;
  me.slot = slot;
  partner = new Person(1 - slot);
}

const devParam = () => {
  const d = new URLSearchParams(location.search).get('broker');
  return d ? `&broker=${encodeURIComponent(d)}` : '';
};
const inviteLink = () => `${location.origin}${location.pathname}?room=${room.room}&b=${room.b}${devParam()}`;

function showInvite(show) {
  $('#invite').hidden = !show;
  if (room) $('#roomCode').textContent = room.room;
}

/* ---------- status ---------- */

function paintStatus() {
  const el = $('#status');
  let t, s;
  if (!room) { t = 'Sendiri dulu'; s = 'solo'; }
  else if (net.connected()) { t = `Nyambung sama ${partnerName()}`; s = 'on'; }
  else if (linkState === 'connecting' || (peerOnline && linkState !== 'failed')) { t = 'Nyambungin…'; s = 'wait'; }
  else if (linkState === 'failed') { t = 'Gagal nyambung, nyoba lagi…'; s = 'off'; }
  else { t = `Nunggu ${mySlot === 0 ? 'pasangan' : partnerName()} masuk · room ${room.room}`; s = 'wait'; }
  el.textContent = t;
  el.dataset.s = s;
  $('#inviteBtn').hidden = !!room && net.connected();
  if (net.connected()) showInvite(false);
}

/* ---------- foto ---------- */

function renderPhoto() {
  const c = canvas(PHOTO.w, PHOTO.h);
  scene.render(c.getContext('2d'), PHOTO.w, PHOTO.h, present(), cfg, performance.now(), { photo: true });
  return c;
}

function startShoot(mode, fromPartner = false) {
  if (capture.isBusy()) return;
  if (!fromPartner) net.sendData('ctl', { t: 'shoot', mode });
  else toast(`${partnerName()} mulai foto 📸`);
  const names = hasPartner()
    ? cfg.order.map((s) => cfg.people[s].name || (s === mySlot ? 'Kamu' : 'Pasangan')).join(' & ')
    : myName();
  capture.shoot(mode, renderPhoto, names, (out) => capture.showResult(out, 'photobooth-ldr'));
}

/* ---------- loop gambar ---------- */

const present = () => [me, partner].filter((p) => p.ready && (p === me || hasPartner()));
let last = performance.now(), lmAt = 0, hudAt = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  updatePartnerFrame();
  const people = present();
  const A = STAGE.w / STAGE.h;
  const { rects } = scene.layout(people, cfg, A);
  fx.step(dt, now, { people, rects, cfg, A });
  scene.render(sg, STAGE.w, STAGE.h, people, cfg, now);
  if (!me.ready) {
    sg.fillStyle = 'rgba(62,48,42,.55)';
    sg.fillRect(0, 0, STAGE.w, STAGE.h);
  }
  if (now - lmAt > 60 && net.connected()) {
    lmAt = now;
    net.sendData('lm', { t: 'lm', ...me.packed() });
  }
  if (now - hudAt > 250) {
    hudAt = now;
    paintHud();
  }
  requestAnimationFrame(frame);
}

function paintHud() {
  const c = fx.counters;
  const a = mySlot, b = partnerSlot();
  $('#hud').innerHTML = hasPartner()
    ? `⚡ ${esc(myName())} ${c.bolt[a]} · ${esc(partnerName())} ${c.bolt[b]}<br>💋 ${esc(myName())} ${c.kiss[a]} · ${esc(partnerName())} ${c.kiss[b]}`
    : `⚡ ${c.bolt[a]} · 💋 ${c.kiss[a]}`;
  const s = cfg.people[mySlot];
  paintPucker(me.f ? me.f.pk : null, s.kiss);
}
const esc = (t) => String(t).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

/* ---------- rapiin otomatis: samain besar kepala & tinggi mata ---------- */

function autoArrange() {
  const people = present();
  const A = STAGE.w / STAGE.h;
  let done = 0;
  for (let pass = 0; pass < 2; pass++) {
    const { rects } = scene.layout(people, cfg, A);
    for (const p of people) {
      if (!p.f) continue;
      const s = cfg.people[p.slot], r = rects[p.slot];
      const faceH = p.f.s * r.h;
      if (pass === 0) s.zoom = clamp(s.zoom * (0.27 / faceH), 0.6, 1.6);
      else {
        const eyeY = r.y + ((p.f.e1y + p.f.e2y) / 2) * r.h;
        s.y = clamp(s.y + (0.4 - eyeY) / 0.4, -1, 1);
        done++;
      }
    }
  }
  if (!done) { toast('Wajah belum kebaca, coba hadap kamera dulu'); return; }
  changed();
  toast('Posisi dirapiin ✨');
}

/* ---------- mulai ---------- */

async function start() {
  const name = $('#nameInput').value.trim().slice(0, 16);
  if (!name) { $('#nameInput').focus(); toast('Isi nama kamu dulu ya'); return; }
  cfg.people[mySlot] = { ...PERSON_DEFAULT, ...saved, name };
  store.set('me', cfg.people[mySlot]);
  const btn = $('#startBtn');
  btn.disabled = true;
  const msg = (t) => { $('#loadMsg').textContent = t; };
  try {
    msg('Minta izin kamera…');
    await cam.openCamera();
  } catch (e) {
    btn.disabled = false;
    msg('Kamera nggak bisa dibuka. Cek izin kamera di browser, terus coba lagi.');
    return;
  }
  try {
    await vision.initSegmenter(msg);
  } catch (e) {
    btn.disabled = false;
    msg('AI kamera gagal dimuat. Cek internet terus muat ulang halaman.');
    console.error(e);
    return;
  }
  $('#start').hidden = true;
  $('#booth').hidden = false;
  cam.startLoop(me, {
    settings: () => cfg.people[mySlot],
    effects: () => cfg.fx,
    ambient: () => scene.ambientFor(cfg),
  });
  initUI({ cfg, mySlot: () => mySlot, partnerSlot, hasPartner, partnerName, changed, autoArrange });
  paintStatus();
  requestAnimationFrame(frame);
  vision.initEffects().then(() => toast('Efek siap: tunjuk pakai telunjuk ⚡, monyongin bibir 💋', 3600)).catch((e) => console.warn('fx', e));
  const q = new URLSearchParams(location.search);
  const code = (q.get('room') || '').toUpperCase();
  if (/^[A-Z0-9]{6}$/.test(code)) joinRoom(code, Math.max(0, Math.min(1, parseInt(q.get('b'), 10) || 0)));
}

function init() {
  $('#nameInput').value = saved.name || '';
  const code = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
  const prev = store.get('room');
  if (/^[A-Z0-9]{6}$/.test(code)) {
    $('#joinNote').hidden = false;
    $('#joinCode').textContent = code;
    $('#startBtn').textContent = prev && prev.room === code ? 'Nyalain kamera & lanjut' : 'Nyalain kamera & masuk';
  }
  $('#startBtn').addEventListener('click', start);
  $('#nameInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') start(); });
  $('#inviteBtn').addEventListener('click', createRoom);
  $('#waBtn').addEventListener('click', () => {
    const t = `sayangg photobooth bareng yuk 📸 buka ini yaa: ${inviteLink()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  });
  $('#copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(inviteLink()); toast('Link disalin 📋'); } catch (e) { prompt('Salin link ini:', inviteLink()); }
  });
  $('#closeInvite').addEventListener('click', () => showInvite(false));
  $('#shootOne').addEventListener('click', () => startShoot('one'));
  $('#shootStrip').addEventListener('click', () => startShoot('strip'));
  $('#closeResult').addEventListener('click', () => $('#result').close());
  document.fonts && document.fonts.ready.then(() => { clearBgCache(); if (!$('#booth').hidden) paintThumbs(); });

  // buat ngetes: suntik data gerakan palsu
  window.__pb = { cfg, me: () => me, partner: () => partner, fx, net, inject: (who, d) => (who === 'me' ? me : partner).unpack(d) };
}

init();
