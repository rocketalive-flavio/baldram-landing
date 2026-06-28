// BALDRAM v3 — main.js (Lenis smooth scroll + GSAP/ScrollTrigger; editorial motion)
import { gsap, ScrollTrigger, SplitText } from './lib/gsap.js';
import { initLenis, lenisStop, lenisStart } from './lib/lenis.js';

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
  $$('a, button, .cta, [data-mag], [data-si-row], .uc, .bg2__item').forEach((el) => {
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

/* ---------- Preloader ---------- */
function preloader() {
  const pl = $('[data-pl]');
  if (!pl || reduced) { if (pl) pl.style.display = 'none'; lenisStart(); return Promise.resolve(); }
  lenisStop();
  const mono = $('[data-pl-mono]'), bar = $('[data-pl-bar]'), count = $('[data-pl-count]');
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return; settled = true;
      pl.style.pointerEvents = 'none';
      pl.style.transform = 'translateY(-100%)';
      lenisStart();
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
    setTimeout(finish, 3500);   // safety reveal
  });
}

/* ---------- Reveals (line-mask — the signature gesture) ---------- */
async function reveals() {
  await document.fonts.ready;   // always split AFTER fonts load (line breaks)

  const fades = $$('[data-fade]');
  gsap.set(fades, { opacity: 0, y: 24 });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      gsap.to(e.target, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' });
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  fades.forEach((el) => io.observe(el));

  const splits = [];
  $$('[data-words]').forEach((el) => {
    const split = new SplitText(el, { type: 'lines', mask: 'lines' });
    gsap.set(split.lines, { yPercent: 110 });
    const rec = { el, split, played: false };
    const play = () => { if (rec.played) return; rec.played = true;
      gsap.to(split.lines, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.1 }); };
    splits.push(rec);
    if (el.closest('.hero2')) gsap.delayedCall(0.2, play);
    else ScrollTrigger.create({ trigger: el, start: 'top 84%', once: true, onEnter: play });
  });

  // Failsafe: reveal any still-hidden in-view lines (backgrounded-tab load).
  setTimeout(() => {
    const inView = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
    splits.forEach((rec) => { if (!rec.played && inView(rec.el)) { rec.played = true; gsap.set(rec.split.lines, { yPercent: 0 }); } });
    $$('[data-fade]').forEach((el) => { if (inView(el) && parseFloat(getComputedStyle(el).opacity) < 0.05) { el.style.opacity = '1'; el.style.transform = 'none'; } });
  }, 4500);
}

/* ---------- Parallax ---------- */
function parallax() {
  if (reduced) return;
  $$('[data-parallax-hero]').forEach((el) => {
    gsap.to($('img', el) || el, { yPercent: 14, ease: 'none',
      scrollTrigger: { trigger: el.closest('section, header') || el, start: 'top top', end: 'bottom top', scrub: true } });
  });
  $$('[data-parallax-plate]').forEach((el) => {
    gsap.fromTo($('img', el) || el, { yPercent: -8 }, { yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- Marquee ---------- */
function marquee() {
  const t = $('[data-mq]');
  if (!t) return;
  t.innerHTML += t.innerHTML;
  const loop = gsap.to(t, { xPercent: -50, repeat: -1, duration: 28, ease: 'none' });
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

/* ---------- Serviços: editorial index + sticky media ---------- */
function servicesIndex() {
  const rows = $$('[data-si-row]'), media = $('[data-si-media]');
  if (!rows.length || !media) return;
  const img = $('img', media);
  let active = -1;
  const activate = (i) => {
    if (i === active) return; active = i;
    rows.forEach((r, j) => r.classList.toggle('is-active', j === i));
    const src = rows[i].dataset.img;
    if (img && img.getAttribute('src') !== src) {
      gsap.to(img, { opacity: 0, duration: 0.2, onComplete: () => { img.src = src; gsap.to(img, { opacity: 1, duration: 0.45, ease: 'power2.out' }); } });
    }
  };
  activate(0);
  if (fine) rows.forEach((r, i) => r.addEventListener('mouseenter', () => activate(i)));
  // Scroll-driven active (touch / no-hover): whichever row is centered.
  rows.forEach((r, i) => ScrollTrigger.create({
    trigger: r, start: 'top 60%', end: 'bottom 60%',
    onToggle: (s) => { if (s.isActive) activate(i); },
  }));
}

/* ---------- Depoimentos: one at a time ---------- */
function testimonials() {
  const items = $$('[data-tst]'); const idxEl = $('[data-tst-index]');
  if (items.length < 2) return;
  const total = items.length; let cur = 0, timer = null;
  const show = (i) => { items.forEach((it, j) => it.classList.toggle('is-on', j === i)); if (idxEl) idxEl.textContent = String(i + 1).padStart(2, '0'); };
  const next = () => { cur = (cur + 1) % total; show(cur); };
  const start = () => { stop(); timer = setInterval(next, 5500); };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  show(0); start();
  const sec = items[0].closest('section');
  if (sec && fine) { sec.addEventListener('mouseenter', stop); sec.addEventListener('mouseleave', start); }
}

/* ---------- Horizontal pinned scroll (gallery + barbers) ---------- */
function hscroll(secSel, trackSel) {
  const sec = $(secSel); if (!sec) return;
  const track = $(trackSel, sec); if (!track) return;
  if (reduced || !fine) {
    sec.style.height = 'auto';
    track.style.overflowX = 'auto';
    track.style.scrollSnapType = 'x mandatory';
    return;
  }
  const amount = () => Math.max(0, track.scrollWidth - window.innerWidth);
  gsap.to(track, {
    x: () => -amount(), ease: 'none',
    scrollTrigger: { trigger: sec, pin: true, scrub: 1, anticipatePin: 1, start: 'top top', end: () => '+=' + amount(), invalidateOnRefresh: true },
  });
}

/* ---------- Boot ---------- */
function boot() {
  initLenis();
  cursor();
  magnetic();
  preloader().then(async () => {
    await reveals();
    parallax();
    marquee();
    story();
    servicesIndex();
    testimonials();
    hscroll('.gal', '[data-gal-track]');
    hscroll('.bgal2', '[data-bgal2-track]');
    ScrollTrigger.refresh();
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
