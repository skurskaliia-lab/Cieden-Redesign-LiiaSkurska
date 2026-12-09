// Preview hero v1: two apple branches with leaves, drawn in grey and white code at the screen edges.
// The cursor leaves a faint trail of code.
// On scroll the next section slides over the pinned hero and the branches curl in.
(() => {
  const hero = document.querySelector('.hv1'); if (!hero) return;
  const cv = hero.querySelector('.hv-art'), ctx = cv.getContext('2d');
  const copy = hero.querySelector('.hv-copy'), mouse = hero.querySelector('.hv-mouse');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CODE = ('const tree=await design.grow({roots:research,branches:[ux,ui,engineering]});' +
    'export function ship(product){return build(product).then(test).then(release)}' +
    'if(user.needs!==flow.steps){flow=simplify(flow,{ai:true})}' +
    'for(const apple of branch.fruit){apple.ripen(feedback);harvest.push(apple)}' +
    '<Workflow steps={steps} onDone={()=>setState("ready")}/>;type Plan={scope:string;weeks:number};').replace(/\s+/g, '');

  let W = 0, H = 0, cell = 12, cw = 6, cols = 0, rows = 0, dpr = 1;
  const mask = document.createElement('canvas'), mctx = mask.getContext('2d', { willReadFrequently: true });
  const size = () => {
    const r = hero.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cell = W < 700 ? 8 : 9; cw = W < 700 ? 5.4 : 6;
    cv.width = W * dpr; cv.height = H * dpr; cols = Math.ceil(W / cw); rows = Math.ceil(H / cell);
    mask.width = cols; mask.height = rows;
  };

  // shapes go into the red channel of the mask; the cursor trail goes into the blue one
  const col = v => `rgb(${v | 0},0,0)`;

  // an apple silhouette, top dimple and a rounder belly
  const applePath = (c, x, y, r, rot) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    c.moveTo(0, -r * .62);
    c.bezierCurveTo(r * .35, -r * 1.02, r * 1.08, -r * .95, r * 1.02, -r * .1);
    c.bezierCurveTo(r * .98, r * .62, r * .5, r * 1.02, r * .14, r * .92);
    c.quadraticCurveTo(0, r * .86, -r * .14, r * .92);
    c.bezierCurveTo(-r * .5, r * 1.02, -r * .98, r * .62, -r * 1.02, -r * .1);
    c.bezierCurveTo(-r * 1.08, -r * .95, -r * .35, -r * 1.02, 0, -r * .62);
    c.closePath(); c.restore();
  };
  // a leaf: lit along one edge, with a darker middle vein
  const leaf = (c, x, y, len, ang, s) => {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(len * .25, -len * .42, len * .75, -len * .36, len, 0);
    c.bezierCurveTo(len * .72, len * .3, len * .28, len * .36, 0, 0);
    const g = c.createLinearGradient(0, -len * .35, 0, len * .3);
    g.addColorStop(0, col(135)); g.addColorStop(1, col(70));
    c.fillStyle = g; c.fill();
    c.lineWidth = 7 * s; c.strokeStyle = col(0); c.stroke(); // a dark rim keeps leaves apart
    c.beginPath(); c.moveTo(len * .04, 0); c.quadraticCurveTo(len * .5, -len * .05, len * .94, 0);
    c.lineWidth = 6 * s; c.strokeStyle = col(0); c.stroke();
    c.restore();
  };

  // two different branches (the right one is mirrored and has its own S-shaped curve);
  // twig: [segment, side, 'a' = apple / 'l' = leaves]. `p` bends them further, so on scroll they curl in.
  const BRANCHES = [
    { oy: .13, a0: 1.2, seg: 13, len: 42, thick: 32, seed: 0, curve: i => -.03 + (i > 8 ? .06 : 0),
      twigs: [[1, -1, 'l'], [2, 1, 'a'], [3, -1, 'l'], [4, -1, 'a'], [6, 1, 'l'], [7, 1, 'a'], [8, -1, 'l'], [10, -1, 'a'], [11, 1, 'l']] },
    { oy: .3, a0: 1.1, seg: 11, len: 44, thick: 28, seed: 2.1, curve: i => .07 * Math.sin(i * .7 + 2.2) - .01,
      twigs: [[1, 1, 'l'], [2, -1, 'a'], [4, 1, 'l'], [5, 1, 'a'], [6, -1, 'l'], [8, -1, 'a'], [9, 1, 'l']] },
  ];
  const drawBranch = (c, B, oy, p, t) => {
    const s = Math.max(.62, W / 1440), segLen = B.len * s;
    let a = B.a0, x = -20 * s, y = oy; const pts = [[x, y, a]];
    for (let i = 0; i < B.seg; i++) {
      const sway = reduced ? 0 : Math.sin(t * .6 + i * .4 + B.seed) * .01;
      a += B.curve(i) + p * (.18 + i * .022) + sway; x += Math.cos(a) * segLen; y += Math.sin(a) * segLen; pts.push([x, y, a]);
    }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < B.seg; i++) {
      c.lineWidth = Math.max(5 * s, (B.thick - i * B.thick / (B.seg + 2)) * s);
      c.strokeStyle = col(128 - i * 3); c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke();
    }
    const apples = [], leaves = [];
    B.twigs.forEach(([k, dir, kind], j) => {
      const [bx, by, ba] = pts[k];
      const ta = ba + dir * ((kind === 'a' ? .7 : .75) - p * .3), tl = segLen * (kind === 'a' ? .9 + (j % 3) * .25 : .85 + (j % 2) * .3);
      const tx = bx + Math.cos(ta) * tl, ty = by + Math.sin(ta) * tl;
      c.lineWidth = Math.max(4, (12 - j) * s); c.strokeStyle = col(112);
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + tx) / 2, (by + ty) / 2 - 12 * s * dir, tx, ty); c.stroke();
      const flutter = reduced ? 0 : Math.sin(t * .9 + j * 1.3 + B.seed) * .07;
      if (kind === 'a') {
        leaves.push([tx, ty, (72 + (j % 3) * 8) * s, ta - .9 * dir + flutter]);
        apples.push([tx, ty, j, dir]);
      } else {
        leaves.push([tx, ty, (84 + (j % 3) * 10) * s, ta + .25 * dir + flutter]);
        leaves.push([tx, ty, (64 + (j % 2) * 10) * s, ta - .8 * dir - flutter]);
        leaves.push([bx + Math.cos(ta) * tl * .5, by + Math.sin(ta) * tl * .5, 56 * s, ta + 1 * dir + flutter]);
      }
    });
    const [ex, ey, ea] = pts[B.seg];
    leaves.push([ex, ey, 104 * s, ea - .25], [ex, ey, 80 * s, ea + .7]);
    leaves.forEach(l => leaf(c, l[0], l[1], l[2], l[3], s));
    // apples hang from the twig ends and swing a little; drawn last so they sit on top
    apples.forEach(([tx, ty, j, dir]) => {
      const r = (44 + (j * 13 + B.seed * 7) % 16) * s, swing = reduced ? 0 : Math.sin(t * 1.05 + j * 1.7 + B.seed) * .09;
      const hang = Math.PI / 2 + swing + p * dir * .35, sl = 20 * s;
      const sx = tx + Math.cos(hang) * sl, sy = ty + Math.sin(hang) * sl;
      c.lineWidth = 4 * s; c.strokeStyle = col(150); c.beginPath(); c.moveTo(tx, ty); c.lineTo(sx, sy); c.stroke();
      const ax = sx + Math.cos(hang) * r * .66, ay = sy + Math.sin(hang) * r * .66;
      const g = c.createRadialGradient(ax - r * .38, ay - r * .42, r * .08, ax, ay, r * 1.2);
      g.addColorStop(0, col(255)); g.addColorStop(.55, col(225)); g.addColorStop(1, col(150));
      applePath(c, ax, ay, r, hang - Math.PI / 2); c.lineWidth = 18 * s; c.strokeStyle = col(0); c.stroke(); c.fillStyle = g; c.fill();
    });
  };

  // cursor trail: recent pointer positions that fade out
  const trail = []; let lastX = -1e4, lastY = -1e4;
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced) return;
    const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - lastX, y - lastY) < 7) return;
    lastX = x; lastY = y; trail.push({ x, y, l: 1 }); if (trail.length > 90) trail.shift();
  });

  const LEVELS = 7, buckets = Array.from({ length: LEVELS }, () => []), TL = 4, tbuckets = Array.from({ length: TL }, () => []);
  let p = 0, raf = 0, visible = true, t0 = performance.now(), last = t0;
  const frame = (now) => {
    raf = 0; if (!visible) return;
    const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    // 1) rasterise the shapes at one pixel per character cell
    mctx.globalCompositeOperation = 'source-over';
    mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.fillStyle = '#000'; mctx.fillRect(0, 0, cols, rows);
    mctx.setTransform(1 / cw, 0, 0, 1 / cell, 0, 0);
    // left branch high, right branch low (mirrored); both swing outwards as the next section covers the hero
    BRANCHES.forEach((B, k) => {
      const oy = H * B.oy; mctx.save();
      if (k === 1) { mctx.translate(W, 0); mctx.scale(-1, 1); }
      mctx.translate(0, oy); mctx.rotate(p * .35); mctx.translate(0, -oy);
      drawBranch(mctx, B, oy, p, t); mctx.restore();
    });
    // the trail adds up in the blue channel
    if (trail.length) {
      mctx.globalCompositeOperation = 'lighter';
      const rad = Math.max(10, 15 * W / 1440);
      for (let i = trail.length - 1; i >= 0; i--) {
        const d = trail[i]; d.l -= dt * 1.5; if (d.l <= 0) { trail.splice(i, 1); continue; }
        mctx.fillStyle = `rgb(0,0,${Math.round(150 * d.l)})`;
        mctx.beginPath(); mctx.arc(d.x, d.y, rad * (.6 + .4 * d.l), 0, Math.PI * 2); mctx.fill();
      }
    }
    const data = mctx.getImageData(0, 0, cols, rows).data;
    // 2) draw one code character per lit cell, bucketed by brightness to keep fillStyle changes few
    buckets.forEach(b => b.length = 0); tbuckets.forEach(b => b.length = 0);
    const mid = W / 2, clear = W * (W < 700 ? .14 : .31);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const o = (r * cols + c) * 4, v = data[o];
      if (v < 24) { const tv = data[o + 2]; if (tv > 18) tbuckets[Math.min(TL - 1, (tv / 255 * TL * 1.4) | 0)].push(r * cols + c); continue; }
      // keep the middle (where the text sits) quieter
      const fade = Math.min(1, Math.max(.16, (Math.abs(c * cw + cw / 2 - mid) - clear * .55) / (clear * .6)));
      const lv = Math.min(LEVELS - 1, Math.floor((v / 255) * fade * LEVELS));
      if (lv > 0) buckets[lv].push(r * cols + c);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.font = `600 ${cell}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tick = Math.floor(t * 3), flick = Math.floor(t * 9);
    // the trail is quieter than the branches: dim grey, low opacity, quickly changing characters
    tbuckets.forEach((list, lv) => {
      if (!list.length) return;
      ctx.fillStyle = `rgba(150,150,155,${(.1 + lv * .07).toFixed(2)})`;
      for (const i of list) ctx.fillText(CODE[(i * 13 + flick) % CODE.length], (i % cols) * cw + cw / 2, ((i / cols) | 0) * cell + cell / 2);
    });
    buckets.forEach((list, lv) => {
      if (!list.length) return;
      const k = lv / (LEVELS - 1), g = Math.round(85 + k ** 1.6 * 170); // apples bright, leaves and wood dimmer
      ctx.fillStyle = `rgba(${g},${g},${g + 3},${(.3 + k ** 1.4 * .7).toFixed(2)})`;
      for (const i of list) {
        const c = i % cols, r = (i / cols) | 0;
        const ch = CODE[(i * 7 + (i % 29 === 0 ? tick : 0)) % CODE.length];
        ctx.fillText(ch, c * cw + cw / 2, r * cell + cell / 2);
      }
    });
    if (!reduced) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  size(); kick();
  addEventListener('resize', () => { size(); kick(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(hero);

  // pin the hero; the next section slides over it
  const setP = (v) => {
    p = v; kick();
    copy.style.transform = `translateY(${-v * 60}px) scale(${1 - v * .06})`; copy.style.opacity = String(1 - v * 1.1);
    mouse.style.opacity = String(Math.max(0, 1 - v * 5));
  };
  const init = () => {
    if (!window.ScrollTrigger) return;
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', pin: true, pinSpacing: false, scrub: true, onUpdate: s => setP(s.progress) });
  };
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
