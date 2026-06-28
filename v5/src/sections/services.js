// Serviços — editorial index: active service follows the band at viewport centre
// (shifts the section tone + active photo). The 3D scissors is a STILL hero object.
import { ScrollTrigger } from '../lib/gsap.js';
import { initScissors3D } from '../lib/scissors3d.js';
import { $, $$, reduced, fine } from '../utils/dom.js';

export function servicesIndex() {
  const sec = $('[data-svc]'); if (!sec) return;
  const rows = $$('[data-svc-row]', sec);
  const figs = $$('.svc__fig', sec);
  if (!rows.length) return;
  let active = -1;
  const TONES = ['#16241e', '#241712', '#0f1714', '#1d1a13', '#20101a', '#13201b', '#241712', '#1d1a13'];

  // 3D scissors — paints once at a fixed resting angle and never reacts to scroll:
  // with smooth-scroll (Lenis) inertia, anything tied to the scroll keeps drifting
  // after you release. So it just sits there, period.
  if (!reduced && fine) {
    const container = $('[data-svc-3d]', sec);
    if (container) initScissors3D(container);
  }

  const activate = (i) => {
    if (i === active) return; active = i;
    rows.forEach((r, j) => r.classList.toggle('is-active', j === i));
    figs.forEach((f, j) => f.classList.toggle('is-active', j === i));
    sec.style.backgroundColor = TONES[i] || TONES[0];
  };
  activate(0);
  if (fine) rows.forEach((r, i) => r.addEventListener('mouseenter', () => activate(i)));
  rows.forEach((r, i) => ScrollTrigger.create({ trigger: r, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => { if (s.isActive) activate(i); } }));
}
