// BALDRAM v5 — main.js (editorial bold; Lenis + GSAP line-mask motion)
import { gsap, ScrollTrigger, SplitText } from './lib/gsap.js';
import { initLenis, lenisStop, lenisStart } from './lib/lenis.js';
import { initScissors3D } from './lib/scissors3d.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

function cursor() {
  if (!fine) return;
  const d = $('[data-cur]'), r = $('[data-cur-r]'); if (!d || !r) return;
  document.body.classList.add('cursoron');
  const dx = gsap.quickTo(d, 'x', { duration: 0.1 }), dy = gsap.quickTo(d, 'y', { duration: 0.1 });
  const rx = gsap.quickTo(r, 'x', { duration: 0.42, ease: 'power3' }), ry = gsap.quickTo(r, 'y', { duration: 0.42, ease: 'power3' });
  addEventListener('mousemove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  $$('a, button, [data-mag]').forEach((el) => {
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

function heroIntro() {
  const wm = $('[data-hero-wm]');
  if (wm) gsap.fromTo(wm, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'power4.out' });
}

function preloader() {
  const pl = $('[data-pl]');
  if (!pl || reduced) { if (pl) pl.style.display = 'none'; lenisStart(); heroIntro(); return Promise.resolve(); }
  lenisStop();
  const w = $('[data-pl-w]'), bar = $('[data-pl-bar]'), c = $('[data-pl-c]');
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (done) return; done = true; pl.style.pointerEvents = 'none'; pl.style.transform = 'translateY(-100%)'; lenisStart(); heroIntro(); resolve(); };
    const cnt = { v: 0 };
    gsap.set(w, { yPercent: 115 });
    gsap.timeline({ onComplete: finish })
      .to(w, { yPercent: 0, duration: 0.8, ease: 'power3.out' })
      .to(bar, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, '-=0.3')
      .to(cnt, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { if (c) c.textContent = Math.round(cnt.v); } }, '<')
      .to([w, c], { opacity: 0, duration: 0.4 }, '+=0.05')
      .to(pl, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.1');
    setTimeout(finish, 3500);
  });
}

async function reveals() {
  await document.fonts.ready;
  const fades = $$('[data-fade]');
  gsap.set(fades, { opacity: 0, y: 22 });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    gsap.to(e.target, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }); io.unobserve(e.target);
  }), { threshold: 0.12 });
  fades.forEach((el) => io.observe(el));

  const splits = [];
  $$('[data-words]').forEach((el) => {
    const s = new SplitText(el, { type: 'lines', mask: 'lines' });
    gsap.set(s.lines, { yPercent: 110 });
    const rec = { el, s, played: false };
    const play = () => { if (rec.played) return; rec.played = true; gsap.to(s.lines, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.1 }); };
    splits.push(rec);
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: play });
  });
  setTimeout(() => {
    const inV = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
    splits.forEach((r) => { if (!r.played && inV(r.el)) { r.played = true; gsap.set(r.s.lines, { yPercent: 0 }); } });
    $$('[data-fade]').forEach((el) => { if (inV(el) && parseFloat(getComputedStyle(el).opacity) < 0.05) { el.style.opacity = '1'; el.style.transform = 'none'; } });
  }, 4500);
}

function marquee() {
  const t = $('[data-mq]'); if (!t) return;
  t.innerHTML += t.innerHTML;
  const loop = gsap.to(t, { xPercent: -50, repeat: -1, duration: 30, ease: 'none' });
  let lastY = window.scrollY;
  addEventListener('scroll', () => {
    const y = window.scrollY, v = y - lastY; lastY = y;
    gsap.to(loop, { timeScale: (v >= 0 ? 1 : -1) * (1 + Math.min(Math.abs(v) * 0.05, 4)), duration: 0.4, overwrite: true });
  }, { passive: true });
}

