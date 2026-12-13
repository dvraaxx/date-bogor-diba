/* Foto: hitung mundur bareng, jepret, terus jadiin satu foto berbingkai atau photo strip 4 foto. */
import { PHOTO, PHOTO_TEXT } from './config.js';
import { $, canvas, sleep, buzz } from './util.js';
import { heartPath } from './backgrounds.js';

let busy = false;
let audio = null;
export const isBusy = () => busy;

function beep(f, len = 0.12, vol = 0.12) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!audio) audio = new AC();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(audio.destination);
    o.start(t); o.stop(t + len + 0.05);
  } catch (e) { /* abaikan */ }
}

function shutterSound() {
  beep(1800, 0.05, 0.08);
  setTimeout(() => beep(900, 0.08, 0.1), 60);
}

async function countdown(n, label) {
  const el = $('#countdown');
  el.hidden = false;
  $('#shotLabel').textContent = label;
  for (let i = n; i > 0; i--) {
    el.querySelector('b').textContent = i;
    el.classList.remove('tick');
    void el.offsetWidth;
    el.classList.add('tick');
    beep(i === 1 ? 880 : 660);
    await sleep(1000);
  }
  el.hidden = true;
}

function flash() {
  const f = $('#flash');
  f.classList.remove('on');
  void f.offsetWidth;
  f.classList.add('on');
}

/* mode: 'one' | 'strip'. renderPhoto() balikin kanvas hasil jepretan */
export async function shoot(mode, renderPhoto, names, onDone) {
  if (busy) return;
  busy = true;
  document.body.classList.add('shooting');
  const total = mode === 'strip' ? 4 : 1;
  const shots = [];
  try {
    for (let i = 0; i < total; i++) {
      await countdown(3, total > 1 ? `${i + 1}/${total}` : '');
      shots.push(renderPhoto());
      flash();
      shutterSound();
      buzz(30);
      if (i < total - 1) await sleep(900);
    }
    const out = total > 1 ? composeStrip(shots, names) : composeSingle(shots[0], names);
    onDone(out);
  } finally {
    busy = false;
    document.body.classList.remove('shooting');
  }
}

const dateText = () => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

function footer(g, W, y, names, big) {
  g.textAlign = 'center';
  g.fillStyle = '#4A3730';
  g.font = `700 ${big}px "Dancing Script", cursive`;
  g.fillText(names, W / 2, y);
  g.fillStyle = '#B5655B';
  heartPath(g, W / 2, y + big * 0.62, big * 0.2);
  g.fill();
  g.fillStyle = '#7B6A5F';
  g.font = `600 ${Math.round(big * 0.32)}px Quicksand, sans-serif`;
  g.fillText(`${dateText()} · ${PHOTO_TEXT}`, W / 2, y + big * 1.25);
}

function composeSingle(shot, names) {
  const pad = 56, W = PHOTO.w + pad * 2, H = PHOTO.h + pad + 250;
  const c = canvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#FFFCF7';
  g.fillRect(0, 0, W, H);
  g.drawImage(shot, pad, pad);
  footer(g, W, PHOTO.h + pad + 120, names, 92);
  return c;
}

function composeStrip(shots, names) {
  const fw = 720, fh = 540, pad = 44, gap = 26;
  const W = fw + pad * 2, H = pad + shots.length * fh + (shots.length - 1) * gap + 250;
  const c = canvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#FFFCF7';
  g.fillRect(0, 0, W, H);
  shots.forEach((s, i) => {
    const y = pad + i * (fh + gap);
    g.fillStyle = 'rgba(62,48,42,.08)';
    g.fillRect(pad + 4, y + 6, fw, fh);
    g.drawImage(s, pad, y, fw, fh);
  });
  footer(g, W, H - 150, names, 70);
  return c;
}

/* tampilkan hasil + tombol unduh / bagikan */
export function showResult(c, fileBase) {
  const dlg = $('#result');
  const img = $('#resultImg');
  c.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
    img.src = url;
    img.dataset.url = url;
    const name = `${fileBase}-${Date.now()}.jpg`;
    const dl = $('#downloadBtn');
    dl.href = url;
    dl.download = name;
    const file = new File([blob], name, { type: 'image/jpeg' });
    const share = $('#shareBtn');
    share.hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
    share.onclick = () => navigator.share({ files: [file], title: 'Photobooth LDR' }).catch(() => {});
    if (!dlg.open) dlg.showModal();
  }, 'image/jpeg', 0.92);
}
