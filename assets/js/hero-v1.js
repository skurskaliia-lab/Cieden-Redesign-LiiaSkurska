// Code hero: wind and scroll move the monochrome branches as before.
// The same trailing light reveals a sunset orchard while the pointer moves.
// Keep rendering inside the worker when available. Image loading stays on the page.
const heroArtCode = () => {
  // still: one frame per change; fps: frame rate cap
  const heroArt = (cv, { still, reduced, fps = 30 }) => {
    const ctx = cv.getContext('2d');
    const rAF = typeof requestAnimationFrame === 'function' ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
    const CODE = ('const tree=await design.grow({roots:research,branches:[ux,ui,engineering]});' +
      'export function ship(product){return build(product).then(test).then(release)}' +
      'if(user.needs!==flow.steps){flow=simplify(flow,{ai:true})}' +
      'for(const apple of branch.fruit){apple.ripen(feedback);harvest.push(apple)}' +
      '<Workflow steps={steps} onDone={()=>setState("ready")}/>;type Plan={scope:string;weeks:number};').replace(/\s+/g, '');

    const DOTS = '.,:;\'`-_.:,;';
    let W = 0, H = 0, cell = 12, cw = 6, cols = 0, rows = 0, dpr = 1, box = { x: 0, y: 0, w: 0, h: 0 };
    const mask = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
    const mctx = mask.getContext('2d', { willReadFrequently: true });
    // shapes go into the red channel of the mask; the cursor flashlight goes into the blue one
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
    // a leaf: lit along one edge, with a dark rim and a dark middle vein
    const leaf = (c, x, y, len, ang, shade, s) => {
      c.save(); c.translate(x, y); c.rotate(ang);
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(len * .22, -len * .4, len * .72, -len * .38, len, 0);
      c.bezierCurveTo(len * .7, len * .3, len * .26, len * .34, 0, 0);
      const g = c.createLinearGradient(0, -len * .36, 0, len * .3);
      g.addColorStop(0, col(shade + 25)); g.addColorStop(1, col(shade - 25));
      c.fillStyle = g; c.fill();
      c.lineWidth = 3 * s; c.strokeStyle = col(0); c.stroke();
      c.beginPath(); c.moveTo(len * .06, 0); c.quadraticCurveTo(len * .5, -len * .06, len * .9, 0);
      c.lineWidth = 2.2 * s; c.strokeStyle = col(90); c.stroke();
      c.restore();
    };

    // ---- trees: a gnarled main branch towards the middle, side branches, twigs, lots of leaves ----
    const mkRand = seed => { let v = seed; return () => (v = (v * 16807) % 2147483647) / 2147483647; };
    const buildTree = (cfg) => {
      const r = mkRand(cfg.seed), nodes = [], leaves = [], ends = [];
      const chain = (parent, n, len, w0, w1, depth, first, bend, jit) => {
        let prev = parent; const ids = [];
        for (let i = 0; i < n; i++) {
          const off = i === 0 ? first : bend + (r() - .5) * jit;
          nodes.push({ parent: prev, len: len * (.8 + r() * .4), off, w: w0 + (w1 - w0) * (i / Math.max(1, n - 1)), depth, wood: 92 + r() * 40 });
          prev = nodes.length - 1; ids.push(prev);
        }
        ends.push(prev); return ids;
      };
      const main = chain(-1, cfg.n, cfg.len, cfg.w, 7, 0, cfg.a0, cfg.bend, .34);
      const sides = [];
      let side = 1;
      main.forEach((id, i) => {
        if (i < 2 || i > cfg.n - 2 || r() > .72) return;
        side = -side;
        const ids = chain(id, 3 + Math.floor(r() * 4), cfg.len * .72, nodes[id].w * .5, 4, 1, side * (.5 + r() * .5), -side * .06, .4);
        sides.push({ ids, at: i });
        ids.forEach((sid, j) => { if (j > 0 && r() < .5) chain(sid, 2 + Math.floor(r() * 2), cfg.len * .48, 4, 3, 2, (r() < .5 ? 1 : -1) * (.6 + r() * .4), 0, .5); });
      });
      // short leafy twigs near the edge, where the branch starts
      main.slice(0, Math.ceil(cfg.n * .4)).forEach((id, i) => {
        chain(id, 2, cfg.len * .5, 6, 3, 2, (i % 2 ? 1 : -1) * (.7 + r() * .5), 0, .5);
      });
      // leaves along the side branches and twigs, and on the outer half of the main branch
      nodes.forEach((nd, id) => {
        const mi = main.indexOf(id);
        const k = nd.depth === 0 ? (mi < cfg.n * .4 ? 2 + (r() < .5 ? 1 : 0) : (r() < .5 ? 1 : 0)) : 1 + Math.floor(r() * 1.5);
        for (let q = 0; q < k; q++) leaves.push({ node: id, f: .3 + r() * .7, off: (q % 2 ? 1 : -1) * (.45 + r() * .75), len: 62 + r() * 38, shade: 175 + r() * 45, ph: r() * 6 });
      });
      ends.forEach(id => { for (let q = 0; q < 2; q++) leaves.push({ node: id, f: 1, off: (q ? .4 : -.4) + (r() - .5) * .3, len: 66 + r() * 30, shade: 180 + r() * 40, ph: r() * 6 }); });
      // apples hang among the leaves: spread them out (farthest-point picking) and keep them off the headline
      const U = nodes.map(() => null);
      nodes.forEach((nd, i) => { const b = nd.parent < 0 ? { x: 0, y: 0, a: 0 } : U[nd.parent]; const a = b.a + nd.off; U[i] = { x: b.x + Math.cos(a) * nd.len, y: b.y + Math.sin(a) * nd.len + 40, a }; });
      const cand = nodes.map((nd, i) => i).filter(i => nodes[i].depth > 0 && U[i].x > 40 && U[i].x < cfg.reachX);
      const apples = [], chosen = [];
      while (chosen.length < cfg.apples && cand.length) {
        let best = -1, bd = -1;
        cand.forEach(i => { const d = chosen.length ? Math.min(...chosen.map(j => Math.hypot(U[i].x - U[j].x, U[i].y - U[j].y))) : U[i].x; if (d > bd) { bd = d; best = i; } });
        chosen.push(best); cand.splice(cand.indexOf(best), 1);
        apples.push({ node: best, r: 38 + r() * 14, ph: r() * 6 });
      }
      let y0 = 1e9, y1 = -1e9; const R = [];
      nodes.forEach((nd, i) => { const b = nd.parent < 0 ? { x: 0, y: 0, a: 0 } : R[nd.parent]; const a = b.a + nd.off; R[i] = { x: b.x + Math.cos(a) * nd.len, y: b.y + Math.sin(a) * nd.len, a }; y0 = Math.min(y0, R[i].y); y1 = Math.max(y1, R[i].y); });
      return { nodes, leaves, apples, cy: (y0 + y1) / 2 };
    };
    const BRANCHES = [
      { oy: .74, a0: -.6, bend: .012, n: 15, len: 36, w: 30, seed: 11, apples: 4, reachX: 380 },   // left: from the lower edge up towards the middle
      { oy: .2, a0: .42, bend: -.006, n: 13, len: 39, w: 27, seed: 47, apples: 3, reachX: 360 },   // right (mirrored): from the upper edge down towards the middle
    ].map(cfg => Object.assign(cfg, buildTree(cfg)));

    const branchScale = () => W < 700 ? .44 : Math.max(.62, W / 1440);
    const branchOffset = () => W < 700 ? H * .34 : 0;
    const drawBranch = (c, B, oy, p, t, dir) => {
      const s = branchScale(), N = B.nodes, P = new Array(N.length);
      // positions: each node turns relative to its parent; wind sways the thin parts more, scroll curls everything
      N.forEach((nd, i) => {
        const base = nd.parent < 0 ? { x: -20 * s, y: oy, a: 0 } : P[nd.parent];
        const sway = still ? 0 : Math.sin(t * .7 + i * .37 + B.seed) * (.006 + nd.depth * .012);
        const a = base.a + nd.off + sway + dir * p * (.05 + nd.depth * .06);
        P[i] = { x: base.x + Math.cos(a) * nd.len * s, y: base.y + Math.sin(a) * nd.len * s, a, bx: base.x, by: base.y };
      });
      c.lineCap = 'round'; c.lineJoin = 'round';
      N.forEach((nd, i) => {
        c.lineWidth = Math.max(3, nd.w * s); c.strokeStyle = col(nd.wood);
        c.beginPath(); c.moveTo(P[i].bx, P[i].by); c.lineTo(P[i].x, P[i].y); c.stroke();
      });
      B.leaves.forEach(L => {
        const q = P[L.node], x = q.bx + (q.x - q.bx) * L.f, y = q.by + (q.y - q.by) * L.f;
        const flutter = reduced ? 0 : Math.sin(t * 1.3 + L.ph) * .08;
        leaf(c, x, y, L.len * s, q.a + L.off + flutter, L.shade, s);
      });
      // apples hang straight down from their twig and swing a little
      B.apples.forEach(A => {
        const q = P[A.node], r = A.r * s, swing = reduced ? 0 : Math.sin(t * 1.05 + A.ph) * .08;
        const hang = Math.PI / 2 + swing, sl = 18 * s;
        const sx = q.x + Math.cos(hang) * sl, sy = q.y + Math.sin(hang) * sl;
        c.lineWidth = 4 * s; c.strokeStyle = col(140); c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(sx, sy); c.stroke();
        const ax = sx + Math.cos(hang) * r * .66, ay = sy + Math.sin(hang) * r * .66;
        const g = c.createRadialGradient(ax - r * .38, ay - r * .42, r * .08, ax, ay, r * 1.2);
        g.addColorStop(0, col(255)); g.addColorStop(.55, col(222)); g.addColorStop(1, col(148));
        applePath(c, ax, ay, r, hang - Math.PI / 2); c.lineWidth = 14 * s; c.strokeStyle = col(0); c.stroke(); c.fillStyle = g; c.fill();
        leaf(c, sx, sy - 4 * s, 34 * s, -Math.PI / 2 + .9 + swing, 150, s);
      });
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
    const torch = makeGoo();
    let orchard = null;

    // Reuse the character-resolution light map. The original code shows
    // through at the soft edges and takes over again when the torch fades.
    const reveal = (map, quiet) => {
      // The reference was rendered from both branches on a 1440 × 720 stage.
      // Anchor each side to its own edge and share the code's mobile offsets.
      const w = 1440 * branchScale(), h = w / 2, apart = branchOffset();
      const pixels = map.data;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        const light = pixels[i + 2];
        if (light < 14) { pixels[i + 3] = 0; continue; }
        const u = Math.min(1, (light - 14) / 123);
        const x = (c + .5) * cw, y = (r + .5) * cell;
        const left = apart ? y >= H / 2 : x < W / 2;
        const dy = Math.abs(y - H / 2 - (left ? apart : -apart));
        const edge = Math.min(1, Math.max(0, (h / 2 - dy) / (h * .09)));
        const side = apart ? Math.max(0, Math.min(1, (w * .57 - (left ? x : W - x)) / (w * .12), Math.abs(y - H / 2) / 40)) : 1;
        const shade = quiet(c, r) * edge * side;
        pixels[i + 3] = 255 * u * u * (3 - 2 * u) * shade * shade * (1 - p);
      }
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.globalCompositeOperation = 'source-over';
      mctx.putImageData(map, 0, 0);
      if (!apart && W >= 1440 * .62) {
        ctx.drawImage(orchard, 0, (H - h) / 2, w, h);
      } else {
        for (const left of [true, false]) {
          ctx.save();
          ctx.beginPath();
          if (apart) ctx.rect(0, left ? H / 2 : 0, W, H / 2);
          else ctx.rect(left ? 0 : W / 2, 0, W / 2, H);
          ctx.clip();
          ctx.drawImage(orchard, left ? 0 : W - w, (H - h) / 2 + (left ? apart : -apart), w, h);
          ctx.restore();
        }
      }
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(mask, 0, 0, cols, rows, 0, 0, cols * cw, rows * cell);
      ctx.globalCompositeOperation = 'destination-over';
    };

    const LEVELS = 7, buckets = Array.from({ length: LEVELS }, () => []), TL = 4, tbuckets = Array.from({ length: TL }, () => []);
    let p = 0, raf = 0, visible = true, t0 = performance.now(), last = t0, drawn = 0, born = 0;
    // nothing to draw before the first size, off screen, or once the next section covers the hero completely
    const live = () => visible && W && p < 1;
    const frame = (now) => {
      raf = 0; if (!live()) return;
      if (fps < 60 && !still && now - drawn < 1000 / fps - 4) { raf = rAF(frame); return; }
      render(now);
      if (!still) raf = rAF(frame);
    };
    const render = (now) => {
      drawn = now;
      const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
      // 1) rasterise the shapes at one pixel per character cell
      mctx.globalCompositeOperation = 'source-over';
      mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.fillStyle = '#000'; mctx.fillRect(0, 0, cols, rows);
      mctx.setTransform(1 / cw, 0, 0, 1 / cell, 0, 0);
      // left branch high, right branch low (mirrored); both swing outwards as the next section covers the hero
      const s = branchScale();
      BRANCHES.forEach((B, k) => {
        // on phones the text takes the middle, so the left branch sits lower and the right one higher
        const dir = k === 0 ? 1 : -1, apart = branchOffset();
        const oy = H / 2 - B.cy * s + dir * (apart + p * H * .55); mctx.save();
        if (k === 1) { mctx.translate(W, 0); mctx.scale(-1, 1); }
        mctx.translate(0, oy); mctx.rotate(dir * p * .3); mctx.translate(0, -oy);
        drawBranch(mctx, B, oy, p, t, dir); mctx.restore();
      });
      // the light adds up in the blue channel: strongest at the pointer, fading out towards an area as large as the hero
      const R = Math.sqrt(W * H / Math.PI);
      torch.step(dt, now, R);
      if (torch.on > .01) {
        mctx.globalCompositeOperation = 'lighter';
        torch.b.forEach(b => {
          const x = b.x + b.dx, y = b.y + b.dy, rr = R * b.r * 1.5, pk = 120 * b.peak * torch.on;
          const g = mctx.createRadialGradient(x, y, 0, x, y, rr);
          g.addColorStop(0, `rgb(0,0,${Math.round(pk)})`); g.addColorStop(.3, `rgb(0,0,${Math.round(pk * .5)})`);
          g.addColorStop(.65, `rgb(0,0,${Math.round(pk * .16)})`); g.addColorStop(1, 'rgb(0,0,0)');
          mctx.fillStyle = g; mctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        });
      }
      const map = mctx.getImageData(0, 0, cols, rows);
      const data = map.data;
      // 2) draw one code character per lit cell, bucketed by brightness to keep fillStyle changes few
      buckets.forEach(b => b.length = 0); tbuckets.forEach(b => b.length = 0);
      const mid = W / 2, clear = W * (W < 700 ? .14 : .31);
      // the light stays quieter right behind the headline and the text
      // a soft oval around the text, with no hard edge; the text moves up and shrinks with the progress (setP below)
      const qk = 1 - p * .06;
      const qcx = (box.x + box.w / 2) / cw, qcy = (box.y + box.h / 2 - p * 60) / cell;
      const qrx = (box.w * qk / 2 + 40) / cw, qry = (box.h * qk / 2 + 40) / cell;
      const quiet = (c, r) => { const d = Math.hypot((c - qcx) / qrx, (r - qcy) / qry), k = Math.min(1, Math.max(0, (d - .55) / .7)); return .45 + .55 * k * k * (3 - 2 * k); };
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const o = (r * cols + c) * 4, v = data[o];
        if (v < 24) {
          const b = data[o + 2]; if (b < 10) continue;
          const i = r * cols + c, tv = b * (.25 + 1.1 * cellNoise(i, t)) * quiet(c, r);
          // the faintest flashlight code (5% opacity) is left out: barely visible, it was a third of the characters while the light was on
          if (tv > 40) tbuckets[Math.min(TL - 1, (tv / 255 * TL * 1.6) | 0)].push(i);
          continue;
        }
        // keep the middle (where the text sits) quieter
        const fade = Math.min(1, Math.max(.3, (Math.abs(c * cw + cw / 2 - mid) - clear * .74) / (clear * .35)));
        const lv = Math.min(LEVELS - 1, Math.floor((v / 255) * (v > 200 ? Math.max(fade, .8) : fade) * LEVELS)); // apples stay bright
        if (lv > 0) buckets[lv].push(r * cols + c);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (orchard && torch.on > .01) reveal(map, quiet);
      // the branches fade in over the first .7s instead of popping up after the headline
      if (!born) born = now;
      const shown = still ? 1 : Math.min(1, (now - born) / 700); ctx.globalAlpha = shown * shown * (3 - 2 * shown);
      ctx.font = `600 ${cell}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tick = Math.floor(t * 3), flick = Math.floor(t * 4);
      // the flashlight code is quieter than the branches: dim grey, low opacity, changing characters
      tbuckets.forEach((list, lv) => {
        if (!list.length) return;
        ctx.fillStyle = `rgba(150,150,155,${(.05 + lv * .06).toFixed(3)})`;
        for (const i of list) ctx.fillText(cellChar(i, flick), (i % cols) * cw + cw / 2, ((i / cols) | 0) * cell + cell / 2);
      });
      buckets.forEach((list, lv) => {
        if (!list.length) return;
        const k = lv / (LEVELS - 1), g = Math.round(85 + k ** 1.6 * 170); // apples bright, leaves and wood dimmer
        ctx.fillStyle = `rgba(${g},${g},${g + 3},${(.3 + k ** 1.4 * .7).toFixed(2)})`;
        for (const i of list) {
          const c = i % cols, r = (i / cols) | 0;
          // dim cells (shadowed sides, wood) use light punctuation, lit cells use the code itself: shapes read like ASCII art
          const ch = lv <= 2 ? DOTS[(i * 5 + (i % 31 === 0 ? tick : 0)) % DOTS.length] : CODE[(i * 7 + (i % 29 === 0 ? tick : 0)) % CODE.length];
          ctx.fillText(ch, c * cw + cw / 2, r * cell + cell / 2);
        }
      });
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };
    const kick = () => { if (!raf) raf = rAF(frame); };

    return {
      size(w, h, d) {
        if (w === W && h === H && d === dpr) return;   // resizing clears the canvas: only when the size really changed
        W = w; H = h; dpr = d; cell = W < 700 ? 6.5 : 7; cw = W < 700 ? 4.2 : 4.6;
        cv.width = W * dpr; cv.height = H * dpr; cols = Math.ceil(W / cw); rows = Math.ceil(H / cell);
        mask.width = cols; mask.height = rows;
        // draw right away (a resize cleared the canvas), then keep the loop going
        if (live()) render(performance.now());
        kick();
      },
      copy(b) { box = b; kick(); },               // the text box at rest, relative to the hero
      progress(v) { p = v; kick(); },             // 0..1 while the next section covers the hero
      visible(v) { visible = v; kick(); },
      image(bitmap) { orchard = bitmap; kick(); },
      pointer(x, y) { torch.move(x, y, performance.now()); kick(); },
      leave() { torch.want = 0; kick(); },
    };
  };

  if (typeof window === 'undefined') {
    let art;
    onmessage = ({ data: [name, ...args] }) => { if (name === 'init') art = heroArt(...args); else art[name](...args); };
  }
  return heroArt;
};

(() => {
  const hero = document.querySelector('.hv1'); if (!hero) return;
  const cv = hero.querySelector('.hv-art');
  const copy = hero.querySelector('.hv-copy'), mouse = hero.querySelector('.hv-mouse');
  const reduced = document.documentElement.dataset.perf === 'lite';
  const mobile = matchMedia('(max-width: 900px)').matches;
  // phones with few cores or little memory draw the canvas at a lower resolution and frame rate
  const lite = mobile && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4);
  const canWorker = !!(cv.transferControlToOffscreen && window.Worker && window.OffscreenCanvas);
  // phones animate only when the drawing runs in a worker, so scrolling never waits for it
  const still = reduced || (mobile && !canWorker);
  // a frame takes about 20 ms to draw, so 60 fps came out uneven (frames every 33 or 50 ms): an even 30 fps looks smoother
  const opts = { still, reduced, fps: lite ? 20 : 30 };

  let send;
  if (canWorker) {
    const worker = new Worker(URL.createObjectURL(new Blob([`(${heroArtCode})()`], { type: 'text/javascript' })));
    const off = cv.transferControlToOffscreen();
    worker.postMessage(['init', off, opts], [off]);
    send = (...m) => worker.postMessage(m, m[0] === 'image' ? [m[1]] : []);
  } else {
    // older browsers: the same drawing code on the page
    const art = heroArtCode()(cv, opts); send = (name, ...a) => art[name](...a);
  }

  // pin the hero; the next section slides over it
  let p = 0, coverAt = Infinity, heroH = 1;
  const setP = (v) => {
    p = v; send('progress', v);
    copy.style.transform = `translateY(${-v * 60}px) scale(${1 - v * .06})`; copy.style.opacity = String(1 - v * 1.1);
    mouse.style.opacity = String(Math.max(0, 1 - v * 5));
  };
  // phones: 0 while the next section is below the screen, 1 once it reaches the top and covers the sticky hero
  const onScroll = () => { const v = Math.min(1, Math.max(0, 1 - (coverAt - scrollY) / heroH)); if (v !== p) setP(v); };
  const size = () => {
    const r = hero.getBoundingClientRect(), c = copy.getBoundingClientRect(), next = hero.nextElementSibling;
    if (mobile && next) { heroH = r.height || 1; coverAt = next.getBoundingClientRect().top + scrollY; if (!still) onScroll(); }
    // the text box without the scroll transform from setP (it moves up 60px and shrinks 6% at full progress);
    // sent before the size, which draws the first frame
    const k = 1 - p * .06, w = c.width / k, h = c.height / k;
    send('copy', { x: c.left + c.width / 2 - r.left - w / 2, y: c.top + c.height / 2 - r.top + p * 60 - h / 2, w, h });
    send('size', r.width, r.height, Math.min(devicePixelRatio || 1, lite ? 1.5 : 2));
  };
  size();
  addEventListener('resize', size);
  addEventListener('DOMContentLoaded', size);
  addEventListener('load', size);
  if (document.fonts) document.fonts.ready.then(size);
  new IntersectionObserver(([e]) => send('visible', e.isIntersecting)).observe(hero);
  if (mobile && !still) addEventListener('scroll', onScroll, { passive: true });
  if (!still) {
    // Failure to decode leaves the original interactive code light intact.
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = 'low';
    image.onload = async () => {
      if (!canWorker) { send('image', image); return; }
      try {
        send('image', await createImageBitmap(image));
      } catch { /* The code-only fallback needs no bitmap. */ }
    };
    image.src = 'assets/img/hero-orchard.webp?v=branches';

    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' && !e.isPrimary) return;
      const r = hero.getBoundingClientRect(); send('pointer', e.clientX - r.left, e.clientY - r.top);
    });
    hero.addEventListener('pointerleave', () => send('leave'));
    hero.addEventListener('pointercancel', () => send('leave'));
  }

  const init = () => {
    if (!window.ScrollTrigger || mobile) return;
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', pin: true, pinSpacing: false, scrub: true, onUpdate: s => setP(s.progress) });
  };
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
