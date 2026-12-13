export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/* angka acak yang bisa diulang (biar gambar latar selalu sama) */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const randCode = (n = 6) => {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const a = new Uint32Array(n);
  crypto.getRandomValues(a);
  return [...a].map((v) => A[v % A.length]).join('');
};

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/* ctx.filter belum didukung di semua browser (Safari). Dicek sekali. */
export const canFilter = (() => {
  try {
    const c = document.createElement('canvas').getContext('2d');
    c.filter = 'blur(2px)';
    return c.filter === 'blur(2px)';
  } catch (e) {
    return false;
  }
})();

let toastTimer = null;
export function toast(text, ms = 2600) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

export function buzz(p) {
  try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* abaikan */ }
}

export const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('photoboothLDR.' + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('photoboothLDR.' + k, JSON.stringify(v)); } catch (e) { /* abaikan */ } },
  del(k) { try { localStorage.removeItem('photoboothLDR.' + k); } catch (e) { /* abaikan */ } },
};
