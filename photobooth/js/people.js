/* Satu "orang" di layar: frame kamera, mask (potongan badan), lapisan siap tempel,
   plus data gerakan (tangan nunjuk, bibir monyong). Dipakai buat kamu & pasangan. */
import { canvas, canFilter, smoothstep, clamp } from './util.js';

const dist = (a, b, ax) => Math.hypot((a.x - b.x) * ax, a.y - b.y);

export class Person {
  constructor(slot) {
    this.slot = slot;
    this.frame = canvas(4, 3);
    this.mask = canvas(4, 3);
    this.mctx = this.mask.getContext('2d', { willReadFrequently: true });
    this.alpha = null;   // Uint8Array alpha mask buat cek "kena badan"
    this.mw = 0;
    this.mh = 0;
    this.layer = canvas(4, 3);
    this.lctx = this.layer.getContext('2d');
    this.ready = false;
    this.g = [];         // tangan yang lagi nunjuk
    this.f = null;       // data wajah
    this.seen = 0;
  }

  get fw() { return this.frame.width; }
  get fh() { return this.frame.height; }

  /* mask dari AI lokal (Float32 peluang orang) */
  maskFromFloat(arr, mw, mh, sens) {
    if (this.mask.width !== mw || this.mask.height !== mh) {
      this.mask.width = mw;
      this.mask.height = mh;
      this.img = null;
    }
    if (!this.img) this.img = this.mctx.createImageData(mw, mh);
    if (!this.alpha || this.alpha.length !== mw * mh) this.alpha = new Uint8Array(mw * mh);
    const c = 0.3 + 0.4 * sens, lo = c - 0.12, hi = c + 0.12;
    const d = this.img.data;
    for (let i = 0, j = 0; i < arr.length; i++, j += 4) {
      const a = Math.round(smoothstep(lo, hi, arr[i]) * 255);
      d[j] = d[j + 1] = d[j + 2] = 255;
      d[j + 3] = a;
      this.alpha[i] = a;
    }
    this.mctx.putImageData(this.img, 0, 0);
    this.mw = mw;
    this.mh = mh;
  }

  /* mask dari video pasangan (abu-abu di separuh kanan video) */
  maskFromVideo(video, sx, sw, sh, mw) {
    const mh = Math.max(2, Math.round(mw * sh / sw));
    if (this.mask.width !== mw || this.mask.height !== mh) {
      this.mask.width = mw;
      this.mask.height = mh;
    }
    this.mctx.globalCompositeOperation = 'copy';
    this.mctx.drawImage(video, sx, 0, sw, sh, 0, 0, mw, mh);
    const img = this.mctx.getImageData(0, 0, mw, mh);
    const d = img.data;
    if (!this.alpha || this.alpha.length !== mw * mh) this.alpha = new Uint8Array(mw * mh);
    for (let i = 0, j = 0; j < d.length; i++, j += 4) {
      const a = d[j] < 16 ? 0 : d[j] > 240 ? 255 : d[j];
      d[j] = d[j + 1] = d[j + 2] = 255;
      d[j + 3] = a;
      this.alpha[i] = a;
    }
    this.mctx.putImageData(img, 0, 0);
    this.mw = mw;
    this.mh = mh;
  }

  /* tempel: mask × video, plus atur cahaya & warna ruangan */
  buildLayer(s, ambient) {
    const w = this.fw, h = this.fh;
    if (this.layer.width !== w || this.layer.height !== h) {
      this.layer.width = w;
      this.layer.height = h;
    }
    const g = this.lctx;
    g.save();
    g.globalCompositeOperation = 'copy';
    if (canFilter && s.soft > 0) g.filter = `blur(${(s.soft * w / 480).toFixed(1)}px)`;
    g.drawImage(this.mask, 0, 0, w, h);
    g.filter = 'none';
    g.globalCompositeOperation = 'source-in';
    if (canFilter) g.filter = `brightness(${(1 + s.bright).toFixed(3)}) contrast(${s.contrast.toFixed(3)})`;
    g.drawImage(this.frame, 0, 0, w, h);
    g.filter = 'none';
    g.globalCompositeOperation = 'source-atop';
    if (!canFilter && s.bright) {
      g.fillStyle = s.bright > 0 ? `rgba(255,255,255,${s.bright * 0.6})` : `rgba(0,0,0,${-s.bright * 0.6})`;
      g.fillRect(0, 0, w, h);
    }
    if (s.warm) {
      g.fillStyle = s.warm > 0 ? `rgba(255,150,70,${s.warm * 0.2})` : `rgba(80,150,255,${-s.warm * 0.2})`;
      g.fillRect(0, 0, w, h);
    }
    if (ambient) {
      g.fillStyle = ambient.color.replace('A', ambient.amount);
      g.fillRect(0, 0, w, h);
    }
    g.restore();
  }

