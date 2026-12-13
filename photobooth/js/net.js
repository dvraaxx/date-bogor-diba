/* Nyambungin dua HP.
   - "Kenalan" (tukar alamat) lewat server MQTT publik, pakai kode room.
   - Video & data langsung HP ke HP lewat WebRTC (nggak lewat server).
   Slot 0 = yang bikin room (dia yang "nelpon"), slot 1 = yang diajak. */
import { BROKERS, TOPIC, ICE_SERVERS } from './config.js';

let mqttLib = null;
let client = null;
let me = null;          // { room, slot, b }
let pc = null;
let sid = null;
let chans = {};
let pendingIce = [];
let helloTimer = null;
let lastOfferAt = 0;
let h = {};             // handler dari luar
let getStream = null;

const topicFor = (room, what) => `${TOPIC}/${room}/${what}`;

function brokerUrl(b) {
  const dev = new URLSearchParams(location.search).get('broker');
  if (dev && /^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(dev)) return dev;
  return BROKERS[b] || BROKERS[0];
}

function openMqtt(url, will) {
  const c = mqttLib.connect(url, {
    clientId: 'pb_' + Math.random().toString(36).slice(2, 10),
    clean: true, keepalive: 25, reconnectPeriod: 2000, connectTimeout: 7000, will,
  });
  return new Promise((res, rej) => {
    const t = setTimeout(() => { c.end(true); rej(new Error('timeout')); }, 7500);
    c.once('connect', () => { clearTimeout(t); res(c); });
    c.once('error', (e) => { clearTimeout(t); c.end(true); rej(e); });
  });
}

const sendSig = (msg) => {
  if (!client) return;
  client.publish(topicFor(me.room, `to/${1 - me.slot}`), JSON.stringify({ ...msg, from: me.slot }), { qos: 1 });
};

export const connected = () => !!pc && pc.connectionState === 'connected';
export const state = () => (pc ? pc.connectionState : 'new');

/* gabung room. Balikin nomor server yang kepakai */
export async function join({ room, slot, b = null, stream, handlers }) {
  if (!mqttLib) mqttLib = await import('../../ular-tangga/vendor/mqtt.esm.js');
  leave();
  me = { room, slot, b };
  h = handlers;
  getStream = stream;
  const presence = topicFor(room, `peer/${slot}`);
  const will = { topic: presence, payload: 'off', retain: true, qos: 1 };
  const order = b == null ? BROKERS.map((_, i) => i) : [b];
  let c = null;
  for (const i of order) {
    try { c = await openMqtt(brokerUrl(i), will); me.b = i; break; } catch (e) { /* coba server lain */ }
  }
  if (!c) throw new Error('offline');
  client = c;
  c.on('message', (topic, buf) => {
    let m;
    try { m = JSON.parse(buf.toString()); } catch (e) { m = buf.toString(); }
    if (topic === topicFor(room, `peer/${1 - slot}`)) {
      h.onPeer && h.onPeer(m === 'on');
      if (m === 'on') sendSig({ t: 'hello' });
      return;
    }
    if (m && typeof m === 'object' && m.from === 1 - slot) onSignal(m);
  });
  c.on('connect', () => { c.publish(presence, 'on', { retain: true, qos: 1 }); sendSig({ t: 'hello' }); });
  c.subscribe([topicFor(room, `to/${slot}`), topicFor(room, `peer/${1 - slot}`)], { qos: 1 });
  c.publish(presence, 'on', { retain: true, qos: 1 });
  sendSig({ t: 'hello' });
  clearInterval(helloTimer);
  helloTimer = setInterval(() => { if (!connected()) sendSig({ t: 'hello' }); }, 4000);
  return me.b;
}

export function leave() {
  clearInterval(helloTimer);
  closePc();
  if (client) {
    try { client.publish(topicFor(me.room, `peer/${me.slot}`), 'off', { retain: true, qos: 1 }); } catch (e) { /* abaikan */ }
    const c = client;
    client = null;
    setTimeout(() => c.end(true), 300);
  }
}

addEventListener('pagehide', () => {
  if (client && me) try { client.publish(topicFor(me.room, `peer/${me.slot}`), 'off', { retain: true, qos: 0 }); } catch (e) { /* abaikan */ }
});

function closePc() {
  if (pc) { try { pc.close(); } catch (e) { /* abaikan */ } }
  pc = null;
  chans = {};
  pendingIce = [];
}

function newPc() {
  closePc();
  pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  const s = getStream();
  s.getTracks().forEach((t) => pc.addTrack(t, s));
  pc.onicecandidate = (e) => { if (e.candidate) sendSig({ t: 'ice', sid, c: e.candidate.toJSON() }); };
  pc.ontrack = (e) => h.onTrack && h.onTrack(e.streams[0] || new MediaStream([e.track]));
  pc.onconnectionstatechange = () => {
    h.onState && h.onState(pc.connectionState);
    if (pc.connectionState === 'failed' && me.slot === 0) setTimeout(() => { if (!connected()) call(); }, 1500);
  };
  pc.ondatachannel = (e) => bindChannel(e.channel);
  return pc;
}

function bindChannel(ch) {
  chans[ch.label] = ch;
  ch.onopen = () => h.onOpen && h.onOpen(ch.label);
  ch.onmessage = (e) => {
    let m;
    try { m = JSON.parse(e.data); } catch (err) { return; }
    h.onData && h.onData(m, ch.label);
  };
}

/* slot 0 yang mulai panggilan */
async function call() {
  if (!client) return;
  lastOfferAt = Date.now();
  sid = Math.random().toString(36).slice(2, 10);
  newPc();
  bindChannel(pc.createDataChannel('lm', { ordered: false, maxRetransmits: 0 }));
  bindChannel(pc.createDataChannel('ctl', { ordered: true }));
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  sendSig({ t: 'offer', sid, sdp: pc.localDescription.toJSON() });
}

async function onSignal(m) {
  try {
    if (m.t === 'hello') {
      if (me.slot === 0) {
        const busy = pc && pc.connectionState !== 'failed' && Date.now() - lastOfferAt < 8000;
        if (!connected() && !busy) call();
      } else if (!connected()) {
        sendSig({ t: 'hello' });
      }
    } else if (m.t === 'offer' && me.slot === 1) {
      sid = m.sid;
      const early = pendingIce.filter((x) => x.sid === sid);
      newPc();
      pendingIce = early;
      await pc.setRemoteDescription(m.sdp);
      await flushIce();
      const ans = await pc.createAnswer();
      await pc.setLocalDescription(ans);
      sendSig({ t: 'answer', sid, sdp: pc.localDescription.toJSON() });
    } else if (m.t === 'answer' && me.slot === 0 && m.sid === sid && pc && !pc.currentRemoteDescription) {
      await pc.setRemoteDescription(m.sdp);
      await flushIce();
    } else if (m.t === 'ice') {
      if (m.sid === sid && pc && pc.remoteDescription) await pc.addIceCandidate(m.c);
      else pendingIce.push({ sid: m.sid, c: m.c });
    }
  } catch (e) {
    console.warn('signal', m.t, e);
  }
}

async function flushIce() {
  const list = pendingIce.filter((x) => x.sid === sid);
  pendingIce = [];
  for (const x of list) { try { await pc.addIceCandidate(x.c); } catch (e) { /* abaikan */ } }
}

export function sendData(label, msg) {
  const ch = chans[label];
  if (ch && ch.readyState === 'open') {
    try { ch.send(JSON.stringify(msg)); return true; } catch (e) { return false; }
  }
  return false;
}
