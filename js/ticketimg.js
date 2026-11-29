/* bikin gambar tiket akhir (1080×1350, pas buat story) lengkap sama tanda tangan Diba */
import { $ } from './util.js';
import { CONFIG } from './config.js';
import { state } from './store.js';

const C = { bg: '#F5EFE6', paper: '#FFFCF7', ink: '#3E302A', head: '#4A3730', soft: '#7B6A5F', accent: '#B5655B', deep: '#5E7A5F', line: '#E6D8C8', shadow: '#E2D2C0' };

const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function fitText(ctx, text, max) {
  let t = text;
  while (ctx.measureText(t).width > max && t.length > 3) t = `${t.slice(0, -2)}…`;
  return t;
}

export async function drawTicket() {
  try { await Promise.all(['700 80px "Dancing Script"', '700 60px "Playfair Display"', '700 30px Quicksand', '500 30px Quicksand', '400 26px "Space Mono"'].map((f) => document.fonts.load(f))); } catch (e) { /* pakai font cadangan */ }
  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1350;
  const ctx = cv.getContext('2d');

  // latar
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = C.head; ctx.textAlign = 'center';
  ctx.font = '700 92px "Dancing Script", cursive';
  ctx.fillText('Fix, kita ngedate!', 540, 140);
  ctx.fillStyle = C.soft; ctx.font = '600 30px Quicksand, sans-serif';
  ctx.fillText('Kereta Rindu · Tegal ke Bogor · 20–22 Desember 2026', 540, 198);

  // kartu tiket
  const X = 90, Y = 250, W = 900, H = 1000;
  ctx.save(); ctx.translate(540, 750); ctx.rotate(-0.012); ctx.translate(-540, -750);
  ctx.fillStyle = C.shadow; rr(ctx, X, Y + 16, W, H, 40); ctx.fill();
  ctx.fillStyle = C.paper; rr(ctx, X, Y, W, H, 40); ctx.fill();
  ctx.save(); rr(ctx, X, Y, W, H, 40); ctx.clip();
  ctx.fillStyle = C.deep; ctx.fillRect(X, Y, W, 250);
  ctx.restore();

  ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
  ctx.font = '700 78px "Dancing Script", cursive'; ctx.fillText('Kereta Rindu', X + 56, Y + 110);
  ctx.font = '400 26px "Space Mono", monospace'; ctx.globalAlpha = 0.85; ctx.fillText('No. 2012 · Kelas Sayang', X + 58, Y + 158); ctx.globalAlpha = 1;
  try { const train = await loadImg('assets/img/train.svg'); ctx.drawImage(train, X + W - 400, Y + 92, 380, 140); } catch (e) { /* tanpa kereta */ }
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let x = X; x < X + W; x += 36) ctx.fillRect(x, Y + 236, 20, 8);

  // rute
  ctx.fillStyle = C.ink; ctx.font = '700 84px "Playfair Display", serif';
  ctx.fillText('Tegal', X + 56, Y + 375);
  ctx.textAlign = 'right'; ctx.fillText('Bogor', X + W - 56, Y + 375);
  ctx.fillStyle = C.soft; ctx.font = '600 28px Quicksand, sans-serif';
  ctx.textAlign = 'left'; ctx.fillText('berangkat', X + 58, Y + 418);
  ctx.textAlign = 'right'; ctx.fillText('tujuan', X + W - 58, Y + 418);
  ctx.strokeStyle = C.accent; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(X + 380, Y + 350); ctx.lineTo(X + 520, Y + 350); ctx.moveTo(X + 495, Y + 328); ctx.lineTo(X + 520, Y + 350); ctx.lineTo(X + 495, Y + 372); ctx.stroke();

  // data penumpang
  const pick = (id) => state.picks[id] || 'terserah kamu';
  const rows = [
    [['Penumpang', 'Diba'], ['Tanggal', '20–22 Des'], ['Kursi', 'sebelah aku']],
    [['Outfit', pick('outfit')], ['Lukis mug', pick('mug')], ['Jajan', pick('jajan')]],
  ];
  ctx.textAlign = 'left';
  rows.forEach((row, ri) => row.forEach(([k, v], ci) => {
    const x = X + 58 + ci * 280, y = Y + 500 + ri * 120;
    ctx.fillStyle = C.soft; ctx.font = '600 26px Quicksand, sans-serif'; ctx.fillText(k, x, y);
    ctx.fillStyle = C.ink; ctx.font = '700 34px Quicksand, sans-serif'; ctx.fillText(fitText(ctx, v, 250), x, y + 46);
  }));

  // sobekan
  const py = Y + 760;
  ctx.strokeStyle = C.line; ctx.lineWidth = 4; ctx.setLineDash([16, 12]);
  ctx.beginPath(); ctx.moveTo(X + 50, py); ctx.lineTo(X + W - 50, py); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(X, py, 30, 0, Math.PI * 2); ctx.arc(X + W, py, 30, 0, Math.PI * 2); ctx.fill();

  // tanda tangan
  ctx.fillStyle = C.soft; ctx.font = '600 24px Quicksand, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('tanda tangan penumpang', X + 58, Y + H - 44);
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X + 58, Y + H - 80); ctx.lineTo(X + 520, Y + H - 80); ctx.stroke();
  if (state.sign) {
    try {
      const s = await loadImg(state.sign);
      const sw = 460, sh = Math.min(170, sw * (s.height / s.width));
      ctx.drawImage(s, X + 58, Y + H - 80 - sh + 18, sw, sh);
    } catch (e) { /* tanpa tanda tangan */ }
  } else {
    ctx.fillStyle = C.ink; ctx.font = '700 64px "Dancing Script", cursive'; ctx.fillText('Diba', X + 80, Y + H - 98);
  }

  // cap DITERIMA
  ctx.save(); ctx.translate(X + W - 170, Y + H - 120); ctx.rotate(-0.25);
  ctx.strokeStyle = C.accent; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 105, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = C.accent; ctx.textAlign = 'center';
  ctx.font = '700 34px Quicksand, sans-serif'; ctx.fillText('DITERIMA', 0, 8);
  ctx.font = '400 22px "Space Mono", monospace'; ctx.fillText('20.12.26', 0, 44);
  ctx.restore();
  ctx.restore();

  return new Promise((ok) => cv.toBlob((b) => ok(b), 'image/png'));
}

let file = null, url = '';

export async function renderFinal() {
  const box = $('#final');
  try {
    const blob = await drawTicket();
    if (!blob) throw new Error('kosong');
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    file = new File([blob], 'tiket-kereta-rindu.png', { type: 'image/png' });
    $('#finalImg').src = url;
    box.hidden = false;
  } catch (e) {
    box.hidden = true;
  }
}

export function initFinal() {
  $('#saveTicket').addEventListener('click', async () => {
    if (!file) return;
    // di HP: buka menu share (bisa simpan ke galeri / kirim ke WA / story). Kalau nggak bisa, unduh.
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Tiket Kereta Rindu' }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = url; a.download = 'tiket-kereta-rindu.png';
    document.body.append(a); a.click(); a.remove();
  });
  document.addEventListener('step', (e) => { if (e.detail === 's-end') renderFinal(); });
}
