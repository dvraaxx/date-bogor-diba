/* Efek suara kecil, dibikin langsung pakai Web Audio (nggak perlu file mp3). */
import { $ } from './util.js';
import { loadSound, saveSound } from './store.js';

let ctx = null, out = null;
let on = loadSound();

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t, len, { type = 'sine', vol = 0.18, to = null } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(out);
  o.start(t); o.stop(t + len + 0.05);
}

function knock(t, vol = 0.22) {
  const len = 0.05;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf;
  f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 1400; f.Q.value = 1.4;
  g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(out);
  src.start(t);
}

const play = (fn) => { if (on && ac()) fn(ctx.currentTime + 0.01); };

export const sfx = {
  rattle: () => play((t) => knock(t, 0.18)),
  land: () => play((t) => { knock(t, 0.3); tone(220, t, 0.12, { type: 'triangle', vol: 0.12 }); }),
  step: (i = 0) => play((t) => tone(560 + (i % 6) * 40, t, 0.09, { type: 'triangle', vol: 0.1 })),
  up: () => play((t) => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.35, { vol: 0.14 }))),
  down: () => play((t) => tone(760, t, 0.75, { type: 'sawtooth', vol: 0.06, to: 110 })),
  card: () => play((t) => { tone(988, t, 0.5, { vol: 0.1 }); tone(1319, t + 0.09, 0.6, { vol: 0.08 }); }),
  tap: () => play((t) => tone(880, t, 0.06, { type: 'triangle', vol: 0.07 })),
  win: () => play((t) => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, 0.5, { type: 'triangle', vol: 0.15 }))),
};

function paint() {
  const b = $('#soundBtn');
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? 'Matikan suara' : 'Nyalakan suara');
  b.querySelector('use').setAttribute('href', on ? '#i-suara' : '#i-suara-mati');
}

export function initSound() {
  $('#soundBtn').addEventListener('click', () => {
    on = !on;
    saveSound(on);
    paint();
    sfx.tap();
  });
  paint();
}
