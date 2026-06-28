// Depoimentos — one quote at a time, crossfade + auto-rotate.
// Robust by design: no pin, no scrubbed timeline. The section is a single viewport
// with the salão photo fixed behind, and exactly one testimonial visible — it cross-
// fades on a timer and on dot click. Nothing here can desync on fast scroll.
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { $, $$, reduced } from '../utils/dom.js';

export function testimonialsStack() {
  const sec = $('[data-tst-stack]'); if (!sec) return;
  const cards = $$('.tst2__card', sec);
  if (cards.length < 2) { cards[0]?.classList.add('is-on'); return; }

  // subtle background settle as the section enters (skipped for reduced-motion)
  const bg = $('.tst2__bg', sec);
  if (bg && !reduced) gsap.fromTo(bg, { scale: 1.1 }, { scale: 1, ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });

  // build dots
  const nav = $('[data-tst-nav]', sec);
  const dots = cards.map((_, i) => {
    const b = document.createElement('button');
    b.className = 'tst2__dot'; b.type = 'button';
    b.setAttribute('aria-label', 'Depoimento ' + (i + 1));
    nav && nav.appendChild(b);
    return b;
  });

  let cur = -1, timer = null;
  const DURATION = 5200;
  const show = (i) => {
    cur = (i + cards.length) % cards.length;
    cards.forEach((c, j) => c.classList.toggle('is-on', j === cur));
    dots.forEach((d, j) => d.classList.toggle('is-on', j === cur));
  };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const start = () => { if (reduced) return; stop(); timer = setInterval(() => show(cur + 1), DURATION); };

  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
  show(0);

  // only auto-rotate while the section is on screen
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top',
    onToggle: (s) => (s.isActive ? start() : stop()) });
}
