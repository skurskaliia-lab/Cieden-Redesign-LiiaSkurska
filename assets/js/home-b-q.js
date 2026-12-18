/* Our Services: every row needs to be wider than the screen twice over, so its set of links is repeated; the copies are
   hidden from assistive tech and skipped by Tab */
(() => {
  const rows = [...document.querySelectorAll('.svc-row')];
  if (!rows.length || document.documentElement.dataset.perf === 'lite') return;
  rows.forEach(row => {
    const set = row.querySelector('.svc-set');
    for (let i = 0; i < 2; i++) {
      const copy = set.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('a').forEach(a => a.tabIndex = -1);
      row.appendChild(copy);
    }
    row.classList.add('is-run');
  });
})();

// home-b (qoves-styled): reveals, challenge tabs, counters, review tabs with map and topics, principles autoplay
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = document.documentElement.dataset.perf === 'lite';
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

  /* ---------- challenge depth cards: tilt towards the pointer, click / Enter / Space flips the card ---------- */
  const still = reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('.q-dc').forEach(card => {
    const btn = $('.q-dc-btn', card), back = $('.q-dc-back', card);
    const set = (open) => { card.classList.toggle('is-flipped', open); btn.setAttribute('aria-expanded', String(open)); back.setAttribute('aria-hidden', String(!open)); };
    set(false);
    card.addEventListener('click', () => set(!card.classList.contains('is-flipped')));
    if (still || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const MAX_ROT = 14;   // degrees, as in the Depth Card defaults
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('dc-live');
      card.style.setProperty('--dc-ry', ((x - .5) * 2 * MAX_ROT).toFixed(2) + 'deg');
      card.style.setProperty('--dc-rx', ((.5 - y) * 2 * MAX_ROT).toFixed(2) + 'deg');
      card.style.setProperty('--dc-s', '1.03');
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('dc-live');
      ['--dc-rx', '--dc-ry', '--dc-s'].forEach(k => card.style.removeProperty(k));
    });
  });

  // Reveal the gradient and its white text together, from the cursor entry point.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.svc-pill').forEach(link => {
      const fill = document.createElement('span');
      fill.className = 'svc-fill';
      fill.setAttribute('aria-hidden', 'true');
      fill.textContent = link.textContent;
      link.appendChild(fill);
      link.addEventListener('pointerenter', event => {
        const rect = link.getBoundingClientRect();
        link.style.setProperty('--entry', `${event.clientX - rect.left}px ${event.clientY - rect.top}px`);
      });
    });
  }

  /* ---------- glowing edge: the border slice facing the pointer lights up and eases round after it
     (vanilla port of the GlowingEffect pattern: proximity 64px, spread 40deg, 2s ease-out turn) ---------- */
  const glows = $$('.glow');
  if (glows.length && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const PROXIMITY = 64, INACTIVE = 0.01;
    const TURN_MS = reduced || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2000;
    const ease = t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);   // close to cubic-bezier(.16, 1, .3, 1)
    const state = new Map(glows.map(el => [el, { angle: 0, from: 0, to: 0, t0: 0 }]));
    const seen = new Set();
    const io = new IntersectionObserver(es => es.forEach(en => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)));
    glows.forEach(el => io.observe(el));
    let px = -1e4, py = -1e4, frame = 0;
    const tick = (now) => {
      frame = 0;
      seen.forEach(el => {
        const r = el.getBoundingClientRect(), st = state.get(el);
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const near = px > r.left - PROXIMITY && px < r.right + PROXIMITY && py > r.top - PROXIMITY && py < r.bottom + PROXIMITY;
        const on = near && Math.hypot(px - cx, py - cy) >= 0.5 * Math.min(r.width, r.height) * INACTIVE;
        el.style.setProperty('--glow-on', on ? '1' : '0');
        if (on) {
          const target = Math.atan2(py - cy, px - cx) * 180 / Math.PI + 90;
          const to = st.angle + ((((target - st.angle + 180) % 360) + 360) % 360 - 180);
          if (Math.abs(to - st.to) > .5) { st.from = st.angle; st.to = to; st.t0 = now; }
        }
        const t = TURN_MS ? Math.min(1, (now - st.t0) / TURN_MS) : 1;
        st.angle = st.from + (st.to - st.from) * ease(t);
        el.style.setProperty('--glow-start', st.angle.toFixed(2));
        if (t < 1) frame = frame || requestAnimationFrame(tick);
      });
    };
    const kick = () => { frame = frame || requestAnimationFrame(tick); };
    document.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; kick(); }, { passive: true });
    addEventListener('scroll', kick, { passive: true });
  }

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
// Hover / focus / tap a principle to highlight it and its tile; tiles drift with a light parallax on scroll.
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
  const reduce = document.documentElement.dataset.perf === 'lite';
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

/* projects: on desktop an "Explore case study" label pops up beside the cursor inside a case card, trails it with a soft
   lag, and pops out when the mouse leaves. The real cursor stays visible. */
(() => {
  const stack = document.querySelector('#work .stk-stack');
  const cards = stack ? [...stack.querySelectorAll('.stk-card')] : [];
  if (!cards.length) return;
  const desktop = matchMedia('(min-width: 901px)');
  const still = document.documentElement.dataset.perf === 'lite';
  const cur = document.createElement('div');
  cur.className = 'stk-cur';
  cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<span>Explore case study</span>';
  document.body.appendChild(cur);
  let active = null, x = 0, y = 0, tx = 0, ty = 0, raf = 0;
  const draw = () => { cur.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
  const tick = () => {
    x += (tx - x) * .16; y += (ty - y) * .16; draw();
    raf = Math.abs(tx - x) > .1 || Math.abs(ty - y) > .1 ? requestAnimationFrame(tick) : 0;
  };
  const aim = e => { tx = e.clientX; ty = e.clientY; if (still) { x = tx; y = ty; draw(); } else if (!raf) raf = requestAnimationFrame(tick); };
  cards.forEach(card => {
    card.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      active = card; x = tx = e.clientX; y = ty = e.clientY; draw(); cur.classList.add('on');
    });
    card.addEventListener('pointermove', e => { if (active === card) aim(e); });
    card.addEventListener('pointerleave', e => {
      if (active !== card) return;
      active = null; aim(e); cur.classList.remove('on');
    });
  });
})();

/* Use actual scroll direction even when ScrollSmoother is still catching up. */
(() => {
  const cards = [...document.querySelectorAll('#engage .hb-en-card')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!cards.length || motion.matches) return;
  const waiting = new Set(cards);
  let lastY = scrollY;
  let down = false;

  function reveal() {
    if (!down || motion.matches) return;
    for (const card of waiting) {
      const { top, bottom } = card.getBoundingClientRect();
      if (top > innerHeight * 0.73 || bottom < innerHeight * 0.25) continue;
      waiting.delete(card);
      card.classList.add('is-glinting');
      const finish = event => {
        if (event.animationName !== 'engagement-glint') return;
        card.classList.remove('is-glinting');
        card.removeEventListener('animationend', finish);
        card.removeEventListener('animationcancel', finish);
      };
      card.addEventListener('animationend', finish);
      card.addEventListener('animationcancel', finish);
    }
    if (!waiting.size) {
      removeEventListener('scroll', track);
      removeEventListener('smoothscroll', track);
    }
  }

  function track() {
    const y = Math.max(0, scrollY);
    if (y !== lastY) down = y > lastY;
    lastY = y;
    reveal();
  }

  addEventListener('scroll', track, { passive: true });
  addEventListener('smoothscroll', track);
})();
