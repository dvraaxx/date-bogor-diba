/* Jalannya permainan. Tiap perubahan (kocok, jawab kartu, main lagi) bikin "state baru"
   dengan nomor versi naik satu. Di mode online state itu dikirim ke HP satunya,
   terus HP satunya muterin animasi yang sama. */
import * as C from './config.js';
import { $, sleep, buzz, replay, toast, fill, reduceMotion, rand } from './util.js';
import { typeOf, placePawns, setPawnFaces, hop, flashCell } from './board.js';
import { drawDie, rollDie } from './dice.js';
import { newDecks, draw, cardText } from './cards.js';
import { sfx } from './sound.js';
import { saveGame, loadGame, clearGame, saveRoom, clearRoom } from './store.js';
import { confetti } from './win.js';
import * as net from './online.js';

let S = null;          // state game sekarang
let busy = false;      // lagi animasi
let queued = null;     // state dari HP satunya yang dateng pas lagi animasi
let mySlot = null;     // main online: aku pemain ke berapa (0/1). null = mode 1 HP
let peerOn = false;
let netStatus = 'off';
let joinedAt = 0;     // biar toast "udah masuk" nggak muncul pas aku sendiri yang baru gabung
let onExit = () => {};

const TYPE = {
  T: { title: 'Truth', done: 'Udah dijawab ✓', wait: 'jawab' },
  D: { title: 'Dare', done: 'Udah dilakuin ✓', wait: 'lakuin tantangannya' },
  B: { title: 'Berdua', done: 'Udah ✓', wait: '' },
};

const clone = (o) => JSON.parse(JSON.stringify(o));
const isOnline = () => !!(S && S.online);
const stepMs = () => (reduceMotion() ? 60 : 190);
const partner = () => S.players[1 - mySlot];
// cuma buat ngetes pakai server lokal (?broker=ws://localhost:...), di link asli nggak ada
const devParam = () => {
  const d = new URLSearchParams(location.search).get('broker');
  return d ? `&broker=${encodeURIComponent(d)}` : '';
};

export function newState(players, first, online = null) {
  return {
    v: 1,
    ver: 1,
    players: players.map((p) => ({ name: p.name, cat: p.cat, pos: 1, passes: C.passes })),
    turn: first,
    first,
    decks: newDecks(),
    pending: null,
    winner: null,
    note: '',
    lastRoll: 1,
    rolls: 0,
    ev: { kind: 'new' },
    online,
  };
}

/* ---------- mulai / gabung ---------- */

export function startLocal(players, first, exit) {
  onExit = exit;
  net.leave();
  mySlot = null;
  show(newState(players, first));
}

export function resumeLocal(saved, exit) {
  onExit = exit;
  mySlot = null;
  show(saved);
}

const handlers = () => ({
  onState: (st) => onRemote(st),
  onPeer: (on) => {
    const was = peerOn;
    peerOn = on;
    paintNet();
    if (S && on && !was && Date.now() - joinedAt > 2500) toast(`${partner().name} udah masuk room 🎉`);
  },
  onStatus: (s) => { netStatus = s; paintNet(); },
});

export async function startOnline(players, first, slot, exit) {
  onExit = exit;
  const room = net.newRoomCode();
  peerOn = false;
  let b;
  try {
    b = await net.join({ room, slot, ...handlers() });
  } catch (e) {
    return false;
  }
  mySlot = slot;
  joinedAt = Date.now();
  saveRoom({ room, b, slot });
  history.replaceState(null, '', `?room=${room}&b=${b}${devParam()}`);
  show(newState(players, first, { room, b, host: slot }));
  net.publishState(S);
  return true;
}

/* gabung room. slot udah tahu (pernah gabung) atau dicari dari state-nya */
export async function joinOnline(room, b, exit, slot = null) {
  onExit = exit;
  peerOn = false;
  let st = null;
  if (slot == null) {
    try { st = await net.peek(room, b); } catch (e) { return 'offline'; }
    if (!st) return 'notfound';
    slot = 1 - st.online.host;
  }
  try { await net.join({ room, b, slot, ...handlers() }); } catch (e) { return 'offline'; }
  mySlot = slot;
  joinedAt = Date.now();
  saveRoom({ room, b, slot });
  const local = loadGame();
  if (st) show(st);
  else if (local && local.online && local.online.room === room) show(local);
  else { S = null; toast('Nyambungin…', 3000); } // tunggu state dari server
  return 'ok';
}

