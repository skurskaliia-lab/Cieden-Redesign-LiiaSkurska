// Code effects on cards:
// - light cards: a barely visible, uneven light follows the cursor and reveals code
// - dark cards: a few patches of code softly flicker in the empty areas
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const CODE = ('const flow=design.map(roles,tasks);export function ship(p){return build(p).then(test)}' +
    'if(user.lost){nav=simplify(nav)}for(const c of system.components){c.reuse()}type Plan={scope:string}')
    .replace(/\s+/g, '');
  // phones with few cores or little memory draw the canvases at a lower resolution and flicker at a lower frame rate
  const lite = matchMedia('(max-width: 900px)').matches && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4);
  const FONT = '500 10px ui-monospace, "SF Mono", Menlo, Consolas, monospace', CW = 7, CH = 12;

  const layer = (card) => {
    card.classList.add('cfx');
    const cv = document.createElement('canvas'); cv.className = 'cfx-cv'; cv.setAttribute('aria-hidden', 'true');
    card.prepend(cv);
    const ctx = cv.getContext('2d');
    const L = { card, cv, ctx, W: 0, H: 0, cols: 0, rows: 0, dpr: 1 };
    L.size = () => {
      const r = card.getBoundingClientRect(); L.dpr = Math.min(devicePixelRatio || 1, lite ? 1.5 : 2);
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


  // a soft, uneven light: a chain of blobs trails the pointer (it stretches when the pointer moves fast),
  // small blobs wander around it, and it fades away while the pointer rests
  const makeGoo = () => {
    const G = { tx: 0, ty: 0, on: 0, want: 0, moved: 0, b: [] };
    for (let j = 0; j < 6; j++) G.b.push({ x: 0, y: 0, rate: 11 - j * 1.6, r: .62 - j * .05, peak: j ? .42 - j * .05 : 1, ph: j * 2.1 });
    for (let j = 0; j < 5; j++) G.b.push({ x: 0, y: 0, rate: 3 + j * .7, r: .28 + (j % 3) * .06, peak: .3, ph: 1 + j * 1.37, sat: true });
    G.move = (x, y, now) => { if (!G.want && G.on < .01) G.b.forEach(b => { b.x = x; b.y = y; }); G.tx = x; G.ty = y; G.want = 1; G.moved = now; };
    G.step = (dt, now, R) => {
      if (G.want && now - G.moved > 300) G.want = 0;
      G.on += (G.want - G.on) * (1 - Math.exp(-dt * (G.want ? 4 : 1.2)));
      const t = now / 1000;
      G.b.forEach((b, j) => {
        let tx = G.tx, ty = G.ty;
        if (b.sat) { tx += (Math.sin(t * .9 + b.ph) + Math.sin(t * 1.7 + b.ph * 2)) * R * .3; ty += (Math.cos(t * .7 + b.ph) + Math.sin(t * 1.3 + b.ph)) * R * .3; }
        else if (j) { tx = G.b[j - 1].x; ty = G.b[j - 1].y; }
        const e = 1 - Math.exp(-dt * b.rate); b.x += (tx - b.x) * e; b.y += (ty - b.y) * e;
        // a little drift of its own keeps the outline moving
        b.dx = Math.sin(t * (.8 + j * .13) + b.ph) * R * .08; b.dy = Math.cos(t * (.6 + j * .11) + b.ph * 1.7) * R * .08;
      });
    };
    return G;
  };
  // smooth per-cell noise in time, so the edge breaks up into scattered characters
  const h1 = (n) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
  const cellNoise = (i, t) => { const o = h1(i) * 7, k = Math.floor(t * 1.1 + o), f = t * 1.1 + o - k, a = h1(i * 1.7 + k * 31.1), b = h1(i * 1.7 + (k + 1) * 31.1); return a + (b - a) * f * f * (3 - 2 * f); };
  const cellChar = (i, tick) => { const hh = (Math.imul(i, 2654435761) >>> 0); return CODE[(hh + (hh % 9 === 0 ? tick : 0)) % CODE.length]; };

  // ---- the same light on light cards, in #f4f4f4 ----
  // hover only: the mobile layout (up to 900px) gets no canvases for it
  const trails = (matchMedia('(max-width: 900px)').matches ? [] : [...document.querySelectorAll('.q-card, .qv #engage .hb-en-card, .q-cmp-it')]).map(card => {
    // the code stands out from the card: white on grey cards, a light grey on white cards
    const bg = getComputedStyle(card).backgroundColor.match(/\d+/g).map(Number);
    const tint = (bg[0] + bg[1] + bg[2]) / 3 > 246 ? '#e8e8e9' : '#ffffff';
    const L = layer(card); L.raf = 0; L.last = 0;
    const T = makeGoo();
    const frame = (now) => {
      L.raf = 0; const dt = Math.min(.05, (now - (L.last || now)) / 1000); L.last = now;
      const R = Math.sqrt(L.W * L.H / Math.PI), t = now / 1000, tick = (now / 250) | 0;
      T.step(dt, now, R);
      begin(L); L.ctx.fillStyle = tint;
      if (T.on > .01) {
        const B = T.b.map(b => ({ x: b.x + b.dx, y: b.y + b.dy, r: R * b.r * 1.5, pk: b.peak }));
        for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
          const x = c * CW + CW / 2, y = r * CH + CH / 2; let f = 0;
          for (const b of B) { const u = ((x - b.x) ** 2 + (y - b.y) ** 2) / (b.r * b.r); if (u < 1) f += b.pk * (1 - u) ** 3; }
          if (f < .02) continue;
          const i = r * L.cols + c, a = Math.min(1, f * (.25 + 1.1 * cellNoise(i, t))) * T.on * .8; if (a < .05) continue;
          L.ctx.globalAlpha = a; L.ctx.fillText(cellChar(i, tick), x, y);
        }
        L.ctx.globalAlpha = 1;
      }
      if (T.on > .01 || T.want) L.raf = requestAnimationFrame(frame); else L.last = 0;
    };
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect(); T.move(e.clientX - r.left, e.clientY - r.top, performance.now());
      if (!L.raf) L.raf = requestAnimationFrame(frame);
    });
    card.addEventListener('pointerleave', () => { T.want = 0; if (!L.raf) L.raf = requestAnimationFrame(frame); });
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
  let raf = 0, lastFlick = 0; const vis = new Set();
  const flick = (now) => {
    raf = 0;
    if (lite && now - lastFlick < 66) { if (vis.size) raf = requestAnimationFrame(flick); return; }
    lastFlick = now; const t = now / 1000;
    patches.forEach(L => {
      if (!vis.has(L.card)) return;
      begin(L); L.ctx.fillStyle = '#f4f4f4';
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
    trails.forEach(L => L.size());
    patches.forEach(L => { const n = L.cols; L.size(); if (L.cols !== n) L.cells = L.cells.filter(p => p.i < L.cols * L.rows); });
  });
})();
