/* Efek: petir dari jari telunjuk, love dari bibir monyong, percikan, pipi merah.
   Semua posisi disimpan dalam satuan panggung (tinggi = 1), jadi bisa digambar
   di layar maupun di foto yang ukurannya beda. */
import { toScene, dirToScene, alphaAt } from './people.js';
import { heartPath } from './backgrounds.js';

const bolts = new Map();      // `${slot}:${i}` -> { pts, next, tip, end, hit, seen }
const hearts = [];
const sparks = [];
const blush = {};             // slot -> waktu terakhir kena love
const kissState = {};         // slot -> { on, counted, nextSpawn }
export const counters = { bolt: [0, 0], kiss: [0, 0] };

const rnd = (a, b) => a + Math.random() * (b - a);

function makeBolt(x1, y1, x2, y2) {
  let pts = [[x1, y1], [x2, y2]];
  let disp = Math.hypot(x2 - x1, y2 - y1) * 0.16;
  for (let k = 0; k < 6; k++) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      const nx = -(by - ay), ny = bx - ax;
      const n = Math.hypot(nx, ny) || 1;
      const o = (Math.random() - 0.5) * disp;
      out.push([mx + (nx / n) * o, my + (ny / n) * o], pts[i + 1]);
    }
    pts = out;
    disp *= 0.55;
  }
  // cabang kecil
  const branches = [];
  for (let b = 0; b < 2; b++) {
    const i = Math.floor(rnd(0.25, 0.75) * pts.length);
    const [sx, sy] = pts[i];
    const ang = Math.atan2(y2 - y1, x2 - x1) + rnd(-0.9, 0.9);
    const len = Math.hypot(x2 - x1, y2 - y1) * rnd(0.12, 0.25);
    const br = [[sx, sy]];
    let cx = sx, cy = sy;
    for (let s = 0; s < 6; s++) {
      cx += Math.cos(ang) * len / 6 + rnd(-0.008, 0.008);
      cy += Math.sin(ang) * len / 6 + rnd(-0.008, 0.008);
      br.push([cx, cy]);
    }
    branches.push(br);
  }
  return { pts, branches };
}

const ease = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/* dipanggil tiap frame: hitung petir & love dari data gerakan */
export function step(dt, now, scene) {
  const { people, rects, cfg, A } = scene;
  if (!cfg.fx) { bolts.clear(); hearts.length = 0; return; }
  const other = (p) => people.find((q) => q !== p) || null;

  for (const p of people) {
    const r = rects[p.slot];
    const q = other(p), rq = q ? rects[q.slot] : null;

    // ---- petir ----
    p.g.forEach((h, i) => {
      const key = `${p.slot}:${i}`;
      const tip = toScene(r, h.tx, h.ty);
      const d = dirToScene(r, h.dx, h.dy);
      let end = null, hit = false;
      for (let t = 0.03; t < 2.2; t += 0.008) {
        const x = tip.x + d.x * t, y = tip.y + d.y * t;
        if (q && alphaAt(q, rq, x, y) > 0.5) { end = { x: x + d.x * 0.015, y: y + d.y * 0.015 }; hit = true; break; }
        if (x < 0 || x > A || y < 0 || y > 1) { end = { x, y }; break; }
      }
      if (!end) end = { x: tip.x + d.x * 2.2, y: tip.y + d.y * 2.2 };
      let b = bolts.get(key);
      if (!b) { b = { tip, end, next: 0, hit: false }; bolts.set(key, b); }
      b.tip = ease(b.tip, tip, 0.6);
      b.end = ease(b.end, end, 0.5);
      b.seen = now;
      if (now > b.next) {
        Object.assign(b, makeBolt(b.tip.x, b.tip.y, b.end.x, b.end.y));
        b.next = now + 55;
      }
      if (hit && !b.hit) {
        counters.bolt[p.slot]++;
        for (let s = 0; s < 18; s++) spawnSpark(end.x, end.y, 1.2);
      }
      if (hit && Math.random() < 0.6) spawnSpark(end.x, end.y, 0.6);
      b.hit = hit;
    });

    // ---- love ----
    const ks = kissState[p.slot] || (kissState[p.slot] = { on: false, counted: false, next: 0 });
    const thr = cfg.people[p.slot] ? cfg.people[p.slot].kiss : 0.5;
    const puck = !!(p.f && p.f.pk >= thr);
    if (puck && !ks.on) { ks.counted = false; ks.next = 0; }
    ks.on = puck;
    if (puck && now > ks.next) {
      ks.next = now + 140;
      const from = toScene(r, p.f.lx, p.f.ly);
      let to, target = null;
      if (q) {
        target = q.slot;
        to = q.f ? toScene(rq, q.f.hx, q.f.hy) : { x: rq.x + rq.w / 2, y: rq.y + rq.h * 0.3 };
      } else {
        to = { x: from.x + rnd(-0.15, 0.15), y: from.y - 0.6 };
      }
      hearts.push({
        from, to, target, by: p.slot,
        t: 0, dur: rnd(0.9, 1.25),
        lift: rnd(0.08, 0.2), wob: rnd(0, Math.PI * 2),
        s: rnd(0.022, 0.04), rot: rnd(-0.4, 0.4),
      });
    }
  }

  // umur petir
  for (const [k, b] of bolts) if (now - b.seen > 160) bolts.delete(k);

  // gerak love
  for (let i = hearts.length - 1; i >= 0; i--) {
    const h = hearts[i];
    h.t += dt / h.dur;
    if (h.t >= 1) {
      if (h.target != null) {
        blush[h.target] = now;
        const ks = kissState[h.by];
        if (ks && !ks.counted) { counters.kiss[h.by]++; ks.counted = true; }
        for (let s = 0; s < 6; s++) sparks.push({ x: h.to.x, y: h.to.y, vx: rnd(-0.25, 0.25), vy: rnd(-0.35, 0.05), life: 0, max: rnd(0.4, 0.8), heart: true, s: h.s * 0.45 });
      }
      hearts.splice(i, 1);
    }
  }

  // percikan
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += (s.heart ? 0.2 : 0.6) * dt;
    if (s.life > s.max) sparks.splice(i, 1);
  }
  if (sparks.length > 300) sparks.splice(0, sparks.length - 300);
  if (hearts.length > 120) hearts.splice(0, hearts.length - 120);
}

