// Depoimentos — one quote at a time, crossfade + auto-rotate.
// Robust by design: no pin, no scrubbed timeline. The section is a single viewport
// with the salão photo fixed behind, and exactly one testimonial visible — it cross-
// fades on a timer and on dot click. Nothing here can desync on fast scroll.
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { $, $$, reduced } from '../utils/dom.js';

export function testimonialsStack() {
  const sec = $('[data-tst-stack]'); if (!sec) return;
  const bg = $('.tst2__bg', sec);
  // photo fades in while the section owns the viewport
  if (bg) ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom',
    onToggle: (s) => bg.classList.toggle('is-on', s.isActive) });

  const cards = $$('.tst2__card', sec);
  if (cards.length < 2 || reduced) return;

  // Card STACK (no pin): each card is position:sticky, so the next one rises up and
  // covers it on scroll. We drive a "deck" feel — as the NEXT card rises over a card,
  // that card shrinks + dims, so it visibly sinks behind. Pure scroll-linked, no pin →
  // no conflict with the pinned galleries.
  const update = () => {
    for (let i = 0; i < cards.length - 1; i++) {
      const cur = cards[i].getBoundingClientRect();
      const next = cards[i + 1].getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (cur.bottom - next.top) / cur.height)); // 0→1 as next covers it
      cards[i].style.transform = `scale(${1 - 0.08 * p}) translateY(${-14 * p}px)`;
      cards[i].style.filter = `brightness(${1 - 0.3 * p})`;
    }
    const last = cards[cards.length - 1];
    last.style.transform = ''; last.style.filter = '';
  };
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: update });
  update();
}