function servicesIndex() {
  const sec = $('[data-svc]'); if (!sec) return;
  const rows = $$('[data-svc-row]', sec);
  const figs = $$('.svc__fig', sec);
  if (!rows.length) return;
  let active = -1;
  const TONES = ['#16241e', '#241712', '#0f1714', '#1d1a13', '#20101a', '#13201b', '#241712', '#1d1a13'];
  const activate = (i) => {
    if (i === active) return; active = i;
    rows.forEach((r, j) => r.classList.toggle('is-active', j === i));
    figs.forEach((f, j) => f.classList.toggle('is-active', j === i));
    sec.style.backgroundColor = TONES[i] || TONES[0];
  };
  activate(0);
  if (fine) rows.forEach((r, i) => r.addEventListener('mouseenter', () => activate(i)));
  // active service = the band crossing the exact viewport centre (where the scissors sits)
  rows.forEach((r, i) => ScrollTrigger.create({ trigger: r, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => { if (s.isActive) activate(i); } }));

  // 3D scissors (WebGL GLB), rotates on scroll through the section
  if (reduced || !fine) return;
  const container = $('[data-svc-3d]', sec); if (!container) return;
  const s3d = initScissors3D(container);
  if (s3d) {
    const st = ScrollTrigger.create({
      trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true,
      onUpdate: (self) => {
        // Freeze rotation the instant the scroll settles, so the scissors never keeps
        // "drifting on its own" through the smooth-scroll (Lenis) inertia tail.
        if (Math.abs(self.getVelocity()) < 40) return;
        s3d.setProgress(self.progress);
      },
    });
    s3d.setProgress(st.progress); // correct resting angle for the current scroll position on load
  }
}

function testimonials() {
  const items = $$('[data-tst]'); const idxEl = $('[data-tst-index]');
  if (items.length < 2) return;
  const total = items.length; let cur = 0, timer = null;
  const show = (i) => { cur = (i + total) % total; items.forEach((it, j) => it.classList.toggle('is-on', j === cur));
    if (idxEl) idxEl.textContent = String(cur + 1).padStart(2, '0'); };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const start = () => { stop(); timer = setInterval(() => show(cur + 1), 6000); };
  show(0); start();
  $('[data-tst-next]') && $('[data-tst-next]').addEventListener('click', () => { show(cur + 1); start(); });
  $('[data-tst-prev]') && $('[data-tst-prev]').addEventListener('click', () => { show(cur - 1); start(); });
  const sec = items[0].closest('section');
  if (sec && fine) { sec.addEventListener('mouseenter', stop); sec.addEventListener('mouseleave', start); }
}

function hscroll(secSel, trackSel) {
  const sec = $(secSel); if (!sec) return;
  const track = $(trackSel, sec); if (!track) return;
  if (reduced || !fine) { sec.style.height = 'auto'; track.style.overflowX = 'auto'; track.style.scrollSnapType = 'x mandatory'; return; }
  const amount = () => Math.max(0, track.scrollWidth - window.innerWidth);
  gsap.to(track, { x: () => -amount(), ease: 'none',
    scrollTrigger: { trigger: sec, pin: true, scrub: 1, anticipatePin: 1, start: 'top top', end: () => '+=' + amount(), invalidateOnRefresh: true } });
}

/* ---------- Scroll-fill statement (pinned word paint) ---------- */
function scrollFill() {
  const sec = $('[data-fill-sec]'); if (!sec) return;
  const el = $('[data-fill]', sec); if (!el) return;
  const words = [];
  const frag = document.createDocumentFragment();
  [...el.childNodes].forEach((node) => {
    const accent = node.nodeType === 1 && node.tagName === 'EM';
    node.textContent.split(/(\s+)/).forEach((tok) => {
      if (tok === '') return;
      if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
      const s = document.createElement('span'); s.className = 'w' + (accent ? ' accent' : ''); s.textContent = tok;
      frag.appendChild(s); words.push(s);
    });
  });
  el.textContent = ''; el.appendChild(frag);
  const prog = $('[data-fill-prog]', sec);
  if (reduced) { words.forEach((w) => w.classList.add('on')); return; }
  // No pin — paint as the statement travels through the viewport (no void, no layout break).
  ScrollTrigger.create({
    trigger: sec, scrub: 0.6, start: 'top 78%', end: 'bottom 38%', invalidateOnRefresh: true,
    onUpdate: (self) => {
      const n = Math.round(self.progress * words.length * 1.08);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
      if (prog) prog.textContent = String(Math.min(100, Math.round(self.progress * 100))).padStart(2, '0') + ' / 100';
    },
  });
}

