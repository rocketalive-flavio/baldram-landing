// BALDRAM v4 — main.js
import { gsap, ScrollTrigger, SplitText } from './lib/gsap.js';
import { initReel } from './animations/webgl-reel.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

function cursor() {
  if (!fine) return;
  const d = $('[data-cur]'), r = $('[data-cur-r]'); if (!d || !r) return;
  document.body.classList.add('cursoron');
  const dx = gsap.quickTo(d, 'x', { duration: 0.1 }), dy = gsap.quickTo(d, 'y', { duration: 0.1 });
  const rx = gsap.quickTo(r, 'x', { duration: 0.42, ease: 'power3' }), ry = gsap.quickTo(r, 'y', { duration: 0.42, ease: 'power3' });
  addEventListener('mousemove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  $$('a, button, .cta, [data-mag]').forEach((el) => {
    el.addEventListener('mouseenter', () => r.dataset.h = 'true');
    el.addEventListener('mouseleave', () => r.dataset.h = 'false');
  });
}

function magnetic() {
  if (!fine) return;
  $$('[data-mag]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('mousemove', (e) => { const b = el.getBoundingClientRect();
      xTo((e.clientX - (b.left + b.width / 2)) * 0.3); yTo((e.clientY - (b.top + b.height / 2)) * 0.3); });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
}

function preloader() {
  const pl = $('[data-pl]');
  if (!pl || reduced) { if (pl) pl.style.display = 'none'; return Promise.resolve(); }
  const mono = $('[data-pl-mono]'), bar = $('[data-pl-bar]'), count = $('[data-pl-count]');
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (done) return; done = true; pl.style.pointerEvents = 'none'; pl.style.transform = 'translateY(-100%)'; resolve(); };
    const c = { v: 0 };
    gsap.set(mono, { yPercent: 30, opacity: 0 });
    gsap.timeline({ onComplete: finish })
      .to(mono, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power3.out' })
      .to(bar, { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }, '-=0.4')
      .to(c, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => { if (count) count.textContent = Math.round(c.v); } }, '<')
      .to(mono, { opacity: 0, scale: 0.96, duration: 0.45, ease: 'power2.in' }, '+=0.1')
      .to(pl, { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '-=0.1');
    setTimeout(finish, 3500);
  });
}

function reveals() {
  const fades = $$('[data-fade]');
  gsap.set(fades, { opacity: 0, y: 26 });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    gsap.to(e.target, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }); io.unobserve(e.target);
  }), { threshold: 0.15 });
  fades.forEach((el) => io.observe(el));

  $$('[data-words]').forEach((el) => {
    const sp = new SplitText(el, { type: 'words' });
    sp.words.forEach((w) => { const wr = document.createElement('span'); wr.className = 'w'; w.parentNode.insertBefore(wr, w); wr.appendChild(w); });
    gsap.set(sp.words, { yPercent: 110 });
    const wio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) {
      gsap.to(sp.words, { yPercent: 0, duration: 1, stagger: 0.06, ease: 'power4.out' }); wio.disconnect();
    } }), { threshold: 0.3 });
    wio.observe(el);
  });
  // failsafe — never leave in-view content hidden
  setTimeout(() => {
    const inV = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
    $$('[data-fade]').forEach((el) => { if (inV(el) && parseFloat(getComputedStyle(el).opacity) < 0.05) { el.style.opacity = '1'; el.style.transform = 'none'; } });
    $$('[data-words] .w > *').forEach((s) => { if (inV(s)) s.style.transform = 'translateY(0)'; });
  }, 4500);
}

function marquee() {
  const t = $('[data-mq]'); if (!t) return;
  t.innerHTML += t.innerHTML;
  const loop = gsap.to(t, { xPercent: -50, repeat: -1, duration: 26, ease: 'none' });
  let lastY = scrollY;
  addEventListener('scroll', () => { const y = scrollY, v = y - lastY; lastY = y;
    gsap.to(loop, { timeScale: (v >= 0 ? 1 : -1) * (1 + Math.min(Math.abs(v) * 0.05, 4)), duration: 0.4, overwrite: true }); }, { passive: true });
}

function boot() {
  cursor();
  magnetic();
  initReel();          // start the WebGL film immediately (shows frame 1)
  preloader().then(() => {
    reveals();
    marquee();
    ScrollTrigger.refresh();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
