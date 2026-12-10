/*
  CardSwap — vanilla port of React Bits <CardSwap /> (JS-CSS variant, MIT, reactbits.dev/components/card-swap).
  Same spring physics, drag-to-fling, hover spread, pointer parallax, depth dimming and themes; markup lives in the HTML:
    .card-swap > .card-swap-sizer > span
               > .card-swap-stage > .card-swap-slot[data-swap-index] > (.card-swap-card …) + .card-swap-shade
  new CardSwap(root, options) → { next(), prev(), goTo(index) }
*/
(function () {
  const THEMES = {
    dark: {
      '--swap-tile': 'linear-gradient(180deg, #2c2c2f 0%, #1c1c1f 100%)',
      '--swap-tile-edge': 'rgba(255, 255, 255, 0.05)',
      '--swap-tile-highlight': 'rgba(255, 255, 255, 0.1)',
      '--swap-shadow': '0 30px 60px -24px rgba(28, 28, 31, 0.7), 0 10px 24px -12px rgba(28, 28, 31, 0.6)',
      '--swap-media-edge': 'rgba(255, 255, 255, 0.05)',
      '--swap-ink': '#ffffff',
      '--swap-badge': 'rgba(255, 255, 255, 0.1)',
      '--swap-shade': '#1c1c1f'
    },
    light: {
      '--swap-tile': 'linear-gradient(180deg, #ffffff 0%, #ffffff 100%)',
      '--swap-tile-edge': 'rgba(28, 28, 31, 0.1)',
      '--swap-tile-highlight': 'rgba(255, 255, 255, 1)',
      '--swap-shadow': '0 30px 60px -28px rgba(28, 28, 31, 0.4), 0 10px 24px -14px rgba(28, 28, 31, 0.2)',
      '--swap-media-edge': 'rgba(28, 28, 31, 0.05)',
      '--swap-ink': '#1c1c1f',
      '--swap-badge': 'rgba(28, 28, 31, 0.05)',
      '--swap-shade': '#ffffff'
    }
  };
  const PERSPECTIVE = 900, TAU = Math.PI * 2, STEP = 1 / 240, PAD = 32;
  const AXES = ['x', 'y', 'z', 'r', 'p'], DOWN = { x: 0, y: 1 };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const stackBounds = ({ width, height, cardDistance, verticalDistance, depth, skewAmount, visible, hoverSpread }) => {
    const slope = Math.tan((skewAmount * Math.PI) / 180), spread = 1 + Math.max(0, hoverSpread);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < visible; i++) {
      const scale = PERSPECTIVE / (PERSPECTIVE + i * depth);
      for (const u of [-width / 2, width / 2]) for (const v of [-height / 2, height / 2]) {
        const x = (i * cardDistance * spread + u) * scale;
        const y = (-i * verticalDistance * spread + v + u * slope) * scale;
        minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
    }
    return { width: Math.ceil(maxX - minX + PAD * 2), height: Math.ceil(maxY - minY + PAD * 2), originX: PAD - minX, originY: PAD - minY };
  };

  function CardSwap(root, o = {}) {
    const opt = Object.assign({
      width: 460, height: 340, cardDistance: 60, verticalDistance: 70, depth: 90, skewAmount: 6, visibleCards: 4,
      delay: 4000, autoplay: true, pauseOnHover: true, draggable: true, speed: 1, bounce: 0.35, parallax: 0.5,
      hoverSpread: 0.12, dim: 0.5, cardRadius: 18, intro: true, theme: 'dark', onCardClick: null, onChange: null
    }, o);
    const stage = root.querySelector('.card-swap-stage');
    const slots = [...stage.querySelectorAll('.card-swap-slot')];
    const count = slots.length;
    if (!count) return null;
    const visible = clamp(Math.round(opt.visibleCards), 1, Math.max(1, count));
    const s = {
      width: Math.max(40, +opt.width || 460), height: Math.max(40, +opt.height || 340),
      dx: opt.cardDistance, dy: opt.verticalDistance, dz: Math.max(0, opt.depth), skew: opt.skewAmount, visible,
      delay: opt.delay, autoplay: opt.autoplay, pauseOnHover: opt.pauseOnHover, draggable: opt.draggable,
      speed: clamp(opt.speed, 0.1, 4), bounce: clamp(opt.bounce, 0, 1), parallax: clamp(opt.parallax, 0, 1),
      hoverSpread: Math.max(0, opt.hoverSpread), dim: clamp(opt.dim, 0, 1)
    };
    s.bounds = stackBounds({ width: s.width, height: s.height, cardDistance: s.dx, verticalDistance: s.dy, depth: s.dz, skewAmount: s.skew, visible, hoverSpread: s.hoverSpread });
    const vars = Object.assign({}, THEMES[opt.theme] || THEMES.dark, {
      '--swap-w': s.width + 'px', '--swap-h': s.height + 'px', '--swap-ox': s.bounds.originX + 'px', '--swap-oy': s.bounds.originY + 'px',
      '--swap-stage-w': s.bounds.width + 'px', '--swap-stage-h': s.bounds.height + 'px',
      '--swap-ratio': `${s.bounds.width} / ${s.bounds.height}`, '--swap-radius': Math.max(0, opt.cardRadius) + 'px'
    });
    for (const k in vars) root.style.setProperty(k, vars[k]);

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now = performance.now();
    const deck = slots.map((el, index) => ({
      el, shade: el.querySelector('.card-swap-shade'), index, pos: index, from: index, hold: 0, nudge: 0, phase: 'rest',
      dir: { x: 0, y: 1 }, tilt: 0, top: 0, under: false, x: 0, y: 0, z: 0, r: 0, p: 0, v: { x: 0, y: 0, z: 0, r: 0, p: 0 }
    }));
    const state = { order: deck.map(c => c.index), raf: 0, last: 0, timer: 0, queue: [], layers: 0, scale: 1, hovered: false, overCard: false,
      inView: true, drag: null, spread: 0, spreadV: 0, px: 0, py: 0, pvx: 0, pvy: 0, tx: 0, ty: 0, dragged: false };

    const slot = q0 => { const q = Math.min(q0, s.visible), sp = 1 + state.spread; return { x: q * s.dx * sp, y: -q * s.dy * sp, z: -q * s.dz, r: 0, p: q }; };
    const clearance = dir => Math.abs(dir.x) * s.width + Math.abs(dir.y) * s.height + 12;
    const targetOf = (card, time) => {
      if (card.phase === 'exit') { const b = slot(0), reach = clearance(card.dir) * 1.3; return { x: b.x + card.dir.x * reach, y: b.y + card.dir.y * reach, z: b.z, r: card.tilt, p: 0 }; }
      if (card.phase === 'enter') { const b = slot(0); return { x: b.x, y: b.y + clearance(DOWN) * 1.3, z: b.z, r: 0, p: card.p }; }
      return slot(Math.max(0, (time < card.hold ? card.from : card.pos) + card.nudge));
    };
    const layerOf = c => c.top ? 1000 + c.top : c.under ? 1 : 10 + (count - c.pos) * 2;
    const write = card => {
      const { el, shade } = card;
      el.style.transform = `translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, ${card.z.toFixed(2)}px) rotate(${card.r.toFixed(3)}deg) skewY(${s.skew}deg)`;
      el.style.zIndex = String(layerOf(card));
      let fade = clamp(s.visible - card.p, 0, 1);
      if (opt.fadeOut && (card.phase === 'exit' || card.phase === 'drag')) {
        const b0 = slot(0), d = Math.hypot(card.x - b0.x, card.y - b0.y);
        fade *= clamp(1 - d / (clearance(card.dir || DOWN) * (card.phase === 'drag' ? 1.6 : 0.9)), 0, 1);
      }
      el.style.opacity = fade < 1 ? fade.toFixed(3) : '';
      el.style.visibility = fade <= 0.001 ? 'hidden' : '';
      if (shade) shade.style.opacity = (s.dim * 0.62 * clamp(card.p / Math.max(1, s.visible - 1), 0, 1)).toFixed(3);
      el.style.cursor = card.phase === 'drag' ? 'grabbing' : card.pos > 0 ? 'pointer' : s.draggable ? 'grab' : '';
      if (card.pos === 0) el.setAttribute('data-front', ''); else el.removeAttribute('data-front');
    };
    const writeStage = () => { stage.style.perspectiveOrigin = `${(s.bounds.originX + state.px).toFixed(2)}px ${(s.bounds.originY + state.py).toFixed(2)}px`; };
    const integrate = (card, target, omega, zeta, dt) => {
      const k = omega * omega, d = 2 * zeta * omega, n = Math.max(1, Math.ceil(dt / STEP)), h = dt / n;
      for (let i = 0; i < n; i++) for (const a of AXES) { const v = card.v[a] + (k * (target[a] - card[a]) - d * card.v[a]) * h; card.v[a] = v; card[a] += v * h; }
    };
    const scalar = (x, v, target, omega, zeta, dt) => {
      const k = omega * omega, d = 2 * zeta * omega, n = Math.max(1, Math.ceil(dt / STEP)), h = dt / n;
      for (let i = 0; i < n; i++) { v += (k * (target - x) - d * v) * h; x += v * h; }
      return [x, v];
    };
    const frame = time => {
      state.raf = 0;
      const dt = state.last ? Math.min(0.05, (time - state.last) / 1000) : 1 / 60; state.last = time;
      const restOmega = TAU * 1.7 * s.speed, restZeta = reduce ? 1 : 1 - 0.72 * s.bounce, exitOmega = TAU * 1.9 * s.speed;
      let busy = false;
      const spreadTarget = state.hovered && !reduce ? s.hoverSpread : 0;
      [state.spread, state.spreadV] = scalar(state.spread, state.spreadV, spreadTarget, TAU * 1.4, 0.9, dt);
      [state.px, state.pvx] = scalar(state.px, state.pvx, reduce ? 0 : state.tx, TAU * 1.1, 1, dt);
      [state.py, state.pvy] = scalar(state.py, state.pvy, reduce ? 0 : state.ty, TAU * 1.1, 1, dt);
      if (Math.abs(state.spread - spreadTarget) > 0.0005 || Math.abs(state.spreadV) > 0.0005 || Math.abs(state.px - state.tx) > 0.05 ||
          Math.abs(state.py - state.ty) > 0.05 || Math.abs(state.pvx) + Math.abs(state.pvy) > 0.05) busy = true;
      writeStage();
      for (const card of deck) {
        if (card.phase === 'drag') { busy = true; write(card); continue; }
        const target = targetOf(card, time), moving = card.phase === 'exit' || card.phase === 'enter';
        integrate(card, target, moving ? exitOmega : restOmega, moving ? 1 : restZeta, dt);
        if (card.phase === 'exit') {
          const b = slot(0);
          if ((card.x - b.x) * card.dir.x + (card.y - b.y) * card.dir.y >= clearance(card.dir) * (opt.fadeOut ? 0.9 : 1)) {
            card.phase = 'rest'; card.top = 0; card.hold = 0;
            if (opt.fadeOut) { Object.assign(card, slot(card.pos), { p: s.visible + 0.6, v: { x: 0, y: 0, z: 0, r: 0, p: 0 } }); card.y -= s.dy * 0.6; }
          }
        } else if (card.phase === 'enter') {
          if (card.y - slot(0).y >= clearance(DOWN)) { card.phase = 'rest'; card.under = false; card.hold = 0; }
        }
        if (card.hold > time || card.phase !== 'rest') busy = true;
        for (const a of AXES) { const lim = a === 'p' ? 0.001 : 0.02; if (Math.abs(target[a] - card[a]) > lim || Math.abs(card.v[a]) > lim) busy = true; }
        write(card);
      }
      if (busy) state.raf = requestAnimationFrame(frame);
      else { state.last = 0; for (const c of deck) if (c.top && c.phase === 'rest') c.top = 0; }
    };
    const wake = () => { if (!state.raf) state.raf = requestAnimationFrame(frame); };
    const paused = () => !s.autoplay || count < 2 || (s.pauseOnHover && state.overCard) || state.drag || !state.inView || document.visibilityState === 'hidden';
    const schedule = () => {
      clearTimeout(state.timer); state.timer = 0;
      opt.onTimer && opt.onTimer(paused() ? 0 : Math.max(400, s.delay));
      if (paused()) return;
      state.timer = setTimeout(() => { state.timer = 0; shift(1); }, Math.max(400, s.delay));
    };
    const settleOrder = (time, stagger) => state.order.forEach((index, position) => {
      const card = deck[index]; if (card.pos === position) return;
      card.from = card.pos; card.pos = position; card.hold = time + Math.max(0, position) * stagger;
    });
    const shift = (direction, o2 = {}) => {
      if (count < 2) return;
      const time = performance.now(), stagger = 0.05 / s.speed;
      if (direction > 0) {
        const front = deck[state.order[0]];
        state.order = [...state.order.slice(1), front.index]; settleOrder(time, stagger * 1000);
        Object.assign(front, { phase: 'exit', dir: o2.dir || DOWN, tilt: o2.tilt || 0, top: ++state.layers, under: false, nudge: 0, hold: 0 });
        if (o2.velocity) { front.v.x = o2.velocity.x; front.v.y = o2.velocity.y; }
      } else {
        const back = deck[state.order[count - 1]];
        state.order = [back.index, ...state.order.slice(0, count - 1)]; settleOrder(time, stagger * 1000);
        Object.assign(back, { phase: 'enter', top: 0, under: true, nudge: 0, hold: 0 });
      }
      deck.forEach(c => { if (c.phase === 'rest') c.nudge = 0; });
      opt.onChange && opt.onChange(state.order[0]);
      wake(); schedule();
    };
    const goTo = position => {
      state.queue.forEach(clearTimeout); state.queue = [];
      const gap = 110 / s.speed;
      for (let i = 0; i < position; i++) state.queue.push(setTimeout(() => shift(1), i * gap));
    };
    const fit = () => {
      const w = root.clientWidth, h = root.clientHeight;
      const scale = Math.min(1, w / s.bounds.width, h > 0 ? h / s.bounds.height : 1);
      state.scale = scale > 0 ? scale : 1;
      stage.style.transform = `translate(-50%, -50%) scale(${state.scale.toFixed(4)})`;
    };
    const local = e => { const b = root.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, w: b.width, h: b.height }; };
    const onMove = e => {
      if (e.pointerType !== 'touch') {
        const pt = local(e);
        state.tx = clamp((pt.x / Math.max(1, pt.w)) * 2 - 1, -1, 1) * s.parallax * 0.35 * s.bounds.width;
        state.ty = clamp((pt.y / Math.max(1, pt.h)) * 2 - 1, -1, 1) * s.parallax * 0.35 * s.bounds.height;
        state.hovered = true;
        const over = Boolean(e.target.closest && e.target.closest('[data-swap-index]'));
        if (over !== state.overCard) { state.overCard = over; schedule(); }
        wake();
      }
      const drag = state.drag;
      if (!drag || drag.id !== e.pointerId) return;
      const dx = (e.clientX - drag.startX) / state.scale, dy = (e.clientY - drag.startY) / state.scale;
      if (!drag.active) {
        if (Math.hypot(dx, dy) < 5) return;
        drag.active = true; state.dragged = true;
        const c = deck[drag.index]; c.phase = 'drag'; c.v = { x: 0, y: 0, z: 0, r: 0, p: 0 };
        root.setPointerCapture && root.setPointerCapture(e.pointerId); root.style.cursor = 'grabbing';
      }
      const card = deck[drag.index], b = slot(0);
      card.x = b.x + dx; card.y = b.y + dy; card.z = b.z; card.r = clamp(dx * 0.035, -9, 9); card.p = 0;
      const time = performance.now();
      drag.samples.push({ x: card.x, y: card.y, t: time });
      while (drag.samples.length > 2 && time - drag.samples[0].t > 90) drag.samples.shift();
      const progress = clamp(Math.hypot(dx, dy) / (Math.min(s.width, s.height) * 0.3), 0, 1);
      const next = deck[state.order[1]]; if (next && next.phase === 'rest') next.nudge = -0.22 * progress;
      wake();
    };
    const onLeave = e => {
      if (e.pointerType === 'touch' || (state.drag && state.drag.active)) return;
      state.hovered = false; state.overCard = false; state.tx = 0; state.ty = 0; schedule(); wake();
    };
    const onDown = e => {
      state.dragged = false;
      if (!s.draggable || e.button > 0 || count < 2) return;
      const t = e.target.closest && e.target.closest('[data-swap-index]');
      if (!t || !root.contains(t) || e.target.closest('a')) return;
      const index = +t.getAttribute('data-swap-index');
      if (index !== state.order[0] || deck[index].phase !== 'rest') return;
      state.drag = { id: e.pointerId, index, startX: e.clientX, startY: e.clientY, active: false, samples: [] };
      schedule();
    };
    const onUp = e => {
      const drag = state.drag;
      if (!drag || drag.id !== e.pointerId) return;
      state.drag = null; root.style.cursor = '';
      if (!drag.active) { schedule(); return; }
      root.releasePointerCapture && root.releasePointerCapture(e.pointerId);
      const card = deck[drag.index], b = slot(0), f = drag.samples[0], l = drag.samples[drag.samples.length - 1];
      const span = f && l ? Math.max(0.016, (l.t - f.t) / 1000) : 1;
      const velocity = f && l && l !== f ? { x: (l.x - f.x) / span, y: (l.y - f.y) / span } : { x: 0, y: 0 };
      const off = { x: card.x - b.x, y: card.y - b.y }, dist = Math.hypot(off.x, off.y), fling = Math.hypot(velocity.x, velocity.y);
      const next = deck[state.order[1]]; if (next) next.nudge = 0;
      if (e.type !== 'pointercancel' && (dist > Math.min(s.width, s.height) * 0.3 || fling > 700)) {
        const aim = { x: off.x + velocity.x * 0.12, y: off.y + velocity.y * 0.12 }, len = Math.hypot(aim.x, aim.y) || 1;
        card.phase = 'rest';
        shift(1, { dir: { x: aim.x / len, y: aim.y / len }, tilt: card.r, velocity });
      } else { card.phase = 'rest'; card.v.x = velocity.x; card.v.y = velocity.y; wake(); schedule(); }
    };
    const onClick = e => {
      if (state.dragged) { state.dragged = false; return; }
      const t = e.target.closest && e.target.closest('[data-swap-index]');
      if (!t || !root.contains(t)) return;
      const index = +t.getAttribute('data-swap-index');
      opt.onCardClick && opt.onCardClick(index);
      const position = state.order.indexOf(index);
      if (position > 0) goTo(position);
    };
    const onKey = e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); shift(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); shift(-1); }
    };

    if (opt.intro && !reduce) {
      deck.forEach(c => { c.from = 0; c.hold = now + (c.pos * 70) / s.speed; });
      stage.animate && stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    } else deck.forEach(c => Object.assign(c, slot(c.pos)));
    fit(); writeStage(); deck.forEach(write); wake();

    new ResizeObserver(fit).observe(root);
    new IntersectionObserver(en => { state.inView = en[en.length - 1] ? en[en.length - 1].isIntersecting : true; schedule(); }).observe(root);
    root.addEventListener('pointermove', onMove); root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown); root.addEventListener('pointerup', onUp); root.addEventListener('pointercancel', onUp);
    root.addEventListener('click', onClick); root.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', schedule);
    schedule();

    return { next: () => shift(1), prev: () => shift(-1), goTo: i => { const p = state.order.indexOf(i); if (p > 0) goTo(p); }, front: () => state.order[0] };
  }
  window.CardSwap = CardSwap;
})();