/* ---------- Parallax inside framed photos ---------- */
function frameParallax() {
  if (reduced || !fine) return;
  const imgs = $$('.intro__plate img, .un__plate img, .phil2__img img, .club__media img');
  imgs.forEach((img) => {
    gsap.fromTo(img, { yPercent: -7, scale: 1.16 }, { yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- TCHÃ 1 — cinematic pinned hero ---------- */
function heroCinematic() {
  if (reduced || !fine) return;
  const hero = $('.hero'), plate = $('.hero__plate'), wm = $('.hero__wm');
  if (!hero || !plate || !wm) return;
  gsap.set(plate, { transformOrigin: '72% 58%', willChange: 'transform' });
  const tl = gsap.timeline({ scrollTrigger: {
    trigger: hero, start: 'top top', end: '+=130%', pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true,
  } });
  tl.to(plate, { scale: 2.15, xPercent: -24, yPercent: -44, ease: 'none' }, 0)
    .to([$('.hero__meta'), $('.hero__sub'), $('.hero__statement'), $('.hero__lede'), $('.hero__foot')],
        { autoAlpha: 0, ease: 'none', duration: 0.55 }, 0)
    .to(wm, { yPercent: -10, ease: 'none' }, 0);
}

/* ---------- TCHÃ 2 — signature section wipe-reveal ---------- */
function sectionReveal() {
  if (reduced || !fine) return;
  const blocks = $$('.intro__plate, .un__plate, .phil2__img');
  blocks.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;  // visible at load → leave alone
    gsap.set(el, { clipPath: 'inset(0 0 100% 0)' });
    gsap.to(el, { clipPath: 'inset(0 0 0% 0)', ease: 'power3.out', duration: 1.1,
      scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
  });
}

/* ---------- Section transitions — sticky stack (next scales in over previous) ---------- */
function stackSections() {
  if (reduced || !fine) return;
  // Contained stack: Club is sticky (CSS) and Filosofia rises over it, smaller→full.
  const fill = $('.fill');
  if (!fill) return;
  gsap.fromTo(fill, { scale: 0.9, borderRadius: '30px' }, {
    scale: 1, borderRadius: '0px', ease: 'none',
    scrollTrigger: { trigger: fill, start: 'top bottom', end: 'top top', scrub: true },
  });
}

/* ---------- Hero full-bleed razor scroll-sequence (image frames) ---------- */
function heroSequence() {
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

/* ---------- Depoimentos — one quote at a time, crossfade + auto-rotate ---------- */
// Robust by design: no pin, no scrubbed timeline. The section is a single viewport
// with the salão photo fixed behind, and exactly one testimonial visible — it cross-
// fades on a timer and on dot click. Nothing here can desync on fast scroll.
function testimonialsStack() {
  const sec = $('[data-tst-stack]'); if (!sec) return;
  const cards = $$('.tst2__card', sec);
  if (cards.length < 2) { cards[0]?.classList.add('is-on'); return; }

  // subtle background settle as the section enters (skipped for reduced-motion)
  const bg = $('.tst2__bg', sec);
  if (bg && !reduced) gsap.fromTo(bg, { scale: 1.1 }, { scale: 1, ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });

  // build dots
  const nav = $('[data-tst-nav]', sec);
  const dots = cards.map((_, i) => {
    const b = document.createElement('button');
    b.className = 'tst2__dot'; b.type = 'button';
    b.setAttribute('aria-label', 'Depoimento ' + (i + 1));
    nav && nav.appendChild(b);
    return b;
  });

  let cur = -1, timer = null;
  const DURATION = 5200;
  const show = (i) => {
    cur = (i + cards.length) % cards.length;
    cards.forEach((c, j) => c.classList.toggle('is-on', j === cur));
    dots.forEach((d, j) => d.classList.toggle('is-on', j === cur));
  };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const start = () => { if (reduced) return; stop(); timer = setInterval(() => show(cur + 1), DURATION); };

  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
  show(0);

  // only auto-rotate while the section is on screen
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top',
    onToggle: (s) => (s.isActive ? start() : stop()) });
}

/* ---------- Header — transparent at top, bg appears on scroll ---------- */
function navScroll() {
  const nav = $('[data-nav]'); if (!nav) return;
  ScrollTrigger.create({ start: 60, end: 'max', onToggle: (s) => nav.classList.toggle('is-stuck', s.isActive) });
}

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
