/* Kotak musik kecil, dibikin langsung pakai Web Audio.
   Lagunya karangan sendiri (C – Am – F – G), jadi nggak perlu file mp3. */
import { $ } from './util.js';

const BPM = 78;
const EIGHTH = 60 / BPM / 2;
const midi = (m) => 440 * 2 ** ((m - 69) / 12);

// nada dasar tiap birama: bass, kwint, oktaf, terts
const CHORDS = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]];
const ARP = [0, 1, 2, 3, 2, 1, 2, 3];
// melodi per ketukan (null = diam), 8 birama
const MELODY = [
  76, 79, 76, 74,   72, 76, 69, null,
  69, 72, 77, 76,   74, null, 71, 74,
  76, 79, 84, 79,   81, 79, 76, 72,
  77, 76, 74, 72,   74, null, null, null,
];

let ctx = null, master = null, out = null;
let on = false, timer = null, nextTime = 0, step = 0;

function setup() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 3600;
  // gema tipis biar kayak kotak musik di kamar
  const delay = ctx.createDelay();
  delay.delayTime.value = 0.24;
  const fb = ctx.createGain(); fb.gain.value = 0.28;
  const wet = ctx.createGain(); wet.gain.value = 0.22;
  master.connect(tone);
  tone.connect(ctx.destination);
  tone.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ctx.destination);
  out = master;
  return true;
}

function bell(freq, t, vol, len) {
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
  o1.type = 'sine'; o1.frequency.value = freq;
  o2.type = 'triangle'; o2.frequency.value = freq * 2;
  const g2 = ctx.createGain(); g2.gain.value = 0.18;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(out);
  o1.start(t); o2.start(t); o1.stop(t + len + 0.05); o2.stop(t + len + 0.05);
}

function schedule() {
  while (nextTime < ctx.currentTime + 0.15) {
    const bar = Math.floor(step / 8) % 8;
    const chord = CHORDS[bar % 4];
    bell(midi(chord[ARP[step % 8]] + 12), nextTime, 0.05, 0.9);
    if (step % 2 === 0) {
      const m = MELODY[(step / 2) % MELODY.length];
      if (m) bell(midi(m), nextTime, 0.13, 1.4);
    }
    nextTime += EIGHTH;
    step++;
  }
}

function play() {
  if (!setup()) return;
  if (ctx.state === 'suspended') ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.4);
  nextTime = ctx.currentTime + 0.1;
  clearInterval(timer);
  timer = setInterval(schedule, 30);
}

function pause() {
  clearInterval(timer);
  timer = null;
  if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
}

function paint() {
  const b = $('#soundBtn');
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? 'Matikan musik' : 'Nyalakan musik');
  b.querySelector('use').setAttribute('href', `assets/icons.svg#${on ? 'musik' : 'musik-mati'}`);
}

/* dipanggil pas amplop dibuka (harus dari klik, aturan browser) */
export function startMusic() {
  on = true;
  play();
  paint();
}

export function initSound() {
  $('#soundBtn').addEventListener('click', () => {
    on = !on;
    on ? play() : pause();
    paint();
  });
  // pause kalau pindah aplikasi, lanjut lagi pas balik
  document.addEventListener('visibilitychange', () => {
    if (!on) return;
    document.hidden ? pause() : play();
  });
  paint();
}

/* efek kecil, cuma bunyi kalau musiknya nyala */
export function chime() {
  if (!on || !ctx) return;
  const t = ctx.currentTime + 0.02;
  bell(midi(88), t, 0.16, 1.2);
  bell(midi(91), t + 0.12, 0.14, 1.4);
  bell(midi(96), t + 0.24, 0.12, 1.6);
}

export function pop() {
  if (!on || !ctx) return;
  const t = ctx.currentTime + 0.02;
  [84, 88, 91, 96, 100].forEach((m, i) => bell(midi(m), t + i * 0.07, 0.12, 1.1));
}