  /* hitung gerakan dari landmark tangan & wajah (koordinat 0..1 frame asli) */
  readHands(list) {
    const ax = this.fw / this.fh;
    this.g = [];
    for (const L of list) {
      const w = L[0];
      const ext = (tip, pip) => dist(w, L[tip], ax) > dist(w, L[pip], ax) * 1.12;
      const fold = (tip, pip) => dist(w, L[tip], ax) < dist(w, L[pip], ax) * 1.05;
      const pointing = ext(8, 6) && fold(12, 10) && fold(16, 14) && fold(20, 18);
      if (!pointing) continue;
      let dx = (L[8].x - L[5].x) * ax, dy = L[8].y - L[5].y;
      const n = Math.hypot(dx, dy) || 1;
      this.g.push({ tx: L[8].x, ty: L[8].y, dx: dx / n, dy: dy / n });
    }
  }

  readFace(res) {
    if (!res) { this.f = null; return; }
    const L = res.lm;
    const P = (i) => L[i] || L[0];
    const avg = (a, b) => ({ x: (P(a).x + P(b).x) / 2, y: (P(a).y + P(b).y) / 2 });
    const lip = avg(13, 14);
    const eyeL = L.length > 473 ? P(468) : avg(33, 133);
    const eyeR = L.length > 473 ? P(473) : avg(362, 263);
    this.f = {
      pk: +res.pucker.toFixed(3),
      lx: lip.x, ly: lip.y,
      hx: P(168).x, hy: P(168).y,
      e1x: eyeL.x, e1y: eyeL.y, e2x: eyeR.x, e2y: eyeR.y,
      c1x: P(50).x, c1y: P(50).y, c2x: P(280).x, c2y: P(280).y,
      s: Math.abs(P(152).y - P(10).y),
    };
  }

  /* data yang dikirim ke HP pasangan (dibuletin biar kecil) */
  packed() {
    const r = (v) => Math.round(v * 1000) / 1000;
    return {
      g: this.g.map((h) => [r(h.tx), r(h.ty), r(h.dx), r(h.dy)]),
      f: this.f ? Object.fromEntries(Object.entries(this.f).map(([k, v]) => [k, r(v)])) : null,
      w: this.fw, h: this.fh,
    };
  }

  unpack(d) {
    this.g = (d.g || []).map(([tx, ty, dx, dy]) => ({ tx, ty, dx, dy }));
    this.f = d.f || null;
    this.seen = performance.now();
  }
}

/* ---------- posisi di panggung (satuan: tinggi panggung = 1, lebar = A) ---------- */

export function placeRect(p, s, cx, A) {
  const h = 1.02 * s.zoom;
  const w = h * (p.fw / p.fh);
  return {
    x: cx + s.x * A * 0.35 - w / 2,
    y: 1 - h + 0.05 + s.y * 0.4,
    w, h,
    mirror: !!s.mirror,
  };
}

export const toScene = (r, nx, ny) => ({ x: r.x + (r.mirror ? 1 - nx : nx) * r.w, y: r.y + ny * r.h });
export const dirToScene = (r, dx, dy) => ({ x: r.mirror ? -dx : dx, y: dy });

/* seberapa "badan" titik ini (0..1) buat orang p */
export function alphaAt(p, r, X, Y) {
  if (!p || !p.alpha) return 0;
  let nx = (X - r.x) / r.w;
  const ny = (Y - r.y) / r.h;
  if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return 0;
  if (r.mirror) nx = 1 - nx;
  const ix = clamp(Math.floor(nx * p.mw), 0, p.mw - 1);
  const iy = clamp(Math.floor(ny * p.mh), 0, p.mh - 1);
  return p.alpha[iy * p.mw + ix] / 255;
}
