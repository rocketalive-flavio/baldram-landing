// src/lib/symbol3d.js — Baldram monogram (PB) extruded into a real 3D medallion.
// Vanilla ESM, no bundler. Loads the brand SVG, extrudes its paths, and floats
// it on a dark studio stage with mouse-parallax tilt. Mirrors scissors3d's
// renderer/env setup so both 3D pieces share the same premium look.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { SVGLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/SVGLoader.js/+esm';

const SVG_URL = '/assets/logos/mono.svg';

// Material finish — textured cream "cast bone" by default. `textured` adds the
// procedural grain (bump + roughness break-up) for a tactile matte surface.
const FINISH = {
  cream: { color: 0xE6DAC4, metalness: 0.62, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.28, env: 1.75, textured: true },
  brass: { color: 0xE0AE4E, metalness: 1.0, roughness: 0.22, clearcoat: 0.4, clearcoatRoughness: 0.3, env: 1.5 },
  steel: { color: 0xF2F3F5, metalness: 1.0, roughness: 0.14, clearcoat: 0.0, clearcoatRoughness: 0.5, env: 1.15 },
};

// Procedural cast-metal surface → realistic normal + roughness maps from a fractal
// height field (multi-octave value noise → Sobel normals). No external asset.
let _maps = null;
function grainMaps() {
  if (_maps) return _maps;
  const S = 512;
  const octaves = [{ f: 24, a: 0.5 }, { f: 48, a: 0.28 }, { f: 96, a: 0.16 }, { f: 192, a: 0.09 }, { f: 384, a: 0.05 }];
  const grids = octaves.map((o) => { const g = new Float32Array(o.f * o.f); for (let i = 0; i < g.length; i++) g[i] = Math.random(); return g; });
  const sample = (g, f, x, y) => {
    const fx = x * f, fy = y * f, x0 = ((fx | 0) % f + f) % f, y0 = ((fy | 0) % f + f) % f;
    const x1 = (x0 + 1) % f, y1 = (y0 + 1) % f, tx = fx - Math.floor(fx), ty = fy - Math.floor(fy);
    const a = g[y0 * f + x0], b = g[y0 * f + x1], c = g[y1 * f + x0], e = g[y1 * f + x1];
    return (a + (b - a) * tx) * (1 - ty) + (c + (e - c) * tx) * ty;
  };
  // Height field h[0..1]
  const h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let v = 0, amp = 0; const u = x / S, w = y / S;
    for (let i = 0; i < octaves.length; i++) { v += sample(grids[i], octaves[i].f, u, w) * octaves[i].a; amp += octaves[i].a; }
    let n = v / amp; h[y * S + x] = Math.max(0, Math.min(1, (n - 0.5) * 1.7 + 0.5));
  }
  const at = (x, y) => h[(((y % S) + S) % S) * S + (((x % S) + S) % S)];
  const nCanvas = document.createElement('canvas'); nCanvas.width = nCanvas.height = S;
  const nctx = nCanvas.getContext('2d'), nimg = nctx.createImageData(S, S), nd = nimg.data;
  const rCanvas = document.createElement('canvas'); rCanvas.width = rCanvas.height = S;
  const rctx = rCanvas.getContext('2d'), rimg = rctx.createImageData(S, S), rd = rimg.data;
  const strength = 2.6;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
    const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let nx = -dx, ny = -dy, nz = 1; const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
    const idx = (y * S + x) * 4;
    nd[idx] = (nx * 0.5 + 0.5) * 255; nd[idx + 1] = (ny * 0.5 + 0.5) * 255; nd[idx + 2] = (nz * 0.5 + 0.5) * 255; nd[idx + 3] = 255;
    const rv = (0.45 + h[y * S + x] * 0.4) * 255; rd[idx] = rd[idx + 1] = rd[idx + 2] = rv | 0; rd[idx + 3] = 255; // varied roughness
  }
  nctx.putImageData(nimg, 0, 0); rctx.putImageData(rimg, 0, 0);
  const mk = (cv) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.026, 0.026); t.anisotropy = 8; return t; };
  // ExtrudeGeometry UVs are in SVG-unit space (~hundreds) → tiny repeat so features read.
  _maps = { normal: mk(nCanvas), rough: mk(rCanvas) };
  return _maps;
}

