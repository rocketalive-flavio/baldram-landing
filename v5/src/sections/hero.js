// Hero — cinematic razor scroll-sequence (full-bleed, pinned) with the textured
// 3D monogram floating in front for extra impact.
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { $, reduced, fine } from '../utils/dom.js';
import { initSymbol3D } from '../lib/symbol3d.js';

// Intro reveal (played by the preloader): canvas fades via CSS [data-ready];
// here we lift the statement in under it.
export function heroIntro() {
  const foot = $('.hero__fbfoot');
  if (foot) gsap.fromTo(foot,
    { autoAlpha: 0, y: 18 },
    { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out', delay: .6 });
}

// Full-bleed razor scroll-"video" via image-frame sequence (pinned, scrubbed).
// The 3D monogram stays pinned on top and scales up subtly across the scroll.
export function heroSequence() {
  const sec = $('[data-hero-fb]'); if (!sec) return;
  const img = $('[data-hero-seq]', sec); if (!img) return;
  if (reduced || !fine) return;   // touch/reduced: static first frame
  const c3d = $('.hero__c3d', sec);
  const N = 40;
  const frames = [];
  for (let i = 1; i <= N; i++) { const im = new Image(); im.src = `../assets/razor-seq/f${String(i).padStart(3, '0')}.jpg`; frames.push(im); }
  let cur = 0;
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: '+=140%', pin: true, scrub: 0.3, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: (self) => {
      const idx = Math.min(N - 1, Math.max(0, Math.round(self.progress * (N - 1))));
      if (idx !== cur) { cur = idx; img.src = frames[idx].src; }
      if (c3d) c3d.style.transform = 'scale(' + (1 + 0.18 * self.progress) + ')';
    },
  });
}

// Boot the extruded PB monogram and only render it while the hero is on screen.
export function heroSymbol3D() {
  const box = $('[data-hero-3d]'); if (!box) return;
  const rig = initSymbol3D(box, 'cream', { clip: true, envUrl: '/assets/hero-interior-ai.jpg' }); if (!rig) return;
  if (reduced) return; // static frame, no render loop to gate
  if (window.IntersectionObserver) {
    new IntersectionObserver(
      ([e]) => rig.setActive(e.isIntersecting),
      { threshold: 0.01 }
    ).observe(box);
  }
}
