import { $, reduceMotion } from './util.js';
import { go } from './steps.js';

/* amplop pesan rahasia: dibuka, kertasnya naik, terus ternyata dikunci PIN */
export function initLetter() {
  const env = $('#envelope');
  let opened = false;

  function open() {
    if (opened) return;
    opened = true;
    env.classList.add('open');
    env.setAttribute('aria-label', 'Pesan dibuka');
    // preload stiker di halaman PIN biar langsung muncul
    new Image().src = 'assets/stickers/kucing-senyum.jpg';
    setTimeout(() => go('s-pin'), reduceMotion() ? 200 : 1500);
  }

  env.addEventListener('click', open);
  $('#openLetter').addEventListener('click', open);
}
