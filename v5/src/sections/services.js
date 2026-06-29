// Serviços — editorial index: active service follows the band at viewport centre
// (shifts the section tone + active photo). The 3D scissors is a STILL hero object.
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { initScissors3D } from '../lib/scissors3d.js';
import { $, $$, reduced, fine } from '../utils/dom.js';

export function servicesIndex() {
  const sec = $('[data-svc]'); if (!sec) return;
  const rows = $$('[data-svc-row]', sec);
  const figs = $$('.svc__fig', sec);
  if (!rows.length) return;
  let active = -1;
  const TONES = ['#16241e', '#241712', '#0f1714', '#1d1a13', '#20101a', '#13201b', '#241712', '#1d1a13'];

  // 3D scissors — driven by the ACTIVE SERVICE, not the raw scroll. Each service maps
  // to a fixed angle (progress i/(N-1), first → last). When a service reaches the
  // viewport centre the scissors does ONE deliberate 0.6s turn to that angle, then
  // holds still. No scroll-scrub, so it can't drift on the smooth-scroll inertia.
  let s3d = null;
  if (!reduced && fine) {
    const container = $('[data-svc-3d]', sec);
    if (container) s3d = initScissors3D(container);
  }
  const N = rows.length;
  const prog = { v: 0 };
  const scissorsTo = (i) => {
    if (!s3d) return;
    gsap.to(prog, { v: N > 1 ? i / (N - 1) : 0, duration: 0.6, ease: 'power3.out', overwrite: true,
      onUpdate: () => s3d.setProgress(prog.v) });
  };

  const activate = (i) => {
    if (i === active) return; active = i;
    rows.forEach((r, j) => r.classList.toggle('is-active', j === i));
    figs.forEach((f, j) => f.classList.toggle('is-active', j === i));
    sec.style.backgroundColor = TONES[i] || TONES[0];
    scissorsTo(i);
  };
  activate(0);
  if (fine) rows.forEach((r, i) => r.addEventListener('mouseenter', () => activate(i)));
  // active service = the band crossing the exact viewport centre (where the scissors sits)
  rows.forEach((r, i) => ScrollTrigger.create({ trigger: r, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => { if (s.isActive) activate(i); } }));

  // fade the fixed scissors-canvas overlay in/out with the section (present from the
  // first service to the last, always centred) — and SPIN IT IN on entrance so it's
  // already rotating the moment the section appears.
  // only show the scissors once the dark Serviços section actually covers the centre
  // (not while the previous cream section is still on screen)
  const overlay = $('.svc__canvas', sec);
  if (overlay) ScrollTrigger.create({ trigger: sec, start: 'top 30%', end: 'bottom 65%',
    onToggle: (s) => {
      overlay.classList.toggle('is-on', s.isActive);
      if (s.isActive && s3d) {
        const t = N > 1 ? active / (N - 1) : 0;
        gsap.fromTo(prog, { v: t - 0.8 }, { v: t, duration: 1.15, ease: 'power3.out',
          overwrite: true, onUpdate: () => s3d.setProgress(prog.v) }); // bigger spin into place (~200°)
      }
    } });
}
