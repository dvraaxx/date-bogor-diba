import { $, esc } from './util.js';
import { CONFIG } from './config.js';
import { state, save } from './store.js';

export function initPick() {
  const qs = $('#qs');
  qs.innerHTML = CONFIG.questions.map((q) => `
    <fieldset>
      <legend>${esc(q.q)}</legend>
      <div class="chips">${q.opts.map((o, i) => `
        <label class="chip"><input type="radio" name="${esc(q.id)}" id="${esc(q.id)}-${i}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}
      </div>
    </fieldset>`).join('');

  CONFIG.questions.forEach((q) => {
    const v = state.picks[q.id];
    const r = v && [...document.getElementsByName(q.id)].find((x) => x.value === v);
    if (r) r.checked = true;
  });
  qs.addEventListener('change', (e) => { state.picks[e.target.name] = e.target.value; save(); });

  const wish = $('#wish');
  wish.value = state.wish || '';
  wish.addEventListener('input', () => { state.wish = wish.value; save(); });
}
