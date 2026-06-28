// src/animations/parallax.js — Subtle scroll parallax on imagery
import { gsap, ScrollTrigger } from '../lib/gsap.js';

export function initParallax() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  // Figure images drift gently as their section scrolls through view
  gsap.utils.toArray('[data-parallax] img').forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('[data-parallax]'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });

  // Hero image scales/parallax-up on scroll out
  const heroImg = document.querySelector('.hero__media img');
  if (heroImg) {
    gsap.to(heroImg, {
      yPercent: 14,
      scale: 1.08,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  ScrollTrigger.refresh();
}
