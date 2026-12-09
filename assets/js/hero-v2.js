// Preview hero v2: scattered keycaps fly together into an apple while the hero is pinned.
// Once built, the apple turns with the pointer, can be dragged, and keys press down under the cursor.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const hero = document.querySelector('.hv2');
const host = hero && hero.querySelector('.hv-orb');
if (host) {
  const copy = hero.querySelector('.hv-copy'), mouseHint = hero.querySelector('.hv-mouse'), floor = hero.querySelector('.hv-floor');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(0, 0, 15);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb2d771, 0.6); rim.position.set(5, -2, -6); scene.add(rim);

  // ---------- the apple surface ----------
  const R = 2.2;
  const surf = (th, ph) => {
    // wider shoulders, a narrower base, a deep dimple at the top and a small one at the bottom
    let r = R * (1 + 0.12 * Math.cos(th));
    r *= 1 - 0.5 * Math.exp(-((th / 0.5) ** 2)) - 0.22 * Math.exp(-(((Math.PI - th) / 0.42) ** 2));
    return new THREE.Vector3(r * Math.sin(th) * Math.cos(ph), r * Math.cos(th) * 1.08, r * Math.sin(th) * Math.sin(ph));
  };
  const normalAt = (th, ph) => {
    const e = 1e-3, p = surf(th, ph);
    const a = surf(th + e, ph).sub(p), b = surf(th, ph + e).sub(p);
    const n = a.cross(b).normalize(); if (n.dot(p) < 0) n.negate(); return n;
  };

  // ---------- keycaps ----------
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const WHITE = new THREE.Color('#ecebe7'), GREY = new THREE.Color('#b7babf'), GRAPH = new THREE.Color('#2a2c30'), GREEN = new THREE.Color('#b2d771');
  const keys = [];
  const N = 270, GA = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, th = Math.acos(y), ph = i * GA;
    if (th < 0.3) continue;                      // the stem sits in the top dimple
    const pos = surf(th, ph), n = normalAt(th, ph);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ph + (rnd() - 0.5) * 0.5));
    const u = rnd(); const kind = u < 0.09 ? 'glass' : 'solid';
    const color = u < 0.06 ? GREEN : u < 0.36 ? GRAPH : u < 0.62 ? GREY : WHITE;
    keys.push({ pos, n, q, kind, color, s: 0.44 + rnd() * 0.05 });
  }
  // stem: a short bent column of small graphite keys, plus two green "leaf" keys
  for (let i = 0; i < 4; i++) {
    const pos = new THREE.Vector3(0.07 * i * i, 1.5 + i * 0.3, 0);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i * 0.5, -0.12 * i));
    keys.push({ pos, n: new THREE.Vector3(0, 1, 0), q, kind: 'solid', color: GRAPH, s: 0.32 });
  }
  [[0.42, 0.9, 0.5, 0.6], [0.78, 1.08, 0.6, 0.85]].forEach(([x, yy, rz, rx]) => {
    keys.push({ pos: new THREE.Vector3(x + 0.15, 1.45 + yy * 0.75, 0.15), n: new THREE.Vector3(0, 1, 0), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0.3, -rz)), kind: 'solid', color: GREEN, s: 0.4 });
  });

  // scattered start: around the edges of the screen, away from the headline
  keys.forEach((k, i) => {
    const ang = rnd() * Math.PI * 2, rad = 5.2 + rnd() * 4.5;
    k.p0 = new THREE.Vector3(Math.cos(ang) * rad * 1.5, Math.sin(ang) * rad * 0.62, -3 + rnd() * 5);
    k.q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3));
    k.delay = rnd() * 0.32; k.press = 0; k.pressT = 0;
    k.spin = (rnd() - 0.5) * 2;
  });

  const solids = keys.filter(k => k.kind === 'solid'), glass = keys.filter(k => k.kind === 'glass');
  const geo = new RoundedBoxGeometry(1, 0.62, 1, 3, 0.16);
  const solidMat = new THREE.MeshPhysicalMaterial({ roughness: 0.42, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#e6eef0', roughness: 0.12, metalness: 0, transmission: 0.92, thickness: 0.6, ior: 1.4, transparent: true, opacity: 0.95 });
  const solidMesh = new THREE.InstancedMesh(geo, solidMat, solids.length);
  const glassMesh = new THREE.InstancedMesh(geo, glassMat, glass.length);
  solids.forEach((k, i) => solidMesh.setColorAt(i, k.color));
  scene.add(solidMesh, glassMesh);

  // legends: small symbols on the top face, one atlas, one instanced plane
  const GL = ['⌘', '⌥', '⇧', '←', '↑', 'Fx', 'Px', 'UI', 'UX', 'AI', '{ }', '</>', '★', '◇', '⏎', 'Aa'];
  const atlas = document.createElement('canvas'); atlas.width = atlas.height = 512;
  const ac = atlas.getContext('2d'); ac.fillStyle = '#fff'; ac.textAlign = 'center'; ac.textBaseline = 'middle';
  GL.forEach((g, i) => { ac.font = `600 ${g.length > 2 ? 44 : g.length > 1 ? 56 : 66}px Gilroy, system-ui, sans-serif`; ac.fillText(g, (i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 66); });
  const tex = new THREE.CanvasTexture(atlas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const legMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  legMat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec2 aCell;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n  vMapUv = (vMapUv + aCell) * 0.25;');
  };
  const legGeo = new THREE.PlaneGeometry(0.56, 0.56);
  const cells = new Float32Array(keys.length * 2);
  keys.forEach((k, i) => { const g = Math.floor(rnd() * GL.length); cells[i * 2] = g % 4; cells[i * 2 + 1] = 3 - Math.floor(g / 4); });
  legGeo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 2));
  const legMesh = new THREE.InstancedMesh(legGeo, legMat, keys.length);
  keys.forEach((k, i) => legMesh.setColorAt(i, k.kind === 'glass' ? GREEN : k.color === GRAPH ? new THREE.Color('#d9dadc') : k.color === GREEN ? new THREE.Color('#2f3a1c') : new THREE.Color('#3a3c40')));
  scene.add(legMesh);

  // ---------- layout & state ----------
  const apple = new THREE.Group(); // only used for its rotation
  let p = reduced ? 1 : 0, ready = false;
  let rotY = -0.4, rotX = 0.18, tRotY = rotY, tRotX = rotX, drag = null, hover = -1, hoverMesh = null;
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.position.z = w / h < 0.9 ? 21 : 15; camera.updateProjectionMatrix();
  };
  size(); addEventListener('resize', size);

  const m = new THREE.Matrix4(), lm = new THREE.Matrix4(), tmpP = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), sc = new THREE.Vector3();
  const off = new THREE.Matrix4().makeTranslation(0, 0.315, 0).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const place = (time) => {
    apple.rotation.set(rotX, rotY, 0); apple.updateMatrixWorld();
    const aq = apple.quaternion;
    let si = 0, gi = 0;
    keys.forEach((k, i) => {
      const e = ease(clamp((p - k.delay) / 0.62));
      k.pressT += ((hover === i ? 1 : 0) - k.pressT) * 0.25;
      const target = k.pos.clone().addScaledVector(k.n, -0.13 * k.pressT).applyQuaternion(aq);
      const tq = aq.clone().multiply(k.q);
      // on the way in, keys swirl a little around the apple
      const swirl = (1 - e) * 1.4;
      const from = k.p0.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), swirl * 0.3);
      tmpP.lerpVectors(from, target, e);
      tmpP.y += Math.sin(e * Math.PI) * 0.8;
      const drift = (1 - e) * time * 0.25 * k.spin;
      tmpQ.copy(k.q0).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(drift, drift * 0.7, 0))).slerp(tq, e);
      const s = k.s * (0.85 + 0.15 * e); sc.set(s, s, s);
      m.compose(tmpP, tmpQ, sc);
      if (k.kind === 'solid') solidMesh.setMatrixAt(si++, m); else glassMesh.setMatrixAt(gi++, m);
      lm.copy(m).multiply(off); legMesh.setMatrixAt(i, lm);
    });
    solidMesh.instanceMatrix.needsUpdate = true; glassMesh.instanceMatrix.needsUpdate = true; legMesh.instanceMatrix.needsUpdate = true;
    solidMesh.computeBoundingSphere(); glassMesh.computeBoundingSphere();
  };

  // ---------- interaction (once the apple is built) ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), solidIdx = [], glassIdx = [];
  keys.forEach((k, i) => (k.kind === 'solid' ? solidIdx : glassIdx).push(i));
  let pointerIn = false;
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); pointerIn = true;
    if (drag) { tRotY = drag.ry + (e.clientX - drag.x) / 160; tRotX = clamp(drag.rx + (e.clientY - drag.y) / 260, -0.7, 0.9); }
  });
  host.addEventListener('pointerleave', () => { pointerIn = false; hover = -1; });
  host.addEventListener('pointerdown', e => { if (!ready) return; drag = { x: e.clientX, y: e.clientY, ry: tRotY, rx: tRotX }; host.setPointerCapture(e.pointerId); hero.classList.add('drag'); });
  const up = () => { drag = null; hero.classList.remove('drag'); };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);

  let visible = true, raf = 0, last = performance.now(), idle = 0;
  const loop = (now) => {
    raf = 0; if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const time = now / 1000;
    if (ready && !drag && !reduced) tRotY += dt * 0.18;
    if (ready && pointerIn && !drag) { tRotX += ((0.18 - ndc.y * 0.25) - tRotX) * 0.04; }
    rotY += (tRotY - rotY) * 0.08; rotX += (tRotX - rotX) * 0.08;
    hover = -1;
    if (ready && pointerIn && !drag) {
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects([solidMesh, glassMesh], false)[0];
      if (hit) hover = (hit.object === solidMesh ? solidIdx : glassIdx)[hit.instanceId];
    }
    place(time);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(hero);
  kick();

  // ---------- scroll: pin the hero while the keys assemble ----------
  const setP = (v) => {
    p = v; ready = v > 0.97; hero.classList.toggle('ready', ready);
    const tf = clamp(v / 0.45);
    copy.style.opacity = String(1 - tf); copy.style.transform = `translateY(${-tf * 50}px) scale(${1 - tf * 0.05})`;
    mouseHint.style.opacity = String(Math.max(0, 1 - v * 6));
    floor.style.setProperty('--fl', String(clamp((v - 0.5) / 0.5)));
  };
  setP(p);
  const init = () => {
    if (!window.ScrollTrigger || reduced) return;
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: '+=140%', pin: true, scrub: 0.6, onUpdate: s => setP(s.progress) });
  };
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
}
