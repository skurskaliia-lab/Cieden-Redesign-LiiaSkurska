// Preview: the "Clients worldwide" map as a cobe globe that turns to the current reviewer's city.
import createGlobe from '../vendor/cobe/cobe.esm.js';

const CITIES = [ // [code, first review index, lat, lng, label]
  ['cal', 0, 37.4, -122.1, 'California, USA'], ['van', 7, 49.28, -123.12, 'Canada'], ['tx', 9, 30.27, -97.74, 'Texas, USA'],
  ['msp', 10, 44.98, -93.27, 'Minneapolis, USA'], ['mar', 11, 33.75, -84.39, 'Georgia, USA'], ['mia', 12, 25.76, -80.19, 'Miami, USA'],
  ['va', 13, 37.54, -77.43, 'Virginia, USA'], ['bos', 15, 42.36, -71.06, 'Boston & New York, USA'], ['lon', 17, 51.51, -0.13, 'London, UK'],
  ['nl', 21, 52.37, 4.9, 'Amsterdam, Netherlands'], ['bdx', 22, 44.84, -0.58, 'Bordeaux, France'], ['es', 23, 43.26, -2.93, 'Bilbao, Spain'],
  ['de', 24, 52.52, 13.4, 'Berlin, Germany'], ['fi', 26, 60.17, 24.94, 'Finland'], ['bg', 27, 42.7, 23.32, 'Sofia, Bulgaria'],
  ['kw', 28, 29.38, 47.99, 'Kuwait City, Kuwait'], ['sa', 29, 24.71, 46.68, 'Riyadh, Saudi Arabia'], ['dxb', 30, 25.2, 55.27, 'Dubai, UAE'],
  ['ph', 31, 14.6, 120.98, 'Philippines'], ['per', 32, -31.95, 115.86, 'Perth, Australia'], ['syd', 33, -33.87, 151.21, 'Sydney, Australia'],
];
const INK = [0.137, 0.192, 0.216], GREY = [0.62, 0.66, 0.68];

const wrap = document.querySelector('.q-globe'); const canvas = wrap && wrap.querySelector('canvas');
if (canvas) {
  const label = wrap.querySelector('.q-globe-tip');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toAngles = (lat, lng) => [Math.PI - (lng * Math.PI / 180 - Math.PI / 2), lat * Math.PI / 180];
  const norm = a => { const t = Math.PI * 2; return ((a % t) + t) % t; };
  let active = 0, size = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  let phi = toAngles(CITIES[0][2], CITIES[0][3])[0], theta = 0.3, tPhi = phi, tTheta = theta;
  let drag = null, dragPhi = 0, dragTheta = 0, idle = 0, visible = false, raf = 0;

  // markers on the far side are hidden (they would otherwise show past the globe's edge)
  const R = Math.PI / 180; let seen = '';
  const facing = (c) => { const lng0 = 1.5 * Math.PI - phi, lat0 = theta;
    return Math.sin(lat0) * Math.sin(c[2] * R) + Math.cos(lat0) * Math.cos(c[2] * R) * Math.cos(c[3] * R - lng0) > 0.12; };
  const markers = () => CITIES.map((c, i) => ({ location: [c[2], c[3]], size: facing(c) ? (i === active ? 0.07 : 0.032) : 0, color: i === active ? INK : GREY, id: c[0] }));
  const measure = () => { size = canvas.offsetWidth; canvas.width = size * dpr; canvas.height = size * dpr; };
  measure();
  const globe = createGlobe(canvas, {
    devicePixelRatio: dpr, width: size * dpr, height: size * dpr, phi, theta,
    dark: 0, diffuse: 0.4, scale: 1, mapSamples: 11000, mapBrightness: 2.2, mapBaseBrightness: 0,
    baseColor: [0.95, 0.95, 0.95], markerColor: GREY, glowColor: [0.97, 0.97, 0.97], opacity: 1,
    markers: markers(), markerElevation: 0.01,
  });

  const focus = (i) => {
    active = i; const c = CITIES[i]; const [p, t] = toAngles(c[2], c[3]);
    // take the short way round
    tPhi = phi + ((norm(p - phi) + Math.PI) % (Math.PI * 2) - Math.PI);
    tTheta = Math.max(-0.6, Math.min(0.6, t * 0.8));
    globe.update({ markers: markers() });
    if (label) { label.textContent = c[4]; label.style.setProperty('position-anchor', '--cobe-' + c[0]); label.classList.remove('on'); setTimeout(() => label.classList.add('on'), 700); }
    idle = performance.now();
  };

  const loop = (now) => {
    raf = 0; if (!visible) return;
    if (!drag && !reduced && now - idle > 5000) tPhi += 0.0016; // slow drift when nobody touches it
    phi += (tPhi + dragPhi - phi) * 0.08; theta += (tTheta + dragTheta - theta) * 0.08;
    const vis = CITIES.map(facing).join(); if (vis !== seen) { seen = vis; globe.update({ phi, theta, markers: markers() }); } else globe.update({ phi, theta });
    raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(wrap);

  canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grab'); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; dragPhi = (e.clientX - drag[0]) / 220; dragTheta = Math.max(-0.5, Math.min(0.5, (e.clientY - drag[1]) / 400)); });
  const up = () => { if (!drag) return; tPhi += dragPhi; tTheta = Math.max(-0.8, Math.min(0.8, tTheta + dragTheta)); phi = phi; dragPhi = dragTheta = 0; drag = null; idle = performance.now(); canvas.classList.remove('grab'); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  addEventListener('resize', () => { measure(); globe.update({ width: size * dpr, height: size * dpr }); });

  // follow the quote card: "3 / 34" -> the city whose reviews include #3
  const ct = document.querySelector('.q-qc[data-set="map"] .q-ct');
  const sync = () => { const n = parseInt(ct.textContent, 10) - 1; let k = 0; CITIES.forEach((c, i) => { if (c[1] <= n) k = i; }); if (k !== active || !label.classList.contains('on')) focus(k); };
  if (ct) { new MutationObserver(sync).observe(ct, { childList: true, characterData: true, subtree: true }); sync(); }
}
