/* Latar virtual, digambar langsung pakai kode (nggak pakai file foto).
   Tiap latar punya warna "cahaya ruangan" yang ikut mewarnai badan kalian biar nyatu. */
import { canvas, seeded } from './util.js';

function vignette(g, w, h, a = 0.28) {
  const r = g.createRadialGradient(w / 2, h * 0.45, h * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.6);
  r.addColorStop(0, 'rgba(0,0,0,0)');
  r.addColorStop(1, `rgba(30,15,5,${a})`);
  g.fillStyle = r;
  g.fillRect(0, 0, w, h);
}

function glow(g, x, y, r, color, a = 1) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color.replace('A', a));
  gr.addColorStop(1, color.replace('A', 0));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function heartPath(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.45, y - s, x, y - s * 0.45);
  g.bezierCurveTo(x + s * 0.45, y - s, x + s, y - s * 0.3, x, y + s * 0.35);
  g.closePath();
}

function fairyLights(g, w, h, y0, sag, n, rnd) {
  g.strokeStyle = 'rgba(70,50,35,.55)';
  g.lineWidth = Math.max(1, w * 0.0015);
  g.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const x = -w * 0.02 + t * w * 1.04;
    const y = y0 + Math.sin(t * Math.PI * 2) * sag * 0.25 + Math.sin(t * Math.PI) * sag;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = -w * 0.02 + t * w * 1.04;
    const y = y0 + Math.sin(t * Math.PI * 2) * sag * 0.25 + Math.sin(t * Math.PI) * sag + w * 0.006;
    glow(g, x, y, w * 0.03, 'rgba(255,200,110,A)', 0.35 + rnd() * 0.15);
    glow(g, x, y, w * 0.006, 'rgba(255,248,220,A)', 1);
  }
  g.restore();
}

