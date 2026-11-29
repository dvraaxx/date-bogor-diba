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
  CONFIG.questions.forEach((q) => rows.push([q.q, state.picks[q.id] || 'terserah kamu']));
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
      .then(() => { $('#copied').textContent = 'Udah disalin, tinggal tempel ke chat aku.'; })
      .catch(() => { $('#copied').textContent = 'Gagal nyalin, kirim lewat tombol WhatsApp aja yaa.'; });
  };
}

/* link Google Calendar + file .ics buat iPhone */
const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
function calendarDetails() {
  return CONFIG.days.map((d) => `${d.day}, ${d.date}\n${d.items.map(([t, x]) => `${t}  ${x}`).join('\n')}`).join('\n\n');
}
function setupCalendar() {
  const dates = `${stamp(CONFIG.meetAt)}/${stamp(CONFIG.endAt)}`;
  const q = new URLSearchParams({ action: 'TEMPLATE', text: CONFIG.calendarTitle, dates, details: calendarDetails(), location: CONFIG.calendarPlace });
  $("#cal").href = `https://calendar.google.com/calendar/render?${q.toString().replace(/\+/g, "%20")}`;

  const esc = (t) => t.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kereta Rindu//ID', 'BEGIN:VEVENT',
    `UID:kereta-rindu-${stamp(CONFIG.meetAt)}@dvraaxx.github.io`, `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(CONFIG.meetAt)}`, `DTEND:${stamp(CONFIG.endAt)}`,
    `SUMMARY:${esc(CONFIG.calendarTitle)}`, `LOCATION:${esc(CONFIG.calendarPlace)}`, `DESCRIPTION:${esc(calendarDetails())}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Besok ke Bogor 🤍', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  $('#ics').href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
}

function tick() {
  const now = Date.now(), start = new Date(CONFIG.meetAt).getTime(), end = new Date(CONFIG.endAt).getTime();
  // pas trip dan setelahnya, hitung mundurnya diganti kalimat
  if (now >= start) {
    $('#count').hidden = true;
    const note = $('#countNote');
    note.hidden = false;
    note.textContent = now < end ? 'Lagi di Bogor bareng aku 🤍' : 'Makasih udah mau ke Bogor 🤍';
    return;
  }
  let s = Math.max(0, Math.floor((start - now) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  $('#cd-d').textContent = d;
  $('#cd-h').textContent = Math.floor(s / 3600);
  $('#cd-m').textContent = Math.floor((s % 3600) / 60);
  $('#cd-s').textContent = s % 60;
}

export function initEnd() {
  setupCalendar();
  document.addEventListener('step', (e) => { if (e.detail === 's-end') render(); });
  tick();
  setInterval(tick, 1000);
}
