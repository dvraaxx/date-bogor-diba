/* simpan progres Diba di HP-nya sendiri. Buka dengan ?reset buat mulai dari awal */
const KEY = 'keretaRindu.v2';

export const state = {
  step: 's-open',
  said: false,
  packed: [],
  coupons: [],
  picks: {},
  wish: '',
};

try {
  const url = new URL(location.href);
  if (url.searchParams.has('reset')) {
    localStorage.removeItem(KEY);
    url.searchParams.delete('reset');
    history.replaceState(null, '', url);
  }
  Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}'));
} catch (e) { /* storage nggak tersedia, jalan tanpa simpan */ }

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* abaikan */ }
}