const PAINT = {
  kamar(g, w, h) {
    const rnd = seeded(7);
    const u = w / 100, v = h / 100;
    let gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#F3D5BC');
    gr.addColorStop(1, '#EBC6A8');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // panel bawah (wainscoting)
    const wy = v * 60;
    g.fillStyle = '#7F9B82';
    g.fillRect(0, wy, w, h - wy);
    g.fillStyle = '#9DB39E';
    g.fillRect(0, wy - v * 1.6, w, v * 1.6);
    g.strokeStyle = 'rgba(60,85,65,.35)';
    g.lineWidth = u * 0.25;
    for (let x = u * 2; x < w; x += u * 3.2) {
      g.beginPath(); g.moveTo(x, wy + v * 1); g.lineTo(x, h - v * 7); g.stroke();
    }
    // lantai kayu
    g.fillStyle = '#B17D55';
    g.fillRect(0, h - v * 7, w, v * 7);
    g.strokeStyle = 'rgba(80,45,20,.3)';
    for (let x = 0; x < w; x += u * 9) { g.beginPath(); g.moveTo(x, h - v * 7); g.lineTo(x + u * 2, h); g.stroke(); }
    // jendela + tirai
    const wx = u * 74, wW = u * 20, wy0 = v * 14, wH = v * 40;
    g.fillStyle = '#FFF7EC';
    g.fillRect(wx - u * 1, wy0 - v * 1.2, wW + u * 2, wH + v * 2.4);
    gr = g.createLinearGradient(0, wy0, 0, wy0 + wH);
    gr.addColorStop(0, '#FFF6DE');
    gr.addColorStop(1, '#FCE2B8');
    g.fillStyle = gr;
    g.fillRect(wx, wy0, wW, wH);
    g.fillStyle = '#FFF7EC';
    g.fillRect(wx + wW / 2 - u * 0.5, wy0, u, wH);
    g.fillRect(wx, wy0 + wH / 2 - v * 0.6, wW, v * 1.2);
    // sinar dari jendela
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(255,220,160,.10)';
    g.beginPath();
    g.moveTo(wx, wy0); g.lineTo(wx + wW, wy0); g.lineTo(wx + wW - u * 8, h); g.lineTo(wx - u * 22, h); g.closePath();
    g.fill();
    g.restore();
    const curtain = (x0, dir) => {
      const cw = u * 7;
      gr = g.createLinearGradient(x0, 0, x0 + cw * dir, 0);
      gr.addColorStop(0, '#E7A79C');
      gr.addColorStop(1, '#D98D82');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x0, v * 9);
      g.lineTo(x0 + cw * dir, v * 9);
      g.quadraticCurveTo(x0 + cw * 0.4 * dir, v * 40, x0 + cw * 0.9 * dir, wy - v * 2);
      g.lineTo(x0, wy - v * 2);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(150,70,60,.25)';
      g.lineWidth = u * 0.3;
      for (let k = 1; k < 4; k++) {
        g.beginPath(); g.moveTo(x0 + cw * k / 4.5 * dir, v * 10); g.lineTo(x0 + cw * k / 4 * dir * 0.8, wy - v * 3); g.stroke();
      }
    };
    curtain(wx - u * 1, -1);
    curtain(wx + wW + u * 1, 1);
    g.fillStyle = '#8C6A4F';
    g.fillRect(wx - u * 9, v * 8, wW + u * 18, v * 0.9);
    // bingkai love
    const fx = u * 9, fy = v * 17, fw = u * 11, fh = v * 19;
    g.fillStyle = 'rgba(60,30,10,.18)';
    g.fillRect(fx + u * 0.6, fy + v * 1, fw, fh);
    g.fillStyle = '#B98858';
    g.fillRect(fx, fy, fw, fh);
    g.fillStyle = '#FBF2E6';
    g.fillRect(fx + u * 1, fy + v * 1.3, fw - u * 2, fh - v * 2.6);
    g.fillStyle = '#C9524A';
    heartPath(g, fx + fw / 2, fy + fh / 2 + v * 1, u * 3);
    g.fill();
    // tanaman
    const px = u * 6, py = wy - v * 2;
    g.fillStyle = '#5E7A5F';
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (rnd() - 0.5) * 2.2;
      const L = v * (9 + rnd() * 10);
      g.save();
      g.translate(px, py);
      g.rotate(a + Math.PI / 2);
      g.beginPath();
      g.ellipse(0, -L / 2, u * 1.2, L / 2, 0, 0, Math.PI * 2);
      g.fillStyle = i % 2 ? '#5E7A5F' : '#6F8F6A';
      g.fill();
      g.restore();
    }
    g.fillStyle = '#C47A58';
    g.beginPath();
    g.moveTo(px - u * 3.2, py); g.lineTo(px + u * 3.2, py); g.lineTo(px + u * 2.5, py + v * 8); g.lineTo(px - u * 2.5, py + v * 8); g.closePath();
    g.fill();
    fairyLights(g, w, h, v * 4, v * 6, 16, rnd);
    vignette(g, w, h, 0.22);
  },

  kafe(g, w, h) {
    const rnd = seeded(11);
    const u = w / 100, v = h / 100;
    let gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#3F5B48');
    gr.addColorStop(1, '#2F4637');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // rak
    for (const sy of [v * 30, v * 48]) {
      g.fillStyle = '#9B7048';
      g.fillRect(u * 4, sy, u * 30, v * 1.6);
      for (let i = 0; i < 6; i++) {
        const cx = u * 7 + i * u * 4.6, ch = v * (4 + rnd() * 3);
        g.fillStyle = ['#F5EFE6', '#D9A59A', '#B5655B', '#E9D3B4'][i % 4];
        g.beginPath();
        g.roundRect(cx - u * 1.4, sy - ch, u * 2.8, ch, u * 0.5);
        g.fill();
      }
    }
    // papan menu
    g.fillStyle = '#7A5634';
    g.fillRect(u * 62, v * 14, u * 30, v * 34);
    g.fillStyle = '#23302A';
    g.fillRect(u * 63, v * 15.5, u * 28, v * 31);
    g.fillStyle = 'rgba(255,248,235,.85)';
    g.font = `700 ${u * 3}px "Dancing Script", cursive`;
    g.textAlign = 'center';
    g.fillText('Menu Berdua', u * 77, v * 23);
    g.font = `600 ${u * 1.6}px Quicksand, sans-serif`;
    ['Matcha latte .... 2', 'Coklat panas .... 2', 'Kangen ........ ∞', 'Ketemu ... 20.12'].forEach((t, i) => g.fillText(t, u * 77, v * (30 + i * 4.2)));
    // meja bar
    g.fillStyle = '#A97A4E';
    g.fillRect(0, v * 80, w, v * 3);
    g.fillStyle = '#7D5634';
    g.fillRect(0, v * 83, w, v * 17);
    // lampu gantung
    g.save();
    for (const lx of [u * 22, u * 50, u * 78]) {
      g.strokeStyle = 'rgba(20,20,20,.6)';
      g.lineWidth = u * 0.2;
      g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, v * 9); g.stroke();
      g.globalCompositeOperation = 'lighter';
      glow(g, lx, v * 13, u * 16, 'rgba(255,190,110,A)', 0.28);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#D8B26E';
      g.beginPath(); g.moveTo(lx - u * 3.2, v * 13); g.lineTo(lx + u * 3.2, v * 13); g.lineTo(lx + u * 1.2, v * 9); g.lineTo(lx - u * 1.2, v * 9); g.closePath(); g.fill();
      glow(g, lx, v * 13.4, u * 1.8, 'rgba(255,245,210,A)', 1);
    }
    g.restore();
    vignette(g, w, h, 0.35);
  },

  pantai(g, w, h) {
    const rnd = seeded(5);
    const u = w / 100, v = h / 100;
    const hz = v * 58;
    let gr = g.createLinearGradient(0, 0, 0, hz);
    gr.addColorStop(0, '#5B4D8C');
    gr.addColorStop(0.45, '#C9739A');
    gr.addColorStop(0.8, '#F49E7C');
    gr.addColorStop(1, '#FFC98A');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, hz);
    g.save();
    g.globalCompositeOperation = 'lighter';
    glow(g, w * 0.5, hz, u * 30, 'rgba(255,190,120,A)', 0.5);
    g.restore();
    g.fillStyle = '#FFE3A8';
    g.beginPath(); g.arc(w * 0.5, hz, u * 7, Math.PI, 0); g.fill();
    gr = g.createLinearGradient(0, hz, 0, v * 82);
    gr.addColorStop(0, '#7C6AA6');
    gr.addColorStop(1, '#3D3F78');
    g.fillStyle = gr;
    g.fillRect(0, hz, w, v * 24);
    g.fillStyle = 'rgba(255,214,150,.55)';
    for (let i = 0; i < 26; i++) {
      const y = hz + v * 1 + i * v * 0.9;
      const ww = u * (14 - i * 0.35) * (0.6 + rnd() * 0.6);
      g.fillRect(w * 0.5 - ww / 2 + (rnd() - 0.5) * u * 3, y, ww, v * 0.3);
    }
    gr = g.createLinearGradient(0, v * 82, 0, h);
    gr.addColorStop(0, '#E9BF92');
    gr.addColorStop(1, '#D9A77A');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, v * 84); g.quadraticCurveTo(w * 0.5, v * 79, w, v * 84); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(50,35,60,.7)';
    g.lineWidth = u * 0.3;
    for (const [bx, by, s] of [[18, 18, 1.4], [24, 14, 1], [74, 22, 1.2], [80, 26, 0.9]]) {
      g.beginPath();
      g.moveTo(u * bx - u * s, v * by - v * s * 0.6);
      g.quadraticCurveTo(u * bx - u * s * 0.4, v * by - v * s * 0.9, u * bx, v * by);
      g.quadraticCurveTo(u * bx + u * s * 0.4, v * by - v * s * 0.9, u * bx + u * s, v * by - v * s * 0.6);
      g.stroke();
    }
    vignette(g, w, h, 0.25);
  },

  malam(g, w, h) {
    const rnd = seeded(29);
    const u = w / 100, v = h / 100;
    let gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0E1636');
    gr.addColorStop(0.55, '#2A2C5C');
    gr.addColorStop(0.8, '#5B4775');
    gr.addColorStop(1, '#3A2D52');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const x = rnd() * w, y = rnd() * h * 0.62, r = rnd() * u * 0.22 + u * 0.05;
      g.fillStyle = `rgba(255,250,235,${0.35 + rnd() * 0.65})`;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.save();
    g.globalCompositeOperation = 'lighter';
    glow(g, u * 80, v * 16, u * 10, 'rgba(255,240,200,A)', 0.35);
    g.restore();
    g.fillStyle = '#FFF4D6';
    g.beginPath(); g.arc(u * 80, v * 16, u * 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#26294F';
    g.beginPath(); g.arc(u * 81.8, v * 14.6, u * 3.6, 0, Math.PI * 2); g.fill();
    // Gunung Salak (dua puncak)
    g.fillStyle = '#1B2145';
    g.beginPath();
    g.moveTo(0, v * 74);
    g.bezierCurveTo(u * 14, v * 66, u * 24, v * 50, u * 34, v * 44);
    g.bezierCurveTo(u * 38, v * 42, u * 41, v * 47, u * 44, v * 46);
    g.bezierCurveTo(u * 48, v * 42, u * 52, v * 40, u * 56, v * 45);
    g.bezierCurveTo(u * 68, v * 56, u * 84, v * 66, w, v * 70);
    g.lineTo(w, h); g.lineTo(0, h); g.closePath();
    g.fill();
    // lampu kota
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) {
      const x = rnd() * w, y = v * (78 + rnd() * 20);
      glow(g, x, y, u * (0.4 + rnd() * 0.6), rnd() < 0.7 ? 'rgba(255,200,120,A)' : 'rgba(255,240,220,A)', 0.8);
    }
    g.restore();
    g.fillStyle = 'rgba(255,245,225,.75)';
    g.font = `700 ${u * 2.2}px "Dancing Script", cursive`;
    g.textAlign = 'right';
    g.fillText('Bogor, malam ini', w - u * 3, h - v * 3);
    vignette(g, w, h, 0.3);
  },

  studio(g, w, h) {
    const r = g.createRadialGradient(w / 2, h * 0.42, h * 0.05, w / 2, h * 0.5, Math.hypot(w, h) * 0.6);
    r.addColorStop(0, '#FCF5EC');
    r.addColorStop(0.6, '#F0E2D0');
    r.addColorStop(1, '#D9C2A7');
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
    const f = g.createLinearGradient(0, h * 0.78, 0, h);
    f.addColorStop(0, 'rgba(200,170,140,0)');
    f.addColorStop(1, 'rgba(180,145,110,.35)');
    g.fillStyle = f;
    g.fillRect(0, h * 0.78, w, h * 0.22);
  },
};

export const BACKGROUNDS = [
  { id: 'kamar', name: 'Kamar hangat', ambient: 'rgba(255,165,100,A)', amount: 0.14 },
  { id: 'kafe', name: 'Kafe sore', ambient: 'rgba(255,175,90,A)', amount: 0.16 },
  { id: 'pantai', name: 'Senja pantai', ambient: 'rgba(255,130,120,A)', amount: 0.16 },
  { id: 'malam', name: 'Malam di Bogor', ambient: 'rgba(110,120,220,A)', amount: 0.18 },
  { id: 'studio', name: 'Studio krem', ambient: 'rgba(255,230,200,A)', amount: 0.06 },
];

export const bgInfo = (id) => BACKGROUNDS.find((b) => b.id === id) || BACKGROUNDS[0];

const cache = new Map();
export function bgCanvas(id, w, h) {
  const key = `${id}:${w}x${h}`;
  if (!cache.has(key)) {
    const c = canvas(w, h);
    (PAINT[id] || PAINT.kamar)(c.getContext('2d'), w, h);
    cache.set(key, c);
  }
  return cache.get(key);
}

export { heartPath };

// font tulisan di latar baru kepakai setelah font-nya selesai dimuat
export const clearBgCache = () => cache.clear();
