/* Jalannya permainan: kocok dadu, jalanin pion, ular/tangga, kartu, menang. */
import * as C from './config.js';
import { $, sleep, buzz, replay, toast, fill, reduceMotion } from './util.js';
import { typeOf, placePawns, setPawnFaces, hop, flashCell } from './board.js';
import { drawDie, rollDie } from './dice.js';
import { newDecks, draw, cardText } from './cards.js';
import { sfx } from './sound.js';
import { saveGame } from './store.js';
import { confetti } from './win.js';

let S = null;          // state game yang lagi jalan
let busy = false;      // lagi animasi, tombol dikunci dulu
let onExit = () => {};

const TYPE = {
  T: { title: 'Truth', done: 'Udah dijawab ✓' },
  D: { title: 'Dare', done: 'Udah dilakuin ✓' },
  B: { title: 'Berdua', done: 'Udah ✓' },
};

const step = () => (reduceMotion() ? 60 : 190);

export function startGame(players, first, exit) {
  onExit = exit;
  S = {
    v: 1,
    players: players.map((p) => ({ name: p.name, cat: p.cat, pos: 1, passes: C.passes })),
    turn: first,
    first,
    decks: newDecks(),
    pending: null,
    winner: null,
    note: '',
    lastRoll: 1,
    rolls: 0,
  };
  saveGame(S);
  mount();
}

export function resumeGame(saved, exit) {
  onExit = exit;
  S = saved;
  mount();
  if (S.winner != null) showWin();
  else if (S.pending) openCard();
}

function mount() {
  busy = false;
  $('#setup').hidden = true;
  $('#game').hidden = false;
  $('#menuBtn').hidden = false;
  setPawnFaces(S.players);
  placePawns(S.players, S.turn);
  drawDie($('#die'), S.lastRoll || 1);
  paint();
  window.scrollTo(0, 0);
}

function paint() {
  S.players.forEach((p, i) => {
    const chip = $('#chip' + i);
    const img = chip.querySelector('img');
    img.src = `../assets/stickers/${p.cat}.jpg`;
    img.alt = '';
    chip.querySelector('.pname').textContent = p.name;
    chip.querySelector('.ppos').textContent = p.pos === 100 ? 'finish!' : `kotak ${p.pos}`;
    const tokens = chip.querySelector('.passes');
    tokens.innerHTML = Array.from({ length: C.passes }, (_, k) => `<i class="${k < p.passes ? 'on' : ''}"></i>`).join('');
    tokens.setAttribute('aria-label', `sisa ${p.passes} kartu lewati`);
    chip.classList.toggle('active', i === S.turn && S.winner == null);
  });
  const p = S.players[S.turn];
  $('#game').dataset.turn = S.turn;
  $('#turnWho').textContent = S.winner != null ? `${S.players[S.winner].name} menang! 🏆` : `Giliran ${p.name}`;
  $('#turnNote').textContent = S.note || 'Ketuk "Kocok" buat mulai';
  $('#rollBtn').disabled = busy || !!S.pending || S.winner != null;
}

async function roll() {
  if (busy || !S || S.pending || S.winner != null) return;
  busy = true;
  paint();
  const i = S.turn, p = S.players[i];
  const v = await rollDie($('#die'));
  S.lastRoll = v;
  S.rolls++;
  buzz(12);

  // jalan satu-satu; kalau lewat 100, mantul balik
  let target = p.pos + v;
  const path = [];
  for (let n = p.pos + 1; n <= Math.min(target, 100); n++) path.push(n);
  const bounced = target > 100;
  if (bounced) {
    target = 200 - target;
    for (let n = 99; n >= target; n--) path.push(n);
  }
  S.note = `${p.name} dapet ${v}`;
  paint();
  await sleep(200);
  for (const [k, n] of path.entries()) {
    p.pos = n;
    placePawns(S.players, i);
    hop(i);
    sfx.step(k);
    await sleep(step());
  }
  if (bounced) toast(`Kelebihan, mantul balik ke ${target} 😝`);

  let note = `${p.name} dapet ${v}, ke kotak ${p.pos}`;
  if (C.ladders[p.pos]) {
    const from = p.pos, to = C.ladders[from];
    await sleep(180);
    sfx.up();
    buzz(20);
    toast(`Naik tangga! ${from} → ${to} 🪜`);
    p.pos = to;
    placePawns(S.players, i, { slide: i });
    await sleep(reduceMotion() ? 120 : 950);
    note = `${p.name} naik tangga ${from} → ${to}`;
  } else if (C.snakes[p.pos]) {
    const from = p.pos, to = C.snakes[from];
    await sleep(180);
    sfx.down();
    buzz([40, 50, 90]);
    toast(`Yahh kena ular 🐍 ${from} → ${to}`);
    p.pos = to;
    placePawns(S.players, i, { slide: i });
    await sleep(reduceMotion() ? 120 : 1050);
    note = `${p.name} kena ular ${from} → ${to}`;
  }
  placePawns(S.players, i);
  flashCell(p.pos);
  S.note = note;

  if (p.pos === 100) {
    S.winner = i;
    S.pending = null;
    saveGame(S);
    busy = false;
    paint();
    await sleep(450);
    showWin();
    return;
  }

  const t = typeOf[p.pos];
  if (t === 'T' || t === 'D' || t === 'B') {
    S.pending = { type: t, n: p.pos, idx: p.pos === C.anniversaryTile ? -1 : draw(S.decks, t), swaps: 0 };
    saveGame(S);
    busy = false;
    paint();
    await sleep(380);
    openCard();
    return;
  }
  busy = false;
  nextTurn();
}

