import { $, replay } from './util.js';
import { CONFIG } from './config.js';
import { state } from './store.js';
import { openCelebration } from './celebrate.js';

const sticker = (name) => `assets/stickers/kucing-${name}.svg`;

export function initAsk() {
  const ask = $('#ask'), yes = $('#yes'), no = $('#no');
  const cat = $('#cat'), say = $('#catSay'), triesEl = $('#tries');
  const max = CONFIG.nope.length;
  let tries = 0, last = 0;

  // stiker kucing dimuat duluan biar gantinya nggak kedip
  [...new Set(CONFIG.nope.map(([, c]) => c))].forEach((c) => { new Image().src = sticker(c); });

  // tombol "Nggak" lompat ke tempat acak, asal nggak nutupin tombol "Mau"
  function dodge(e) {
    if (tries >= max) return;
    if (e) e.preventDefault();
    if (performance.now() - last < 350) return;
    last = performance.now();

    const A = ask.getBoundingClientRect(), N = no.getBoundingClientRect(), Y = yes.getBoundingClientRect();
    let x, y, k = 0;
    do {
      x = 4 + Math.random() * (A.width - N.width - 8);
      y = 4 + Math.random() * (A.height - N.height - 8);
      k++;
    } while (k < 40
      && x < Y.right - A.left + 8 && x + N.width > Y.left - A.left - 8
      && y < Y.bottom - A.top + 8 && y + N.height > Y.top - A.top - 8);

    no.style.transform = 'none';
    no.style.left = `${x}px`;
    no.style.top = `${y}px`;

    const [line, mood] = CONFIG.nope[tries];
    tries++;
    cat.src = sticker(mood);
    cat.alt = `Kucing ${mood}`;
    replay(cat, 'pop');
    say.textContent = line;
    triesEl.textContent = `udah ${tries}x pencet Nggak`;
    yes.style.setProperty('--grow', Math.min(1 + tries * 0.1, 1.6));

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
    cat.src = sticker('seneng');
    say.textContent = 'yeay!';
    openCelebration();
  }
}