export function leaveRoom() {
  net.leave();
  clearRoom();
  clearGame();
  mySlot = null;
  S = null;
  history.replaceState(null, '', location.pathname);
}

/* ---------- tampilan ---------- */

function show(st) {
  busy = false;
  queued = null;
  $('#setup').hidden = true;
  $('#join').hidden = true;
  $('#game').hidden = false;
  $('#menuBtn').hidden = false;
  if (typeof st.ver !== 'number') st.ver = 0;
  render(st);
  window.scrollTo(0, 0);
}

/* pasang state baru ke layar (kartu / menang ikut kebuka kalau perlu) */
function render(st, { remote = false } = {}) {
  const prev = S;
  S = st;
  saveGame(S);
  setPawnFaces(S.players);
  placePawns(S.players, S.winner ?? S.turn);
  drawDie($('#die'), S.lastRoll || 1);
  paint();
  paintNet();
  if (remote && prev) remoteToast(prev);
  if (S.winner != null) { closeCard(); showWin(); return; }
  if ($('#win').open) $('#win').close();
  if (S.pending) openCard();
  else closeCard();
}

function remoteToast(prev) {
  const ev = S.ev || {};
  const who = prev.players[prev.turn]?.name;
  if (ev.kind === 'pass') toast(`${who} pakai kartu lewati 🙈`);
  else if (ev.kind === 'swap') toast(`${who} ganti kartu`);
  else if (ev.kind === 'new' && prev.winner == null) toast('Game diulang dari awal');
}

function paint() {
  S.players.forEach((p, i) => {
    const chip = $('#chip' + i);
    chip.querySelector('img').src = `../assets/stickers/${p.cat}.jpg`;
    chip.querySelector('.pname').textContent = p.name;
    chip.querySelector('.ppos').textContent = p.pos === 100 ? 'finish!' : `kotak ${p.pos}`;
    chip.classList.toggle('me', mySlot === i);
    const tokens = chip.querySelector('.passes');
    tokens.innerHTML = Array.from({ length: C.passes }, (_, k) => `<i class="${k < p.passes ? 'on' : ''}"></i>`).join('');
    tokens.setAttribute('aria-label', `sisa ${p.passes} kartu lewati`);
    chip.classList.toggle('active', i === S.turn && S.winner == null);
  });
  const p = S.players[S.turn];
  const mine = !isOnline() || S.turn === mySlot;
  $('#game').dataset.turn = S.turn;
  if (S.winner != null) {
    $('#turnWho').textContent = `${S.players[S.winner].name} menang! 🏆`;
  } else {
    $('#turnWho').textContent = isOnline() && mine ? 'Giliran kamu! 🎲' : `Giliran ${p.name}`;
  }
  $('#turnNote').textContent = S.note || (mine ? 'Ketuk "Kocok" buat mulai' : `Nunggu ${p.name} ngocok dadu…`);
  if (!busy && isOnline() && !mine && S.winner == null) {
    $('#turnNote').textContent = S.pending && S.pending.type !== 'B'
      ? `Nunggu ${p.name} ${TYPE[S.pending.type].wait}… (ketuk dadu buat lihat kartunya)`
      : `${S.note ? S.note + '. ' : ''}Nunggu ${p.name} ngocok…`;
  }
  $('#rollBtn').disabled = !canRoll();
}

