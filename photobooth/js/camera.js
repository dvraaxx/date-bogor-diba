/* Kamera sendiri: ambil video, hapus latar, baca gerakan, terus siapin video
   yang dikirim ke pasangan: [ video | mask ] berdampingan dalam satu frame. */
import { PROC_LONG_SIDE } from './config.js';
import { canvas } from './util.js';
import * as vision from './vision.js';

let video = null;
let stream = null;
let running = false;
let frameNo = 0;
const send = canvas(4, 2);
const sctx = send.getContext('2d');
let sendStream = null;

export async function openCamera() {
  stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30, max: 30 } },
  });
  video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.srcObject = stream;
  await video.play();
  if (!video.videoWidth) await new Promise((r) => video.addEventListener('loadedmetadata', r, { once: true }));
  return video;
}

export const getSendStream = () => {
  if (!sendStream) sendStream = send.captureStream(24);
  return sendStream;
};

/* loop per frame kamera. me = Person, opts.settings() = pengaturan orang ini */
export function startLoop(me, opts) {
  if (running) return;
  running = true;
  const tick = () => {
    if (!running) return;
    try { process(me, opts); } catch (e) { console.warn('frame', e); }
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(tick);
    else setTimeout(tick, 33);
  };
  tick();
}

function process(me, opts) {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return;
  const sc = Math.min(1, PROC_LONG_SIDE / Math.max(vw, vh));
  const pw = Math.round(vw * sc / 2) * 2, ph = Math.round(vh * sc / 2) * 2;
  const f = me.frame;
  if (f.width !== pw || f.height !== ph) { f.width = pw; f.height = ph; }
  f.getContext('2d').drawImage(video, 0, 0, pw, ph);
  const s = opts.settings();

  vision.segment(f, (arr, mw, mh) => me.maskFromFloat(window.__pbFakeMask ? fakeMask(mw, mh) : arr, mw, mh, s.sens));

  frameNo++;
  if (opts.effects() && vision.effectsReady()) {
    if (frameNo % 2 === 0) me.readHands(vision.detectHands(f));
    if (frameNo % 3 === 1) me.readFace(vision.detectFace(f));
  } else {
    me.g = [];
    me.f = null;
  }
  // buat ngetes tanpa orang beneran di depan kamera
  if (window.__pbFake) { me.g = window.__pbFake.g || []; me.f = window.__pbFake.f || null; }
  me.buildLayer(s, opts.ambient());
  me.ready = !!me.alpha;
  me.seen = performance.now();

  // frame buat dikirim: kiri video asli, kanan mask abu-abu
  if (send.width !== pw * 2 || send.height !== ph) { send.width = pw * 2; send.height = ph; }
  sctx.globalCompositeOperation = 'source-over';
  sctx.drawImage(f, 0, 0);
  sctx.fillStyle = '#000';
  sctx.fillRect(pw, 0, pw, ph);
  if (me.alpha) sctx.drawImage(me.mask, pw, 0, pw, ph);
  opts.onFrame && opts.onFrame();
}

/* buat ngetes tanpa orang: bikin mask bentuk orang (kepala + badan) */
let fakeCache = null;
function fakeMask(w, h) {
  if (fakeCache && fakeCache.length === w * h) return fakeCache;
  const a = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = x / w, ny = y / h;
      const head = ((nx - 0.5) / 0.14) ** 2 + ((ny - 0.38) / 0.2) ** 2 < 1;
      const body = ny > 0.58 && Math.abs(nx - 0.5) < 0.12 + (ny - 0.58) * 0.9;
      a[y * w + x] = head || body ? 1 : 0;
    }
  }
  fakeCache = a;
  return a;
}
