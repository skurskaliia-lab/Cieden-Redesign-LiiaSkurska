/* Challenge section: a thin line runs from the quote and branches to each of the
   three cards; small square "data" pixels travel along the branches.
   One SVG per panel, rebuilt on resize. Pixels move only for the visible panel
   while the section is on screen; with reduced motion the lines stay static. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const flows = [...document.querySelectorAll('.q-ch .q-flow')];
  if (!flows.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PX = 5;            // data pixel size
  const TRAIL = 3;         // pixels per packet (head + fading tail)
  const GAP = 7;           // spacing between pixels of one packet, px along the path
  const SPEED = 0.16;      // px per ms
  const PER_BRANCH = 2;    // packets in flight on each branch

  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  const state = new Map(); // flow -> { paths: [{ path, len, packets }] }

  function build(flow) {
    const pane = flow.closest('.q-chp');
    const cards = [...pane.querySelectorAll('.q-card')];
    const fr = flow.getBoundingClientRect();
    const W = flow.clientWidth, H = flow.clientHeight;
    if (!W || !H) return;
    const cx = W / 2;
    let ends = cards.map(c => { const r = c.getBoundingClientRect(); return r.left - fr.left + r.width / 2; });
    // stacked cards (mobile): one straight line
    if (ends.length && Math.max(...ends) - Math.min(...ends) < 20) ends = [cx];

    flow.textContent = '';
    const svg = el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: 'q-flow-svg' }, flow);
    const split = Math.min(H * 0.42, 40);
    const paths = ends.map(x => {
      const d = Math.abs(x - cx) < 1
        ? `M${cx} 0 V${H}`
        : `M${cx} 0 V${split} C${cx} ${split + (H - split) * 0.55} ${x} ${split + (H - split) * 0.35} ${x} ${H - 10} V${H}`;
      const path = el('path', { d, class: 'q-flow-line' }, svg);
      return { path, len: path.getTotalLength(), packets: [] };
    });
    // nodes: source, split point, and one at each card
    el('rect', { x: cx - 4, y: 0, width: 8, height: 8, class: 'q-flow-node' }, svg);
    if (ends.length > 1) el('rect', { x: cx - 3, y: split - 3, width: 6, height: 6, class: 'q-flow-node' }, svg);
    ends.forEach(x => el('rect', { x: x - 3.5, y: H - 7, width: 7, height: 7, class: 'q-flow-end' }, svg));

    if (!reduced) {
      paths.forEach((p, bi) => {
        for (let k = 0; k < PER_BRANCH; k++) {
          const px = [];
          for (let t = 0; t < TRAIL; t++) px.push(el('rect', { width: PX, height: PX, class: 'q-flow-px', opacity: (1 - t / TRAIL).toFixed(2) }, svg));
          // stagger packets along the branch and between branches
          p.packets.push({ px, offset: (k / PER_BRANCH + bi * 0.17) % 1 });
        }
      });
    }
    state.set(flow, { paths });
    draw(flow, performance.now());
  }

  function draw(flow, now) {
    const s = state.get(flow);
    if (!s) return;
    for (const p of s.paths) {
      const cycle = p.len + TRAIL * GAP + 60; // small pause before the next packet
      for (const pk of p.packets) {
        const head = ((now * SPEED) / cycle + pk.offset) % 1 * cycle;
        pk.px.forEach((r, t) => {
          const at = head - t * GAP;
          if (at < 0 || at > p.len) { r.setAttribute('visibility', 'hidden'); return; }
          const pt = p.path.getPointAtLength(at);
          r.setAttribute('visibility', 'visible');
          r.setAttribute('x', (pt.x - PX / 2).toFixed(1));
          r.setAttribute('y', (pt.y - PX / 2).toFixed(1));
        });
      }
    }
  }

  let raf = 0, onScreen = false;
  const loop = (now) => {
    const active = flows.find(f => f.closest('.q-chp').classList.contains('on'));
    if (active) draw(active, now);
    raf = onScreen ? requestAnimationFrame(loop) : 0;
  };

  const rebuild = () => flows.forEach(build);
  // cards finish their entrance transition after layout; build once fonts and layout settle
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(rebuild);
  window.addEventListener('load', rebuild);
  let rt = 0;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(rebuild, 120); }).observe(document.querySelector('.q-ch .q-chps'));

  if (!reduced) {
    new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen && !raf) raf = requestAnimationFrame(loop);
    }).observe(document.querySelector('.q-ch'));
  }
})();
