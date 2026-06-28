// src/animations/preloader.js — Editorial intro curtain
import { gsap } from '../lib/gsap.js';

export function initPreloader() {
  const pre = document.querySelector('[data-pre]');
  if (!pre) return Promise.resolve();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bar = pre.querySelector('[data-pre-bar]');
  const count = pre.querySelector('[data-pre-count]');
  const word = pre.querySelector('[data-pre-word]');

  if (reduced) {
    gsap.set(pre, { display: 'none' });
    return Promise.resolve();
  }

  document.documentElement.style.overflow = 'hidden';

  return new Promise((resolve) => {
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.style.overflow = '';
        pre.style.pointerEvents = 'none';
        resolve();
      },
    });

    tl.from(word, { yPercent: 120, duration: 0.9, ease: 'power4.out' })
      .to(bar, { scaleX: 1, duration: 1.25, ease: 'power2.inOut' }, '-=0.4')
      .to(counter, {
        v: 100, duration: 1.25, ease: 'power2.inOut',
        onUpdate: () => { if (count) count.textContent = Math.round(counter.v); },
      }, '<')
      .to(pre.querySelector('.pre__inner'), { opacity: 0, y: -18, duration: 0.5, ease: 'power2.in' }, '+=0.15')
      .to(pre, { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, '-=0.15');
  });
}
