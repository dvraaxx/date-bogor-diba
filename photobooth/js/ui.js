/* Panel atur cahaya & posisi, pilihan latar, tombol-tombol. */
import { $, $$, clamp } from './util.js';
import { BACKGROUNDS, bgCanvas } from './backgrounds.js';
import { PRESETS, PERSON_DEFAULT } from './config.js';

const SLIDERS = [
  { k: 'bright', label: 'Terang', min: -0.5, max: 0.5, step: 0.01 },
  { k: 'contrast', label: 'Kontras', min: 0.6, max: 1.6, step: 0.01 },
  { k: 'warm', label: 'Hangat', min: -1, max: 1, step: 0.01 },
  { k: 'zoom', label: 'Zoom', min: 0.6, max: 1.6, step: 0.01 },
  { k: 'x', label: 'Geser kiri-kanan', min: -1, max: 1, step: 0.01 },
  { k: 'y', label: 'Geser atas-bawah', min: -1, max: 1, step: 0.01 },
  { k: 'soft', label: 'Halus tepi', min: 0, max: 8, step: 0.5, own: true },
  { k: 'sens', label: 'Bersihin latar', min: 0, max: 1, step: 0.01, own: true },
  { k: 'kiss', label: 'Batas monyong', min: 0.2, max: 0.9, step: 0.01, own: true },
];

let app = null;       // { cfg, mySlot(), partnerSlot(), hasPartner(), changed(), autoArrange() }
let tab = 'me';

const targetSlot = () => (tab === 'me' ? app.mySlot() : app.partnerSlot());

export function initUI(a) {
  app = a;
  // latar
  const box = $('#bgs');
  box.innerHTML = BACKGROUNDS.map((b) => `<button class="bg" type="button" data-bg="${b.id}" aria-label="Latar ${b.name}"><canvas width="160" height="120"></canvas><span>${b.name}</span></button>`).join('');
  paintThumbs();
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bg]');
    if (!b) return;
    app.cfg.bg = b.dataset.bg;
    app.changed();
    refresh();
  });

  // slider
  $('#sliders').innerHTML = SLIDERS.map((s) => `
    <label class="sl${s.own ? ' own' : ''}" data-k="${s.k}">
      <span>${s.label}<output></output></span>
      <input type="range" min="${s.min}" max="${s.max}" step="${s.step}">
    </label>`).join('');
  $$('#sliders input').forEach((inp) => {
    inp.addEventListener('input', () => {
      const k = inp.closest('[data-k]').dataset.k;
      app.cfg.people[targetSlot()][k] = +inp.value;
      app.changed(true);
      paintValues();
    });
  });

  $$('#tabs [data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; refresh(); }));
  $$('#presets [data-preset]').forEach((b) => b.addEventListener('click', () => {
    Object.assign(app.cfg.people[targetSlot()], PRESETS[b.dataset.preset]);
    app.changed();
    refresh();
  }));
  $('#mirrorT').addEventListener('change', (e) => { app.cfg.people[targetSlot()].mirror = e.target.checked; app.changed(); });
  $('#frontT').addEventListener('change', (e) => {
    app.cfg.front = e.target.checked ? targetSlot() : 1 - targetSlot();
    app.changed();
  });
  $('#lightT').addEventListener('change', (e) => { app.cfg.light = e.target.checked; app.changed(); });
  $('#autoBtn').addEventListener('click', () => { app.autoArrange(); refresh(); });
  $('#resetBtn').addEventListener('click', () => {
    const p = app.cfg.people[targetSlot()];
    const keep = { name: p.name, sens: p.sens, soft: p.soft, kiss: p.kiss };
    app.cfg.people[targetSlot()] = { ...PERSON_DEFAULT, ...keep };
    app.changed();
    refresh();
  });
  $('#adjustBtn').addEventListener('click', () => {
    const open = $('#adjust').hidden;
    $('#adjust').hidden = !open;
    $('#adjustBtn').setAttribute('aria-expanded', String(open));
    refresh();
  });
  $('#fxBtn').addEventListener('click', () => { app.cfg.fx = !app.cfg.fx; app.changed(); refresh(); });
  $('#swapBtn').addEventListener('click', () => { app.cfg.order = [...app.cfg.order].reverse(); app.changed(); });
  refresh();
}

export function paintThumbs() {
  $$('#bgs [data-bg]').forEach((b) => {
    const c = b.querySelector('canvas');
    c.getContext('2d').drawImage(bgCanvas(b.dataset.bg, 160, 120), 0, 0);
  });
}

function fmt(k, v) {
  if (k === 'contrast' || k === 'zoom') return `${v.toFixed(2)}×`;
  if (k === 'soft') return v.toFixed(1);
  return (v > 0 && !['sens', 'kiss'].includes(k) ? '+' : '') + v.toFixed(2);
}

function paintValues() {
  const p = app.cfg.people[targetSlot()];
  $$('#sliders [data-k]').forEach((row) => {
    const k = row.dataset.k;
    row.querySelector('output').textContent = fmt(k, p[k]);
  });
}

/* sinkronin tampilan panel dengan cfg sekarang */
export function refresh() {
  if (!app) return;
  const has = app.hasPartner();
  if (!has) tab = 'me';
  $('#tabs [data-tab="partner"]').hidden = !has;
  $('#tabs [data-tab="partner"]').textContent = app.partnerName();
  $$('#tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  const p = app.cfg.people[targetSlot()];
  $$('#sliders [data-k]').forEach((row) => {
    const k = row.dataset.k;
    row.hidden = row.classList.contains('own') && tab !== 'me';
    row.querySelector('input').value = clamp(p[k], +row.querySelector('input').min, +row.querySelector('input').max);
  });
  paintValues();
  $('#mirrorT').checked = !!p.mirror;
  $('#frontT').checked = app.cfg.front === targetSlot();
  $('#frontRow').hidden = !has;
  $('#lightT').checked = !!app.cfg.light;
  $$('#bgs [data-bg]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bg === app.cfg.bg)));
  $('#fxBtn').setAttribute('aria-pressed', String(!!app.cfg.fx));
  $('#swapBtn').hidden = !has;
}

/* angka bibir live (biar gampang ngatur batas monyong) */
export function paintPucker(v, thr) {
  const el = $('#puckerLive');
  if (!el) return;
  el.textContent = v == null ? 'wajah belum kebaca' : `nilai bibir sekarang ${v.toFixed(2)} (batas ${thr.toFixed(2)})`;
  el.classList.toggle('hot', v != null && v >= thr);
}
