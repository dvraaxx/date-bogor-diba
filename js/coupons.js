import { $, esc } from './util.js';
import { CONFIG } from './config.js';
import { state, save } from './store.js';
import { toast } from './fx.js';

/* lapisan gosok di atas kupon */
function paintCover(canvas) {
  const r = canvas.getBoundingClientRect();
  const dpr = devicePixelRatio || 1;
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.setTransform(dpr, 0, 0, dpr, 0, 0);

  const g = c.createLinearGradient(0, 0, r.width, r.height);
  g.addColorStop(0, '#E7B8C3');
  g.addColorStop(0.5, '#F3D3DA');
  g.addColorStop(1, '#DDA6B3');
  c.fillStyle = g;
  c.fillRect(0, 0, r.width, r.height);

  c.fillStyle = 'rgba(196,47,65,.18)';
  for (let x = 14; x < r.width; x += 34) {
    for (let y = 14; y < r.height; y += 30) {
      const ox = (Math.floor(y / 30) % 2) * 17;
      c.beginPath();
      c.arc(x + ox - 3, y, 4, 0, Math.PI * 2);
      c.arc(x + ox + 3, y, 4, 0, Math.PI * 2);
      c.moveTo(x + ox - 7, y + 1);
      c.lineTo(x + ox, y + 9);
      c.lineTo(x + ox + 7, y + 1);
      c.fill();
    }
  }
  c.fillStyle = '#3E1424';
  c.font = '600 20px Fredoka, system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('gosok di sini', r.width / 2, r.height / 2);
  return c;
}

function cleared(c, canvas) {
  const { width: w, height: h } = canvas;
  const data = c.getImageData(0, 0, w, h).data;
  let clear = 0, total = 0;
  for (let i = 3; i < data.length; i += 4 * 24) { total++; if (data[i] < 128) clear++; }
  return clear / total;
}

export function initCoupons() {
  const list = $('#coupons');
  list.innerHTML = CONFIG.coupons.map((k, i) => `
    <div class="coupon" data-i="${i}">
      <div class="coupon-face">
        <div class="coupon-in">
          <div class="coupon-side">KUPON 0${i + 1}</div>
          <div class="coupon-body">
            <h2>${esc(k.title)}</h2>
            <p>${esc(k.body)}</p>
            <small>berlaku 20–22 Des · cuma buat Diba</small>
          </div>
        </div>
        <canvas class="scratch" aria-hidden="true"></canvas>
      </div>
      <button class="coupon-open" type="button">buka langsung</button>
    </div>`).join('');

  const coupons = [...list.children];

  function reveal(i, quiet) {
    const el = coupons[i];
    el.querySelector('.scratch').classList.add('gone');
    el.querySelector('.coupon-open').hidden = true;
    if (!state.coupons.includes(i)) { state.coupons.push(i); save(); }
    if (!quiet) toast(state.coupons.length === coupons.length ? 'Semua kupon udah jadi punya kamu 🤍' : `Kupon "${CONFIG.coupons[i].title}" aktif`);
  }

  function setup() {
    coupons.forEach((el, i) => {
      if (state.coupons.includes(i)) { reveal(i, true); return; }
      const canvas = el.querySelector('.scratch');
      if (canvas.dataset.ready) return;
      const c = paintCover(canvas);
      canvas.dataset.ready = '1';
      let down = false, lx = 0, ly = 0, moves = 0;

      const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      canvas.addEventListener('pointerdown', (e) => {
        down = true;
        canvas.setPointerCapture(e.pointerId);
        [lx, ly] = pos(e);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!down) return;
        const [x, y] = pos(e);
        c.globalCompositeOperation = 'destination-out';
        c.lineWidth = 36;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(lx, ly);
        c.lineTo(x, y);
        c.stroke();
        lx = x; ly = y;
        if (++moves % 12 === 0 && cleared(c, canvas) > 0.5) { down = false; reveal(i); }
      });
      const up = () => { if (down && cleared(c, canvas) > 0.5) reveal(i); down = false; };
      canvas.addEventListener('pointerup', up);
      canvas.addEventListener('pointercancel', up);
      el.querySelector('.coupon-open').addEventListener('click', () => reveal(i));
    });
  }

  // canvas baru bisa diukur waktu langkahnya kelihatan
  document.addEventListener('step', (e) => { if (e.detail === 's-coupon') setup(); });
}
