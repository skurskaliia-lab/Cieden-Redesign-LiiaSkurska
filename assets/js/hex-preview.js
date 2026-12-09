// Preview: light hex-key field behind the hero. Keys are grey at rest and turn whiter around the pointer.
(() => {
  const host = document.querySelector('.hx'); if (!host) return;
  const hero = host.closest('.hero'), field = host.querySelector('.hx-field'), glow = host.querySelector('.hx-glow');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ICONS = ['star', 'heart', 'diamond', 'moon', 'eye', 'smile', 'spiral', 'wave', 'bolt', 'spark', 'cloud', 'sun'];
  const W = 96, H = W * 0.866, GAP = 7, COLS = 30, ROWS = 20;
  const cells = [];
  let n = 0;
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const k = document.createElement('div'); k.className = 'hx-k';
    k.style.left = (c * (W * 0.75 + GAP)) + 'px'; k.style.top = (r * (H + GAP) + (c % 2 ? (H + GAP) / 2 : 0)) + 'px';
    k.innerHTML = `<svg viewBox="0 0 24 24"><use href="#hx-${ICONS[(c * 5 + r * 7 + (c * r) % 3) % ICONS.length]}"/></svg>`;
    field.appendChild(k); cells.push({ el: k, x: 0, y: 0, t: 0, g: 0 }); n++;
  }
  field.style.width = (COLS * (W * 0.75 + GAP)) + 'px'; field.style.height = (ROWS * (H + GAP)) + 'px';

  // screen positions of key centres (the field is tilted in 3D, so read them back)
  let box = null;
  const measure = () => { box = hero.getBoundingClientRect(); cells.forEach(c => { const r = c.el.getBoundingClientRect(); c.x = r.left + r.width / 2 - box.left; c.y = r.top + r.height / 2 - box.top; }); };
  let px = -9999, py = -9999, on = false, raf = 0;
  const R = 300;
  const tick = () => {
    raf = 0; let busy = false;
    for (const c of cells) {
      const d = Math.hypot(c.x - px, c.y - py), goal = on ? Math.max(0, 1 - d / R) ** 1.25 : 0;
      c.t += (goal - c.t) * (goal > c.t ? 0.22 : 0.06);
      if (Math.abs(c.t - c.g) > 0.004) { c.g = c.t; c.el.style.setProperty('--t', c.t.toFixed(3)); busy = true; }
      else if (Math.abs(goal - c.t) > 0.004) busy = true;
    }
    if (busy) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced) return;
    if (!box) measure(); const b = hero.getBoundingClientRect();
    if (Math.abs(b.top - box.top) > 1) measure();
    px = e.clientX - b.left; py = e.clientY - b.top; on = true;
    glow.style.transform = `translate(${px}px, ${py}px)`; glow.classList.add('on'); kick();
  });
  hero.addEventListener('pointerleave', () => { on = false; glow.classList.remove('on'); kick(); });
  addEventListener('resize', () => { box = null; });
})();
