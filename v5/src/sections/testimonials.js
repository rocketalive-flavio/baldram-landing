// Depoimentos — one quote at a time, crossfade + auto-rotate.
// Robust by design: no pin, no scrubbed timeline. The section is a single viewport
// with the salão photo fixed behind, and exactly one testimonial visible — it cross-
// fades on a timer and on dot click. Nothing here can desync on fast scroll.
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { $, $$, reduced } from '../utils/dom.js';

export function testimonialsStack() {
  const sec = $('[data-tst-stack]'); if (!sec) return;
  // Cards STACK via pure CSS (position:sticky) — no pin, so no conflict with the pinned
  // galleries, and no margin tricks. The photo is FIXED behind and just fades in while
  // the section fully owns the viewport.
  const bg = $('.tst2__bg', sec); if (!bg) return;
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom',
    onToggle: (s) => bg.classList.toggle('is-on', s.isActive) });
}
