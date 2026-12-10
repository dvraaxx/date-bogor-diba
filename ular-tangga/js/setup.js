/* Layar awal (nama, pion, mode main), layar "diajak main" dari link room,
   dan tombol lanjutin game yang belum selesai. */
import { players as defaults, cats } from './config.js';
import { $, $$, rand, toast } from './util.js';
import { loadPlayers, savePlayers, loadGame, loadRoom } from './store.js';
import { startLocal, resumeLocal, startOnline, joinOnline } from './game.js';
import { validRoom } from './online.js';
import { sfx } from './sound.js';

let P = null;
let joining = null; // { room, b } dari link

const valid = (list) => Array.isArray(list) && list.length === 2 && list.every((p) => p && typeof p.name === 'string' && cats.includes(p.cat));
const mode = () => $('input[name="mode"]:checked').value;
const label = (p, i) => p.name.trim() || `Pemain ${i + 1}`;

function paint() {
  P.forEach((p, i) => {
    $(`#av${i} img`).src = `../assets/stickers/${p.cat}.jpg`;
    const input = $(`#name${i}`);
    if (document.activeElement !== input) input.value = p.name;
    $(`#firstName${i}`).textContent = label(p, i);
    $(`#meName${i}`).textContent = label(p, i);
  });
  const online = mode() === 'online';
  $('#meField').hidden = !online;
  $('#startBtn').textContent = online ? 'Bikin room & ajak main' : 'Mulai main';
  $('#modeNote').textContent = online
    ? 'Kamu bikin room, terus kirim link-nya. Papan kalian sinkron, tiap orang ngocok dari HP sendiri. Sambil telponan biar seru.'
    : 'Videocall-an, terus satu orang buka game ini dan share screen.';
}

export function showSetup() {
  const saved = loadPlayers();
  P = valid(saved) ? saved.map((p) => ({ ...p })) : defaults.map((p) => ({ ...p }));
  $('#game').hidden = true;
  $('#join').hidden = true;
  $('#setup').hidden = false;
  $('#menuBtn').hidden = true;
  paint();
  const g = loadGame(), r = loadRoom();
  const box = $('#resume');
  if (g && g.winner == null && (!g.online || (r && r.room === g.online.room))) {
    box.hidden = false;
    $('#resumeTitle').textContent = g.online ? `Ada game online yang belum selesai (room ${g.online.room})` : 'Ada game yang belum selesai';
    $('#resumeText').textContent = `${g.players[0].name} di kotak ${g.players[0].pos}, ${g.players[1].name} di kotak ${g.players[1].pos}. Giliran ${g.players[g.turn].name}.`;
  } else {
    box.hidden = true;
  }
  window.scrollTo(0, 0);
}

function nextCat(i) {
  const other = P[1 - i].cat;
  let k = cats.indexOf(P[i].cat);
  do { k = (k + 1) % cats.length; } while (cats[k] === other);
  P[i].cat = cats[k];
  savePlayers(P);
  paint();
  sfx.tap();
}

async function start() {
  P.forEach((p, i) => { p.name = label(p, i); });
  savePlayers(P);
  const pick = $('input[name="first"]:checked').value;
  const first = pick === 'r' ? rand(2) : +pick;
  const firstMsg = pick === 'r' ? `Diundi: ${P[first].name} jalan duluan!` : `${P[first].name} jalan duluan!`;
  if (mode() === 'local') {
    startLocal(P, first, showSetup);
    toast(firstMsg, 2600);
    return;
  }
  const btn = $('#startBtn');
  btn.disabled = true;
  btn.textContent = 'Nyiapin room…';
  const ok = await startOnline(P, first, +$('input[name="me"]:checked').value, showSetup);
  btn.disabled = false;
  paint();
  if (ok) toast(`${firstMsg} Sekarang kirim link-nya ke ${P[1 - +$('input[name="me"]:checked').value].name}`, 3600);
  else toast('Gagal nyambung ke server online. Cek internet, atau main mode 1 HP dulu.', 4200);
}

async function resume() {
  const g = loadGame();
  if (!g) return;
  if (!g.online) { resumeLocal(g, showSetup); return; }
  const r = loadRoom();
  const btn = $('#resumeBtn');
  btn.disabled = true;
  btn.textContent = 'Nyambungin…';
  const res = await joinOnline(r.room, r.b, showSetup, r.slot);
  btn.disabled = false;
  btn.textContent = 'Lanjutin game tadi';
  if (res !== 'ok') toast('Gagal nyambung ke room. Cek internet terus coba lagi.', 3600);
}

/* ---------- dibuka dari link room ---------- */

export function showJoin(room, b) {
  joining = { room, b };
  $('#setup').hidden = true;
  $('#game').hidden = true;
  $('#join').hidden = false;
  $('#menuBtn').hidden = true;
  $('#joinCode').textContent = room;
  $('#joinErr').hidden = true;
  window.scrollTo(0, 0);
}

async function join() {
  if (!joining) return;
  const btn = $('#joinBtn');
  btn.disabled = true;
  btn.textContent = 'Nyambungin…';
  $('#joinErr').hidden = true;
  const res = await joinOnline(joining.room, joining.b, showSetup);
  btn.disabled = false;
  btn.textContent = 'Masuk room';
  if (res === 'ok') { toast('Udah masuk room 🎉'); return; }
  const err = $('#joinErr');
  err.hidden = false;
  err.textContent = res === 'notfound'
    ? 'Room-nya belum ketemu. Pastiin yang ngajak masih buka game-nya, terus coba lagi.'
    : 'Gagal nyambung ke server. Cek internet terus coba lagi.';
}

/* link ?room=ABC123&b=0 → langsung masuk kalau HP ini pernah gabung, kalau belum tampilkan ajakan */
export function routeFromUrl() {
  const q = new URLSearchParams(location.search);
  const room = (q.get('room') || '').toUpperCase();
  if (!validRoom(room)) return false;
  const b = Math.max(0, Math.min(1, parseInt(q.get('b'), 10) || 0));
  const r = loadRoom();
  if (r && r.room === room) {
    joinOnline(room, r.b ?? b, showSetup, r.slot).then((res) => {
      if (res !== 'ok') { showJoin(room, b); toast('Gagal nyambung ulang, coba lagi ya', 3000); }
    });
    toast('Nyambungin ke room…', 2500);
    return true;
  }
  showJoin(room, b);
  return true;
}

export function initSetup() {
  [0, 1].forEach((i) => {
    $(`#av${i}`).addEventListener('click', () => nextCat(i));
    $(`#name${i}`).addEventListener('input', (e) => {
      P[i].name = e.target.value.slice(0, 14);
      $(`#firstName${i}`).textContent = label(P[i], i);
      $(`#meName${i}`).textContent = label(P[i], i);
    });
    $(`#name${i}`).addEventListener('change', () => savePlayers(P));
  });
  $$('input[name="mode"]').forEach((r) => r.addEventListener('change', () => { sfx.tap(); paint(); }));
  $$('input[name="first"], input[name="me"]').forEach((r) => r.addEventListener('change', () => sfx.tap()));
  $('#startBtn').addEventListener('click', start);
  $('#resumeBtn').addEventListener('click', resume);
  $('#joinBtn').addEventListener('click', join);
  $('#joinLocal').addEventListener('click', () => {
    joining = null;
    history.replaceState(null, '', location.pathname);
    showSetup();
  });
}
