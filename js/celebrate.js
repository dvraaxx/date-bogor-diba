import { $, reduceMotion, buzz } from './util.js';
import { pop } from './sound.js';
import { go } from './steps.js';

const COLORS = ['#B5655B', '#D9A59A', '#5E7A5F', '#D9A441', '#FFFFFF', '#A8BFA5'];
let raf = null;

function confetti(canvas) {
  if (reduceMotion()) return;
  const ctx = canvas.getContext('2d');
  const dpr = devicePixelRatio || 1;
  const W = innerWidth, H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const make = (burst) => {
    const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 9;
    return {
      x: burst ? W / 2 : Math.random() * W,
      y: burst ? H * 0.32 : -20,
      vx: burst ? Math.cos(a) * sp : (Math.random() - 0.5) * 1.5,
      vy: burst ? Math.sin(a) * sp - 4 : 1 + Math.random() * 2,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      s: 5 + Math.random() * 6, c: COLORS[Math.floor(Math.random() * COLORS.length)],
      k: Math.floor(Math.random() * 3),
    };
  };
  const ps = [...Array.from({ length: 140 }, () => make(true)), ...Array.from({ length: 60 }, () => make(false))];
  const start = performance.now();

  const frame = (t) => {
    ctx.clearRect(0, 0, W, H);
    const age = t - start;
    if (age < 4000 && Math.random() < 0.6) ps.push(make(false));
    for (const p of ps) {
      p.vy += 0.18; p.vx *= 0.99; p.vy = Math.min(p.vy, 5);
      p.x += p.vx + Math.sin((t + p.s * 100) / 300) * 0.6; p.y += p.vy; p.r += p.vr;
      if (p.y > H + 30) continue;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.k === 0) ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.5);
      else if (p.k === 1) { ctx.beginPath(); ctx.arc(0, 0, p.s / 2.4, 0, Math.PI * 2); ctx.fill(); }
      else {
        ctx.scale(p.s / 10, p.s / 10); ctx.beginPath();
        ctx.moveTo(0, 3); ctx.bezierCurveTo(0, 0, -5, -2, -5, 1); ctx.bezierCurveTo(-5, 4, 0, 7, 0, 9);
        ctx.bezierCurveTo(0, 7, 5, 4, 5, 1); ctx.bezierCurveTo(5, -2, 0, 0, 0, 3); ctx.fill();
      }
      ctx.restore();
    }
    if (age < 8000) raf = requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, W, H);
  };
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
}

export function openCelebration() {
  const dlg = $('#yay');
  const ticket = $('#ticket');
  $('#ticketSlot').appendChild(ticket);
  ticket.classList.add('stamped');
  const stamp = $('#stamp');
  stamp.hidden = false;
  stamp.classList.add('pop');

  if (typeof dlg.showModal !== 'function') { go('s-plan'); return; }
  dlg.showModal();
  $('#yayTitle').focus();
  pop();
  buzz([60, 40, 90]);
  confetti($('#yayFx'));
}

export function initCelebration() {
  const dlg = $('#yay');
  // tutup popup dengan cara apa pun (tombol, Esc, back) = lanjut ke rencana
  $('#yayNext').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => {
    cancelAnimationFrame(raf);
    $('#ticketHome').appendChild($('#ticket'));
    go('s-plan');
  });
}
