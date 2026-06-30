// BALDRAM v5 — entry point. Wires the scroll system (Lenis) + motion (GSAP), then
// boots each section module. Boot order is intentional: scroll → chrome → preloader
// → content/motion. Each concern lives in its own module under animations/ & sections/.
import { initLenis } from './lib/lenis.js';
import { ScrollTrigger } from './lib/gsap.js';
import { cursor, magnetic } from './animations/interaction.js';
import { reveals, frameParallax, sectionReveal } from './animations/reveals.js';
import { marquee, scrollFill, stackSections } from './animations/scroll-fx.js';
import { heroSequence } from './sections/hero.js';
import { preloader } from './sections/preloader.js';
import { servicesIndex } from './sections/services.js';
import { testimonialsStack } from './sections/testimonials.js?v=11';
import { hscroll } from './sections/gallery.js';
import { navScroll } from './sections/nav.js';

function boot() {
  initLenis();
  cursor();
  magnetic();
  navScroll();
  preloader().then(async () => {
    await reveals();
    stackSections();
    heroSequence();
    marquee();
    servicesIndex();
    testimonialsStack();
    scrollFill();
    frameParallax();
    sectionReveal();
    hscroll('.gal2', '[data-gal-track]');
    hscroll('.bg', '[data-bgal2-track]');
    ScrollTrigger.refresh();
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
