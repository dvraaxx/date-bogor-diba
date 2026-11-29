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

/* hujan hati waktu tiket dicap */
export function hearts() {
  const cols = ['#C42F41', '#F49AAA', '#2F6B4C', '#FFF8F3'];
  const ps = Array.from({ length: 70 }, () => ({
    x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.6,
    s: 7 + Math.random() * 9, v: 2 + Math.random() * 3, r: Math.random() * 6,
    c: cols[Math.floor(Math.random() * cols.length)],
  }));
  animate(ps, (p, t) => {
    p.y += p.v; p.x += Math.sin(t / 400 + p.r) * 0.8;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(p.r + t / 600) * 0.4);
    ctx.scale(p.s / 10, p.s / 10);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.bezierCurveTo(0, 0, -5, -2, -5, 1);
    ctx.bezierCurveTo(-5, 4, 0, 7, 0, 9);
    ctx.bezierCurveTo(0, 7, 5, 4, 5, 1);
    ctx.bezierCurveTo(5, -2, 0, 0, 0, 3);
    ctx.fill();
    ctx.restore();
  }, 3200);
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
    ctx.strokeStyle = 'rgba(62,20,36,.35)';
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