function spawnSpark(x, y, power) {
  const a = rnd(0, Math.PI * 2), v = rnd(0.15, 0.6) * power;
  sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.25, 0.6), heart: false, s: rnd(0.003, 0.007) });
}

function heartPos(h) {
  const t = h.t;
  const e = 1 - (1 - t) * (1 - t);
  const x = h.from.x + (h.to.x - h.from.x) * e + Math.sin(t * 9 + h.wob) * 0.015;
  const y = h.from.y + (h.to.y - h.from.y) * e - Math.sin(t * Math.PI) * h.lift;
  return { x, y };
}

function drawHeart(g, x, y, s, alpha, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.globalAlpha = alpha;
  const gr = g.createLinearGradient(0, -s, 0, s);
  gr.addColorStop(0, '#FF8FA8');
  gr.addColorStop(1, '#E2365B');
  g.fillStyle = gr;
  heartPath(g, 0, 0, s);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.beginPath();
  g.ellipse(-s * 0.38, -s * 0.42, s * 0.16, s * 0.1, -0.6, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/* gambar semua efek. k = tinggi kanvas dalam piksel */
export function draw(g, k, scene, now) {
  const { people, rects, cfg } = scene;
  if (!cfg.fx) return;

  // pipi merah & mata love
  for (const p of people) {
    if (!p.f) continue;
    const r = rects[p.slot];
    const fs = p.f.s * r.h;
    const since = now - (blush[p.slot] || -1e9);
    if (since < 1800) {
      const a = 0.55 * (1 - since / 1800);
      for (const [cx, cy] of [[p.f.c1x, p.f.c1y], [p.f.c2x, p.f.c2y]]) {
        const c = toScene(r, cx, cy);
        const rad = fs * 0.2 * k;
        const gr = g.createRadialGradient(c.x * k, c.y * k, 0, c.x * k, c.y * k, rad);
        gr.addColorStop(0, `rgba(255,95,125,${a})`);
        gr.addColorStop(1, 'rgba(255,95,125,0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(c.x * k, c.y * k, rad, 0, Math.PI * 2); g.fill();
      }
    }
    const thr = cfg.people[p.slot] ? cfg.people[p.slot].kiss : 0.5;
    if (p.f.pk >= thr) {
      const pulse = 1 + Math.sin(now / 120) * 0.08;
      for (const [ex, ey] of [[p.f.e1x, p.f.e1y], [p.f.e2x, p.f.e2y]]) {
        const e = toScene(r, ex, ey);
        drawHeart(g, e.x * k, e.y * k + fs * 0.02 * k, fs * 0.11 * k * pulse, 0.95);
      }
    }
  }

  // petir (biru dengan inti putih, kelihatan di latar terang maupun gelap)
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const b of bolts.values()) {
    if (!b.pts) continue;
    const line = (pts) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)));
      g.stroke();
    };
    g.shadowColor = 'rgba(70,110,255,.9)';
    g.shadowBlur = 0.02 * k;
    for (const [w, c] of [[0.022, 'rgba(70,110,255,.22)'], [0.011, 'rgba(90,140,255,.55)'], [0.0055, 'rgba(170,205,255,.95)'], [0.0024, '#fff']]) {
      g.lineWidth = w * k;
      g.strokeStyle = c;
      line(b.pts);
      g.lineWidth = w * k * 0.55;
      b.branches.forEach(line);
    }
    g.shadowBlur = 0;
    const orb = g.createRadialGradient(b.tip.x * k, b.tip.y * k, 0, b.tip.x * k, b.tip.y * k, 0.035 * k);
    orb.addColorStop(0, 'rgba(255,255,255,.95)');
    orb.addColorStop(0.35, 'rgba(120,165,255,.7)');
    orb.addColorStop(1, 'rgba(70,110,255,0)');
    g.fillStyle = orb;
    g.beginPath(); g.arc(b.tip.x * k, b.tip.y * k, 0.035 * k, 0, Math.PI * 2); g.fill();
  }
  for (const s of sparks) {
    if (s.heart) continue;
    const a = 1 - s.life / s.max;
    g.fillStyle = `rgba(150,190,255,${a})`;
    g.beginPath(); g.arc(s.x * k, s.y * k, s.s * k * 1.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.beginPath(); g.arc(s.x * k, s.y * k, s.s * k * 0.6, 0, Math.PI * 2); g.fill();
  }
  g.restore();

  // love terbang
  for (const h of hearts) {
    const p = heartPos(h);
    const a = h.t < 0.1 ? h.t / 0.1 : h.target == null && h.t > 0.6 ? (1 - h.t) / 0.4 : 1;
    drawHeart(g, p.x * k, p.y * k, h.s * k * (0.7 + h.t * 0.5), a, h.rot + Math.sin(h.t * 6 + h.wob) * 0.25);
  }
  for (const s of sparks) {
    if (!s.heart) continue;
    drawHeart(g, s.x * k, s.y * k, s.s * k, 1 - s.life / s.max);
  }
}

export function resetCounters() {
  counters.bolt = [0, 0];
  counters.kiss = [0, 0];
}
