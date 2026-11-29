import { $, $$ } from './util.js';
import { state, save } from './store.js';

export const ORDER = ['s-open', 's-ask', 's-yay', 's-plan', 's-pack', 's-coupon', 's-pick', 's-end'];

export function initSteps() {
  $('#dots').innerHTML = ORDER.map(() => '<i></i>').join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b && !b.disabled) go(b.dataset.go);
  });
}

export function go(id, { focus = true } = {}) {
  // belum bilang mau? balik ke pertanyaan dulu
  if (ORDER.indexOf(id) > 1 && !state.said) id = 's-ask';
  if (!ORDER.includes(id)) id = 's-open';

  $$('.step').forEach((s) => { s.hidden = s.id !== id; });
  const n = ORDER.indexOf(id);
  [...$('#dots').children].forEach((d, i) => {
    d.classList.toggle('on', i === n);
    d.classList.toggle('done', i < n);
  });

  state.step = id;
  save();
  document.dispatchEvent(new CustomEvent('step', { detail: id }));
  if (focus) $(`#${id} h1`).focus({ preventScroll: true });
  scrollTo(0, 0);
}
