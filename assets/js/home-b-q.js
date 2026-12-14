// home-b (qoves-styled): reveals, challenge tabs, counters, review tabs with map and topics, principles autoplay
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches;   // no hover effects in the mobile layout
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- soft reveal: fade, rise and un-blur as blocks enter ---------- */
  const rev = $$('[data-q]');
  if (reduced) rev.forEach(el => el.classList.add('q-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('q-in'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(el => io.observe(el));
  }

  /* ---------- tab groups: the dark pill slides to the chosen tab ---------- */
  const slides = $$('.q-tabs').map(box => {
    const place = (animate) => {
      const on = $('.q-tab.on', box); if (!on || !on.offsetWidth) return;
      const still = !animate && box.classList.contains('q-slide-go');
      if (still) box.classList.remove('q-slide-go');   // jump (resize, font load) without a glide
      box.style.setProperty('--pill-x', on.offsetLeft + 'px'); box.style.setProperty('--pill-y', on.offsetTop + 'px');
      box.style.setProperty('--pill-w', on.offsetWidth + 'px'); box.style.setProperty('--pill-h', on.offsetHeight + 'px');
      box.classList.add('q-slide');
      if (still) void box.offsetWidth;
      if (!reduced) box.classList.add('q-slide-go');
    };
    place(false);
    return place;
  });
  const replace = () => slides.forEach(place => place(false));
  addEventListener('resize', replace); document.fonts && document.fonts.ready.then(replace);

  /* ---------- challenge tabs ---------- */
  const chTabs = $$('.q-ch .q-tab'), chPanes = $$('.q-ch .q-chp');
  chTabs.forEach((t, i) => t.addEventListener('click', () => {
    chTabs.forEach((x, n) => { x.classList.toggle('on', n === i); x.setAttribute('aria-selected', String(n === i)); });
    chPanes.forEach((x, n) => x.classList.toggle('on', n === i));
    slides.forEach(place => place(true));
  }));

  /* ---------- why: numbers count up and bars fill once visible ---------- */
  const nums = $$('.q-num [data-to]');
  const count = (el) => {
    const to = +el.dataset.to, from = +(el.dataset.from || 0), t0 = performance.now(), dur = 1400;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), v = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * v); if (k < 1) requestAnimationFrame(step); };
    reduced ? (el.textContent = to) : requestAnimationFrame(step);
  };
  const cio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { count(en.target); en.target.closest('.q-stat').classList.add('q-go'); cio.unobserve(en.target); } }), { threshold: .6 });
  nums.forEach(n => cio.observe(n));

  /* ---------- proof block: with a mouse, each small visual rides a wave under the pointer and settles back on leave ---------- */
  if (!mobile && !reduced) {
    const R = 96;   // px of influence either side of the pointer
    $$('.q-proof .q-stat').forEach(st => {
      const vis = $('.q-vis', st);
      const items = $$('img, svg, i', vis);
      if (!vis || !items.length) return;
      let mids = [];
      const measure = () => { const x0 = vis.getBoundingClientRect().left; mids = items.map(el => { const r = el.getBoundingClientRect(); return r.left - x0 + r.width / 2; }); };   // taken at rest on enter, so the wave itself never moves the targets
      st.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { st.classList.add('q-live'); measure(); } });
      st.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const x = e.clientX - vis.getBoundingClientRect().left;
        items.forEach((el, i) => {
          const t = Math.max(0, 1 - Math.abs(x - mids[i]) / R);
          el.style.setProperty('--w', (t * t * (3 - 2 * t)).toFixed(3));
        });
      });
      st.addEventListener('pointerleave', () => items.forEach(el => el.style.removeProperty('--w')));
    });
  }

})();

// (What we believe in: the old card pictures were replaced by the principles collage below)


// What makes complex product design work: numbered principles on the left, a tile collage on the right.
// Hover / focus / tap a principle to highlight it and lift its tile; tiles drift with a light parallax on scroll.
(() => {
  const sec = document.querySelector('#believe'); if (!sec) return;
  const tabs = [...sec.querySelectorAll('.wb-tab')];
  const col = sec.querySelector('.wb-col');
  const tiles = col ? [...col.querySelectorAll('.wbt[data-t]')] : [];
  const set = i => {
    tabs.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    tiles.forEach(t => t.classList.toggle('hl', +t.dataset.t === i));
  };
  tabs.forEach((t, i) => {
    t.setAttribute('tabindex', '0');
    if (!matchMedia('(max-width: 900px)').matches) t.addEventListener('mouseenter', () => set(i));
    t.addEventListener('focus', () => set(i));
    t.addEventListener('click', () => set(i));
  });
  set(0);
  if (!col) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  new IntersectionObserver(([e]) => { if (e.isIntersecting) col.classList.add('in'); }, { threshold: .25 }).observe(col);
  if (reduce) return;
  let near = false;
  const loop = () => {
    const r = sec.getBoundingClientRect();
    const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2);   // -1..1, 0 = centred
    col.style.setProperty('--py', Math.max(-1, Math.min(1, p)).toFixed(4));
    if (near) requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) loop(); }, { rootMargin: '100px' }).observe(sec);
})();

/* cases: a plain vertical list now, no scroll script */

/* ---------- cases: an endless carousel that drifts left; hover pauses it, dragging scrubs it ---------- */
(() => {
  const view = document.querySelector('#work .hs-view'); if (!view) return;
  const track = view.querySelector('.hs-track');
  const cards = [...track.children];
  cards.forEach(c => {                       // one copy of the set so the loop has no seam
    const k = c.cloneNode(true);
    k.setAttribute('aria-hidden', 'true');
    k.querySelectorAll('a').forEach(a => a.setAttribute('tabindex', '-1'));
    track.appendChild(k);
  });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPEED = 40;                           // px per second
  let x = 0, v = reduce ? 0 : SPEED, want = v, last = performance.now(), period = 0, seen = false;
  const measure = () => { period = track.children[cards.length].offsetLeft - track.children[0].offsetLeft; };
  measure(); addEventListener('resize', measure); addEventListener('load', measure);
  let drag = null, moved = 0;
  const base = () => (reduce ? 0 : SPEED);
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!drag) { want = (focused || overCard()) ? 0 : base(); v += (want - v) * Math.min(1, dt * 4); x -= v * dt; }
    if (period) { x %= period; if (x > 0) x -= period; }
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    if (seen) requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); requestAnimationFrame(tick); } }).observe(view);
  // pause only while the pointer is over a card itself (not the gaps or the padding around the strip);
  // checked every frame because the cards slide under a still cursor
  let ptr = null, focused = false;
  view.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ptr = [e.clientX, e.clientY]; });
  view.addEventListener('pointerleave', () => { ptr = null; });
  const overCard = () => { if (!ptr) return false; const el = document.elementFromPoint(ptr[0], ptr[1]); return !!(el && el.closest('.hs-card') && view.contains(el)); };
  view.addEventListener('focusin', () => { focused = true; });
  view.addEventListener('focusout', () => { focused = false; });
  view.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    drag = { sx: e.clientX, x0: x, id: e.pointerId }; moved = 0;
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx; moved = Math.max(moved, Math.abs(dx));
    if (moved > 5) { view.classList.add('drag'); if (!view.hasPointerCapture(drag.id)) view.setPointerCapture(drag.id); }
    x = drag.x0 + dx;
  });
  const end = e => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    drag = null; view.classList.remove('drag');
    if (e && e.pointerType !== 'mouse') want = base();
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  view.addEventListener('click', e => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  view.addEventListener('dragstart', e => e.preventDefault());
})();
