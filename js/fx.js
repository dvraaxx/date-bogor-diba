import { $, reduceMotion } from './util.js';

const canvas = $('#fx');
const ctx = canvas.getContext('2d');
let running = null;

function fit() {
  const dpr = devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function animate(particles, draw, ms) {
  if (reduceMotion()) return;
  if (running) cancelAnimationFrame(running);
  fit();
  const end = performance.now() + ms;
  const frame = (t) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    particles.forEach((p) => draw(p, t));
    if (t < end) running = requestAnimationFrame(frame);
    else { ctx.clearRect(0, 0, innerWidth, innerHeight); running = null; }
  };
  running = requestAnimationFrame(frame);
}

/* hujan Bogor, dari tombol awan */
export function rain() {
  const ps = Array.from({ length: 120 }, () => ({
    x: Math.random() * innerWidth, y: -Math.random() * innerHeight,
    l: 10 + Math.random() * 14, v: 9 + Math.random() * 7,
  }));
  animate(ps, (p) => {
    p.y += p.v; p.x -= p.v * 0.15;
    if (p.y > innerHeight) { p.y = -20; p.x = Math.random() * innerWidth * 1.2; }
    ctx.strokeStyle = 'rgba(62,48,42,.32)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.l * 0.15, p.y + p.l);
    ctx.stroke();
  }, 3500);
}

let toastTimer;
export function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}
