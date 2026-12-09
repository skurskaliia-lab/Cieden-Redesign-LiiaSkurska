// Preview hero v1: two apple branches drawn in grey and white code at the screen edges.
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
  const leaf = (c, x, y, len, ang, shade) => {
    c.save(); c.translate(x, y); c.rotate(ang); c.beginPath();
    c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -len * .38, len, 0); c.quadraticCurveTo(len * .5, len * .38, 0, 0);
    c.fillStyle = `rgb(${shade},${shade},${shade})`; c.fill(); c.restore();
  };

  // the branch is a chain of segments drawn for the left side (the right one is mirrored);
  // `p` bends it further, so on scroll it curls into a spiral
  const SEG = 12, TWIGS = [[2, -1], [4, 1], [6, -1], [8, 1], [10, -1]];
  const drawBranch = (c, oy, p, t, seed) => {
    const s = Math.max(.62, W / 1440);
    const segLen = 44 * s;
    let a = -.32, x = -20 * s, y = oy; const pts = [[x, y, a]];
    for (let i = 0; i < SEG; i++) {
      const sway = reduced ? 0 : Math.sin(t * .6 + i * .4 + seed) * .01;
      a += .045 + p * (.18 + i * .022) + sway; x += Math.cos(a) * segLen; y += Math.sin(a) * segLen; pts.push([x, y, a]);
    }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < SEG; i++) {
      c.lineWidth = Math.max(5 * s, (34 - i * 2.4) * s); const g = 128 - i * 3;
      c.strokeStyle = `rgb(${g},${g},${g})`; c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke();
    }
    const apples = [];
    TWIGS.forEach(([k, dir], j) => {
      const [bx, by, ba] = pts[k];
      const ta = ba + dir * (.85 - p * .3), tl = segLen * (1.3 + (j % 3) * .3);
      const tx = bx + Math.cos(ta) * tl, ty = by + Math.sin(ta) * tl;
      c.lineWidth = (12 - j * 1.2) * s; c.strokeStyle = 'rgb(112,112,112)';
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + tx) / 2, (by + ty) / 2 - 12 * s * dir, tx, ty); c.stroke();
      leaf(c, tx, ty, 62 * s, ta + .5 * dir + (reduced ? 0 : Math.sin(t * .9 + j) * .06), 158);
      leaf(c, bx + Math.cos(ta) * tl * .45, by + Math.sin(ta) * tl * .45, 48 * s, ta - .9 * dir, 140);
      apples.push([tx, ty, j, dir]);
    });
    // apples hang from the twig ends and swing a little; drawn last so they sit on top
    apples.forEach(([tx, ty, j, dir]) => {
      const r = (50 + (j * 11) % 22) * s, swing = reduced ? 0 : Math.sin(t * 1.05 + j * 1.7 + seed) * .09;
      const hang = Math.PI / 2 + swing + p * dir * .35, sl = 20 * s;
      const sx = tx + Math.cos(hang) * sl, sy = ty + Math.sin(hang) * sl;
      c.lineWidth = 4 * s; c.strokeStyle = 'rgb(150,150,150)'; c.beginPath(); c.moveTo(tx, ty); c.lineTo(sx, sy); c.stroke();
      const ax = sx + Math.cos(hang) * r * .66, ay = sy + Math.sin(hang) * r * .66;
      const g = c.createRadialGradient(ax - r * .38, ay - r * .42, r * .08, ax, ay, r * 1.2);
      g.addColorStop(0, 'rgb(252,252,252)'); g.addColorStop(.4, 'rgb(205,205,205)'); g.addColorStop(1, 'rgb(84,84,84)');
      applePath(c, ax, ay, r, hang - Math.PI / 2); c.fillStyle = g; c.fill();
    });
    const [ex, ey, ea] = pts[SEG]; leaf(c, ex, ey, 66 * s, ea - .3, 170);
  };

  const LEVELS = 7, buckets = Array.from({ length: LEVELS }, () => []);
  let p = 0, raf = 0, visible = true, t0 = performance.now();
  const frame = (now) => {
    raf = 0; if (!visible) return;
    const t = (now - t0) / 1000;
    // 1) rasterise the shapes at one pixel per character cell
    mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.fillStyle = '#000'; mctx.fillRect(0, 0, cols, rows);
    mctx.setTransform(1 / cw, 0, 0, 1 / cell, 0, 0);
    // the branches curl in and swing out of view as the next section covers the hero
    // left branch high, right branch low (mirrored); both swing outwards as the next section covers the hero
    [[1, H * .3, 0], [-1, H * .64, 2.1]].forEach(([dir, oy, seed]) => {
      mctx.save();
      if (dir < 0) { mctx.translate(W, 0); mctx.scale(-1, 1); }
      mctx.translate(0, oy); mctx.rotate(p * .35); mctx.translate(0, -oy);
      drawBranch(mctx, oy, p, t, seed); mctx.restore();
    });
    const data = mctx.getImageData(0, 0, cols, rows).data;
    // 2) draw one code character per lit cell, bucketed by brightness to keep fillStyle changes few
    buckets.forEach(b => b.length = 0);
    const mid = W / 2, clear = W * (W < 700 ? .14 : .31);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const v = data[(r * cols + c) * 4]; if (v < 24) continue;
      // keep the middle (where the text sits) quieter
      const fade = Math.min(1, Math.max(.16, (Math.abs(c * cw + cw / 2 - mid) - clear * .55) / (clear * .6)));
      const lv = Math.min(LEVELS - 1, Math.floor((v / 255) * fade * LEVELS));
      if (lv > 0) buckets[lv].push(r * cols + c);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.font = `600 ${cell}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tick = Math.floor(t * 3);
    buckets.forEach((list, lv) => {
      if (!list.length) return;
      const k = lv / (LEVELS - 1), g = Math.round(110 + k * 140);
      ctx.fillStyle = `rgba(${g},${g},${g + 3},${(.35 + k * .65).toFixed(2)})`;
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
