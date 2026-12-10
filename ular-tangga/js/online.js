/* Mode online: dua HP sinkron lewat server MQTT publik (gratis, nggak perlu daftar).
   Yang dikirim cuma posisi pion, giliran, dan nomor kartu. Jawaban truth/dare tetap
   diomongin langsung di telpon, nggak lewat internet.

   Topik per room:
     .../<ROOM>/state      state game terakhir (retained, jadi yang baru masuk langsung dapet)
     .../<ROOM>/peer/<0|1> "on" / "off" buat tanda lagi online */
import { rand } from './util.js';

export const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const BASE = 'ulartangga-ldr/dvraaxx/v1';
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const newRoomCode = () => Array.from({ length: 6 }, () => ALPHA[rand(ALPHA.length)]).join('');
export const validRoom = (r) => typeof r === 'string' && /^[A-Z0-9]{6}$/.test(r);

let lib = null;
let client = null;
let topics = null;

/* buat ngetes di laptop doang: ?broker=ws://localhost:9001/ */
function brokerUrl(b) {
  const dev = new URLSearchParams(location.search).get('broker');
  if (dev && /^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(dev)) return dev;
  return BROKERS[b] || BROKERS[0];
}

async function load() {
  if (!lib) lib = await import('../vendor/mqtt.esm.js');
  return lib;
}

const topicsFor = (room) => ({
  state: `${BASE}/${room}/state`,
  peer: (slot) => `${BASE}/${room}/peer/${slot}`,
});

function open(url, will, timeout = 7000) {
  const c = lib.connect(url, {
    clientId: 'ut_' + Math.random().toString(36).slice(2, 10),
    clean: true,
    keepalive: 25,
    reconnectPeriod: 2000,
    connectTimeout: timeout,
    will,
  });
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => { c.end(true); reject(new Error('timeout')); }, timeout + 500);
    c.once('connect', () => { clearTimeout(t); resolve(c); });
    c.once('error', (e) => { clearTimeout(t); c.end(true); reject(e); });
  });
}

/* intip state room tanpa ikut gabung (buat tahu aku pemain yang mana) */
export async function peek(room, b) {
  await load();
  const t = topicsFor(room);
  const c = await open(brokerUrl(b));
  return new Promise((resolve) => {
    const done = (val) => { clearTimeout(timer); c.end(true); resolve(val); };
    const timer = setTimeout(() => done(null), 9000);
    c.on('message', (topic, buf) => {
      if (topic !== t.state) return;
      try {
        const s = JSON.parse(buf.toString());
        done(s && s.v === 1 && s.online ? s : null);
      } catch (e) { done(null); }
    });
    c.subscribe(t.state, { qos: 1 });
  });
}

/* gabung room. b = nomor server; kalau null, dicoba satu-satu sampai ada yang nyambung */
export async function join({ room, b = null, slot, onState, onPeer, onStatus }) {
  await load();
  leave();
  const t = topicsFor(room);
  const me = t.peer(slot), them = t.peer(1 - slot);
  const will = { topic: me, payload: 'off', retain: true, qos: 1 };
  const order = b == null ? BROKERS.map((_, i) => i) : [b];
  let c = null, used = null;
  for (const i of order) {
    try { c = await open(brokerUrl(i), will); used = i; break; } catch (e) { /* coba server berikutnya */ }
  }
  if (!c) throw new Error('offline');
  client = c;
  topics = { state: t.state, me, them };
  c.on('message', (topic, buf) => {
    const txt = buf.toString();
    if (topic === t.state) {
      try {
        const s = JSON.parse(txt);
        if (s && s.v === 1) onState(s);
      } catch (e) { /* abaikan pesan rusak */ }
    } else if (topic === them) {
      onPeer(txt === 'on');
    }
  });
  c.on('connect', () => { onStatus('on'); c.publish(me, 'on', { retain: true, qos: 1 }); });
  c.on('reconnect', () => onStatus('connecting'));
  c.on('offline', () => onStatus('off'));
  c.subscribe([t.state, them], { qos: 1 });
  c.publish(me, 'on', { retain: true, qos: 1 });
  onStatus('on');
  return used;
}

export function publishState(state) {
  if (client && topics) client.publish(topics.state, JSON.stringify(state), { retain: true, qos: 1 });
}

export function leave() {
  if (!client) return;
  try { client.publish(topics.me, 'off', { retain: true, qos: 1 }); } catch (e) { /* abaikan */ }
  const c = client;
  client = null;
  topics = null;
  setTimeout(() => c.end(true), 300);
}

// kalau tab ditutup, kabarin dulu biar status "online"-nya nggak nyangkut
addEventListener('pagehide', () => {
  if (client && topics) try { client.publish(topics.me, 'off', { retain: true, qos: 0 }); } catch (e) { /* abaikan */ }
});
