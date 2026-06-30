// Depoimentos — DECK of sticky 100svh panels over a sticky salão photo.
// Robust by design: the photo is position:sticky (CSS) so it is clipped to the
// section and can never bleed into the next one. Each card is a full-viewport
// sticky panel that the next one rises over; as it gets covered, its inner cream
// box shrinks + dims so it visibly sinks behind. A trailing sentinel acts as the
// "cover" for the LAST card, so it sinks too when the section scrolls away.
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { $, $$, reduced } from '../utils/dom.js';

export function testimonialsStack() {
  const sec = $('[data-tst-stack]'); if (!sec) return;
  const cards = $$('.tst2__card', sec);
  if (!cards.length || reduced) return;

  const inners = cards.map((c) => $('.tst2__inner', c));
  const clamp = (x) => Math.min(1, Math.max(0, x));

  const update = () => {
    const vh = window.innerHeight;
    // desktop-only deck; on small screens cards just flow (CSS), so clear transforms.
    const deck = window.innerWidth > 900;
    const secBottom = sec.getBoundingClientRect().bottom;
    cards.forEach((card, i) => {
      const inner = inners[i];
      if (!inner) return;
      if (!deck) { inner.style.transform = ''; inner.style.filter = ''; return; }
      const next = cards[i + 1];
      // progress this card has been covered/sunk: 0 = full, 1 = fully receded.
      // mid cards: driven by the NEXT card rising over them.
      // last card: driven by the section end approaching (it is pinned at 200svh),
      // so it too sinks back instead of just scrolling away flat.
      const p = next
        ? clamp(1 - next.getBoundingClientRect().top / vh)
        : clamp((2 * vh - secBottom) / vh);
      inner.style.transform = `scale(${1 - 0.10 * p}) translateY(${-24 * p}px)`;
      inner.style.filter = `brightness(${1 - 0.45 * p})`;
    });
  };

  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top',
    onUpdate: update, onRefresh: update });
  update();
}
