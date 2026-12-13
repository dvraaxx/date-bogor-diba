/* AI kamera (MediaPipe, jalan di HP sendiri, nggak dikirim ke mana-mana):
   - hapus latar (selfie segmenter)
   - deteksi tangan (buat petir dari jari telunjuk)
   - deteksi wajah + "monyong" (buat kirim love) */
const BASE = new URL('../vendor/', import.meta.url).href;

let vision = null;
let segmenter = null, hands = null, face = null;
let fxReady = false, fxLoading = null;

async function create(Task, opts) {
  // coba pakai GPU dulu, kalau gagal pakai CPU
  try {
    return await Task.createFromOptions(vision.fileset, { ...opts, baseOptions: { ...opts.baseOptions, delegate: 'GPU' } });
  } catch (e) {
    return Task.createFromOptions(vision.fileset, { ...opts, baseOptions: { ...opts.baseOptions, delegate: 'CPU' } });
  }
}

export async function initSegmenter(onProgress = () => {}) {
  onProgress('Nyiapin AI kamera…');
  const mod = await import('../vendor/mediapipe/vision_bundle.mjs');
  const fileset = await mod.FilesetResolver.forVisionTasks(BASE + 'mediapipe/wasm');
  vision = { mod, fileset };
  onProgress('Nyiapin penghapus latar…');
  segmenter = await create(mod.ImageSegmenter, {
    baseOptions: { modelAssetPath: BASE + 'models/selfie_segmenter.tflite' },
    runningMode: 'VIDEO',
    outputConfidenceMasks: true,
    outputCategoryMask: false,
  });
}

/* model tangan & wajah lebih gede, jadi dimuat belakangan */
export function initEffects() {
  if (fxReady) return Promise.resolve();
  if (!fxLoading) {
    fxLoading = (async () => {
      const { mod } = vision;
      hands = await create(mod.HandLandmarker, {
        baseOptions: { modelAssetPath: BASE + 'models/hand_landmarker.task' },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      face = await create(mod.FaceLandmarker, {
        baseOptions: { modelAssetPath: BASE + 'models/face_landmarker.task' },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true,
      });
      fxReady = true;
    })();
  }
  return fxLoading;
}

export const effectsReady = () => fxReady;

let lastTs = 0;
const ts = () => {
  const t = Math.max(performance.now(), lastTs + 1);
  lastTs = t;
  return t;
};

/* hasilnya: Float32Array peluang "ini orang" per piksel (ukuran mask model) */
export function segment(source, onMask) {
  if (!segmenter) return;
  segmenter.segmentForVideo(source, ts(), (res) => {
    const m = res.confidenceMasks && res.confidenceMasks[0];
    if (m) onMask(m.getAsFloat32Array(), m.width, m.height);
  });
}

export function detectHands(source) {
  if (!hands) return [];
  const r = hands.detectForVideo(source, ts());
  return r.landmarks || [];
}

export function detectFace(source) {
  if (!face) return null;
  const r = face.detectForVideo(source, ts());
  if (!r.faceLandmarks || !r.faceLandmarks.length) return null;
  const lm = r.faceLandmarks[0];
  let pucker = 0;
  const bs = r.faceBlendshapes && r.faceBlendshapes[0];
  if (bs) {
    const c = bs.categories.find((k) => k.categoryName === 'mouthPucker');
    if (c) pucker = c.score;
  }
  return { lm, pucker };
}
