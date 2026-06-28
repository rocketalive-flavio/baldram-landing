// src/animations/reveal.js — Editorial scroll reveals (lines, rules, fades)
import { gsap, ScrollTrigger } from '../lib/gsap.js';

export function initReveals() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const heads = gsap.utils.toArray('[data-reveal-h]');
  const fades = gsap.utils.toArray('[data-reveal]');
  const lines = gsap.utils.toArray('[data-line]');

  if (reduced) {
    gsap.set([...heads, ...fades], { clearProps: 'all', opacity: 1, y: 0 });
    gsap.set(heads, { yPercent: 0 });
    gsap.set(lines, { scaleX: 1 });
    return;
  }

  gsap.set(lines, { scaleX: 0, transformOrigin: 'left center' });
  gsap.set(heads, { yPercent: 105 });
  gsap.set(fades, { opacity: 0, y: 28 });

  // Line-mask headings — trigger on the (untranslated) heading container,
  // stagger its masked lines. Triggering on the translated span itself breaks
  // ScrollTrigger position math, so we use the wrapper as the trigger.
  const headWraps = gsap.utils.toArray('.cover__h, .ed__h, .manifesto__q, .final__title');
  headWraps.forEach((wrap) => {
    const spans = wrap.querySelectorAll('[data-reveal-h]');
    if (!spans.length) return;
    ScrollTrigger.create({
      trigger: wrap, start: 'top 88%', once: true,
      onEnter: () => gsap.to(spans, {
        yPercent: 0, duration: 1.05, stagger: 0.09, ease: 'power4.out', overwrite: true,
      }),
    });
  });

  // Fades
  ScrollTrigger.batch(fades, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.to(batch, {
      opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', overwrite: true,
    }),
  });

  // Hairline rules grow
  lines.forEach((ln) => {
    ScrollTrigger.create({
      trigger: ln, start: 'top 92%', once: true,
      onEnter: () => gsap.to(ln, { scaleX: 1, duration: 1.1, ease: 'power3.inOut' }),
    });
  });

  // Hero (cover) sits at the bottom edge of the viewport, below the scroll-trigger
  // line — so reveal it immediately on load instead of waiting for a scroll.
  const cover = document.querySelector('.cover');
  if (cover) {
    const cSpans = cover.querySelectorAll('[data-reveal-h]');
    const cFades = cover.querySelectorAll('[data-reveal]');
    gsap.to(cSpans, { yPercent: 0, duration: 1.1, stagger: 0.1, ease: 'power4.out', delay: 0.1, overwrite: true });
    gsap.to(cFades, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.45, overwrite: true });
  }
}
