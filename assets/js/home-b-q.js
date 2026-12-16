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

  /* ---------- challenge tabs ---------- */
  const chTabs = $$('.q-ch .q-tab'), chPanes = $$('.q-ch .q-chp');
  chTabs.forEach((t, i) => t.addEventListener('click', () => {
    chTabs.forEach((x, n) => { x.classList.toggle('on', n === i); x.setAttribute('aria-selected', String(n === i)); x.tabIndex = n === i ? 0 : -1; });
    chPanes.forEach((x, n) => x.classList.toggle('on', n === i));
    slides.forEach(place => place(true));
  }));

  /* challenge attachments: the hover stroke starts at the edge the pointer came in from */
  $$('.q-ch .q-att').forEach(a => a.addEventListener('pointerenter', e => {
    const r = a.getBoundingClientRect();
    const deg = Math.atan2(e.clientX - (r.left + r.width / 2), (r.top + r.height / 2) - e.clientY) * 180 / Math.PI;
    a.style.setProperty('--q-from', deg.toFixed(1) + 'deg');
  }));

  chTabs.forEach((tab, i) => tab.addEventListener('keydown', event => {
    const count = chTabs.length;
    const next = { ArrowRight: (i + 1) % count, ArrowLeft: (i + count - 1) % count, Home: 0, End: count - 1 }[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    chTabs[next].focus();
    chTabs[next].click();
  }));

  // Only carry the chosen issue into the form on an explicit contact click.
  const contact = $('.cform');
  let lastIssue = '', lastTopic = '';
  const chLayout = $('.ch-layout');
  const issues = $$('.ch-issue');
  // on desktop the reply card slides level with the chosen group, without running past the list
  const alignReply = () => {
    const group = $('.ch-issue[aria-pressed="true"]', chLayout).closest('.ch-options');
    const list = $('.ch-list', chLayout), reply = $('.ch-answers', chLayout);
    const y = Math.max(0, Math.min(group.offsetTop - list.offsetTop, list.offsetHeight - reply.offsetHeight));
    chLayout.style.setProperty('--ch-y', y + 'px');
  };
  if (chLayout) addEventListener('resize', alignReply);
  issues.forEach(issue => {
    const answer = document.getElementById(issue.getAttribute('aria-controls'));
    const group = issue.closest('.ch-options');
    issue.addEventListener('click', () => {
      // on phones the answer sits under the chosen group, so keep the tapped option where it was
      const top = issue.getBoundingClientRect().top;
      issues.forEach(option => {
        const reply = document.getElementById(option.getAttribute('aria-controls'));
        option.setAttribute('aria-pressed', String(option === issue));
        if (option === issue) reply.removeAttribute('aria-hidden');
        else reply.setAttribute('aria-hidden', 'true');
      });
      chLayout.style.setProperty('--ch-at', $$('.ch-options', chLayout).indexOf(group));
      alignReply();
      scrollBy(0, issue.getBoundingClientRect().top - top);
    });
    $('.lnk', answer).addEventListener('click', event => {
      if (!contact || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const message = $('textarea[name="message"]', contact);
      const topics = $$('input[name="situation"]', contact);
      const current = topics.find(input => input.checked);
      const topic = topics.find(input => input.value === group.dataset.topic);
      if (topic && (!current || current.value === lastTopic)) {
        topic.checked = true;
        lastTopic = topic.value;
      }
      if (message && (!message.value.trim() || message.value === lastIssue)) {
        lastIssue = issue.textContent.trim();
        message.value = lastIssue;
      }
    });
  });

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
