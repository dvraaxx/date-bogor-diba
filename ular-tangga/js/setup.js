/* Layar awal: nama, pion kucing, siapa duluan, lanjutin game yang belum selesai. */
import { players as defaults, cats } from './config.js';
import { $, $$, rand, toast } from './util.js';
import { loadPlayers, savePlayers, loadGame } from './store.js';
import { startGame, resumeGame } from './game.js';
import { sfx } from './sound.js';

let P = null;

function valid(list) {
  return Array.isArray(list) && list.length === 2 && list.every((p) => p && typeof p.name === 'string' && cats.includes(p.cat));
}

function paint() {
  P.forEach((p, i) => {
    $(`#av${i} img`).src = `../assets/stickers/${p.cat}.jpg`;
    const input = $(`#name${i}`);
    if (document.activeElement !== input) input.value = p.name;
    $(`#firstName${i}`).textContent = p.name.trim() || `Pemain ${i + 1}`;
  });
}

export function showSetup() {
  const saved = loadPlayers();
  P = valid(saved) ? saved.map((p) => ({ ...p })) : defaults.map((p) => ({ ...p }));
  $('#game').hidden = true;
  $('#setup').hidden = false;
  $('#menuBtn').hidden = true;
  paint();
  const g = loadGame();
  const box = $('#resume');
  if (g && g.winner == null) {
    box.hidden = false;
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

function start() {
  P.forEach((p, i) => { p.name = p.name.trim() || `Pemain ${i + 1}`; });
  savePlayers(P);
  const pick = $('input[name="first"]:checked').value;
  const first = pick === 'r' ? rand(2) : +pick;
  startGame(P, first, showSetup);
  toast(pick === 'r' ? `Diundi: ${P[first].name} jalan duluan!` : `${P[first].name} jalan duluan!`, 2600);
}

export function initSetup() {
  [0, 1].forEach((i) => {
    $(`#av${i}`).addEventListener('click', () => nextCat(i));
    $(`#name${i}`).addEventListener('input', (e) => {
      P[i].name = e.target.value.slice(0, 14);
      $(`#firstName${i}`).textContent = P[i].name.trim() || `Pemain ${i + 1}`;
    });
    $(`#name${i}`).addEventListener('change', () => savePlayers(P));
  });
  $('#startBtn').addEventListener('click', start);
  $('#resumeBtn').addEventListener('click', () => {
    const g = loadGame();
    if (g) resumeGame(g, showSetup);
  });
  $$('input[name="first"]').forEach((r) => r.addEventListener('change', () => sfx.tap()));
}
