// Horizontal scroll galleries (pinned scrub on desktop; native swipe on touch).
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { $, reduced, fine } from '../utils/dom.js';

export function hscroll(secSel, trackSel) {
  const sec = $(secSel); if (!sec) return;
  const track = $(trackSel, sec); if (!track) return;
  if (reduced || !fine) { sec.style.height = 'auto'; track.style.overflowX = 'auto'; track.style.scrollSnapType = 'x mandatory'; return; }
  const amount = () => Math.max(0, track.scrollWidth - window.innerWidth);
  gsap.to(track, { x: () => -amount(), ease: 'none',
    scrollTrigger: { trigger: sec, pin: true, scrub: 1, anticipatePin: 1, start: 'top top', end: () => '+=' + amount(), invalidateOnRefresh: true } });
}
