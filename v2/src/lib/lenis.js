// src/lib/lenis.js — Scroll system (single source of truth for scroll)
import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.mjs';
import { ScrollTrigger } from './gsap.js';

let lenis = null;

export function initLenis() {
  if (lenis) return lenis;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return null;

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    autoRaf: true,           // Lenis drives its own rAF — robust, single loop
  });
  window.lenis = lenis;

  lenis.on('scroll', ScrollTrigger.update);

  // Anchor links → Lenis smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -10, duration: 1.2 });
    });
  });

  return lenis;
}

export function getLenis() { return lenis; }
