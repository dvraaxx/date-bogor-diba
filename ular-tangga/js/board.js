/* Papan 10x10: kotak 1 di kiri bawah, zig-zag ke atas sampai 100 di kiri atas.
   Ular & tangga digambar pakai SVG di atas kotak-kotaknya (koordinat 0–100). */
import { $, $$ } from './util.js';
import { ladders, snakes, together, pattern, anniversaryTile } from './config.js';

export function cellPos(n) {
  const r = Math.floor((n - 1) / 10);
  const i = (n - 1) % 10;
  return { col: r % 2 === 0 ? i : 9 - i, row: 9 - r };
}

const center = (n) => {
  const { col, row } = cellPos(n);
  return { x: col * 10 + 5, y: row * 10 + 5 };
};

/* bentuk lengkung ular (kurva bezier) */
function snakeCurve(head, tail, i) {
  const a = center(head), b = center(tail);
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const amp = Math.min(6.5, 2.6 + len * 0.1) * (i % 2 ? 1 : -1);
  const c1 = { x: a.x + dx * 0.3 + nx * amp, y: a.y + dy * 0.3 + ny * amp };
  const c2 = { x: a.x + dx * 0.7 - nx * amp, y: a.y + dy * 0.7 - ny * amp };
  return { a, c1, c2, b };
}

function bezier({ a, c1, c2, b }, t) {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
    y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
  };
}

/* kotak yang ketiban gambar ular/tangga: dikosongin biar papannya nggak ramai */
const covered = (() => {
  const pts = [];
  for (const [a, b] of Object.entries(ladders)) {
    const p = center(+a), q = center(b);
    for (let t = 0; t <= 1; t += 0.04) pts.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  }
  Object.entries(snakes).forEach(([h, tl], i) => {
    const c = snakeCurve(+h, tl, i);
    for (let t = 0; t <= 1; t += 0.03) pts.push(bezier(c, t));
  });
  const set = new Set();
  for (let n = 2; n < 100; n++) {
    const c = center(n);
    if (pts.some((p) => Math.hypot(p.x - c.x, p.y - c.y) < 4.8)) set.add(n);
  }
  return set;
})();

/* jenis tiap kotak: T (truth), D (dare), B (berdua), ladder, snake, atau kosong */
export const typeOf = (() => {
  const busy = new Set([1, 100]);
  for (const [a, b] of Object.entries(ladders)) { busy.add(+a); busy.add(b); }
  for (const [a, b] of Object.entries(snakes)) { busy.add(+a); busy.add(b); }
  const map = { 1: 'start', 100: 'finish' };
  let k = 0;
  for (let n = 2; n < 100; n++) {
    if (ladders[n]) map[n] = 'ladder';
    else if (snakes[n]) map[n] = 'snake';
    else if (together.includes(n)) map[n] = 'B';
    else if (busy.has(n) || covered.has(n)) map[n] = '';
    else map[n] = pattern[k++ % pattern.length];
  }
  return map;
})();

const BADGE = {
  T: '<span class="badge bt"><b>T</b><i>Truth</i></span>',
  D: '<span class="badge bd"><b>D</b><i>Dare</i></span>',
  B: '<span class="badge bb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>',
};

const TYPE_LABEL = { T: 'truth', D: 'dare', B: 'berdua', ladder: 'ada tangga', snake: 'ada ular', start: 'mulai', finish: 'finish', '': 'kosong' };

function cellsHTML() {
  let html = '';
  for (let n = 1; n <= 100; n++) {
    const { col, row } = cellPos(n);
    const t = typeOf[n];
    const shade = (row * 2 + col) % 4;
    let inner = `<span class="num">${n}</span>`;
    if (t === 'start') inner += '<span class="label">Mulai</span>';
    else if (t === 'finish') inner += '<span class="label fin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18h16l1-10-5 4-4-7-4 7-5-4z"/></svg>Finish</span>';
    else if (BADGE[t]) inner += BADGE[t];
    if (n === anniversaryTile) inner += '<span class="anniv">29·08</span>';
    html += `<div class="cell s${shade}${t === 'start' || t === 'finish' ? ' ' + t : ''}" style="grid-area:${row + 1}/${col + 1}" data-n="${n}" aria-label="Kotak ${n}, ${TYPE_LABEL[t]}">${inner}</div>`;
  }
  return html;
}

