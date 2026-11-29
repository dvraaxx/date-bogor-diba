import { $, $$, replay, buzz } from './util.js';
import { chime } from './sound.js';
import { CONFIG } from './config.js';
import { state } from './store.js';
import { go } from './steps.js';

const LEN = 4;

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function initPin() {
  const boxes = $('#pinBoxes'), msg = $('#pinMsg'), clue = $('#clue'), clueBtn = $('#clueBtn');
  let pin = '', wrong = 0, clueAt = 0, busy = false;

  function draw() {
    $$('span', boxes).forEach((b, i) => b.classList.toggle('on', i < pin.length));
    boxes.setAttribute('aria-label', `${pin.length} dari ${LEN} angka`);
  }

  function press(k) {
    if (busy) return;
    if (k === 'del') pin = pin.slice(0, -1);
    else if (pin.length < LEN) pin += k;
    msg.textContent = '';
    draw();
  }

  function showClue() {
    if (clueAt >= CONFIG.clues.length) return;
    clueAt++;
    clue.hidden = false;
    clue.innerHTML = '';
    const small = document.createElement('small');
    small.textContent = `clue ${clueAt} dari ${CONFIG.clues.length}`;
    clue.append(small, CONFIG.clues[clueAt - 1]);
    clueBtn.textContent = clueAt < CONFIG.clues.length ? 'Masih bingung? Clue lagi 🤭' : 'Udah nggak ada clue lagi, hehe';
    clueBtn.disabled = clueAt >= CONFIG.clues.length;
    $('#pinSubmit').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  async function submit() {
    if (busy) return;
    if (pin.length < LEN) {
      msg.textContent = `PIN-nya ${LEN} angka, sayang`;
      replay(boxes, 'shake');
      return;
    }
    busy = true;
    let ok = false;
    try { ok = (await sha256(CONFIG.pinSalt + pin)) === CONFIG.pinHash; }
    catch (e) { msg.textContent = 'Browsernya nggak bisa ngecek PIN. Coba buka pakai Chrome atau Safari ya'; busy = false; return; }

    if (ok) {
      boxes.classList.add('ok');
      $('#pinCat').src = 'assets/stickers/kucing-senyum.jpg';
      $('#pinCat').alt = 'Kucing yang senyum';
      msg.textContent = 'Bener! Ternyata kamu inget 🤍';
      state.unlocked = true;
      chime();
      buzz(40);
      setTimeout(() => go('s-open', { replace: true }), 900);
      return;
    }
    wrong++;
    msg.textContent = wrong === 1 ? 'Hmm, bukan itu. Masa lupa? 🥺' : wrong === 2 ? 'Salah lagi, coba inget-inget' : 'Nih aku kasih clue ya';
    replay(boxes, 'shake');
    buzz([30, 60, 30]);
    pin = '';
    draw();
    if (wrong >= 3 && clueAt === 0) showClue();
    busy = false;
  }

  $('#keypad').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]');
    if (b) press(b.dataset.k);
  });
  clueBtn.addEventListener('click', showClue);
  $('#pinSubmit').addEventListener('click', submit);

  // keyboard laptop juga bisa
  document.addEventListener('keydown', (e) => {
    if ($('#s-pin').hidden || e.target.closest('textarea, input')) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter' && !e.target.closest('button')) submit();
  });
}
