/* Tumpukan kartu: dikocok sekali, diambil urut, dikocok lagi kalau habis.
   Jadi kartu yang sama nggak keluar dua kali sebelum semuanya kebagian. */
import { shuffle, fill } from './util.js';
import { truths, dares, togetherCards, anniversaryCard } from './config.js';

const LISTS = { T: truths, D: dares, B: togetherCards };

const fresh = (type) => ({ order: shuffle(LISTS[type].map((_, i) => i)), i: 0 });

export const newDecks = () => ({ T: fresh('T'), D: fresh('D'), B: fresh('B') });

export function draw(decks, type) {
  let d = decks[type];
  if (!d || d.i >= d.order.length || d.order.length !== LISTS[type].length) {
    d = decks[type] = fresh(type);
  }
  return d.order[d.i++];
}

/* idx -1 = kartu khusus kotak tanggal jadian */
export const cardText = (type, idx, vars) => fill(idx === -1 ? anniversaryCard : LISTS[type][idx], vars);