function paintNet() {
  const net = $('#net'), invite = $('#invite');
  const game = $('#game');
  game.classList.toggle('online', !!S && isOnline());
  game.classList.toggle('inviting', !!S && isOnline() && !peerOn);
  if (!S || !isOnline()) { net.hidden = true; invite.hidden = true; return; }
  const them = partner();
  net.hidden = false;
  net.dataset.state = netStatus === 'on' ? (peerOn ? 'both' : 'me') : netStatus;
  $('#netText').textContent = netStatus === 'on'
    ? `Room ${S.online.room} · ${them.name} ${peerOn ? 'online' : 'belum masuk / offline'}`
    : netStatus === 'connecting' ? 'Nyambung ulang…' : 'Koneksi putus, nyoba lagi…';
  invite.hidden = peerOn;
  $('#inviteTitle').textContent = `Ajak ${them.name} masuk`;
  $('#inviteText').textContent = ` · room ${S.online.room}`;
}

/* ---------- kocok & jalan ---------- */

const canRoll = () => !!S && !busy && !S.pending && S.winner == null && (!isOnline() || S.turn === mySlot);

/* hitung hasil kocokan jadi state baru (belum dianimasiin) */
function resolveRoll(state, v) {
  const n = clone(state);
  const i = n.turn, p = n.players[i];
  const from = p.pos;
  let target = from + v;
  const path = [];
  for (let k = from + 1; k <= Math.min(target, 100); k++) path.push(k);
  const bounced = target > 100;
  if (bounced) {
    target = 200 - target;
    for (let k = 99; k >= target; k--) path.push(k);
  }
  p.pos = target;
  let jump = null;
  if (C.ladders[p.pos]) jump = { kind: 'ladder', from: p.pos, to: C.ladders[p.pos] };
  else if (C.snakes[p.pos]) jump = { kind: 'snake', from: p.pos, to: C.snakes[p.pos] };
  if (jump) p.pos = jump.to;
  n.lastRoll = v;
  n.rolls++;
  n.note = !jump ? `${p.name} dapet ${v}, ke kotak ${p.pos}`
    : jump.kind === 'ladder' ? `${p.name} naik tangga ${jump.from} → ${jump.to}`
    : `${p.name} kena ular ${jump.from} → ${jump.to}`;
  n.pending = null;
  if (p.pos === 100) {
    n.winner = i;
  } else {
    const t = typeOf[p.pos];
    if (TYPE[t]) n.pending = { type: t, n: p.pos, idx: p.pos === C.anniversaryTile ? -1 : draw(n.decks, t), swaps: 0 };
    else n.turn = 1 - i;
  }
  n.ev = { kind: 'roll', p: i, v, from, path, bounced, jump };
  n.ver = (state.ver || 0) + 1;
  return n;
}

async function roll() {
  if (!canRoll()) return;
  const next = resolveRoll(S, rand(6) + 1);
  if (isOnline()) net.publishState(next);
  await animateRoll(next);
}

/* muterin dadu + pion jalan sesuai event, terus pasang state-nya */
async function animateRoll(next) {
  const ev = next.ev;
  busy = true;
  paint();
  const disp = S.players.map((p) => ({ ...p }));
  const me = disp[ev.p];
  me.pos = ev.from;
  $('#turnNote').textContent = `${me.name} ngocok dadu…`;
  await rollDie($('#die'), ev.v);
  buzz(12);
  $('#turnNote').textContent = `${me.name} dapet ${ev.v}`;
  await sleep(200);
  for (const [k, n] of ev.path.entries()) {
    me.pos = n;
    placePawns(disp, ev.p);
    hop(ev.p);
    sfx.step(k);
    await sleep(stepMs());
  }
  if (ev.bounced) toast(`Kelebihan, mantul balik ke ${me.pos} 😝`);
  if (ev.jump) {
    const { kind, from, to } = ev.jump;
    await sleep(180);
    if (kind === 'ladder') { sfx.up(); buzz(20); toast(`${me.name} naik tangga! ${from} → ${to} 🪜`); }
    else { sfx.down(); buzz([40, 50, 90]); toast(`Yahh ${me.name} kena ular 🐍 ${from} → ${to}`); }
    me.pos = to;
    placePawns(disp, ev.p, { slide: ev.p });
    await sleep(reduceMotion() ? 120 : kind === 'ladder' ? 950 : 1050);
  }
  flashCell(me.pos);
  busy = false;
  if (next.winner != null || next.pending) await sleep(next.winner != null ? 450 : 380);
  render(next);
  flush();
}

