import { $, $$ } from './util.js';
import { state } from './store.js';

export const ORDER = ['s-letter', 's-pin', 's-open', 's-ask', 's-plan', 's-pack', 's-coupon', 's-pick', 's-end'];

export function initSteps() {
  // titik progres nggak ngitung amplop dan PIN
  $('#dots').innerHTML = ORDER.slice(2).map(() => '<i></i>').join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b && !b.disabled) go(b.dataset.go);
  });
}

export function go(id, { focus = true } = {}) {
  if (!ORDER.includes(id)) id = 's-letter';
  if (!state.unlocked && id !== 's-letter') id = 's-pin';
  else if (ORDER.indexOf(id) > ORDER.indexOf('s-ask') && !state.said) id = 's-ask';

  $$('.step').forEach((s) => { s.hidden = s.id !== id; });
  $('#topbar').hidden = id === 's-pin' || id === 's-letter';

  const n = ORDER.indexOf(id) - 2;
  [...$('#dots').children].forEach((d, i) => {
    d.classList.toggle('on', i === n);
    d.classList.toggle('done', i < n);
  });

  document.dispatchEvent(new CustomEvent('step', { detail: id }));
  if (focus) $(`#${id} h1`).focus({ preventScroll: true });
  scrollTo(0, 0);
}