function ladderSVG(from, to) {
  const a = center(from), b = center(to);
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const px = -uy * 1.9, py = ux * 1.9;
  // mulai & selesai sedikit masuk ke kotaknya
  const s = { x: a.x - ux * 2.2, y: a.y - uy * 2.2 }, e = { x: b.x + ux * 2.2, y: b.y + uy * 2.2 };
  let rungs = '';
  const steps = Math.max(3, Math.round((len + 4.4) / 3.4));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const cx = s.x + (e.x - s.x) * t, cy = s.y + (e.y - s.y) * t;
    rungs += `M${(cx - px).toFixed(2)} ${(cy - py).toFixed(2)}L${(cx + px).toFixed(2)} ${(cy + py).toFixed(2)}`;
  }
  const rail = (k) => `M${(s.x + px * k).toFixed(2)} ${(s.y + py * k).toFixed(2)}L${(e.x + px * k).toFixed(2)} ${(e.y + py * k).toFixed(2)}`;
  // tangga = dua berkas cahaya cyan; garis gelap di bawahnya biar kebaca di atas kotak mana pun
  return `<g class="ladder">
    <path class="l-base" d="${rail(1)}${rail(-1)}${rungs}"/>
    <g filter="url(#glow)">
      <path class="l-rung" d="${rungs}"/>
      <path class="l-rail" d="${rail(1)}${rail(-1)}"/>
    </g>
  </g>`;
}

/* ular = tabung neon bergradasi dari kepala ke ekor */
const SNAKE_COLORS = [
  ['#FF4FA3', '#8B6CFF'],
  ['#FF8A5B', '#FF4FA3'],
  ['#B26CFF', '#4F86FF'],
];

function snakeSVG(head, tail, i) {
  const { a, c1, c2, b } = snakeCurve(head, tail, i);
  const d = `M${a.x} ${a.y}C${c1.x.toFixed(2)} ${c1.y.toFixed(2)} ${c2.x.toFixed(2)} ${c2.y.toFixed(2)} ${b.x} ${b.y}`;
  const [from, to] = SNAKE_COLORS[i % SNAKE_COLORS.length];
  const id = `sg${i}`;
  // arah kepala: dari titik kontrol pertama ke kepala
  const ang = Math.atan2(a.y - c1.y, a.x - c1.x) * 180 / Math.PI;
  return `<g class="snake">
    <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}" stop-opacity=".9"/>
    </linearGradient></defs>
    <path d="${d}" stroke="#0B0922" stroke-width="4"/>
    <path d="${d}" stroke="url(#${id})" stroke-width="2.6" filter="url(#glow)"/>
    <path d="${d}" stroke="#fff" stroke-opacity=".5" stroke-width=".45" stroke-dasharray="1.6 2.4"/>
    <g transform="translate(${a.x} ${a.y}) rotate(${ang.toFixed(1)})">
      <path d="M3.3 0l1.5-.7M3.3 0l1.5.7M2.4 0h1" stroke="#FFC857" stroke-width=".42"/>
      <path d="M-2.6 0C-2.6-2 -1-2.5 .6-2.3C2.3-2 3.1-1 3.1 0C3.1 1 2.3 2 .6 2.3C-1 2.5-2.6 2-2.6 0z" fill="${from}" stroke="#0B0922" stroke-width=".5" filter="url(#glow)"/>
      <circle cx="1.2" cy="-1.1" r=".5" fill="#fff"/><circle cx="1.2" cy="1.1" r=".5" fill="#fff"/>
    </g>
  </g>`;
}

const DEFS = `<defs>
  <filter id="glow" filterUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110">
    <feGaussianBlur stdDeviation=".75" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>`;

export function renderBoard() {
  $('#grid').innerHTML = cellsHTML();
  let svg = DEFS;
  for (const [a, b] of Object.entries(ladders)) svg += ladderSVG(+a, b);
  Object.entries(snakes).forEach(([h, t], i) => { svg += snakeSVG(+h, t, i); });
  $('#paths').innerHTML = svg;
}

/* taruh pion sesuai posisi; kalau dua pion di kotak yang sama, geser dikit biar dua-duanya kelihatan */
export function placePawns(players, turn, { slide = -1 } = {}) {
  const same = players[0].pos === players[1].pos;
  $$('.pawn').forEach((el, i) => {
    const { col, row } = cellPos(players[i].pos);
    el.classList.toggle('slide', slide === i);
    el.style.setProperty('--c', col);
    el.style.setProperty('--r', row);
    el.classList.toggle('share', same);
    el.classList.toggle('active', i === turn);
  });
}

export function setPawnFaces(players) {
  $$('.pawn').forEach((el, i) => {
    el.querySelector('img').src = `../assets/stickers/${players[i].cat}.jpg`;
    el.querySelector('img').alt = `Pion ${players[i].name}`;
  });
}

export function hop(i) {
  const el = $$('.pawn')[i];
  el.classList.remove('hop');
  void el.offsetWidth;
  el.classList.add('hop');
}

export function flashCell(n) {
  const c = $(`.cell[data-n="${n}"]`);
  if (!c) return;
  c.classList.remove('flash');
  void c.offsetWidth;
  c.classList.add('flash');
}