/* ---------- sinkron dari HP satunya ---------- */

function onRemote(st) {
  if (!st.online || (S && S.online && st.online.room !== S.online.room)) return;
  if (!S) { show(st); return; }
  if ((st.ver || 0) <= (S.ver || 0)) return;
  if (busy) { if (!queued || st.ver > queued.ver) queued = st; return; }
  if (st.ev && st.ev.kind === 'roll' && st.ver === S.ver + 1) animateRoll(st);
  else render(st, { remote: true });
}

function flush() {
  const q = queued;
  queued = null;
  if (q && q.ver > S.ver) onRemote(q);
}

/* simpan + kirim + tampilkan state baru hasil aksi di HP ini */
function commit(next) {
  next.ver = (S.ver || 0) + 1;
  if (isOnline()) net.publishState(next);
  render(next);
}

/* ---------- kartu ---------- */

const canAnswer = () => !!S && !!S.pending && (!isOnline() || S.pending.type === 'B' || S.turn === mySlot);

function openCard() {
  const c = S.pending;
  const p = S.players[S.turn], q = S.players[1 - S.turn];
  const meta = TYPE[c.type];
  const dlg = $('#card');
  dlg.dataset.type = c.type;
  $('#cardNo').textContent = c.n;
  $('#cardType').textContent = c.idx === -1 ? 'Kotak Jadian' : meta.title;
  $('#cardWho').textContent = c.type === 'B' ? `${p.name} & ${q.name}` : `Giliran ${p.name}`;
  $('#cardText').textContent = cardText(c.type, c.idx, { dia: q.name, kamu: p.name });
  const can = canAnswer();
  $('#cardButtons').hidden = !can;
  $('#cardWaitBox').hidden = can;
  $('#cardWait').textContent = `Nunggu ${p.name} ${meta.wait}…`;
  $('#doneBtn').textContent = meta.done;
  $('#swapBtn').hidden = c.idx === -1 || c.swaps >= C.swapsPerCard;
  const pass = $('#passBtn');
  pass.hidden = c.type === 'B';
  pass.disabled = p.passes <= 0;
  pass.innerHTML = p.passes > 0 ? `Lewati <small>(sisa ${p.passes})</small>` : 'Jatah lewati habis';
  if (!dlg.open) dlg.showModal();
  replay($('#card .card'), 'flip');
  sfx.card();
  buzz(10);
}

function closeCard() {
  const dlg = $('#card');
  if (dlg.open) dlg.close();
}

function cardDone() {
  if (!canAnswer()) return;
  sfx.tap();
  const n = clone(S);
  n.pending = null;
  n.turn = 1 - n.turn;
  n.ev = { kind: 'done' };
  commit(n);
}

function cardSwap() {
  const c = S.pending;
  if (!canAnswer() || c.idx === -1 || c.swaps >= C.swapsPerCard) return;
  const n = clone(S);
  n.pending.idx = draw(n.decks, c.type);
  n.pending.swaps++;
  n.ev = { kind: 'swap' };
  commit(n);
}

function cardPass() {
  const p = S.players[S.turn];
  if (!canAnswer() || S.pending.type === 'B' || p.passes <= 0) return;
  toast(`${p.name} pakai kartu lewati 🙈`);
  const n = clone(S);
  n.players[n.turn].passes--;
  n.pending = null;
  n.turn = 1 - n.turn;
  n.ev = { kind: 'pass' };
  commit(n);
}

/* ---------- menang ---------- */

function showWin() {
  const w = S.players[S.winner], l = S.players[1 - S.winner];
  $('#winCat').src = `../assets/stickers/${w.cat}.jpg`;
  $('#winTitle').textContent = mySlot === S.winner ? 'Kamu menang!' : `${w.name} menang!`;
  $('#winPrize').textContent = fill(C.prize, { kalah: l.name, menang: w.name });
  $('#winStats').textContent = `Total ${S.rolls} kali kocok dadu`;
  $('#newPlayersBtn').textContent = isOnline() ? 'Keluar dari room' : 'Ganti pemain';
  const dlg = $('#win');
  if (dlg.open) return;
  dlg.showModal();
  sfx.win();
  buzz([60, 40, 60, 40, 140]);
  confetti($('#fx'));
}

