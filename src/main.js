// src/main.js — Entry point (editorial build)
import { initLenis } from './lib/lenis.js';
import { ScrollTrigger } from './lib/gsap.js';
import { initCursor } from './animations/cursor.js';
import { initMagnetic } from './animations/magnetic.js';
import { initNav } from './animations/nav.js';
import { initPreloader } from './animations/preloader.js';
import { initReveals } from './animations/reveal.js';
import { initMarquee } from './animations/marquee.js';
import { initParallax } from './animations/parallax.js';

function initApp() {
  initLenis();      // scroll system
  initCursor();     // editorial cursor
  initMagnetic();   // magnetic interactives
  initNav();        // nav chrome + running index

  initPreloader().then(() => {
    initReveals();  // line-mask headings, rules, fades
    initMarquee();  // editorial strip
    initParallax(); // imagery parallax
    ScrollTrigger.refresh();
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
