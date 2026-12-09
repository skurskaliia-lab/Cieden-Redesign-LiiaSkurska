// Blog covers drawn in code, in the style of the home hero: a shape is rasterised at one pixel per
// character cell, then every inked cell gets a code character. Black ink in the red channel,
// dusty purple ink in the green channel. Shapes live in a 160 x 100 box. On hover the characters tick.
(() => {
  const els = [...document.querySelectorAll('canvas[data-art]')]; if (!els.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CODE = ('const flow=design.map(user.needs);export function ship(p){return build(p).then(test)}' +
    'if(task.steps>3){flow=simplify(flow,{ai:true})}<Card title={t} onOpen={()=>go(id)}/>;' +
    'type Level={junior:1;middle:2;senior:3};audit(ux).forEach(fix);').replace(/\s+/g, '');
  const DOTS = '.,:;\'`-_.:,;';
  // three backgrounds from the design system, alternating card by card (shifted each row of three so
  // neighbours never match); each has a main ink and an accent ink that contrast with it
  const THEMES = [
    { bg: '#18181B', ink: [[244, 244, 246], [170, 152, 205]] },   // black: light code, purple accent
    { bg: '#E3E2E6', ink: [[24, 24, 27], [128, 108, 170]] },      // grey: black code, purple accent
    { bg: '#9987B8', ink: [[255, 255, 255], [24, 24, 27]] },      // dusty purple: white code, black accent
  ];
  els.forEach((cv, i) => {
    const k = cv.dataset.theme != null ? +cv.dataset.theme : (i + Math.floor(i / 3)) % 3;
    cv.__t = THEMES[k]; cv.style.background = THEMES[k].bg;
  });

  const K = (v) => `rgb(${v | 0},0,0)`, P = (v) => `rgb(0,${v | 0},0)`;
  const lin = (c, x0, y0, x1, y1, a, b) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const rad = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r * 1.1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
  const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const spark = (c, x, y, r, fill) => {
    c.beginPath(); c.moveTo(x, y - r);
    c.quadraticCurveTo(x + r * .12, y - r * .12, x + r, y); c.quadraticCurveTo(x + r * .12, y + r * .12, x, y + r);
    c.quadraticCurveTo(x - r * .12, y + r * .12, x - r, y); c.quadraticCurveTo(x - r * .12, y - r * .12, x, y - r);
    c.fillStyle = fill; c.fill();
  };
  const ring = (c, x, y, rx, ry, rot, w, style, dash) => {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.lineWidth = w; c.strokeStyle = style;
    c.setLineDash(dash || []); c.stroke(); c.setLineDash([]);
  };

  const ART = {
    // AI in UX: a purple core with orbits and a spark
    ai(c) {
      ring(c, 80, 50, 64, 22, -.35, 2.2, K(110));
      ring(c, 80, 50, 46, 40, .5, 1.6, K(80), [3, 3]);
      circle(c, 80, 50, 24); c.fillStyle = rad(c, 80, 50, 24, P(255), P(110)); c.fill();
      spark(c, 128, 22, 13, lin(c, 128, 9, 128, 35, K(255), K(150)));
      spark(c, 34, 80, 7, K(170));
      circle(c, 141, 63, 3.2); c.fillStyle = K(220); c.fill();
      circle(c, 26, 33, 2.4); c.fillStyle = P(200); c.fill();
    },
    // hiring a designer: a person and a purple lens over them
    hire(c) {
      circle(c, 66, 38, 17); c.fillStyle = rad(c, 66, 38, 17, K(255), K(120)); c.fill();
      c.beginPath(); c.moveTo(30, 104); c.bezierCurveTo(30, 70, 46, 60, 66, 60); c.bezierCurveTo(86, 60, 102, 70, 102, 104); c.closePath();
      c.fillStyle = lin(c, 30, 60, 102, 104, K(230), K(90)); c.fill();
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(122, 66); c.lineTo(146, 92); c.lineWidth = 8; c.strokeStyle = K(200); c.stroke();
      ring(c, 106, 48, 25, 25, 0, 6, P(240));
      circle(c, 106, 48, 21); c.fillStyle = P(70); c.fill();
    },
    // skills matrix: a grid of cells, with levels rising in purple
    matrix(c) {
      const cols = 8, rows = 5, x0 = 14, y0 = 12, w = 14, h = 12, gx = 3.4, gy = 4;
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const lvl = Math.min(rows, 1 + Math.floor(q * .62));
        const on = rows - r <= lvl;
        rrect(c, x0 + q * (w + gx), y0 + r * (h + gy), w, h, 2.4);
        if (on && (q === 7 || (q === 4 && r === 2) || (q === 6 && r === 1))) c.fillStyle = P(235);
        else c.fillStyle = on ? K(150 + q * 12) : K(55);
        c.fill();
      }
    },
    // will AI replace designers: a cursor meets a spark
    replace(c) {
      c.beginPath(); c.moveTo(38, 14); c.lineTo(38, 84); c.lineTo(55, 67); c.lineTo(67, 92); c.lineTo(79, 86); c.lineTo(67, 61); c.lineTo(90, 61); c.closePath();
      c.fillStyle = lin(c, 38, 14, 90, 92, K(255), K(120)); c.fill();
      spark(c, 118, 42, 26, rad(c, 118, 42, 26, P(255), P(140)));
      spark(c, 140, 78, 9, P(170));
      ring(c, 112, 50, 40, 40, 0, 1.4, K(70), [2, 4]);
    },
    // hiring AI designers: a pen nib with a spark at the tip
    hireai(c) {
      c.save(); c.translate(72, 54); c.rotate(.62);
      c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(20, -30, 22, -6, 14, 12); c.lineTo(0, 44); c.lineTo(-14, 12); c.bezierCurveTo(-22, -6, -20, -30, 0, -46); c.closePath();
      c.fillStyle = lin(c, -20, -40, 20, 40, K(250), K(110)); c.fill();
      c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 44); c.lineWidth = 2.4; c.strokeStyle = K(20); c.stroke();
      circle(c, 0, -4, 5); c.fillStyle = K(20); c.fill();
      c.restore();
      spark(c, 118, 22, 15, rad(c, 118, 22, 15, P(255), P(150)));
      spark(c, 140, 46, 6, P(200));
      ring(c, 46, 84, 30, 6, 0, 1.4, K(80), [2, 3]);
    },
    // best agencies: a podium with a purple star
    agencies(c) {
      [[30, 62, 30, 150], [65, 44, 30, 235], [100, 72, 30, 120]].forEach(([x, y, w, v]) => {
        rrect(c, x, y, w, 110 - y, 3); c.fillStyle = lin(c, x, y, x + w, 110, K(v), K(v * .55)); c.fill();
      });
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7.5 : 17; c.lineTo(80 + Math.cos(a) * r, 22 + Math.sin(a) * r); }
      c.closePath(); c.fillStyle = rad(c, 80, 22, 17, P(255), P(150)); c.fill();
      spark(c, 128, 30, 6, K(160)); spark(c, 34, 36, 5, P(180));
    },
    // SaaS development: stacked layers, the top one purple
    saas(c) {
      const slab = (y, a, b) => {
        c.beginPath(); c.moveTo(80, y - 20); c.lineTo(124, y); c.lineTo(80, y + 20); c.lineTo(36, y); c.closePath(); c.fillStyle = lin(c, 36, y - 20, 124, y + 20, a, b); c.fill();
        c.beginPath(); c.moveTo(36, y); c.lineTo(80, y + 20); c.lineTo(124, y); c.lineTo(124, y + 5); c.lineTo(80, y + 25); c.lineTo(36, y + 5); c.closePath(); c.fillStyle = K(60); c.fill();
      };
      slab(74, K(140), K(80)); slab(56, K(220), K(120)); slab(38, P(255), P(140));
      circle(c, 138, 24, 3); c.fillStyle = K(200); c.fill(); circle(c, 22, 66, 2.4); c.fillStyle = P(200); c.fill();
    },
    // UX audit: a chart line with a lens over the drop
    audit(c) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      [30, 50, 70, 90].forEach(y => { c.beginPath(); c.moveTo(14, y); c.lineTo(146, y); c.lineWidth = 1; c.strokeStyle = K(45); c.setLineDash([2, 3]); c.stroke(); });
      c.setLineDash([]);
      c.beginPath(); [[14, 70], [34, 58], [52, 64], [70, 40], [88, 76], [106, 52], [124, 34], [146, 26]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
      c.lineWidth = 5; c.strokeStyle = lin(c, 14, 0, 146, 0, K(120), K(255)); c.stroke();
      ring(c, 88, 72, 17, 17, 0, 5, P(240));
      circle(c, 88, 72, 13.5); c.fillStyle = P(60); c.fill();
      c.beginPath(); c.moveTo(100, 84); c.lineTo(116, 100); c.lineWidth = 7; c.strokeStyle = K(200); c.stroke();
    },
  };

  const mask = document.createElement('canvas'), mctx = mask.getContext('2d', { willReadFrequently: true });
  const render = (cv, tick) => {
    const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), cell = Math.max(5.4, Math.min(8, W / 64)), cw = cell * .64;
    const cols = Math.ceil(W / cw), rows = Math.ceil(H / cell);
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    mask.width = cols; mask.height = rows;
    mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.fillStyle = '#000'; mctx.fillRect(0, 0, cols, rows);
    // keep the 160 x 100 drawing in proportion and centred, whatever the frame
    const s = Math.max(W / 160, H / 100), ox = (W - 160 * s) / 2, oy = (H - 100 * s) / 2;
    mctx.setTransform(s / cw, 0, 0, s / cell, ox / cw, oy / cell);
    (ART[cv.dataset.art] || ART.ai)(mctx);
    const d = mctx.getImageData(0, 0, cols, rows).data;
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.font = `700 ${cell}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const i = r * cols + q, o = i * 4, k = d[o], p = d[o + 1], ink = p > k ? 1 : 0, v = Math.max(k, p);
      if (v < 24) continue;
      const lv = v / 255, [R, G, B] = cv.__t.ink[ink];
      ctx.fillStyle = `rgba(${R},${G},${B},${((ink ? .88 : .62) + lv * (ink ? .12 : .38)).toFixed(2)})`;
      const ch = lv < .26 ? DOTS[(i * 5 + (i % 31 === 0 ? tick : 0)) % DOTS.length] : CODE[(i * 7 + (i % 17 === 0 ? tick : 0)) % CODE.length];
      ctx.fillText(ch, q * cw + cw / 2, r * cell + cell / 2);
    }
  };

  els.forEach(cv => {
    let raf = 0, hover = false, t0 = 0;
    const loop = (now) => { raf = 0; render(cv, Math.floor((now - t0) / 250)); if (hover) raf = requestAnimationFrame(loop); };
    new ResizeObserver(() => render(cv, 0)).observe(cv);
    const host = cv.closest('a, .pg-item') || cv;
    if (!reduced) {
      host.addEventListener('pointerenter', () => { hover = true; t0 = performance.now(); if (!raf) raf = requestAnimationFrame(loop); });
      host.addEventListener('pointerleave', () => { hover = false; });
    }
  });
  if (document.fonts) document.fonts.ready.then(() => els.forEach(cv => render(cv, 0)));
})();
