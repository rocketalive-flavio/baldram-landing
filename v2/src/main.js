// BALDRAM v2 — main.js (native scroll; GSAP/ScrollTrigger for craft)
import { gsap, ScrollTrigger, SplitText } from './lib/gsap.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Cursor ---------- */
function cursor() {
  if (!fine) return;
  const d = $('[data-cur]'), r = $('[data-cur-r]');
  if (!d || !r) return;
  document.body.classList.add('cursoron');
  const dx = gsap.quickTo(d, 'x', { duration: 0.1 }), dy = gsap.quickTo(d, 'y', { duration: 0.1 });
  const rx = gsap.quickTo(r, 'x', { duration: 0.42, ease: 'power3' }), ry = gsap.quickTo(r, 'y', { duration: 0.42, ease: 'power3' });
  addEventListener('mousemove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  $$('a, button, .cta, [data-mag], .svc__row, .uc, .bb__row').forEach((el) => {
    el.addEventListener('mouseenter', () => r.dataset.h = 'true');
    el.addEventListener('mouseleave', () => r.dataset.h = 'false');
  });
}

/* ---------- Magnetic ---------- */
function magnetic() {
  if (!fine) return;
  $$('[data-mag]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('mousemove', (e) => {
      const b = el.getBoundingClientRect();
      xTo((e.clientX - (b.left + b.width / 2)) * 0.3);
      yTo((e.clientY - (b.top + b.height / 2)) * 0.3);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
}

/* ---------- Word reveal ---------- */
function splitWords(el) {
  const sp = new SplitText(el, { type: 'words' });
  sp.words.forEach((w) => {
    const wrap = document.createElement('span');
    wrap.className = 'w';
    w.parentNode.insertBefore(wrap, w);
    wrap.appendChild(w);
  });
  return sp.words;
}

/* ---------- Preloader ---------- */
function preloader() {
  const pl = $('[data-pl]');
  if (!pl || reduced) { if (pl) pl.style.display = 'none'; return Promise.resolve(); }
  const mono = $('[data-pl-mono]'), bar = $('[data-pl-bar]'), count = $('[data-pl-count]');
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return; settled = true;
      pl.style.pointerEvents = 'none';
      pl.style.transform = 'translateY(-100%)';   // guarantee it never covers
      resolve();
    };
    const c = { v: 0 };
    const tl = gsap.timeline({ onComplete: finish });
    gsap.set(mono, { yPercent: 120, opacity: 0 });
    tl.to(mono, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power3.out' })
      .to(bar, { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }, '-=0.4')
      .to(c, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => { if (count) count.textContent = Math.round(c.v); } }, '<')
      .to($('.pl__count'), { opacity: 0, duration: 0.4 }, '-=0.2')
      .to(mono, { opacity: 0, yPercent: -30, duration: 0.5, ease: 'power2.in' }, '-=0.1')
      .to(pl, { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '-=0.1');
    setTimeout(finish, 3500);   // safety: reveal page even if rAF is throttled
  });
}

