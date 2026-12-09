// Code effects on cards:
// - light cards: a barely visible trail of code characters follows the cursor
// - dark cards: a few patches of code softly flicker in the empty areas
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const CODE = ('const flow=design.map(roles,tasks);export function ship(p){return build(p).then(test)}' +
    'if(user.lost){nav=simplify(nav)}for(const c of system.components){c.reuse()}type Plan={scope:string}')
    .replace(/\s+/g, '');
  const FONT = '500 10px ui-monospace, "SF Mono", Menlo, Consolas, monospace', CW = 7, CH = 12;

  const layer = (card) => {
    card.classList.add('cfx');
    const cv = document.createElement('canvas'); cv.className = 'cfx-cv'; cv.setAttribute('aria-hidden', 'true');
    card.prepend(cv);
    const ctx = cv.getContext('2d');
    const L = { card, cv, ctx, W: 0, H: 0, cols: 0, rows: 0, dpr: 1 };
    L.size = () => {
      const r = card.getBoundingClientRect(); L.dpr = Math.min(devicePixelRatio || 1, 2);
      L.W = r.width; L.H = r.height; cv.width = L.W * L.dpr; cv.height = L.H * L.dpr;
      L.cols = Math.ceil(L.W / CW); L.rows = Math.ceil(L.H / CH);
    };
    L.size();
    return L;
  };
  const begin = (L) => {
    const { ctx } = L; ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0); ctx.clearRect(0, 0, L.W, L.H);
    ctx.font = FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  };

  // ---- cursor trail on light cards ----
  const trails = [...document.querySelectorAll('.q-card, .qv #engage .hb-en-card')].map(card => {
    const L = layer(card); L.heat = new Float32Array(L.cols * L.rows); L.raf = 0; L.last = 0; L.px = null;
    const stamp = (x, y) => {
      const R = 46, c0 = Math.max(0, ((x - R) / CW) | 0), c1 = Math.min(L.cols - 1, ((x + R) / CW) | 0);
      const r0 = Math.max(0, ((y - R) / CH) | 0), r1 = Math.min(L.rows - 1, ((y + R) / CH) | 0);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const d = Math.hypot(c * CW + CW / 2 - x, r * CH + CH / 2 - y) / R; if (d >= 1) continue;
        const i = r * L.cols + c, v = (1 - d * d) * .35; L.heat[i] = Math.min(1, L.heat[i] + v);
      }
    };
    const frame = (now) => {
      L.raf = 0; const dt = Math.min(.05, (now - (L.last || now)) / 1000); L.last = now;
      begin(L); L.ctx.fillStyle = '#f0f0f0'; let alive = false; const flick = (now / 110) | 0;
      for (let i = 0; i < L.heat.length; i++) {
        let h = L.heat[i]; if (h <= 0) continue;
        h = Math.max(0, h - dt * .9); L.heat[i] = h; if (h < .04) continue; alive = true;
        L.ctx.globalAlpha = Math.min(1, h * 1.6);
        L.ctx.fillText(CODE[(i * 7 + flick) % CODE.length], (i % L.cols) * CW + CW / 2, ((i / L.cols) | 0) * CH + CH / 2);
      }
      L.ctx.globalAlpha = 1;
      if (alive) L.raf = requestAnimationFrame(frame); else L.last = 0;
    };
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (L.px) { const d = Math.hypot(x - L.px[0], y - L.px[1]), n = Math.min(8, Math.ceil(d / 12)); for (let k = 1; k <= n; k++) stamp(L.px[0] + (x - L.px[0]) * k / n, L.px[1] + (y - L.px[1]) * k / n); }
      else stamp(x, y);
      L.px = [x, y]; if (!L.raf) L.raf = requestAnimationFrame(frame);
    });
    card.addEventListener('pointerleave', () => { L.px = null; });
    return L;
  });

  // ---- flickering code patches on dark cards ----
  const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const patches = [...document.querySelectorAll('.wbt-goals, .wbt-data')].map((card, k) => {
    const L = layer(card), r = rnd(31 + k * 17);
    // a few soft blobs in the quieter parts of the card
    const spots = k === 0
      ? [[.78, .12, .34], [.3, .5, .3], [.9, .55, .22]]
      : [[.25, .1, .32], [.55, .3, .22], [.12, .5, .2]];
    L.cells = [];
    for (let rr = 0; rr < L.rows; rr++) for (let c = 0; c < L.cols; c++) {
      const x = (c * CW + CW / 2) / L.W, y = (rr * CH + CH / 2) / L.H;
      let v = 0; spots.forEach(([sx, sy, sr]) => { const d = Math.hypot((x - sx) * L.W / L.H, y - sy) / sr; if (d < 1) v = Math.max(v, 1 - d); });
      v *= .55 + r() * .45;
      if (v > .22 && r() < .75) L.cells.push({ i: rr * L.cols + c, v, ph: r() * 6.28, sp: .6 + r() * 1.6, o: (r() * CODE.length) | 0 });
    }
    return L;
  });
  let raf = 0; const vis = new Set();
  const flick = (now) => {
    raf = 0; const t = now / 1000;
    patches.forEach(L => {
      if (!vis.has(L.card)) return;
      begin(L); L.ctx.fillStyle = '#f0f0f0';
      for (const p of L.cells) {
        const a = p.v * (.5 + .5 * Math.sin(t * p.sp + p.ph)); if (a < .12) continue;
        L.ctx.globalAlpha = a * .32;
        L.ctx.fillText(CODE[(p.o + ((t * p.sp * 1.5) | 0)) % CODE.length], (p.i % L.cols) * CW + CW / 2, ((p.i / L.cols) | 0) * CH + CH / 2);
      }
      L.ctx.globalAlpha = 1;
    });
    if (vis.size) raf = requestAnimationFrame(flick);
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target));
    if (vis.size && !raf) raf = requestAnimationFrame(flick);
  });
  patches.forEach(L => io.observe(L.card));

  addEventListener('resize', () => {
    trails.forEach(L => { L.size(); L.heat = new Float32Array(L.cols * L.rows); });
    patches.forEach(L => { const n = L.cols; L.size(); if (L.cols !== n) L.cells = L.cells.filter(p => p.i < L.cols * L.rows); });
  });
})();
