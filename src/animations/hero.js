// src/animations/hero.js — Hero load animation (split-text reveal)
import { gsap, SplitText } from '../lib/gsap.js';

export function initHero() {
  const root = document.querySelector('[data-component="hero"]');
  if (!root) return null;

  const title = root.querySelector('[data-animate="hero-title"]');
  const fades = root.querySelectorAll('[data-animate="fade"]');
  const mono = root.querySelector('.hero__bg-mono');

  const tl = gsap.timeline({ delay: 0.15 });

  if (title) {
    const split = new SplitText(title, { type: 'lines', linesClass: 'split-line' });
    split.lines.forEach((l) => {
      const wrap = document.createElement('span');
      wrap.style.display = 'block';
      wrap.style.overflow = 'hidden';
      l.parentNode.insertBefore(wrap, l);
      wrap.appendChild(l);
    });
    tl.from(split.lines, {
      yPercent: 115, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out',
    });
  }

  tl.from(fades, { y: 26, opacity: 0, duration: 0.9, stagger: 0.12 }, '-=0.7');

  if (mono) {
    gsap.fromTo(mono, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 2.2, ease: 'power2.out' });
  }

  return tl;
}
