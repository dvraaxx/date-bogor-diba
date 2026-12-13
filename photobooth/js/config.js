/* Semua yang bisa diatur ada di sini. */

// server sinyal (sama kayak mode online ular tangga). Cuma dipakai buat "kenalan" dua HP;
// videonya sendiri langsung HP ke HP (WebRTC), nggak lewat server ini.
export const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
export const TOPIC = 'ulartangga-ldr/dvraaxx/photobooth/v1';

// server STUN publik buat nyari jalur HP ke HP.
// Kalau sering gagal nyambung (misalnya dua-duanya pakai data seluler), tambahin server TURN di sini,
// contoh: { urls: 'turn:alamat-turn:3478', username: '...', credential: '...' }
export const ICE_SERVERS = [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  { urls: 'stun:stun.cloudflare.com:3478' },
];

// resolusi
export const PROC_LONG_SIDE = 480;   // ukuran frame kamera yang diproses & dikirim (sisi terpanjang)
export const STAGE = { w: 960, h: 720 };      // layar
export const PHOTO = { w: 1440, h: 1080 };    // hasil foto

// pengaturan awal tiap orang
export const PERSON_DEFAULT = {
  name: '',
  bright: 0,      // -0.5 .. 0.5
  contrast: 1,    // 0.6 .. 1.6
  warm: 0,        // -1 .. 1
  zoom: 1,        // 0.6 .. 1.6
  x: 0,           // -1 .. 1  (geser kiri/kanan)
  y: 0,           // -1 .. 1  (geser atas/bawah)
  mirror: true,
  soft: 2,        // 0 .. 8  (halusnya tepi potongan)
  sens: 0.5,      // 0 .. 1  (makin tinggi, latar makin bersih tapi tepi badan bisa kepotong)
  kiss: 0.5,      // batas "monyong" buat kirim love (0.2 .. 0.9)
};

export const PRESETS = {
  netral: { bright: 0, contrast: 1, warm: 0 },
  senja: { bright: 0.04, contrast: 1.05, warm: 0.45 },
  cerah: { bright: 0.12, contrast: 1.12, warm: 0.08 },
  adem: { bright: 0.03, contrast: 1.04, warm: -0.35 },
};

export const PHOTO_TEXT = 'photobooth LDR · Bogor ⇄ Tegal';
