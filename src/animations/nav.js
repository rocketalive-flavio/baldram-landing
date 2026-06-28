// src/animations/nav.js — Scrolled state + running editorial index
import { gsap, ScrollTrigger } from '../lib/gsap.js';

export function initNav() {
  const nav = document.querySelector('[data-component="nav"]');
  if (!nav) return;

  gsap.from(nav, { y: -24, opacity: 0, duration: 1, delay: 0.2, ease: 'power3.out' });

  ScrollTrigger.create({
    start: 'top -80', end: 99999,
    onUpdate: (self) => { nav.dataset.scrolled = self.scroll() > 80 ? 'true' : 'false'; },
  });

  // Running index: reflect the section currently in view
  const idxEl = nav.querySelector('[data-nav-idx]');
  if (idxEl) {
    document.querySelectorAll('[data-section]').forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onToggle: (self) => {
          if (self.isActive) {
            const n = sec.dataset.index || '00';
            const l = sec.dataset.label || '';
            idxEl.textContent = `(${n}) ${l}`;
          }
        },
      });
    });
  }

  const toggle = nav.querySelector('.nav__toggle');
  toggle?.addEventListener('click', () => {
    document.querySelector('#sobre')?.scrollIntoView({ behavior: 'smooth' });
  });
}
