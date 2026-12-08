/* Hero pixel trail: grid squares light up under the cursor and fade out in steps.
   One canvas over the hero, pointer-events: none. Off on touch and reduced motion. */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  if (matchMedia('(hover: none), (pointer: coarse)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const CELL = 44;            // pixel size, px
  const LIFE = 850;           // ms until a square is gone
  const STEPS = 4;            // stepped fade instead of a smooth one
  const RGB = '111, 231, 150'; // mint green

  const cv = document.createElement('canvas');
  cv.className = 'hero-pixels';
  cv.setAttribute('aria-hidden', 'true');
  hero.appendChild(cv);
  const ctx = cv.getContext('2d');

  const cells = new Map();
  let w = 0, h = 0, raf = 0, last = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function light(cx, cy, a, now) {
    const k = cx + ',' + cy;
    const c = cells.get(k);
    if (c) { c.t = now; c.a = Math.max(c.a, a); }
    else cells.set(k, { x: cx, y: cy, t: now, a });
  }

  function hit(x, y, now) {
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
    light(cx, cy, 1, now);
    // scatter a neighbour now and then so the trail looks broken up, not like a brush
    if (Math.random() < 0.45) {
      const dx = (Math.random() * 3 | 0) - 1, dy = (Math.random() * 3 | 0) - 1;
      if (dx || dy) light(cx + dx, cy + dy, 0.3 + Math.random() * 0.4, now);
    }
  }

  function frame() {
    const now = performance.now();
    ctx.clearRect(0, 0, w, h);
    for (const [k, c] of cells) {
      const left = 1 - (now - c.t) / LIFE;
      if (left <= 0) { cells.delete(k); continue; }
      const a = c.a * Math.ceil(left * STEPS) / STEPS;
      ctx.fillStyle = `rgba(${RGB}, ${a * 0.9})`;
      ctx.fillRect(c.x * CELL, c.y * CELL, CELL, CELL);
    }
    raf = cells.size ? requestAnimationFrame(frame) : 0;
  }

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const now = performance.now();
    // fill the gap between two events so fast moves leave no holes
    if (last) {
      const dx = x - last.x, dy = y - last.y;
      const n = Math.min(24, Math.ceil(Math.hypot(dx, dy) / (CELL / 2)));
      for (let i = 1; i < n; i++) hit(last.x + dx * i / n, last.y + dy * i / n, now);
    }
    hit(x, y, now);
    last = { x, y };
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { last = null; });

  resize();
  new ResizeObserver(resize).observe(hero);
})();
