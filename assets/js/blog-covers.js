// Blog covers drawn in code, in the style of the home hero: a shape is rasterised at one pixel per
// character cell, then every inked cell gets a code character. Black ink in the red channel,
// dusty purple ink in the green channel. Shapes live in a 160 x 100 box. On hover the characters tick.
(() => {
  const els = [...document.querySelectorAll('canvas[data-art]')]; if (!els.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches;   // no hover effects in the mobile layout
  const CODE = ('const flow=design.map(user.needs);export function ship(p){return build(p).then(test)}' +
    'if(task.steps>3){flow=simplify(flow,{ai:true})}<Card title={t} onOpen={()=>go(id)}/>;' +
    'type Level={junior:1;middle:2;senior:3};audit(ux).forEach(fix);').replace(/\s+/g, '');
  const DOTS = '.,:;\'`-_.:,;';
  // two backgrounds from the design system, alternating card by card; purple stays an accent ink
  const THEMES = [
    { bg: '#1C1C1F', ink: [[255, 255, 255], [116, 53, 255]] },   // black: light code, purple accent
    { bg: '#E8E8E9', ink: [[28, 28, 31], [116, 53, 255]] },      // grey: black code, purple accent
  ];
  els.forEach((cv, i) => {
    const k = cv.dataset.theme != null ? +cv.dataset.theme : i % 2;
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

  const ERASE = 'rgb(0,0,0)';
  const star = (c, x, y, R, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  const stroke = (c, pts, w, style, dash) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = w; c.strokeStyle = style; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  const person = (c, x, y, h, fill) => {   // a head and shoulders, h = total height
    circle(c, x, y + h * .22, h * .22); c.fillStyle = fill; c.fill();
    c.beginPath(); c.moveTo(x - h * .42, y + h); c.bezierCurveTo(x - h * .42, y + h * .6, x - h * .22, y + h * .5, x, y + h * .5);
    c.bezierCurveTo(x + h * .22, y + h * .5, x + h * .42, y + h * .6, x + h * .42, y + h); c.closePath(); c.fill();
  };
  const win = (c, x, y, w, h, v) => {     // a browser window frame with three dots
    rrect(c, x, y, w, h, 4); c.lineWidth = 1.8; c.strokeStyle = K(v); c.stroke();
    stroke(c, [[x, y + 8], [x + w, y + 8]], 1.2, K(v));
    [5, 9.5, 14].forEach(d => { circle(c, x + d, y + 4, 1.4); c.fillStyle = K(v); c.fill(); });
  };

  const ART = {
    // AI in UX: you speak (a voice bubble), the interface answers by generating a picture
    ai(c) {
      rrect(c, 12, 20, 56, 34, 10); c.fillStyle = lin(c, 12, 20, 68, 54, K(240), K(150)); c.fill();
      c.beginPath(); c.moveTo(22, 52); c.lineTo(16, 66); c.lineTo(36, 52); c.closePath(); c.fill();
      [6, 11, 18, 9, 22, 14, 7, 16, 10, 5].forEach((h, i) => { rrect(c, 20 + i * 4.4, 37 - h / 2, 2.4, h, 1.2); c.fillStyle = ERASE; c.fill(); });
      stroke(c, [[68, 40], [80, 46], [86, 46]], 1.2, K(130), [1.5, 2.5]);
      win(c, 86, 22, 62, 64, 230);
      c.save(); rrect(c, 90, 34, 54, 48, 2); c.clip();
      circle(c, 128, 48, 7); c.fillStyle = rad(c, 128, 48, 7, P(255), P(170)); c.fill();
      c.beginPath(); c.moveTo(88, 84); c.lineTo(102, 58); c.lineTo(112, 70); c.lineTo(124, 54); c.lineTo(146, 84); c.closePath();
      c.fillStyle = lin(c, 90, 54, 146, 84, K(230), K(120)); c.fill();
      c.fillStyle = K(45); c.fillRect(90, 70, 54, 14);                 // the lower part is still being generated
      c.restore();
      spark(c, 78, 18, 8, P(255)); spark(c, 152, 92, 5, P(200)); spark(c, 30, 82, 4, K(170));
    },
    // hiring a UX/UI designer: many candidates go into a funnel, one comes out with a purple check
    hire(c) {
      [28, 45, 62, 79, 96, 113, 130].forEach((x, i) => person(c, x, 6, 13, K(120 + (i * 37) % 120)));
      c.beginPath(); c.moveTo(16, 24); c.lineTo(144, 24); c.lineTo(94, 58); c.lineTo(94, 70); c.lineTo(66, 70); c.lineTo(66, 58); c.closePath();
      c.fillStyle = K(42); c.fill(); c.lineWidth = 1.6; c.strokeStyle = K(210); c.stroke();
      [[58, 32], [80, 34], [102, 32], [80, 48]].forEach(([x, y]) => person(c, x, y, 9, K(170)));
      person(c, 80, 74, 26, lin(c, 66, 74, 94, 100, K(255), K(150)));
      circle(c, 94, 80, 6); c.fillStyle = P(255); c.fill();
      stroke(c, [[91, 80], [93.4, 82.4], [97.4, 77.6]], 1.5, ERASE);
    },
    // skills matrix: a skills radar, the designer's level in purple against the expected level
    matrix(c) {
      const cx = 80, cy = 52, R = 40, N = 6, pt = (k, r) => [cx + Math.cos(-Math.PI / 2 + k * 2 * Math.PI / N) * r, cy + Math.sin(-Math.PI / 2 + k * 2 * Math.PI / N) * r];
      [.25, .5, .75, 1].forEach(f => { const pts = []; for (let k = 0; k <= N; k++) pts.push(pt(k % N, R * f)); stroke(c, pts, .8, K(110)); });
      for (let k = 0; k < N; k++) stroke(c, [[cx, cy], pt(k, R)], .8, K(110));
      const exp = []; for (let k = 0; k <= N; k++) exp.push(pt(k % N, R * .68)); stroke(c, exp, 1.4, K(235), [3, 2]);
      const val = [.95, .55, .82, .4, .7, .6], me = val.map((v, k) => pt(k, R * v));
      c.beginPath(); me.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = P(120); c.fill();
      c.lineWidth = 1.8; c.strokeStyle = P(255); c.stroke();
      me.forEach(([x, y]) => { circle(c, x, y, 2.2); c.fillStyle = P(255); c.fill(); });
      for (let k = 0; k < N; k++) { const [x, y] = pt(k, R + 8); circle(c, x, y, 2.6); c.fillStyle = K(200); c.fill(); }
    },
    // will AI replace UX designers: a human profile whose back dissolves into pixels, facing an AI spark
    replace(c) {
      const head = new Path2D('M54 104 C52 92 40 84 40 62 C40 38 56 20 78 20 C98 20 108 34 108 48 L114 60 L108 63 L109 70 C109 76 104 78 98 78 L96 90 L98 104 Z');
      c.fillStyle = lin(c, 40, 20, 114, 104, K(250), K(120)); c.fill(head);
      c.save(); c.clip(head); c.fillStyle = ERASE; c.fillRect(30, 10, 34, 100);
      for (let y = 18; y < 104; y += 4) for (let x = 38; x < 64; x += 4) {
        const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, r = h - Math.floor(h);
        if (r < (64 - x) / 30) continue;
        rrect(c, x, y, 3, 3, .6); c.fillStyle = r > .85 ? P(255) : K(110 + r * 120); c.fill();
      }
      c.restore();
      for (let k = 0; k < 7; k++) { const x = 30 - k * 3 - (k % 2) * 2, y = 30 + k * 10; rrect(c, x, y, 2.6, 2.6, .5); c.fillStyle = k % 3 ? K(110) : P(220); c.fill(); }
      spark(c, 136, 40, 16, rad(c, 136, 40, 16, P(255), P(160))); spark(c, 150, 66, 6, P(210));
      stroke(c, [[116, 56], [126, 50]], 1.2, K(150), [1.5, 2.5]);
    },
    // hiring AI designers: a pen nib draws a bezier curve that turns into a neural network
    hireai(c) {
      c.save(); c.translate(44, 64); c.rotate(-2.35);
      c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(13, -20, 15, -4, 9, 8); c.lineTo(0, 30); c.lineTo(-9, 8); c.bezierCurveTo(-15, -4, -13, -20, 0, -30); c.closePath();
      c.fillStyle = lin(c, -14, -30, 14, 30, K(250), K(110)); c.fill();
      stroke(c, [[0, -2], [0, 30]], 1.6, ERASE); circle(c, 0, -2, 3.2); c.fillStyle = ERASE; c.fill();
      c.restore();
      c.beginPath(); c.moveTo(66, 84); c.bezierCurveTo(84, 90, 84, 44, 108, 46); c.lineWidth = 1.8; c.strokeStyle = K(230); c.stroke();
      stroke(c, [[76, 70], [96, 56]], .8, K(140)); [[76, 70], [96, 56]].forEach(([x, y]) => { rrect(c, x - 1.8, y - 1.8, 3.6, 3.6, .6); c.fillStyle = K(230); c.fill(); });
      const N = [[108, 46], [126, 30], [128, 58], [146, 20], [148, 44], [146, 72], [114, 76]];
      [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [0, 6], [6, 5], [1, 2]].forEach(([a, b]) => stroke(c, [N[a], N[b]], .9, K(130)));
      N.forEach(([x, y], i) => { circle(c, x, y, i === 0 ? 3.6 : 2.8); c.fillStyle = i % 2 ? P(255) : K(235); c.fill(); });
      rrect(c, 66 - 2.4, 84 - 2.4, 4.8, 4.8, .8); c.fillStyle = P(255); c.fill();
    },
    // best UI/UX agencies: a long list narrows into a shortlist of nine, the best one starred
    agencies(c) {
      for (let r = 0; r < 12; r++) for (let q = 0; q < 8; q++) { circle(c, 12 + q * 5, 16 + r * 6, 1.3); c.fillStyle = K(70 + ((r * 7 + q * 3) % 5) * 18); c.fill(); }
      stroke(c, [[56, 50], [70, 50]], 1.4, K(180)); stroke(c, [[66, 46], [70, 50], [66, 54]], 1.4, K(180));
      const shapes = ['c', 's', 't', 'r', 'c', 't', 's', 'r', 'c'];
      for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
        const x = 78 + q * 25, y = 16 + r * 24, i = r * 3 + q;
        rrect(c, x, y, 21, 20, 3); c.fillStyle = i === 4 ? K(235) : K(150); c.fill();
        const cx = x + 10.5, cy = y + 10, sh = shapes[i]; c.fillStyle = ERASE;
        if (sh === 'c') { circle(c, cx, cy, 4.5); c.fill(); }
        else if (sh === 's') { rrect(c, cx - 4, cy - 4, 8, 8, 1.4); c.fill(); }
        else if (sh === 't') { c.beginPath(); c.moveTo(cx, cy - 5); c.lineTo(cx + 5, cy + 4); c.lineTo(cx - 5, cy + 4); c.closePath(); c.fill(); }
        else { ring(c, cx, cy, 4, 4, 0, 2, ERASE); }
      }
      star(c, 99, 41, 9, 4); c.fillStyle = P(255); c.fill();
    },
    // SaaS development for startups: a rocket lifts off a stack of servers
    saas(c) {
      [70, 79, 88].forEach((y, i) => { rrect(c, 14, y, 44, 7, 1.6); c.fillStyle = K(170 - i * 25); c.fill(); circle(c, 19, y + 3.5, 1.2); c.fillStyle = P(255); c.fill(); stroke(c, [[38, y + 3.5], [52, y + 3.5]], 1, ERASE); });
      c.beginPath(); c.moveTo(56, 68); c.bezierCurveTo(70, 66, 78, 62, 86, 54); c.lineWidth = 1.4; c.strokeStyle = K(150); c.setLineDash([2, 3]); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(104, 38); c.rotate(.78);
      c.beginPath(); c.moveTo(-6, 18); c.quadraticCurveTo(0, 40, 6, 18); c.closePath(); c.fillStyle = rad(c, 0, 24, 12, P(255), P(140)); c.fill();
      c.beginPath(); c.moveTo(-8, 8); c.lineTo(-16, 22); c.lineTo(-7, 18); c.closePath(); c.moveTo(8, 8); c.lineTo(16, 22); c.lineTo(7, 18); c.closePath(); c.fillStyle = K(170); c.fill();
      c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(12, -18, 11, 6, 8, 20); c.lineTo(-8, 20); c.bezierCurveTo(-11, 6, -12, -18, 0, -30); c.closePath();
      c.fillStyle = lin(c, -10, -30, 10, 20, K(255), K(140)); c.fill();
      circle(c, 0, -8, 5.5); c.fillStyle = ERASE; c.fill(); circle(c, 0, -8, 3.6); c.fillStyle = P(255); c.fill();
      c.restore();
      [[140, 16, 1.6], [26, 22, 1.4], [150, 70, 1.2], [70, 18, 1.2]].forEach(([x, y, r]) => { circle(c, x, y, r); c.fillStyle = K(200); c.fill(); });
      spark(c, 136, 86, 5, P(220));
    },
    // UX audit: a magnifier over a website finds the problem spots
    audit(c) {
      win(c, 12, 12, 104, 80, 225);
      rrect(c, 18, 26, 56, 18, 2); c.fillStyle = K(130); c.fill();
      rrect(c, 78, 26, 32, 18, 2); c.fillStyle = K(80); c.fill();
      [50, 55, 60].forEach((y, i) => { rrect(c, 18, y, 70 - i * 18, 2.2, 1); c.fillStyle = K(170); c.fill(); });
      [18, 50, 82].forEach(x => { rrect(c, x, 68, 28, 18, 2); c.fillStyle = K(90); c.fill(); });
      [[30, 35, 4], [94, 77, 4], [46, 61, 3]].forEach(([x, y, r]) => { circle(c, x, y, r); c.fillStyle = P(255); c.fill(); ring(c, x, y, r + 3, r + 3, 0, .8, P(200)); });
      c.save(); circle(c, 116, 58, 20); c.clip(); c.fillStyle = ERASE; c.fillRect(90, 30, 60, 60);
      rrect(c, 102, 50, 30, 14, 4); c.lineWidth = 1.6; c.strokeStyle = K(230); c.stroke();
      rrect(c, 106, 55, 14, 3, 1.5); c.fillStyle = K(200); c.fill();
      circle(c, 132, 50, 4); c.fillStyle = P(255); c.fill();
      c.restore();
      ring(c, 116, 58, 20, 20, 0, 3, K(255));
      stroke(c, [[130, 72], [148, 92]], 6, K(220));
    },
  };

  const mask = document.createElement('canvas'), mctx = mask.getContext('2d', { willReadFrequently: true });
  const render = (cv, tick) => {
    const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), cell = Math.max(3.8, Math.min(7, W / 96)), cw = cell * .64;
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
    if (!reduced && !mobile) {
      host.addEventListener('pointerenter', () => { hover = true; t0 = performance.now(); if (!raf) raf = requestAnimationFrame(loop); });
      host.addEventListener('pointerleave', () => { hover = false; });
    }
  });
  if (document.fonts) document.fonts.ready.then(() => els.forEach(cv => render(cv, 0)));
})();
