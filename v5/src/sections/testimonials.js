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

  // The card STACK is pure CSS (position:sticky) — no GSAP pin, so it can't conflict
  // with the pinned horizontal galleries. Here we only add a subtle bg settle.
  const bg = $('.tst2__bg', sec);
  if (bg && !reduced) gsap.fromTo(bg, { scale: 1.12 }, { scale: 1, ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 20%', scrub: true } });
}
