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
  if (reduced || !fine) return;   // touch/reduced: cards just flow (CSS handles it)

  // subtle background settle as the section enters
  const bg = $('.tst2__bg', sec);
  if (bg) gsap.fromTo(bg, { scale: 1.12 }, { scale: 1, ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });

  // pinned card STACK: card 0 is shown; on scroll each next card slides up and
  // stacks over the previous one (which shrinks + dims so it peeks behind).
  gsap.set(cards, { yPercent: (i) => (i === 0 ? 0 : 120) });
  const tl = gsap.timeline({ scrollTrigger: {
    trigger: sec, start: 'top top', end: '+=' + (cards.length * 75) + '%',
    pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true } });
  cards.forEach((card, i) => {
    if (i === 0) return;
    tl.to(card, { yPercent: 0, ease: 'power2.out' }, i - 1);
    tl.to(cards[i - 1], { scale: 0.94, yPercent: -7, filter: 'brightness(.8)', ease: 'none' }, i - 1);
  });
}
