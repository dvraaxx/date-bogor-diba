import { $, esc } from './util.js';
import { CONFIG } from './config.js';
import { state } from './store.js';

function answers() {
  const need = CONFIG.packing.filter((i) => i.need).length;
  const packed = state.packed.length;
  const rows = [
    ['Mau ngedate?', 'MAU 🤍'],
    ['Koper', packed >= need ? 'udah siap' : `${packed} dari ${need} barang`],
    ['Kupon diambil', state.coupons.length ? state.coupons.map((i) => CONFIG.coupons[i].title).join(', ') : 'belum ada'],
  ];
  CONFIG.questions.forEach((q) => rows.push([q.q, state.picks[q.id] || 'terserah abang']));
  if (state.wish.trim()) rows.push(['Permintaan', state.wish.trim()]);
  return rows;
}

function render() {
  const rows = answers();
  $('#sum').innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  const text = `Jawaban tiket Kereta Rindu dari Diba:\n${rows.map(([k, v]) => `• ${k} ${v}`).join('\n')}\n\nSampai ketemu di Bogor 🤍`;
  $('#wa').href = `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(text)}`;
  $('#copy').onclick = () => {
    navigator.clipboard.writeText(text)
      .then(() => { $('#copied').textContent = 'Udah disalin, tinggal tempel ke chat abang.'; })
      .catch(() => { $('#copied').textContent = 'Gagal nyalin, kirim lewat tombol WhatsApp aja yaa.'; });
  };
}

function tick() {
  let s = Math.max(0, Math.floor((new Date(CONFIG.meetAt).getTime() - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  $('#cd-d').textContent = d;
  $('#cd-h').textContent = Math.floor(s / 3600);
  $('#cd-m').textContent = Math.floor((s % 3600) / 60);
  $('#cd-s').textContent = s % 60;
}

export function initEnd() {
  document.addEventListener('step', (e) => { if (e.detail === 's-end') render(); });
  tick();
  setInterval(tick, 1000);
}
