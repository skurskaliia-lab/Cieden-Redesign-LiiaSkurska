// Code effects on cards:
// - light cards: a barely visible flashlight follows the cursor and reveals code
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

  // ---- flashlight on light cards: a soft circle (about 40% of the card) follows the pointer and reveals code ----
  const trails = [...document.querySelectorAll('.q-card, .qv #engage .hb-en-card')].map(card => {
    const L = layer(card); L.raf = 0; L.last = 0;
    const T = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0, moved: 0 };
    const frame = (now) => {
      L.raf = 0; const dt = Math.min(.05, (now - (L.last || now)) / 1000); L.last = now;
      const ease = 1 - Math.exp(-dt * 7);
      T.x += (T.tx - T.x) * ease; T.y += (T.ty - T.y) * ease;
      // lit while the pointer moves, slowly fades while it rests
      if (T.want && now - T.moved > 300) T.want = 0;
      T.on += (T.want - T.on) * (1 - Math.exp(-dt * (T.want ? 4 : 1.3)));
      begin(L); L.ctx.fillStyle = '#f0f0f0';
      const R = Math.sqrt(.4 * L.W * L.H / Math.PI), flick = (now / 250) | 0, t = now / 1000;
      // the outline wobbles: the radius changes with the angle and time
      const wob = (ang) => 1 + .14 * Math.sin(ang * 3 + t * 1.1) + .09 * Math.sin(ang * 5 - t * 1.7) + .06 * Math.sin(ang * 8 + t * 2.3);
      if (T.on > .01) {
        const c0 = Math.max(0, ((T.x - R * 1.3) / CW) | 0), c1 = Math.min(L.cols - 1, ((T.x + R * 1.3) / CW) | 0);
        const r0 = Math.max(0, ((T.y - R * 1.3) / CH) | 0), r1 = Math.min(L.rows - 1, ((T.y + R * 1.3) / CH) | 0);
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          const x = c * CW + CW / 2, y = r * CH + CH / 2, dx = x - T.x, dy = y - T.y;
          const d = Math.hypot(dx, dy) / (R * wob(Math.atan2(dy, dx))); if (d >= 1) continue;
          const i = r * L.cols + c, jit = .5 + .5 * Math.sin(t * 1.4 + ((i * 2654435761) % 6283) / 1000);
          const f = Math.max(0, Math.min(1, (1 - d) / .65 - jit * .5)), a = f * f * (3 - 2 * f) * T.on; if (a < .04) continue; L.ctx.globalAlpha = a;
          L.ctx.fillText(CODE[(i * 7 + (i % 5 === 0 ? flick : 0)) % CODE.length], x, y);
        }
        L.ctx.globalAlpha = 1;
      }
      if (T.on > .01 || T.want) L.raf = requestAnimationFrame(frame); else L.last = 0;
    };
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect(); T.tx = e.clientX - r.left; T.ty = e.clientY - r.top;
      if (!T.want && T.on < .01) { T.x = T.tx; T.y = T.ty; }
      T.want = 1; T.moved = performance.now(); if (!L.raf) L.raf = requestAnimationFrame(frame);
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
    trails.forEach(L => L.size());
    patches.forEach(L => { const n = L.cols; L.size(); if (L.cols !== n) L.cells = L.cells.filter(p => p.i < L.cols * L.rows); });
  });
})();
