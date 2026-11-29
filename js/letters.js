import { $, esc, replay, buzz } from './util.js';
import { CONFIG } from './config.js';
import { state } from './store.js';
import { go } from './steps.js';
import { toast } from './fx.js';

const SEEN = 'keretaRindu.sampaiAkhir';

const when = (iso) => new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.');
function left(ms) {
  const d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, m = Math.ceil(ms / 60000) % 60;
  return d ? `${d} hari lagi` : h ? `${h} jam lagi` : `${Math.max(1, m)} menit lagi`;
}

export function initLetters() {
  const list = $('#letters'), dlg = $('#note');
  const read = new Set();

  function render() {
    const now = Date.now();
    list.innerHTML = CONFIG.letters.map((l, i) => {
      const lockMs = l.unlock ? new Date(l.unlock).getTime() - now : 0;
      const locked = lockMs > 0;
      const status = locked ? `🔒 kebuka ${when(l.unlock)} · ${left(lockMs)}` : read.has(i) ? 'udah dibaca, boleh dibaca lagi' : 'ketuk buat buka';
      return `<button class="letter-card${locked ? ' locked' : ''}${read.has(i) ? ' read' : ''}" type="button" data-i="${i}">
        <span class="mini-env" aria-hidden="true"></span>
        <span><b>${esc(l.title)}</b><small>${esc(status)}</small></span>
      </button>`;
    }).join('');
  }

  list.addEventListener('click', (e) => {
    const b = e.target.closest('.letter-card');
    if (!b) return;
    const i = +b.dataset.i, l = CONFIG.letters[i];
    if (l.unlock && new Date(l.unlock).getTime() > Date.now()) {
      replay(b, 'shake');
      buzz(30);
      toast(`Sabar yaa, surat ini baru kebuka ${when(l.unlock)} 🤭`);
      return;
    }
    $('#noteTitle').textContent = l.title;
    $('#noteBody').textContent = l.body;
    read.add(i);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else toast(l.body);
    render();
  });
  $('#noteClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  document.addEventListener('step', (e) => {
    if (e.detail === 's-letters') render();
    if (e.detail === 's-end') { try { localStorage.setItem(SEEN, '1'); } catch (err) { /* abaikan */ } }
  });

  // yang udah pernah sampai akhir bisa langsung lompat ke surat (misalnya pas buka lagi tanggal 20)
  let seen = false;
  try { seen = localStorage.getItem(SEEN) === '1'; } catch (err) { /* abaikan */ }
  const shortcut = $('#toLetters');
  shortcut.hidden = !seen;
  shortcut.addEventListener('click', () => {
    state.said = true;
    go('s-letters');
  });
}
