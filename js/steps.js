import { $, $$ } from './util.js';
import { state } from './store.js';

export const ORDER = ['s-letter', 's-pin', 's-open', 's-ask', 's-plan', 's-pack', 's-coupon', 's-pick', 's-letters', 's-end'];

export function initSteps() {
  // titik progres nggak ngitung amplop dan PIN
  $('#dots').innerHTML = ORDER.slice(2).map(() => '<i></i>').join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b && !b.disabled) go(b.dataset.go);
  });

  // tombol back di HP pindah ke langkah sebelumnya, bukan keluar dari website
  history.replaceState({ id: 's-letter' }, '');
  window.addEventListener('popstate', (e) => {
    // tombol back nutup popup yang lagi kebuka dulu
    const dlg = document.querySelector('dialog[open]');
    if (dlg) {
      if (dlg.id !== 'yay') history.pushState(e.state, '');
      dlg.close();
      return;
    }
    go(e.state?.id || 's-letter', { push: false });
  });
}

export function go(id, { focus = true, push = true, replace = false } = {}) {
  if (!ORDER.includes(id)) id = 's-letter';
  if (!state.unlocked && id !== 's-letter') id = 's-pin';
  else if (state.unlocked && ORDER.indexOf(id) < ORDER.indexOf('s-open')) id = 's-open';
  else if (ORDER.indexOf(id) > ORDER.indexOf('s-ask') && !state.said) id = 's-ask';

  $$('.step').forEach((s) => { s.hidden = s.id !== id; });
  $('#topbar').hidden = id === 's-letter';
  $('#dots').style.visibility = id === 's-pin' ? 'hidden' : '';

  const n = ORDER.indexOf(id) - 2;
  [...$('#dots').children].forEach((d, i) => {
    d.classList.toggle('on', i === n);
    d.classList.toggle('done', i < n);
  });

  if (replace) history.replaceState({ id }, '');
  else if (push && history.state?.id !== id) history.pushState({ id }, '');

  document.dispatchEvent(new CustomEvent('step', { detail: id }));
  if (focus) $(`#${id} h1`).focus({ preventScroll: true });
  scrollTo(0, 0);
}
