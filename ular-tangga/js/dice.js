import { rand, sleep, replay, reduceMotion } from './util.js';
import { sfx } from './sound.js';

// posisi titik di grid 3x3 (0 kiri atas, 8 kanan bawah)
const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

export function drawDie(el, v) {
  el.dataset.v = v;
  el.setAttribute('aria-label', `Dadu: ${v}`);
  el.innerHTML = Array.from({ length: 9 }, (_, i) => `<span${PIPS[v].includes(i) ? ' class="on"' : ''}></span>`).join('');
}

export async function rollDie(el) {
  const final = rand(6) + 1;
  el.classList.add('rolling');
  const spins = reduceMotion() ? 2 : 9;
  let prev = +el.dataset.v || 1;
  for (let i = 0; i < spins; i++) {
    let v = rand(6) + 1;
    if (v === prev) v = (v % 6) + 1;
    prev = v;
    drawDie(el, v);
    if (i % 2 === 0) sfx.rattle();
    await sleep(55 + i * 9);
  }
  drawDie(el, final);
  el.classList.remove('rolling');
  replay(el, 'landed');
  sfx.land();
  return final;
}
