/* Nyusun panggung: latar → orang di belakang → orang di depan → efek. */
import { bgCanvas, bgInfo } from './backgrounds.js';
import { placeRect } from './people.js';
import * as fx from './effects.js';

/* posisi tiap orang. Kalau sendiri di tengah, kalau berdua kiri-kanan sesuai urutan */
export function layout(people, cfg, A) {
  const order = cfg.order.map((slot) => people.find((p) => p.slot === slot)).filter(Boolean);
  const centers = order.length === 1 ? [A / 2] : [A * 0.31, A * 0.69];
  const rects = {};
  order.forEach((p, i) => { rects[p.slot] = placeRect(p, cfg.people[p.slot], centers[i], A); });
  // yang "di depan" digambar terakhir
  const drawOrder = [...order].sort((a, b) => (a.slot === cfg.front) - (b.slot === cfg.front));
  return { rects, drawOrder };
}

export function ambientFor(cfg) {
  if (!cfg.light) return null;
  const b = bgInfo(cfg.bg);
  return { color: b.ambient, amount: b.amount };
}

/* gambar ke kanvas W×H. photo=true: pakai bayangan halus (lebih berat, cuma buat foto) */
export function render(g, W, H, people, cfg, now, { photo = false } = {}) {
  const A = W / H;
  const ready = people.filter((p) => p.ready);
  const { rects, drawOrder } = layout(ready, cfg, A);
  g.drawImage(bgCanvas(cfg.bg, W, H), 0, 0);
  for (const p of drawOrder) {
    const r = rects[p.slot];
    const x = r.x * H, y = r.y * H, w = r.w * H, h = r.h * H;
    if (cfg.light) {
      // bayangan lantai
      const fx0 = x + w / 2, fy0 = Math.min(H, y + h) - H * 0.015;
      const gr = g.createRadialGradient(fx0, fy0, 0, fx0, fy0, w * 0.4);
      gr.addColorStop(0, 'rgba(40,20,10,.28)');
      gr.addColorStop(1, 'rgba(40,20,10,0)');
      g.fillStyle = gr;
      g.save();
      g.translate(fx0, fy0);
      g.scale(1, 0.18);
      g.beginPath(); g.arc(0, 0, w * 0.4, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.save();
    if (photo && cfg.light) {
      g.shadowColor = 'rgba(40,20,10,.35)';
      g.shadowBlur = H * 0.03;
      g.shadowOffsetY = H * 0.012;
    }
    if (r.mirror) {
      g.translate(x + w, y);
      g.scale(-1, 1);
      g.drawImage(p.layer, 0, 0, w, h);
    } else {
      g.drawImage(p.layer, x, y, w, h);
    }
    g.restore();
  }
  fx.draw(g, H, { people: ready, rects, cfg }, now);
  return { rects, A };
}