/**
 * Boot the 3D monogram inside `container` (an element sized by CSS).
 * @returns {{ resize():void, setActive(on:boolean):void, dispose():void } | null}
 */
export function initSymbol3D(container, finish = 'cream', { clip = true, envUrl = null } = {}) {
  if (!container) return null;
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) return null;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Renderer (transparent so the dark hero stage shows through) ---------
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearAlpha(0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 6);

  // ---- Environment: real scene photo (IBL) so the mark reflects the actual
  //      salão and reads as a physical object; falls back to studio softboxes. --
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envTex = null;
  const applyEnv = (t) => { envTex = t; scene.environment = t; render(); };
  if (envUrl) {
    new THREE.TextureLoader().load(envUrl, (t) => {
      t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
      applyEnv(pmrem.fromEquirectangular(t).texture); t.dispose();
    });
  } else {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0c1512);
    const pg = new THREE.PlaneGeometry(1, 1);
    const soft = (x, y, z, sx, sy, intensity, tint = [1, 1, 1]) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(intensity * tint[0], intensity * tint[1], intensity * tint[2]) });
      const m = new THREE.Mesh(pg, mat); m.position.set(x, y, z); m.scale.set(sx, sy, 1); m.lookAt(0, 0, 0); envScene.add(m);
    };
    soft(0.4, 2.6, 2.4, 5.5, 2.6, 8, [1, .95, .82]);
    soft(0, 0.2, 4.8, 6, 6, 4.2, [1, .9, .7]);
    soft(-2.8, 0.2, 1.6, 1.8, 4.6, 4.0, [1, .96, .86]);
    soft(2.9, -0.4, 1.4, 1.5, 3.6, 3.0, [1, .93, .78]);
    soft(0, -2.4, -1.6, 4.6, 2.2, 1.6);
    applyEnv(pmrem.fromScene(envScene, 0.012).texture);
  }

  // ---- Direct lights — strong warm key keeps the mark bright/popping over the
  //      dark scene while the photo env supplies realistic contextual reflections.
  const key = new THREE.DirectionalLight(0xfff2e0, 1.7); key.position.set(2.6, 3.4, 3.6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe6c8, 1.4); rim.position.set(-3, 1.8, -4); scene.add(rim);
  const rake = new THREE.DirectionalLight(0xfff4e6, 1.05); rake.position.set(-4, 0.6, 1.2); scene.add(rake); // grazing → reveals grain relief
  scene.add(new THREE.AmbientLight(0xffffff, 0.18));

  // ---- Rotation rig: outer = animated tilt, inner mesh = centred geometry ---
  const model = new THREE.Group();
  scene.add(model);

  let mesh = null, modelRadius = 1;

  function fitModel() {
    if (!mesh) return;
    const fitH = 2 * Math.tan((camera.fov * Math.PI) / 180 / 2) * camera.position.z;
    const fitW = fitH * camera.aspect;
    const target = Math.min(fitW, fitH) * 0.9; // leave breathing room around the mark
    mesh.scale.setScalar(target / (modelRadius * 2));
  }

  function resize() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    fitModel(); render();
  }

  function render() { renderer.render(scene, camera); }

  // ---- Build the extruded monogram from the brand SVG ----------------------
  const f = FINISH[finish] || FINISH.cream;
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(f.color), metalness: f.metalness, roughness: f.roughness,
    clearcoat: f.clearcoat, clearcoatRoughness: f.clearcoatRoughness,
    envMapIntensity: f.env, side: THREE.DoubleSide,
  });
  if (f.textured) {
    const m = grainMaps();
    material.normalMap = m.normal; material.normalScale = new THREE.Vector2(1.15, 1.15); // real micro-relief
    material.roughnessMap = m.rough;                                                     // varied sheen
  }

  fetch(SVG_URL).then((r) => r.text()).then((text) => {
    const data = new SVGLoader().parse(text);

    // mono.svg holds the FULL seal; its viewBox crops to just the monogram.
    // clip=true → keep only shapes inside that viewBox → the isolated B.
    let vb = null;
    if (clip) {
      const m = text.match(/viewBox="([-\d.\s]+)"/);
      if (m) { const [x, y, w, h] = m[1].trim().split(/\s+/).map(Number); vb = { x0: x, y0: y, x1: x + w, y1: y + h }; }
    }
    const inViewBox = (shape) => {
      if (!vb) return true;
      const pts = shape.getPoints(8);
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of pts) { if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x; if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y; }
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      const vbw = vb.x1 - vb.x0, vbh = vb.y1 - vb.y0;
      const centerInside = cx >= vb.x0 && cx <= vb.x1 && cy >= vb.y0 && cy <= vb.y1;
      const notOversized = (maxX - minX) <= vbw * 1.15 && (maxY - minY) <= vbh * 1.15; // drops the big outer ring
      return centerInside && notOversized;
    };

    const geoms = [];
    const depth = 44; // extrusion depth in SVG units (viewBox ~352 wide)
    for (const path of data.paths) {
      const shapes = SVGLoader.createShapes(path);
      for (const shape of shapes) {
        if (!inViewBox(shape)) continue;
        const g = new THREE.ExtrudeGeometry(shape, {
          depth, bevelEnabled: true, bevelThickness: 6, bevelSize: 4, bevelSegments: 3, curveSegments: 14,
        });
        geoms.push(g);
      }
    }
    const built = new THREE.Group();
    for (const g of geoms) built.add(new THREE.Mesh(g, material));

    // SVG space is Y-down → flip so the mark stands upright.
    built.scale.y = -1;

    // Centre on the bounding sphere so tilt spins around the true middle.
    const box = new THREE.Box3().setFromObject(built);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const holder = new THREE.Group();
    built.position.sub(sphere.center);
    holder.add(built);
    mesh = holder; modelRadius = sphere.radius || 1;
    model.add(holder);
    fitModel();
    container.dataset.ready = '1';
    render();
  }).catch((err) => console.error('[symbol3d] failed to build monogram:', err));

  // ---- Motion: idle float + drift, with mouse-parallax tilt ----------------
  let pointerX = 0, pointerY = 0, active = true, raf = null;
  const clock = new THREE.Clock();
  const onPointer = (e) => {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  };

  function tick() {
    const t = clock.getElapsedTime();
    const targetY = 0.20 + pointerX * 0.5 + Math.sin(t * 0.3) * 0.24;
    const targetX = 0.10 - pointerY * 0.30 + Math.sin(t * 0.55) * 0.06;
    model.rotation.y += (targetY - model.rotation.y) * 0.05;
    model.rotation.x += (targetX - model.rotation.x) * 0.05;
    model.position.y = Math.sin(t * 0.8) * 0.08;
    render();
    raf = requestAnimationFrame(tick);
  }

  function setActive(on) {
    if (on === active && (on ? raf : !raf)) return;
    active = on;
    if (on && !reduced) { if (!raf) raf = requestAnimationFrame(tick); }
    else if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(container);
  resize();

  if (reduced) {
    model.rotation.set(0.05, -0.12, 0); // static placed angle
  } else {
    window.addEventListener('pointermove', onPointer, { passive: true });
    raf = requestAnimationFrame(tick);
  }

  function dispose() {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onPointer);
    model.traverse((o) => { if (o.isMesh) { o.geometry?.dispose(); } });
    material.dispose(); if (envTex) envTex.dispose(); pmrem.dispose(); renderer.dispose();
    if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
  }

  return { resize, setActive, dispose };
}
