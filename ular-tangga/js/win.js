/* Konfeti kecil pas ada yang menang */
import { reduceMotion } from './util.js';

const COLORS = ['#3EE6E0', '#FF4FA3', '#FFC857', '#8B6CFF', '#EEF0FF', '#9AF6F2'];
let raf = 0;

export function confetti(canvas) {
  cancelAnimationFrame(raf);
  if (reduceMotion()) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.width = innerWidth * dpr;
  const h = canvas.height = innerHeight * dpr;
  const g = canvas.getContext('2d');
  const bits = Array.from({ length: 140 }, () => ({
    x: Math.random() * w,
    y: -Math.random() * h * 0.6,
    s: (5 + Math.random() * 7) * dpr,
    vy: (2 + Math.random() * 3) * dpr,
    vx: (Math.random() - 0.5) * 2 * dpr,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.2,
    c: COLORS[Math.floor(Math.random() * COLORS.length)],
    heart: Math.random() < 0.25,
  }));
  const end = performance.now() + 4200;
  const tick = (now) => {
    g.clearRect(0, 0, w, h);
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.r += b.vr;
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.r);
      g.fillStyle = b.c;
      if (b.heart) {
        const s = b.s * 0.9;
        g.beginPath();
        g.moveTo(0, s * 0.35);
        g.bezierCurveTo(-s, -s * 0.3, -s * 0.4, -s, 0, -s * 0.45);
        g.bezierCurveTo(s * 0.4, -s, s, -s * 0.3, 0, s * 0.35);
        g.fill();
      } else {
        g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
      }
      g.restore();
    }
    if (now < end) raf = requestAnimationFrame(tick);
    else g.clearRect(0, 0, w, h);
  };
  raf = requestAnimationFrame(tick);
}
