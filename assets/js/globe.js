/* Client globe: a dotted Earth with pulsing markers where Cieden's clients are.
   Same behaviour as the team orbit: it drifts on its own, speeds up while the user scrolls
   and turns the way they scroll. Plain canvas, no dependencies. */
(() => {
  const sec = document.querySelector('.gl');
  if (!sec) return;
  const cv = sec.querySelector('.gl-cv'), ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAD = Math.PI / 180, STEP = 2.4, LAT0 = -57.6, TILT = 0.4;
  const BASE = 0.1;                       // rad/s idle drift

  // land mask: one string of run lengths (water, land, water, ...) per latitude row
  const ROWS = '80|26.1.59|27.1.63|28.2.66|29.3.68|31.2.68.1.3|32.3.71.1.2|34.3.75.1.1|35.5.66.1.9.1.1|36.5.66.4.10|38.6.25.3.30.4.3.6.10|39.7.24.5.30.13.10|39.9.23.6.30.14.10|41.8.24.6.30.15.10|42.9.23.8.3.2.25.14.11|42.12.21.8.3.2.26.13.6.1.5|43.12.21.9.3.2.29.10.13|43.13.21.11.2.2.29.6.1.2.13.1|42.15.20.12.3.1.30.1.1.2.18|42.16.21.11.38.1.2.1.15|42.17.20.11.45.1.12|41.19.20.11.28.2.11.3.4.1.9|41.18.20.12.26.1.13.4.2.1.11|41.15.23.13.25.2.2.3.1.1.6.1.17|42.12.25.14.23.2.2.4.26|42.12.25.15.22.2.3.3.26|42.11.18.1.5.17.20.1.1.1.5.2.25|42.8.19.26.31.1.22|39.1.3.1.1.4.19.27.10.1.8.1.2.1.6.1.23|38.1.28.24.13.2.9.3.6.1.22|35.4.27.23.1.2.11.2.7.4.5.1.23|32.5.28.23.1.5.7.4.5.5.5.1.23|9.1.20.3.2.1.6.2.21.21.1.7.6.4.4.5.1.1.27|8.1.20.3.7.1.23.21.1.7.4.7.2.6.1.1.26|26.1.1.3.32.19.1.7.4.19.1.1.22|26.5.5.1.25.18.1.5.2.24.22|25.6.4.1.26.21.1.26.21|24.11.26.9.1.3.1.32.3.1.17|22.13.25.6.9.29.21|20.15.26.3.9.28.2.1.2.2.13|19.15.22.3.7.1.1.7.2.21.2.1.17|18.16.20.3.4.12.1.21.1.2.3.1.12|17.16.19.5.1.1.1.3.4.2.1.25.2.1.11|16.19.17.4.1.4.1.4.2.25.12|15.17.2.1.14.41.10|15.17.16.37.11|13.12.1.5.12.3.1.35.3.1.5|12.11.1.5.13.1.5.27.5.2.4|10.9.4.3.13.1.3.1.1.26.4.1.4|3.4.1.10.3.2.16.2.1.1.1.26.1.1.3|3.14.1.1.2.1.3.1.10.2.1.29.1|2.14.2.2.3.2.3.1.5.30|0.1.2.13.1.2.1.4.7.5.1.21|2.4.1.4.1.1.2.1.3.4.6.1.7.13.1.1|7.6.3.4.13.6.2.1.4|6.1.7.4.8.1.3.2.8|9.6.3.1.15|7.1.1.4.2.1.5.1.6|5.5.12|16|9|3'.split('|');
  const land = [];
  ROWS.forEach((row, k) => {
    const lat = (LAT0 + k * STEP) * RAD, n = Math.max(1, Math.round(150 * Math.cos(lat)));
    let c = 0;
    row.split('.').forEach((len, i) => {
      for (let j = 0; j < +len; j++, c++) if (i % 2) {
        const lon = (-180 + (c + 0.5) * 360 / n) * RAD;
        land.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
      }
    });
  });
  const pts = new Float32Array(land);
  const pins = [...sec.querySelectorAll('[data-lat]')].map(li => {
    const la = +li.dataset.lat * RAD, lo = +li.dataset.lon * RAD;
    return { x: Math.cos(la) * Math.sin(lo), y: Math.sin(la), z: Math.cos(la) * Math.cos(lo), n: +li.dataset.n || 1 };
  });

  const hex = getComputedStyle(document.documentElement).getPropertyValue('--c-purple').trim();
  const acc = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',');
  let ink = '28,28,31', w = 0, h = 0, dpr = 1;
  const BUCKETS = 6;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ink = (getComputedStyle(sec).color.match(/\d+/g) || [28, 28, 31]).slice(0, 3).join(',');
  }
  new ResizeObserver(() => { resize(); draw(performance.now()); }).observe(cv);

  let visible = false, angle = 2.2, boost = 0, dir = 1, last = performance.now(), lastTop = null, enter = 0;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { last = performance.now(); lastTop = null; requestAnimationFrame(frame); }
  }, { rootMargin: '200px' }).observe(sec);

  function draw(now) {
    const R = Math.min(w * 0.46, h * 0.46), cx = w / 2, cy = h / 2;
    const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(TILT), st = Math.sin(TILT);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = enter;

    // sphere: faint disc with a soft highlight
    const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.15, cx, cy, R * 1.05);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, `rgba(${ink},.035)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = `rgba(${ink},.1)`; ctx.lineWidth = 1; ctx.stroke();

    // land dots, bucketed by depth so each bucket is a single path
    const paths = Array.from({ length: BUCKETS + 1 }, () => new Path2D());
    const r0 = R * 0.0105;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], z = pts[i + 2];
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      const b = z2 < 0 ? 0 : 1 + Math.min(BUCKETS - 1, (z2 * BUCKETS) | 0);
      const r = r0 * (z2 < 0 ? 0.6 : 0.65 + 0.35 * z2), px = cx + x1 * R, py = cy - y2 * R;
      paths[b].moveTo(px + r, py); paths[b].arc(px, py, r, 0, 6.2832);
    }
    paths.forEach((p, b) => {
      ctx.fillStyle = `rgba(${ink},${b === 0 ? 0.07 : (0.18 + 0.6 * b / BUCKETS).toFixed(2)})`;
      ctx.fill(p);
    });

    // pulsing client markers (front side only)
    pins.forEach((p, i) => {
      const x1 = p.x * ca + p.z * sa, z1 = -p.x * sa + p.z * ca;
      const y2 = p.y * ct - z1 * st, z2 = p.y * st + z1 * ct;
      if (z2 <= 0.02) return;
      const vis = Math.min(1, z2 / 0.3), px = cx + x1 * R, py = cy - y2 * R, r = R * 0.016 * (1 + 0.18 * Math.sqrt(p.n));
      for (let k = 0; k < 2; k++) {
        const t = ((now / 2400) + i * 0.173 + k * 0.5) % 1;
        ctx.strokeStyle = `rgba(${acc},${((1 - t) * 0.6 * vis).toFixed(3)})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(px, py, r + t * R * 0.07, 0, 6.2832); ctx.stroke();
      }
      ctx.fillStyle = `rgba(${acc},${vis.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(px, py, r, 0, 6.2832); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    if (lastTop !== null && dt > 0) {
      const v = (lastTop - r.top) / dt;                       // px/s, + when scrolling down
      if (Math.abs(v) > 30) dir = Math.sign(v);
      const target = Math.max(-1.4, Math.min(1.4, v / 900));
      if (Math.abs(target) > Math.abs(boost) || Math.sign(target) !== Math.sign(boost)) boost = target;
    }
    lastTop = r.top;
    boost *= Math.pow(0.04, dt);
    if (!reduce) angle += (BASE * dir + boost) * dt;
    enter = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.7)));
    sec.style.setProperty('--gl-in', enter.toFixed(3));
    draw(now);
    if (visible && !reduce) requestAnimationFrame(frame);
  }
  resize();
  requestAnimationFrame(frame);
  if (reduce) addEventListener('scroll', () => { angle = 2.2 + scrollY * 0.002; requestAnimationFrame(frame); }, { passive: true });
})();
