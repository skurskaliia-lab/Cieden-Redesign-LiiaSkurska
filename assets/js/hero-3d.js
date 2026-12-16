// Hero variant "3d": the Cieden studio as a purple wireframe on a dark grid, to the right of the copy.
// The model is assets/models/studio.glb; every surface is replaced by its outline. It sways slowly and
// follows the pointer a little. Without WebGL the hero shows the copy only.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { pinHero } from './hero-pin.js';

const hero = document.querySelector('.hv1');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
hero.querySelector('canvas.hv-art')?.remove();

const webglOK = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

// the camera looks at the studio from the front-right and slightly from above
const BASE_DIR = new THREE.Vector3(0.4736, 0.1845, 0.8612).normalize();
// light pools, plants and the small figures are too dense to read as an outline
const SKIP = /pool|glow|light on the floor|plant|leaves|moss|shadow|figurine|_head|_print|guitar|keys|^(mila|builder|engineer|designer)/i;
const skipped = o => { for (let q = o; q; q = q.parent) if (SKIP.test(q.name)) return true; return SKIP.test(o.material.name || ''); };

// outline of one mesh; instanced meshes (stairs, slats) get one merged outline for all their instances
const outline = (mesh, lineMat) => {
  const edges = new THREE.EdgesGeometry(mesh.geometry, 28);
  if (!mesh.isInstancedMesh) return new THREE.LineSegments(edges, lineMat);
  const src = edges.attributes.position.array, n = src.length / 3, out = new Float32Array(src.length * mesh.count);
  const m = new THREE.Matrix4(), v = new THREE.Vector3();
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m);
    for (let j = 0; j < n; j++) { v.fromArray(src, j * 3).applyMatrix4(m).toArray(out, (i * n + j) * 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(out, 3));
  return new THREE.LineSegments(g, lineMat);
};

async function init() {
  if (!webglOK()) return;
  const host = document.createElement('div');
  host.className = 'hv-3d';
  host.setAttribute('role', 'img');
  host.setAttribute('aria-label', 'Wireframe model of the Cieden studio: three floors joined by stairs.');
  const canvas = document.createElement('canvas');
  host.appendChild(canvas);
  hero.prepend(host);

  const css = getComputedStyle(document.documentElement);
  const bg = new THREE.Color(getComputedStyle(hero).backgroundColor);
  const purple = new THREE.Color(css.getPropertyValue('--acc').trim());

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 400);

  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/models/studio.glb');
  const model = gltf.scene;
  const lineMat = new THREE.LineBasicMaterial({ color: purple, fog: false });
  const fill = new THREE.MeshBasicMaterial({ color: bg, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const drop = [], lines = [];
  model.traverse(o => {
    if (o.isLight) { drop.push(o); return; }
    if (!o.isMesh) return;
    if (skipped(o) || (o.material.transparent && o.material.opacity < 1)) { drop.push(o); return; }
    lines.push([o, outline(o, lineMat)]);
    o.material = fill;
    if (o.isSkinnedMesh) o.frustumCulled = false;
  });
  drop.forEach(o => o.parent && o.parent.remove(o));
  lines.forEach(([o, l]) => o.add(l));
  scene.add(model);

  const box = new THREE.Box3().setFromObject(model);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const grid = new THREE.GridHelper(sphere.radius * 14, 56, purple, purple);
  grid.position.y = box.min.y - 0.02;
  Object.assign(grid.material, { transparent: true, opacity: 0.4, fog: true });
  scene.add(grid);
  scene.fog = new THREE.Fog(bg, sphere.radius * 3, sphere.radius * 6.5);

  const target = sphere.center.clone();
  let dist = 25;
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // on wide screens the canvas covers the whole hero: the studio sits in the right part, next to the copy
    const wide = matchMedia('(min-width: 901px)').matches, part = wide ? 0.54 : 1;
    if (wide) camera.setViewOffset(w, h, -w * (1 - part) / 2, 0, w, h); else camera.clearViewOffset();
    const vFov = THREE.MathUtils.degToRad(camera.fov), hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect * part);
    dist = sphere.radius / Math.sin(Math.min(vFov, hFov) / 2) * 1.02;
    camera.far = dist * 8;
    camera.updateProjectionMatrix();
  };

  const baseAz = Math.atan2(BASE_DIR.x, BASE_DIR.z), basePolar = Math.acos(BASE_DIR.y);
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  let t = 0, last = performance.now(), visible = true, running = false;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduced) t += dt;
    // the pointer and the idle sway ease in, nothing jumps
    ptr.sx += (ptr.x - ptr.sx) * Math.min(1, dt * 3); ptr.sy += (ptr.y - ptr.sy) * Math.min(1, dt * 3);
    const az = baseAz + Math.sin(t * 0.25) * 0.14 + ptr.sx * 0.22;
    const polar = basePolar + ptr.sy * 0.1;
    camera.position.copy(target).add(new THREE.Vector3().setFromSphericalCoords(dist, polar, az));
    camera.lookAt(target);
    renderer.render(scene, camera);
    running = visible && !reduced;
    if (running) requestAnimationFrame(frame);
  };
  const wake = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  fit();
  new ResizeObserver(() => { fit(); wake(); }).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }, { threshold: 0.05 }).observe(hero);
  if (!reduced) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      ptr.x = (e.clientX - r.left) / r.width * 2 - 1; ptr.y = (e.clientY - r.top) / r.height * 2 - 1;
    });
    hero.addEventListener('pointerleave', () => { ptr.x = 0; ptr.y = 0; });
  }
  wake();

  // scroll: the studio drifts up and fades while the next section slides over
  pinHero(hero, p => {
    host.style.opacity = String(1 - p);
    host.style.transform = `translateY(${-p * 40}px) scale(${1 + p * 0.06})`;
  });
}

init().catch(err => console.warn('3D hero unavailable.', err));
