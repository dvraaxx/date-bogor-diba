import { $ } from './util.js';
import { state } from './store.js';

/* kotak tanda tangan: digores pakai jari, hasilnya ikut ke tiket akhir */
export function initSign() {
  const canvas = $('#sign'), hint = $('#signHint');
  let ctx = null, down = false, last = null, inked = false;

  function fit() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return false;
    const dpr = devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3E302A';
    return true;
  }

  const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };

  canvas.addEventListener('pointerdown', (e) => {
    if (!ctx && !fit()) return;
    down = true;
    canvas.setPointerCapture(e.pointerId);
    last = pos(e);
    hint.classList.add('gone');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) return;
    const p = pos(e);
    // garis lebih tipis kalau digores cepat, biar kayak pulpen
    const v = Math.hypot(p.x - last.x, p.y - last.y) / Math.max(1, p.t - last.t);
    ctx.lineWidth = Math.max(1.8, 4.2 - v * 1.6);
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.quadraticCurveTo(last.x, last.y, (last.x + p.x) / 2, (last.y + p.y) / 2);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
    inked = true;
  });
  const up = () => {
    if (!down) return;
    down = false;
    if (inked) state.sign = canvas.toDataURL('image/png');
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  $('#signClear').addEventListener('click', () => {
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    inked = false;
    state.sign = '';
    hint.classList.remove('gone');
  });

  document.addEventListener('step', (e) => { if (e.detail === 's-pick' && !ctx) fit(); });
}
