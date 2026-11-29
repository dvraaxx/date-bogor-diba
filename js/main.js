/* Kereta Rindu · titik awal semua script */
import { $ } from './util.js';
import { state } from './store.js';
import { initSteps, go } from './steps.js';
import { initLetter } from './letter.js';
import { initPin } from './pin.js';
import { initAsk } from './ask.js';
import { initCelebration } from './celebrate.js';
import { initPlan } from './plan.js';
import { initPacking } from './packing.js';
import { initCoupons } from './coupons.js';
import { initPick } from './pick.js';
import { initEnd } from './end.js';
import { initSign } from './sign.js';
import { initLetters } from './letters.js';
import { initFinal } from './ticketimg.js';
import { rain, toast } from './fx.js';
import { initSound } from './sound.js';

initSteps();
initSound();
initLetter();
initPin();
initAsk();
initCelebration();
initPlan();
initPacking();
initCoupons();
initPick();
initSign();
initLetters();
initFinal();
initEnd();

// easter egg: Bogor kota hujan
$('#rainBtn').addEventListener('click', () => {
  rain();
  toast(state.packed.includes('payung')
    ? 'Bogor lagi hujan. Untung payungnya udah masuk koper ☔'
    : 'Bogor kota hujan, jangan lupa bawa payung ya');
});

// selalu mulai dari amplop pesan rahasia
go('s-letter', { focus: false });
