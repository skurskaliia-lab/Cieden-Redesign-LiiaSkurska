// Hero variant "3d": the interactive Cieden studio (three floors, stairs, screens, people).
// The static render stays as the poster until the model is ready,
// and remains the fallback when WebGL is unavailable.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { pinHero } from './hero-pin.js';

const hero = document.querySelector('.hv1');
hero.querySelector('canvas.hv-art')?.remove();
const host = document.createElement('div');
host.className = 'hero-scene';
host.innerHTML = '<img class="scene-poster" src="assets/img/hero-building.webp" width="1654" height="1376" alt="The Cieden studio: three floors joined by stairs, with screens, plants and a person at a desk.">';
hero.append(host);
const reduced = document.documentElement.dataset.perf === 'lite';
// slow devices and Save-Data keep the static render and never download the model (see perf.js)
const weak = () => document.documentElement.dataset.device === 'weak';

/* ---------- views ---------- */
// Same direction the original camera looks from; target points are floor centres.
const BASE_DIR = new THREE.Vector3(0.4736, 0.1845, 0.8612).normalize();
const ICONS = {
  all: '<path d="M4 9.5 12 5l8 4.5-8 4.5-8-4.5Z"/><path d="M4 14l8 4.5 8-4.5"/>',
  design: '<path d="m14.5 5.5 4 4L9 19H5v-4l9.5-9.5Z"/><path d="m12.5 7.5 4 4"/>',
  lab: '<rect x="3.5" y="4" width="6" height="5" rx="1.2"/><rect x="14.5" y="15" width="6" height="5" rx="1.2"/><path d="M9.5 6.5h3a2.5 2.5 0 0 1 2.5 2.5v6"/>',
  build: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"/>'
};
const VIEWS = {
  all:   { target: new THREE.Vector3(0.1, 0.6, -0.3), dist: null, label: 'Whole studio',
           text: 'Drag to look around, or pick a floor.' },
  design:{ target: new THREE.Vector3(0.0, 3.25, -0.4), dist: 0.62, label: 'Design floor',
           text: 'Research, user flows and the interface your users will see.', floor: 'Experience' },
  lab:   { target: new THREE.Vector3(0.0, 1.05, -0.2), dist: 0.62, label: 'Workflow lab',
           text: 'AI drafts several flows for the same task. Users try them, we pick together.', floor: 'Intelligence' },
  build: { target: new THREE.Vector3(0.0, -1.05, -0.2), dist: 0.62, label: 'Engineering',
           text: 'Design engineers build it in code and keep the system healthy.', floor: 'Engineering' }
};
const FLOOR_OF = { Experience: 'design', Intelligence: 'lab', Engineering: 'build' };

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); }
  catch { return false; }
}

