// Hero — wordmark intro (played by the preloader) + full-bleed razor scroll-sequence.
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { $, reduced, fine } from '../utils/dom.js';

export function heroIntro() {
  const wm = $('[data-hero-wm]');
  if (wm) gsap.fromTo(wm, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'power4.out' });
}

// Full-bleed razor scroll-"video" via image-frame sequence (pinned, scrubbed).
export function heroSequence() {
  const sec = $('[data-hero-fb]'); if (!sec) return;
  const img = $('[data-hero-seq]', sec); if (!img) return;
  if (reduced || !fine) return;   // touch/reduced: static first frame
  const wm = $('.hero__wm', sec);
  const N = 40;
  const frames = [];
  for (let i = 1; i <= N; i++) { const im = new Image(); im.src = `../assets/razor-seq/f${String(i).padStart(3, '0')}.jpg`; frames.push(im); }
  let cur = 0;
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: '+=135%', pin: true, scrub: 0.3, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: (self) => {
      const idx = Math.min(N - 1, Math.max(0, Math.round(self.progress * (N - 1))));
      if (idx !== cur) { cur = idx; img.src = frames[idx].src; }
      if (wm) wm.style.transform = 'scale(' + (1 + 0.34 * (1 - self.progress)) + ')';
    },
  });
}
