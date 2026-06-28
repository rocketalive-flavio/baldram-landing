// src/animations/marquee.js — Infinite editorial strip, scroll-velocity aware
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { getLenis } from '../lib/lenis.js';

export function initMarquee() {
  const track = document.querySelector('[data-marquee]');
  if (!track) return;

  // Duplicate content for seamless loop
  track.innerHTML += track.innerHTML;

  let direction = 1;
  const loop = gsap.to(track, {
    xPercent: -50,
    repeat: -1,
    duration: 24,
    ease: 'none',
  });

  // Scroll velocity tweaks speed + flips direction
  const lenis = getLenis();
  if (lenis) {
    lenis.on('scroll', ({ velocity }) => {
      const v = velocity || 0;
      if (v !== 0) direction = v > 0 ? 1 : -1;
      gsap.to(loop, { timeScale: direction * (1 + Math.min(Math.abs(v) * 0.06, 4)), duration: 0.4, overwrite: true });
    });
  }

  ScrollTrigger.create({
    trigger: track,
    start: 'top bottom',
    onUpdate: () => {},
  });
}