function playAgain() {
  const loser = 1 - S.winner;
  commit(newState(S.players, loser, S.online));
  toast(`${S.players[loser].name} jalan duluan sekarang`);
}

/* ---------- ajak & menu ---------- */

const inviteLink = () => `${location.origin}${location.pathname}?room=${S.online.room}&b=${S.online.b}${devParam()}`;

function shareWa() {
  const text = `sayangg main ular tangga yuk 🐍🪜 buka ini yaa: ${inviteLink()}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

async function copyLink() {
  const link = inviteLink();
  try {
    await navigator.clipboard.writeText(link);
  } catch (e) {
    const t = document.createElement('textarea');
    t.value = link;
    document.body.append(t);
    t.select();
    try { document.execCommand('copy'); } catch (err) { /* abaikan */ }
    t.remove();
  }
  toast('Link room disalin 📋');
}

let confirmTimer = null;
function restart() {
  const b = $('#mRestart');
  if (!b.classList.contains('confirm')) {
    b.classList.add('confirm');
    b.textContent = isOnline() ? 'Yakin? Papan kalian berdua ikut ke-reset' : 'Yakin? Ketuk sekali lagi';
    clearTimeout(confirmTimer);
    confirmTimer = setTimeout(resetRestart, 3500);
    return;
  }
  resetRestart();
  $('#menu').close();
  commit(newState(S.players, S.first, S.online));
  toast('Mulai dari kotak 1 lagi');
}
function resetRestart() {
  const b = $('#mRestart');
  b.classList.remove('confirm');
  b.textContent = 'Mulai ulang dari awal';
}

function exitGame() {
  if (isOnline()) leaveRoom();
  onExit();
}

export function initGame() {
  $('#rollBtn').addEventListener('click', roll);
  // dadu: kocok, atau buka lagi kartu yang tadi ditutup pas lagi nunggu
  $('#die').addEventListener('click', () => (S && S.pending && !$('#card').open ? openCard() : roll()));
  $('#cardPeek').addEventListener('click', () => { closeCard(); paint(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' && !$('#game').hidden && document.activeElement === document.body && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      roll();
    }
  });
  $('#doneBtn').addEventListener('click', cardDone);
  $('#swapBtn').addEventListener('click', cardSwap);
  $('#passBtn').addEventListener('click', cardPass);
  // kartu & layar menang nggak bisa ditutup pakai Esc / tombol back
  $('#card').addEventListener('cancel', (e) => e.preventDefault());
  $('#win').addEventListener('cancel', (e) => e.preventDefault());

  $('#againBtn').addEventListener('click', playAgain);
  $('#newPlayersBtn').addEventListener('click', () => { $('#win').close(); exitGame(); });

  $('#inviteWa').addEventListener('click', shareWa);
  $('#inviteCopy').addEventListener('click', copyLink);

  $('#menuBtn').addEventListener('click', () => {
    resetRestart();
    const on = isOnline();
    $('#mShare').hidden = !on;
    $('#mPlayers').hidden = on;
    $('#mLeave').hidden = !on;
    $('#menu').showModal();
  });
  $('#mClose').addEventListener('click', () => $('#menu').close());
  $('#mRestart').addEventListener('click', restart);
  $('#mShare').addEventListener('click', () => { $('#menu').close(); copyLink(); });
  $('#mPlayers').addEventListener('click', () => { $('#menu').close(); exitGame(); });
  $('#mLeave').addEventListener('click', () => { $('#menu').close(); exitGame(); toast('Udah keluar dari room'); });
  $('#mHow').addEventListener('click', () => { $('#menu').close(); $('#how').showModal(); });
  $('#howClose').addEventListener('click', () => $('#how').close());
  for (const id of ['#menu', '#how']) {
    $(id).addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  }
}
