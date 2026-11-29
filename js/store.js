/* state cuma disimpan selama halaman dibuka.
   Jadi tiap link dibuka, Diba selalu mulai dari PIN lagi. */
export const state = {
  unlocked: false,
  said: false,
  packed: [],
  coupons: [],
  picks: {},
  wish: '',
  sign: '',
};
