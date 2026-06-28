// src/lib/scissors3d.js — Scroll-driven polished-steel barber scissors (WebGL)
// Vanilla ESM, no bundler. Every import is a full CDN URL (jsdelivr +esm).
// Transparent renderer so the dark-green Services section shows through.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm';
import { DRACOLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/DRACOLoader.js/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js/+esm';

const MODEL_URL = '/assets/3d/tesoura2.glb';
const DRACO_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

/**
 * Initialise the 3D scissors inside `container`.
 * @returns {{ setProgress(p:number):void, resize():void, dispose():void } | null}
 */
export function initScissors3D(container) {
  // ---- Guards: bail cleanly if WebGL is missing or motion is reduced -------
  if (!container) return null;
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) return null;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  // ---- Renderer (transparent, premium tone mapping) ------------------------
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearAlpha(0); // fully transparent — no background box
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  // ---- Scene + camera ------------------------------------------------------
  const scene = new THREE.Scene(); // no background — stays transparent
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 5);

  // ---- Environment map: essential for readable polished steel --------------
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  // ---- Lighting: warm key + soft fill + cool rim + subtle ambient ----------
  const key = new THREE.DirectionalLight(0xffffff, 4.2);
  key.position.set(2.5, 3.5, 3);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xffffff, 1.8);
  fill.position.set(-3, -1, 2);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xfff4e8, 3.2);
  rim.position.set(-2, 2, -4);
  scene.add(rim);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));

  // ---- Group holds the recentred model so rotation is around its centre ----
  const model = new THREE.Group();
  model.rotation.x = -0.18;
  model.rotation.y = 0.6; // flattering 3/4 angle at rest
  scene.add(model);

  let loaded = false;

  // ---- Sizing --------------------------------------------------------------
  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  }

  // ---- Render-on-demand (no permanent rAF loop) ----------------------------
  function render() {
    renderer.render(scene, camera);
  }

  // ---- Scroll driver: 0..1 -> two full turns on Y --------------------------
  function setProgress(p) {
    model.rotation.y = 0.6 + p * Math.PI * 4; // base angle + 2 full turns
    render();
  }

  // ---- Load the Draco-compressed GLB ---------------------------------------
  const draco = new DRACOLoader();
  draco.setDecoderPath(DRACO_PATH);
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  loader.load(
    MODEL_URL,
    (gltf) => {
      const mesh = gltf.scene;

      // Polished-steel look: image-to-3D materials are usually dull.
      mesh.traverse((o) => {
        if (o.isMesh && o.material) {
          const m = o.material;
          m.map = null;            // drop the baked teal texture from image-to-3D
          m.metalness = 0.9;
          m.roughness = 0.34;      // brushed steel — reads real, not CGI mirror
          m.envMapIntensity = 1.8;
          if (m.color) m.color.setRGB(0.88, 0.89, 0.91); // neutral steel
          m.needsUpdate = true;
        }
      });

      // Recentre to origin and normalise scale so it fills ~80% of height.
      const box = new THREE.Box3().setFromObject(mesh);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      mesh.position.sub(center); // origin at model centre

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      // Fit ~80% of the visible height at the model's depth (z=0).
      const fitH = 2 * Math.tan((camera.fov * Math.PI) / 180 / 2) * camera.position.z;
      const target = fitH * 0.5;
      mesh.scale.setScalar(target / maxDim);

      model.add(mesh);
      loaded = true;
      window.__s3d = { size: size.toArray().map((n) => +n.toFixed(2)), maxDim: +maxDim.toFixed(3), scale: +mesh.scale.x.toFixed(4), fitH: +fitH.toFixed(2) };
      render(); // first paint once ready
    },
    (p) => { window.__s3dProg = p && p.total ? Math.round((p.loaded / p.total) * 100) : (p ? p.loaded : 0); },
    (err) => { window.__s3dErr = (err && (err.message || err.type)) ? (err.message || err.type) : String(err); console.error('[scissors3d] failed to load model:', err); }
  );

  // ---- Auto-resize -> re-render --------------------------------------------
  let ro = null;
  if (window.ResizeObserver) {
    ro = new ResizeObserver(() => resize());
    ro.observe(container);
  }
  resize();

  // ---- Teardown ------------------------------------------------------------
  function dispose() {
    if (ro) ro.disconnect();
    model.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material?.dispose();
      }
    });
    envTex.dispose();
    pmrem.dispose();
    draco.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
  }

  return { setProgress, resize, dispose };
}
