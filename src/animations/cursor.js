// src/animations/cursor.js — Minimal editorial cursor (dot + ring)
import { gsap } from '../lib/gsap.js';

export function initCursor() {
  if (window.matchMedia('(hover: none)').matches) return;

  const dot = document.querySelector('[data-cursor-dot]');
  const ring = document.querySelector('[data-cursor-ring]');
  if (!dot || !ring) return;

  document.body.classList.add('has-cursor');

  const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3' });

  window.addEventListener('mousemove', (e) => {
    dotX(e.clientX); dotY(e.clientY);
    ringX(e.clientX); ringY(e.clientY);
  }, { passive: true });

  const hoverSel = 'a, button, [data-magnetic], [data-cursor], .erow, .unit, .barber';
  document.querySelectorAll(hoverSel).forEach((el) => {
    el.addEventListener('mouseenter', () => ring.dataset.hover = 'true');
    el.addEventListener('mouseleave', () => ring.dataset.hover = 'false');
  });
}
