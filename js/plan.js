import { $, esc, icon, reduceMotion } from './util.js';
import { CONFIG } from './config.js';

export function initPlan() {
  const wrap = $('#days'), tabs = $('#daytabs');
  const days = CONFIG.days;

  wrap.innerHTML = days.map((d) => `
    <article class="day" aria-label="${esc(d.day)}, ${esc(d.date)}">
      <div class="when">${esc(d.day)}, ${esc(d.date)}</div>
      <h2>${esc(d.title)}</h2>
      <ol>${d.items.map(([t, x, ic]) => `
        <li><span class="bubble">${icon(ic)}</span><time>${esc(t)}</time><span>${esc(x)}</span></li>`).join('')}
      </ol>
    </article>`).join('');

  tabs.innerHTML = days.map((d, i) => `<button class="daytab" type="button" data-i="${i}" aria-label="${esc(d.day)}">${esc(d.short)}</button>`).join('');

  const cards = [...wrap.children];
  let cur = 0;

  const mark = (i) => {
    cur = i;
    [...tabs.children].forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
  };
  const to = (i) => {
    i = Math.max(0, Math.min(days.length - 1, i));
    wrap.scrollTo({ left: cards[i].offsetLeft - wrap.offsetLeft, behavior: reduceMotion() ? 'auto' : 'smooth' });
    mark(i);
  };

  $('#prev').addEventListener('click', () => to(cur - 1));
  $('#next').addEventListener('click', () => to(cur + 1));
  tabs.addEventListener('click', (e) => { const b = e.target.closest('.daytab'); if (b) to(+b.dataset.i); });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') to(cur + 1);
    if (e.key === 'ArrowLeft') to(cur - 1);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) mark(cards.indexOf(en.target)); });
  }, { root: wrap, threshold: 0.6 });
  cards.forEach((c) => io.observe(c));
  mark(0);
}
