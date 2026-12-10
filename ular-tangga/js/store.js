/* Simpan progres di HP sendiri, biar kalau kepencet keluar atau videocall putus
   game-nya bisa dilanjutin. Kalau browser nolak (mode privat dll), game tetap jalan. */
const KEY = 'ulartanggaLDR.game';
const PLAYERS = 'ulartanggaLDR.players';
const SOUND = 'ulartanggaLDR.sound';
const ROOM = 'ulartanggaLDR.room';

function get(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
}
function set(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* abaikan */ }
}

export const loadGame = () => {
  const g = get(KEY);
  return g && g.v === 1 && Array.isArray(g.players) ? g : null;
};
export const saveGame = (g) => set(KEY, g);
export const clearGame = () => { try { localStorage.removeItem(KEY); } catch (e) { /* abaikan */ } };

export const loadPlayers = () => get(PLAYERS);
export const savePlayers = (p) => set(PLAYERS, p);

export const loadSound = () => get(SOUND) !== false;
export const saveSound = (on) => set(SOUND, on);

/* room online terakhir di HP ini: { room, b, slot } */
export const loadRoom = () => {
  const r = get(ROOM);
  return r && typeof r.room === 'string' && (r.slot === 0 || r.slot === 1) ? r : null;
};
export const saveRoom = (r) => set(ROOM, r);
export const clearRoom = () => { try { localStorage.removeItem(ROOM); } catch (e) { /* abaikan */ } };
