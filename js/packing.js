import { $, esc, icon, replay } from './util.js';
import { CONFIG } from './config.js';
import { state, save } from './store.js';

export function initPacking() {
  const items = CONFIG.packing;
  const need = items.filter((i) => i.need);
  const grid = $('#items'), msg = $('#packMsg'), next = $('#packNext');

  grid.innerHTML = items.map((it) => `
    <button class="item" type="button" data-id="${esc(it.id)}" aria-pressed="false">
      ${icon(it.icon)}<span>${esc(it.label)}</span>
    </button>`).join('');

  function render() {
    const packed = state.packed.filter((id) => need.some((n) => n.id === id));
    $('#packCount').textContent = `${packed.length} / ${need.length}`;
    $('#packBar').style.width = `${(packed.length / need.length) * 100}%`;
    $('#stickers').innerHTML = packed.map((id) => `<span>${icon(items.find((i) => i.id === id).icon)}</span>`).join('');
    grid.querySelectorAll('.item').forEach((b) => {
      const on = packed.includes(b.dataset.id);
      b.classList.toggle('in', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const done = packed.length === need.length;
    next.disabled = !done;
    next.textContent = done ? 'Koper siap, lanjut' : 'Kopernya belum siap';
    return done;
  }

  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.item');
    if (!b) return;
    const it = items.find((i) => i.id === b.dataset.id);

    if (!it.need) {
      msg.className = 'pack-msg bad';
      msg.textContent = it.note;
      replay(b, 'shake');
      return;
    }
    if (state.packed.includes(it.id)) {
      state.packed = state.packed.filter((id) => id !== it.id);
      msg.className = 'pack-msg';
      msg.textContent = `${it.label} dikeluarin lagi`;
    } else {
      state.packed.push(it.id);
      msg.className = 'pack-msg good';
      msg.textContent = it.note;
      replay($('#koper'), 'bump');
    }
    save();
    if (render()) {
      msg.className = 'pack-msg good';
      msg.textContent = 'Kopernya udah siap, tinggal berangkat!';
    }
  });

  if (render()) msg.textContent = 'Kopernya udah siap, tinggal berangkat!';
}