function nextTurn() {
  S.pending = null;
  S.turn = 1 - S.turn;
  saveGame(S);
  placePawns(S.players, S.turn);
  paint();
}

/* ---------- kartu ---------- */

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
  if (!S.pending) return;
  sfx.tap();
  closeCard();
  nextTurn();
}

function cardSwap() {
  const c = S.pending;
  if (!c || c.idx === -1 || c.swaps >= C.swapsPerCard) return;
  c.idx = draw(S.decks, c.type);
  c.swaps++;
  saveGame(S);
  openCard();
}

function cardPass() {
  const p = S.players[S.turn];
  if (!S.pending || S.pending.type === 'B' || p.passes <= 0) return;
  p.passes--;
  toast(`${p.name} pakai kartu lewati 🙈`);
  closeCard();
  nextTurn();
}

/* ---------- menang ---------- */

function showWin() {
  const w = S.players[S.winner], l = S.players[1 - S.winner];
  $('#winCat').src = `../assets/stickers/${w.cat}.jpg`;
  $('#winTitle').textContent = `${w.name} menang!`;
  $('#winPrize').textContent = fill(C.prize, { kalah: l.name, menang: w.name });
  $('#winStats').textContent = `Total ${S.rolls} kali kocok dadu`;
  const dlg = $('#win');
  if (!dlg.open) dlg.showModal();
  sfx.win();
  buzz([60, 40, 60, 40, 140]);
  confetti($('#fx'));
}

function playAgain() {
  const loser = 1 - S.winner;
  $('#win').close();
  startGame(S.players, loser, onExit);
  toast(`${S.players[loser].name} jalan duluan sekarang`);
}

/* ---------- menu ---------- */

let confirmTimer = null;
function restart() {
  const b = $('#mRestart');
  if (!b.classList.contains('confirm')) {
    b.classList.add('confirm');
    b.textContent = 'Yakin? Ketuk sekali lagi';
    clearTimeout(confirmTimer);
    confirmTimer = setTimeout(resetRestart, 3500);
    return;
  }
  resetRestart();
  $('#menu').close();
  startGame(S.players, S.first, onExit);
  toast('Mulai dari kotak 1 lagi');
}
function resetRestart() {
  const b = $('#mRestart');
  b.classList.remove('confirm');
  b.textContent = 'Mulai ulang dari awal';
}

export function initGame() {
  $('#rollBtn').addEventListener('click', roll);
  $('#die').addEventListener('click', roll);
  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' && !$('#game').hidden && document.activeElement === document.body && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      roll();
    }
  });
  $('#doneBtn').addEventListener('click', cardDone);
  $('#swapBtn').addEventListener('click', cardSwap);
  $('#passBtn').addEventListener('click', cardPass);
  // kartu nggak bisa ditutup pakai tombol back/Esc, harus pilih salah satu
  $('#card').addEventListener('cancel', (e) => e.preventDefault());
  $('#win').addEventListener('cancel', (e) => e.preventDefault());

  $('#againBtn').addEventListener('click', playAgain);
  $('#newPlayersBtn').addEventListener('click', () => { $('#win').close(); onExit(); });

  $('#menuBtn').addEventListener('click', () => { resetRestart(); $('#menu').showModal(); });
  $('#mClose').addEventListener('click', () => $('#menu').close());
  $('#mRestart').addEventListener('click', restart);
  $('#mPlayers').addEventListener('click', () => { $('#menu').close(); onExit(); });
  $('#mHow').addEventListener('click', () => { $('#menu').close(); $('#how').showModal(); });
  $('#howClose').addEventListener('click', () => $('#how').close());
  // ketuk di luar menu = tutup
  for (const id of ['#menu', '#how']) {
    $(id).addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  }
}
