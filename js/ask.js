import { $, replay } from './util.js';
import { CONFIG } from './config.js';
import { state, save } from './store.js';
import { go } from './steps.js';
import { hearts } from './fx.js';

export function stampTicket(animate) {
  const t = $('#ticket');
  $('#ticketSlot').appendChild(t);
  t.classList.add('stamped');
  const st = $('#stamp');
  st.hidden = false;
  if (animate) replay(st, 'pop');
}

export function initAsk() {
  const ask = $('#ask'), yes = $('#yes'), no = $('#no');
  const max = CONFIG.nope.length;
  let tries = 0, last = 0;

  // tombol "Nggak" lompat ke tempat acak, asal nggak nutupin tombol "Mau"
  function dodge(e) {
    if (tries >= max) return;
    if (e) e.preventDefault();
    if (performance.now() - last < 350) return;
    last = performance.now();

    const A = ask.getBoundingClientRect(), N = no.getBoundingClientRect(), Y = yes.getBoundingClientRect();
    let x, y, k = 0;
    do {
      x = 10 + Math.random() * (A.width - N.width - 20);
      y = 10 + Math.random() * (A.height - N.height - 20);
      k++;
    } while (k < 40
      && x < Y.right - A.left + 8 && x + N.width > Y.left - A.left - 8
      && y < Y.bottom - A.top + 8 && y + N.height > Y.top - A.top - 8);

    no.style.transform = 'none';
    no.style.left = `${x}px`;
    no.style.top = `${y}px`;
    $('#nope').textContent = CONFIG.nope[tries];
    tries++;
    yes.style.setProperty('--grow', Math.min(1 + tries * 0.12, 1.8));
    if (tries >= max) {
      no.textContent = 'Mau deh 🥺';
      no.classList.replace('ghost', 'primary');
    }
  }

  if (matchMedia('(pointer: fine)').matches) no.addEventListener('pointerenter', () => dodge());
  no.addEventListener('pointerdown', (e) => { if (tries < max) dodge(e); });
  no.addEventListener('click', (e) => { if (tries < max) dodge(e); else sayYes(); });
  yes.addEventListener('click', sayYes);

  function sayYes() {
    state.said = true;
    save();
    stampTicket(true);
    go('s-yay');
    hearts();
  }
}