/* ---------- Reveals ---------- */
function reveals() {
  // Fades via IntersectionObserver — robust (independent of rAF/scroll events,
  // so content is never left permanently invisible).
  const fades = $$('[data-fade]');
  gsap.set(fades, { opacity: 0, y: 26 });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      gsap.to(e.target, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' });
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  fades.forEach((el) => io.observe(el));

  // Section headings with [data-words]: hero on load, others on view
  $$('[data-words]').forEach((el) => {
    const words = splitWords(el);
    gsap.set(words, { yPercent: 110 });
    const play = () => gsap.to(words, { yPercent: 0, duration: 1, stagger: 0.06, ease: 'power4.out' });
    if (el.closest('.hero2')) {
      gsap.delayedCall(0.2, play);
    } else {
      const wio = new IntersectionObserver((ents) => {
        ents.forEach((e) => { if (e.isIntersecting) { play(); wio.disconnect(); } });
      }, { threshold: 0.25 });
      wio.observe(el);
    }
  });

  // Failsafe: if the tab was backgrounded at load (rAF/gsap paused), reveal any
  // STILL-hidden content that is in the viewport. Below-the-fold scroll reveals
  // are left intact so the choreography survives.
  setTimeout(() => {
    const inView = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
    $$('[data-fade]').forEach((el) => {
      if (inView(el) && parseFloat(getComputedStyle(el).opacity) < 0.05) { el.style.opacity = '1'; el.style.transform = 'none'; }
    });
    $$('[data-words]').forEach((h) => {
      if (inView(h)) h.querySelectorAll('.w > *').forEach((s) => { s.style.transform = 'translateY(0)'; });
    });
  }, 4500);
}

/* ---------- Parallax ---------- */
function parallax() {
  if (reduced) return;
  $$('[data-parallax-hero]').forEach((el) => {
    gsap.to($('img', el) || el, { yPercent: 16, ease: 'none',
      scrollTrigger: { trigger: el.closest('section, header') || el, start: 'top top', end: 'bottom top', scrub: true } });
  });
  $$('[data-parallax-plate]').forEach((el) => {
    gsap.fromTo($('img', el) || el, { yPercent: -8 }, { yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- Marquee (native scroll velocity) ---------- */
function marquee() {
  const t = $('[data-mq]');
  if (!t) return;
  t.innerHTML += t.innerHTML;
  const loop = gsap.to(t, { xPercent: -50, repeat: -1, duration: 26, ease: 'none' });
  let lastY = window.scrollY;
  addEventListener('scroll', () => {
    const y = window.scrollY, v = y - lastY; lastY = y;
    const dir = v >= 0 ? 1 : -1;
    gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) * 0.05, 4)), duration: 0.4, overwrite: true });
  }, { passive: true });
}

/* ---------- Story media swap ---------- */
function story() {
  const beats = $$('.beat'), phs = $$('.story__media .ph');
  if (!beats.length || !phs.length) return;
  const setPh = (i) => phs.forEach((p, j) => p.classList.toggle('on', j === i));
  beats.forEach((b, i) => ScrollTrigger.create({
    trigger: b, start: 'top 60%', end: 'bottom 60%',
    onToggle: (self) => { if (self.isActive) setPh(i); },
  }));
}

/* ---------- Services interactive ---------- */
function services() {
  const rows = $$('.svc__row'), img = $('[data-svc-preview] .ph img'), cap = $('[data-svc-cap]');
  if (!rows.length || !img) return;
  const activate = (row) => {
    rows.forEach((r) => r.classList.toggle('on', r === row));
    const src = row.dataset.img;
    if (img.getAttribute('src') !== src) {
      gsap.to(img, { opacity: 0, duration: 0.18, onComplete: () => { img.src = src; gsap.to(img, { opacity: 1, duration: 0.35 }); } });
    }
    if (cap) cap.textContent = row.dataset.cap || '';
  };
  rows.forEach((row) => { row.addEventListener('mouseenter', () => activate(row)); row.addEventListener('click', () => activate(row)); });
}

/* ---------- Barbers peek ---------- */
function barbers() {
  if (!fine) return;
  const peek = $('[data-bb-peek]'); if (!peek) return;
  const pimg = $('img', peek), rows = $$('.bb__row'), list = $('[data-bb-list]');
  const xTo = gsap.quickTo(peek, 'x', { duration: 0.5, ease: 'power3' });
  const yTo = gsap.quickTo(peek, 'y', { duration: 0.55, ease: 'power3' });
  list.addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); });
  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => { pimg.src = row.dataset.img; peek.classList.add('on'); });
    row.addEventListener('mouseleave', () => peek.classList.remove('on'));
  });
}

/* ---------- Boot ---------- */
function boot() {
  cursor();
  magnetic();
  preloader().then(() => {
    reveals();
    parallax();
    marquee();
    story();
    services();
    barbers();
    ScrollTrigger.refresh();
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
