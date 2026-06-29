// src/lib/scissors3d.js — Scroll-driven polished-steel barber scissors (WebGL)
// Vanilla ESM, no bundler. Every import is a full CDN URL (jsdelivr +esm).
// Transparent renderer so the dark Services section shows through.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm';
import { DRACOLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/DRACOLoader.js/+esm';

const MODEL_URL = '/assets/3d/tesoura3.glb';
const DRACO_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

/**
 * Initialise the 3D scissors inside `container`.
 * @returns {{ setProgress(p:number):void, resize():void, dispose():void } | null}
 */
export function initScissors3D(container) {
  if (!container) return null;
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) return null;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  // ---- Renderer (transparent, premium tone mapping) ------------------------
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearAlpha(0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 5);

  // ---- Studio environment: bright softboxes on a dark backdrop. ------------
  // This contrast is what makes polished steel read as metal (bright streaks
  // reflected against dark), instead of a flat white/plastic look.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c0e0d);
  {
    const pg = new THREE.PlaneGeometry(1, 1);
    const soft = (x, y, z, sx, sy, intensity) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(intensity, intensity, intensity) });
      const m = new THREE.Mesh(pg, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, 1);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    };
    soft(0.6, 2.6, 1.6, 5.5, 2.2, 7);    // big top softbox (key reflection)
    soft(-2.6, 0.4, 1.2, 1.7, 4.2, 3.2); // tall left strip
    soft(2.6, -0.6, 1.0, 1.3, 3.2, 2.0); // right fill strip
    soft(0, -2.2, -1.4, 4.5, 2.2, 1.4);  // low back glow
  }
  const envTex = pmrem.fromScene(envScene, 0.012).texture;
  scene.environment = envTex;

  // ---- Subtle direct light just for form (env drives the reflections) ------
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(2.5, 3.5, 3);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff2e2, 1.0);
  rim.position.set(-2, 2, -4);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));

  // ---- Group holds the recentred model so rotation is around its centre ----
  const model = new THREE.Group();
  model.rotation.x = 0.12;
  model.rotation.z = 0.62; // lay the scissors on a placed diagonal (not dangling vertical)
  scene.add(model);

  let modelMesh = null;
  let modelRadius = 1;

  // ---- Fit by BOUNDING SPHERE so the scissors never clips at any spin ------
  function fitModel() {
    if (!modelMesh) return;
    const fitH = 2 * Math.tan((camera.fov * Math.PI) / 180 / 2) * camera.position.z;
    const fitW = fitH * camera.aspect;
    const target = Math.min(fitW, fitH) * 1.04; // ~15% larger; bounding sphere is conservative so the thin scissors still stays in frame
    modelMesh.scale.setScalar(target / (modelRadius * 2));
  }

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false); // updateStyle=false → CSS (100%) owns display size; prevents the buffer↔layout feedback that ballooned the canvas
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitModel();
    render();
  }

  function render() {
    renderer.render(scene, camera);
  }

  // ---- Scroll driver: 0..1 -> two full turns on Y --------------------------
  function setProgress(p) {
    model.rotation.y = -1.0 + p * 7.0; // ~400° across the services (~57° per service step)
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
      mesh.traverse((o) => {
        if (o.isMesh && o.material) {
          const m = o.material;
          m.map = null;          // drop baked image-to-3D texture (can be tinted)
          m.metalness = 1.0;
          m.roughness = 0.13;    // sharp polished steel
          m.envMapIntensity = 1.15;
          if (m.color) m.color.setRGB(0.95, 0.96, 0.97);
          m.needsUpdate = true;
        }
      });

      // Centre on the BOUNDING SPHERE centre → rotation is perfectly stable.
      const sphere = new THREE.Box3().setFromObject(mesh).getBoundingSphere(new THREE.Sphere());
      mesh.position.sub(sphere.center);
      modelMesh = mesh;
      modelRadius = sphere.radius || 1;

      model.add(mesh);
      fitModel();
      setProgress(0); // first paint at service 0's angle; the active service drives the rest
    },
    undefined,
    (err) => console.error('[scissors3d] failed to load model:', err)
  );

  // ---- Auto-resize ---------------------------------------------------------
  let ro = null;
  if (window.ResizeObserver) {
    ro = new ResizeObserver(() => resize());
    ro.observe(container);
  }
  resize();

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
