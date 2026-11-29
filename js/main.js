/* Kereta Rindu · titik awal semua script */
import { $ } from './util.js';
import { state } from './store.js';
import { initSteps, go } from './steps.js';
import { initAsk, stampTicket } from './ask.js';
import { initPlan } from './plan.js';
import { initPacking } from './packing.js';
import { initCoupons } from './coupons.js';
import { initPick } from './pick.js';
import { initEnd } from './end.js';
import { rain, toast } from './fx.js';

initSteps();
initAsk();
initPlan();
initPacking();
initCoupons();
initPick();
initEnd();

// easter egg: Bogor kota hujan
$('#rainBtn').addEventListener('click', () => {
  rain();
  toast(state.packed.includes('payung')
    ? 'Bogor lagi hujan. Untung payungnya udah masuk koper ☔'
    : 'Bogor kota hujan, jangan lupa bawa payung ya');
});

if (state.said) stampTicket(false);
go(state.step || 's-open', { focus: false });