async function init() {
  if (!host) return;
  if (weak() || !webglOK()) { host.classList.add('no-3d'); return; }
  // the frame-rate check in perf.js waits until the model is shown (see sceneReady)
  document.documentElement.dataset.scene = 'loading';
  // the poster is framed differently from the live model: hide it so the model fades in once, already in place
  host.classList.add('has-3d');

  /* ---------- renderer ---------- */
  const canvas = document.createElement('canvas');
  canvas.className = 'scene-canvas';
  canvas.setAttribute('aria-label', 'Interactive 3D model of the Cieden studio. Drag to rotate.');
  canvas.setAttribute('role', 'img');
  host.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);

  // lighting = the original studio rig
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));
  const key = new THREE.DirectionalLight(0xfff1e7, 2.7); key.position.set(2, 9, 6);
  const rim = new THREE.DirectionalLight(0xb3a2c4, 0.9); rim.position.set(-6, 4, -3);
  const fill = new THREE.DirectionalLight(0xd1d7ff, 1.6); fill.position.set(6, 6, -5);
  scene.add(key, rim, fill);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const [gltf, hdr] = await Promise.all([
    loader.loadAsync('assets/models/studio.glb'),
    new RGBELoader().loadAsync('assets/models/studio.hdr').catch(() => null)
  ]);
  if (hdr) {
    scene.environment = pmrem.fromEquirectangular(hdr).texture;
    scene.environmentIntensity = 0.45;
    scene.environmentRotation.set(0, 0.7, 0);
    hdr.dispose();
  }
  pmrem.dispose();

  const model = gltf.scene;
  // lights baked into the export are replaced by the rig above
  const drop = [];
  model.traverse(o => {
    if (o.isLight) drop.push(o);
    if (!o.isMesh) return;
    if (/stair.?shadow/i.test(o.name)) { drop.push(o); return; }
    const m = o.material;
    // light pools / glows were additive in the original
    if (/pool|glow|light on the floor/i.test(m.name || '')) {
      m.blending = THREE.AdditiveBlending; m.depthWrite = false; m.transparent = true;
    }
    // no violet anywhere: desaturate purple-ish material colours (screen textures are left as they are)
    for (const k of ['color', 'emissive']) {
      const col = m[k];
      if (!col) continue;
      const hsl = {}; col.getHSL(hsl);
      if (hsl.s > 0.15 && hsl.h > 0.66 && hsl.h < 0.92) col.setHSL(hsl.h, 0, hsl.l);
    }
    if (o.isSkinnedMesh) o.frustumCulled = false;
  });
  drop.forEach(o => o.parent && o.parent.remove(o));
  scene.add(model);

  // floor groups for hover / picking
  const floors = {};
  model.traverse(o => { if (FLOOR_OF[o.name] && !floors[o.name]) floors[o.name] = o; });
  const floorY = {
    // y ranges in world space (floors sit at -2, 0, 2)
    build: [-3, -0.05], lab: [-0.05, 1.95], design: [1.95, 6]
  };

  /* ---------- camera & controls ---------- */
  const box = new THREE.Box3().setFromObject(model);
  const sphere = box.getBoundingSphere(new THREE.Sphere());

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.55;
  controls.enablePan = false;
  controls.enableZoom = false;            // wheel scrolls the page; pinch / ctrl+wheel zooms (below)
  controls.minPolarAngle = THREE.MathUtils.degToRad(48);
  controls.maxPolarAngle = THREE.MathUtils.degToRad(96);
  const baseAz = Math.atan2(BASE_DIR.x, BASE_DIR.z);
  controls.minAzimuthAngle = baseAz - THREE.MathUtils.degToRad(80);
  controls.maxAzimuthAngle = baseAz + THREE.MathUtils.degToRad(80);

  let fitDist = 25;
  const ALL_K = 1.08;  // the overview sits a little further back than a tight fit, so the building reads smaller
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // the building is framed between its left edge (the middle of the hero on wide screens, next to the copy)
    // and the floor buttons on the right, by shifting the view instead of shrinking the canvas
    const wide = matchMedia('(min-width: 901px)').matches;
    const x0 = wide ? w / 2 : 0;
    const menu = host.querySelector('.floor-menu');
    const x1 = menu ? menu.offsetLeft - (wide ? 24 : 8) : w;   // the UI layer spans the host's full width
    const part = Math.max(0.2, (x1 - x0) / w);
    const cx = x0 + (x1 - x0) / 2;
    camera.setViewOffset(w, h, w / 2 - cx, 0, w, h);
    // the hint below the building follows the same centre and width
    host.style.setProperty('--scene-cx', `${cx}px`);
    host.style.setProperty('--scene-w', `${x1 - x0}px`);
    // distance that fits the building's bounding sphere in both directions
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect * part);
    fitDist = sphere.radius / Math.sin(Math.min(vFov, hFov) / 2) * 0.86;
    controls.minDistance = fitDist * 0.45;
    controls.maxDistance = fitDist * ALL_K * 1.25;
    camera.near = 0.1; camera.far = fitDist * 4;
    camera.updateProjectionMatrix();
    VIEWS.all.dist = fitDist * ALL_K;
  };
  fit();

  const setView = (v, instant = false) => {
    const dist = v === VIEWS.all ? fitDist * ALL_K : fitDist * v.dist;
    // floors keep the visitor's horizontal angle (gently pulled toward the front); 'all' resets it
    let dir = camera.position.clone().sub(controls.target).normalize();
    if (instant || v === VIEWS.all || dir.lengthSq() < 1e-6) dir = BASE_DIR.clone();
    else { dir.lerp(BASE_DIR, 0.5); dir.y = Math.max(dir.y, 0.12); dir.normalize(); }
    const to = { target: v.target.clone(), pos: v.target.clone().add(dir.multiplyScalar(dist)) };
    if (instant || reduced) {
      controls.target.copy(to.target); camera.position.copy(to.pos); controls.update(); return;
    }
    tween = { t: 0, fromT: controls.target.clone(), fromP: camera.position.clone(), to };
    wake();
  };
  let tween = null;
  setView(VIEWS.all, true);

  /* ---------- UI: floor menu + tooltip ---------- */
  const ui = document.createElement('div');
  ui.className = 'scene-ui';
  ui.innerHTML = `
    <div class="floor-menu" role="toolbar" aria-label="Choose a floor">
      ${Object.entries(VIEWS).map(([k, v]) => `<button type="button" data-view="${k}" aria-pressed="${k === 'all'}" aria-label="${v.label}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg><span>${v.label}</span></button>`).join('')}
    </div>
    <p class="scene-hint" aria-live="polite"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4.5 4 7.5l3 3M13 9.5l3 3-3 3M4 7.5h8.5a3.5 3.5 0 0 1 3.5 3.5M16 12.5H7.5A3.5 3.5 0 0 1 4 9"/></svg><span>${VIEWS.all.text}</span></p>
    <div class="scene-zoom"><button type="button" data-zoom="-1" aria-label="Zoom in">+</button><button type="button" data-zoom="1" aria-label="Zoom out">−</button></div>
    <div class="scene-tip" hidden></div>`;
  host.appendChild(ui);
  const hint = ui.querySelector('.scene-hint span');
  // phones: the page scrolls over the model until it is tapped; then one finger rotates it
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  let touchOn = false;
  const setTouch = (on) => {
    if (!coarse || touchOn === on) return;
    touchOn = on;
    controls.enabled = on;
    canvas.style.touchAction = on ? 'none' : 'pan-y';   // OrbitControls forces 'none'; keep page scroll until tapped
    host.classList.toggle('touch-on', on);
    hint.textContent = on ? 'Drag to rotate. Tap outside the model to scroll.' : 'Tap the model to rotate it.';
    if (!on) resumeLater();
  };
  if (coarse) {
    controls.enabled = false;
    canvas.style.touchAction = 'pan-y';
    hint.textContent = 'Tap the model to rotate it.';
    document.addEventListener('pointerdown', e => { if (touchOn && !host.contains(e.target)) setTouch(false); }, { passive: true });
  }
  const tip = ui.querySelector('.scene-tip');
  const menuBtns = [...ui.querySelectorAll('[data-view]')];
  let current = 'all';
  const choose = (k) => {
    current = k;
    menuBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === k)));
    hint.textContent = coarse && !touchOn && k === 'all' ? 'Tap the model to rotate it.' : VIEWS[k].text;
    setView(VIEWS[k]);
    if (k === 'all') resumeLater(1200); else stopIdle();
  };
  menuBtns.forEach(b => b.addEventListener('click', () => choose(b.dataset.view)));

  const zoomBy = (f) => {
    const dir = camera.position.clone().sub(controls.target);
    const d = THREE.MathUtils.clamp(dir.length() * f, controls.minDistance, controls.maxDistance);
    tween = { t: 0, fromT: controls.target.clone(), fromP: camera.position.clone(),
      to: { target: controls.target.clone(), pos: controls.target.clone().add(dir.setLength(d)) } };
    stopIdle(); wake(); resumeLater(4000);
  };
  ui.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => zoomBy(+b.dataset.zoom > 0 ? 1.25 : 0.8)));
  // trackpad pinch (ctrl+wheel) zooms; a normal wheel keeps scrolling the page
  canvas.addEventListener('wheel', e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const dir = camera.position.clone().sub(controls.target);
    const d = THREE.MathUtils.clamp(dir.length() * (1 + e.deltaY * 0.01), controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(dir.setLength(d)); stopIdle(); wake(); resumeLater(4000);
  }, { passive: false });

  // hover: which floor is under the pointer
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hoverFloor = null, dragging = false, downAt = null;
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(model, true)[0];
    if (!hit) return null;
    const y = hit.point.y;
    return Object.keys(floorY).find(k => y >= floorY[k][0] && y < floorY[k][1]) || null;
  };
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || dragging) return;
    const f = pick(e);
    hoverFloor = f;
    if (f && f !== current) {
      const r = host.getBoundingClientRect();
      tip.hidden = false;
      tip.innerHTML = `<b>${VIEWS[f].label}</b><span>${VIEWS[f].text}</span><em>Click to zoom in</em>`;
      tip.style.transform = `translate(${e.clientX - r.left + 16}px, ${e.clientY - r.top + 16}px)`;
      canvas.style.cursor = 'pointer';
    } else {
      tip.hidden = true;
      canvas.style.cursor = 'grab';
    }
  });
  canvas.addEventListener('pointerleave', () => { tip.hidden = true; hoverFloor = null; });
  canvas.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; tip.hidden = true; });
  canvas.addEventListener('pointerup', e => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    if (moved > 5) return;                 // it was a drag
    if (coarse && !touchOn) { setTouch(true); return; }   // first tap on a phone: unlock rotation
    const f = pick(e);
    if (f && f !== current) choose(f);
    else if (!f && current !== 'all') choose('all');
  });
  controls.addEventListener('start', () => { dragging = true; tween = null; canvas.style.cursor = 'grabbing'; stopIdle(); });
  controls.addEventListener('end', () => { dragging = false; canvas.style.cursor = 'grab'; resumeLater(); });
  controls.addEventListener('change', wake);

  /* ---------- render loop (on demand) ---------- */
  let running = false, visible = true, last = performance.now();
  // a gentle idle sway until the visitor touches the model
  let idle = !reduced, idleT = 0;
  let resumeTimer = 0;
  function stopIdle() { idle = false; clearTimeout(resumeTimer); }
  // after any interaction, a short pause, then glide back to the overview and pick the sway up again
  function resumeLater(delay = 2500) {
    if (reduced) return;
    stopIdle();
    resumeTimer = setTimeout(() => {
      if (dragging || current !== 'all') return;
      setView(VIEWS.all);
      if (tween) tween.dur = 1.8;
      idleT = 0; idle = true; wake();
    }, delay);
  }
  let dropped = false;
  function wake() { if (!running && visible && !dropped) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
  const ease = t => 1 - Math.pow(1 - t, 3);
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let active = false;
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / (tween.dur || 0.9));
      const k = ease(tween.t);
      controls.target.lerpVectors(tween.fromT, tween.to.target, k);
      camera.position.lerpVectors(tween.fromP, tween.to.pos, k);
      if (tween.t >= 1) tween = null;
      active = true;
    } else if (idle && current === 'all') {
      idleT += dt;
      const off = camera.position.clone().sub(controls.target);
      const sph = new THREE.Spherical().setFromVector3(off);
      const ramp = Math.min(1, idleT / 3), soft = ramp * ramp * (3 - 2 * ramp);   // the sway fades in, no jolt
      sph.theta = baseAz + Math.sin(idleT * 0.25) * 0.12 * soft;
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sph));
      active = true;
    }
    active = controls.update() || active;
    renderer.render(scene, camera);
    if ((active || dragging) && visible) requestAnimationFrame(loop); else running = false;
  }

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); else setTouch(false); }, { threshold: 0.05 }).observe(hero);
  new ResizeObserver(() => { fit(); if (current === 'all' && !dragging) setView(VIEWS.all, true); wake(); }).observe(host);

  // compile, size to the final layout, render, then reveal
  await renderer.compileAsync?.(scene, camera);
  await new Promise(r => requestAnimationFrame(r));
  fit(); setView(VIEWS.all, true);
  renderer.render(scene, camera);
  await new Promise(r => requestAnimationFrame(r));
  // the frame-rate check in perf.js can find the device slow while the model loads or after it is shown
  const toPoster = () => {
    dropped = true;
    host.classList.remove('is-live'); host.classList.add('no-3d');
    canvas.remove(); ui.remove();
    renderer.dispose();
  };
  if (weak()) { toPoster(); return; }
  addEventListener('perf:weak', toPoster, { once: true });
  host.classList.add('is-live');
  wake();
  sceneReady();
}

function sceneReady() {
  if (document.documentElement.dataset.scene !== 'loading') return;
  delete document.documentElement.dataset.scene;
  dispatchEvent(new Event('scene:ready'));
}

// scroll: the studio drifts up and fades while the next section slides over
pinHero(hero, p => {
  host.style.opacity = String(1 - p);
  host.style.transform = `translateY(${-p * 40}px) scale(${1 + p * 0.06})`;
});

init().catch(err => { host && host.classList.add('no-3d'); sceneReady(); console.warn('3D scene unavailable, showing the static image.', err); });
