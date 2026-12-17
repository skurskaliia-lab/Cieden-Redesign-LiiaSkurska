(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = document.documentElement.dataset.perf === 'lite';
  const hoverUI = !window.matchMedia('(max-width: 900px)').matches;   // the mobile layout gets no hover effects
  const ARROW = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

  /* ---------- GSAP ScrollSmoother: smooth scrolling for the whole page (desktop only; phones keep native scroll) ---------- */
  let smoother = null;
  const mobile = window.matchMedia('(max-width: 900px)').matches;
  if (window.gsap && window.ScrollTrigger && window.ScrollSmoother && !reduced && !mobile) {
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
    document.documentElement.classList.add('has-smooth');
    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper', content: '#smooth-content',
      smooth: 1.1, effects: false, smoothTouch: false,
      // the page's own effects read element positions, so let them re-run while the content glides
      onUpdate: () => dispatchEvent(new Event('smoothscroll'))
    });
    // in-page links glide too, stopping just under the navbar
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      const t = id.length > 1 ? document.querySelector(id) : null;
      if (id.length > 1 && !t) return;
      e.preventDefault();
      const off = ($('.hdr') ? $('.hdr').offsetHeight : 0) + 12;
      smoother.scrollTo(t || 0, true, t ? `top ${off}px` : undefined);
    });
    // arriving with #anchor (e.g. pricing.html#calculator): the smoother ignores native jumps, so scroll there once laid out
    if (location.hash.length > 1) {
      const go = () => {
        let t; try { t = document.querySelector(location.hash); } catch (_) { return; }
        if (t) smoother.scrollTo(t, false, `top ${($('.hdr') ? $('.hdr').offsetHeight : 0) + 12}px`);
      };
      if (document.readyState === 'complete') setTimeout(go, 50); else addEventListener('load', () => setTimeout(go, 50));
    }
  }
  const smoothOn = !!smoother;

  /* ---------- every text link ends with an arrow ---------- */
  $$('.lnk').forEach(a => { if (!a.querySelector('svg')) a.insertAdjacentHTML('beforeend', ARROW); });

  /* ---------- footer logo = header logo ---------- */
  const ftrLogo = $('.ftr .logo');
  if (ftrLogo) ftrLogo.innerHTML = $('.hdr .logo').innerHTML;

  /* ---------- header ---------- */
  const hdr = $('.hdr');
  /* header follows the background of the section under it */
  const zones = $$('main > section, .ftr').map(el => {
    let bg = getComputedStyle(el).backgroundColor;
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.body).backgroundColor;
    const [r, g, b] = bg.match(/\d+(\.\d+)?/g).map(Number);
    return { el, bg, light: (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6 };
  });
  let current = null, ticking = false;
  const syncHeader = () => {
    ticking = false;
    hdr.classList.toggle('scrolled', window.scrollY > 8);
    const hr = hdr.getBoundingClientRect(); const y = hr.top + Math.min(hr.height, 60) / 2;
    // the zone under the header (later sections can slide over a pinned one, so look from the end); in a gap between sections (margins) keep the last section above it
    const z = [...zones].reverse().find(z => { const r = z.el.getBoundingClientRect(); return r.top <= y && r.bottom > y; })
      || [...zones].reverse().find(z => z.el.getBoundingClientRect().top <= y) || zones[0];
    if (z === current) return;
    current = z;
    hdr.style.setProperty('--hdr-bg', z.bg);
    hdr.classList.toggle('light', z.light);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = z.bg;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(syncHeader); } };
  syncHeader();
  window.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('smoothscroll', onScroll);
  window.addEventListener('resize', onScroll);

  const ddBtns = $$('.nav-btn[aria-controls]');
  const closeAll = (except) => ddBtns.forEach(b => b !== except && b.setAttribute('aria-expanded', 'false'));
  ddBtns.forEach(btn => {
    const item = btn.parentElement;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      closeAll(btn);
      btn.setAttribute('aria-expanded', String(!open));
    });
    // hover: with no menu open, open at once; with another open, switch after a short rest on this item
    // so a diagonal pass over a neighbouring button on the way into the card does not swap it
    let st = 0;
    item.addEventListener('mouseenter', () => {
      const open = ddBtns.find(b => b.getAttribute('aria-expanded') === 'true');
      if (open === btn) return;
      const go = () => { closeAll(btn); btn.setAttribute('aria-expanded', 'true'); };
      if (!open) go(); else st = setTimeout(go, 90);
    });
    item.addEventListener('mouseleave', () => clearTimeout(st));
  });
  // an item with no menu of its own (Case studies, Pricing) closes the open menu on hover,
  // after the same short rest, so a diagonal pass on the way into the card does not close it
  $$('.nav-list > .nav-item').filter(item => !$('.nav-btn[aria-controls]', item)).forEach(item => {
    let st = 0;
    item.addEventListener('mouseenter', () => { st = setTimeout(() => closeAll(), 90); });
    item.addEventListener('mouseleave', () => clearTimeout(st));
  });
  document.addEventListener('click', e => { if (!e.target.closest('.nav-item')) closeAll(); });
  // hover menus stay open while the pointer is anywhere over the header pill, the open panel or the gap between them;
  // checked by geometry, so element enter/leave quirks can never close a menu under the cursor
  {
    let ht = 0;
    const inZone = (x, y) => {
      if (!ddBtns.some(b => b.getAttribute('aria-expanded') === 'true')) return true;
      const h = hdr.getBoundingClientRect(), d = pop.getBoundingClientRect();
      const top = h.top, bottom = d.height ? Math.max(h.bottom, d.bottom) : h.bottom;
      const left = Math.min(h.left, d ? d.left : h.left), right = Math.max(h.right, d ? d.right : h.right);
      const m = 16; // forgiving edge: a small overshoot past the panel does not count as leaving
      return x >= left - m && x <= right + m && y >= top - m && y <= bottom + m;
    };
    document.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      if (inZone(e.clientX, e.clientY)) { clearTimeout(ht); ht = 0; }
      else if (!ht) ht = setTimeout(() => { ht = 0; closeAll(); }, 450);
    }, { passive: true });
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = ddBtns.find(b => b.getAttribute('aria-expanded') === 'true');
    closeAll(); open && open.focus();
  });
  $$('.dd a').forEach(a => a.addEventListener('click', () => closeAll()));

  /* contact heading: a chip with name and role follows the pointer, clamped to the avatar under it */
  $$('.ppl').forEach(box => {
    const chip = $('.ppl-chip', box), nm = $('b', chip), rl = $('i', chip);
    let cur = null, x = 0, tx = 0, raf = 0, shown = false;
    const loop = () => {
      x += (tx - x) * .2;
      const rot = Math.max(-5, Math.min(5, (tx - x) * .4));
      chip.style.setProperty('--cx', x.toFixed(1)); chip.style.setProperty('--rot', rot.toFixed(2) + 'deg');
      raf = Math.abs(tx - x) > .1 ? requestAnimationFrame(loop) : 0;
    };
    const all = $$('.ppl-a', box);
    /* the avatar under the pointer comes to the front, the others tuck behind it in order of distance */
    const stack = (a) => { const k = all.indexOf(a); all.forEach((x, n) => { x.style.zIndex = a ? all.length - Math.abs(n - k) : ''; }); };
    const hide = () => { if (cur) cur.classList.remove('on'); cur = null; shown = false; chip.classList.remove('show'); stack(null); };
    box.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const a = e.target.closest('.ppl-a');
      if (!a) { hide(); return; }
      const b = box.getBoundingClientRect(), r = a.getBoundingClientRect(), pad = Math.min(14, r.width / 4);
      tx = Math.max(r.left - b.left + pad, Math.min(r.right - b.left - pad, e.clientX - b.left));
      if (a !== cur) { if (cur) cur.classList.remove('on'); cur = a; a.classList.add('on'); stack(a); nm.textContent = a.dataset.who; rl.textContent = a.dataset.role; }
      if (!shown) { shown = true; x = tx; chip.classList.add('show'); }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    box.addEventListener('pointerleave', hide);
  });

  /* mobile menu: the same items as the desktop nav; groups with a chevron open in place */
  const burger = $('.burger'), mnav = $('#mnav');
  const cta = $('.btn', mnav);
  mnav.replaceChildren();
  $$('.nav-list > .nav-item').forEach((item, k) => {
    const btn = $('.nav-btn', item), dd = $('.dd', item);
    if (!dd) { const a = document.createElement('a'); a.href = btn.getAttribute('href'); a.textContent = btn.textContent.trim(); mnav.append(a); return; }
    const head = document.createElement('button');
    head.type = 'button'; head.className = 'mnav-btn';
    head.setAttribute('aria-expanded', 'false'); head.setAttribute('aria-controls', `mnav-${k}`);
    head.innerHTML = btn.innerHTML;
    const panel = document.createElement('div');
    panel.className = 'mnav-sub'; panel.id = `mnav-${k}`; panel.hidden = true;
    $$('.dd-grp', dd).forEach(g => {
      const lb = $('.dd-lb', g), name = lb && lb.textContent.trim();
      if (name) { const h = document.createElement('span'); h.className = 'mnav-lb'; h.textContent = name; panel.append(h); }
      $$('a:not(.dd-lb)', g).forEach(src => {
        const a = document.createElement('a'); a.href = src.getAttribute('href');
        a.textContent = ($('b', src) || src).textContent.trim(); panel.append(a);
      });
    });
    head.addEventListener('click', () => {
      const open = head.getAttribute('aria-expanded') === 'true';
      head.setAttribute('aria-expanded', String(!open)); panel.hidden = open;
    });
    mnav.append(head, panel);
  });
  if (cta) mnav.append(cta);
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mnav.hidden = !open;
    document.documentElement.classList.toggle('menu-open', open);   // the page stays put; only the menu scrolls
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  mnav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mnav.hidden) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 1041px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* nav menus hang from the bar as its lower half: the .dd panes move into one panel that grows to the open pane and cross-fades */
  const pop = document.createElement('div');
  pop.className = 'nv-pop';
  $$('.dd', hdr).forEach(dd => pop.append(dd));
  hdr.append(pop);
  const fitPop = (still) => {
    const pane = $('.dd.on', pop); if (!pane) return;
    if (still) pop.classList.add('nv-still');
    pop.style.height = Math.min(pane.offsetHeight, innerHeight - hdr.getBoundingClientRect().bottom - 24) + 'px';
    if (still) { void pop.offsetHeight; pop.classList.remove('nv-still'); }
  };
  const syncPop = () => {
    const btn = ddBtns.find(b => b.getAttribute('aria-expanded') === 'true');
    if (!btn) { pop.classList.remove('open'); pop.style.height = '0px'; return; }
    const pane = document.getElementById(btn.getAttribute('aria-controls'));
    if (!pop.classList.contains('open')) hdr.style.setProperty('--hdr-r', getComputedStyle(hdr).borderBottomLeftRadius);   // the panel's lower corners match the bar's
    $$('.dd', pop).forEach(d => d.classList.toggle('on', d === pane));
    fitPop(false); pop.classList.add('open');
  };
  new MutationObserver(syncPop).observe($('.nav'), { subtree: true, attributes: true, attributeFilter: ['aria-expanded'] });
  addEventListener('resize', () => fitPop(true));

  /* ---------- "Where can we help?" rows preselect the situation in the form ---------- */
  $$('[data-situation]').forEach(a => a.addEventListener('click', () => {
    const r = $(`.sit input[value="${a.dataset.situation}"]`);
    if (r) r.checked = true;
  }));

  /* ---------- AI lab: 4 phases ---------- */
  const lab = $('[data-lab]');
  if (lab) {
    const caps = [
      'We start with one task, described the way your users talk about it.',
      'AI turns three different ways to do it into clickable prototypes. A designer reviews each one.',
      'Your users try each prototype on realistic data.',
      'Together we pick the flow that worked best and build it.'
    ];
    const steps = $$('.lab-steps li', lab), cap = $('.lab-cap', lab);
    let cur = 0, holdUntil = 0, visible = false;
    const set = (i, held = false) => {
      cur = i;
      lab.className = `lab ph${i}${held ? ' held' : ''}`;
      steps.forEach((li, n) => {
        li.className = n < i ? 'done' : n === i ? 'cur' : '';
        $('button', li).setAttribute('aria-current', n === i ? 'step' : 'false');
      });
      cap.textContent = caps[i];
    };
    steps.forEach((li, n) => $('button', li).addEventListener('click', () => { holdUntil = Date.now() + 9000; set(n, true); }));
    if (reduced) set(3, true);
    else {
      set(0);
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: .35 }).observe(lab);
      setInterval(() => {
        if (!visible || document.hidden || lab.matches(':hover') || Date.now() < holdUntil) return;
        set((cur + 1) % 4);
      }, 3200);
    }
  }

  /* ---------- How we think: interactive panels ---------- */
  const hwPanels = $$('.hwx-panel');
  if (hwPanels.length) {
    const st = { t: 0, role: 'pm', f: 0, s: 1 };
    const cap = (name, sub, href) =>
      `<div class="hw-cap"><span class="hw-case"><b>${name}</b> · ${sub}</span><a class="lnk" href="${href}" target="_blank" rel="noopener">Read case study${ARROW}</a></div>`;
    const road = [
      { name: 'Online booking', col: 0, note: 'Front-desk staff asked for it most. It reuses the existing calendar, so it ships first.', v: 'High', e: 'Low' },
      { name: 'Visit reminders', col: 0, note: 'Fewer no-shows for every clinic, built on the same booking data.', v: 'High', e: 'Low' },
      { name: 'Lab results inbox', col: 1, note: 'Doctors need it daily, but it depends on lab integrations, so it follows booking.', v: 'High', e: 'Medium' },
      { name: 'Custom reports', col: 2, note: 'Only admins asked for it. A spreadsheet export covers the need for now.', v: 'Medium', e: 'High' }
    ];
    const views = [
      () => cap('Interior Design', 'Interview and mockup', 'https://cieden.com/interior-design-project-management-software') +
        `<div class="hw-c hw-q"><span class="hw-lb">Interview notes · Project manager</span><p>“Clients should never see our purchase price or supplier notes. They need their price and a way to approve.”</p></div>
        <div class="hw-c" style="display:flex;flex-direction:column;gap:16px">
          <div class="hw-head"><div><b>Oak dining table</b><div class="hw-mt">Living room · Selection 4 of 12</div></div>
            <div class="hw-seg" role="group" aria-label="View as">
              <button type="button" data-role="pm" class="${st.role === 'pm' ? 'on' : ''}" aria-pressed="${st.role === 'pm'}">Project manager</button>
              <button type="button" data-role="client" class="${st.role === 'client' ? 'on' : ''}" aria-pressed="${st.role === 'client'}">Client</button>
            </div></div>
          ${st.role === 'pm'
            ? `<div class="hw-rows"><div><span>Purchase price</span><b>$1,240</b></div><div><span>Client price</span><b>$1,690</b></div><div><span>Status</span><span class="hw-chip">Awaiting client</span></div></div>
               <div class="hw-note"><b>Internal note</b> Supplier lead time is 6 weeks. Confirm before the client approves.</div>`
            : `<div class="hw-rows"><div><span>Your price</span><b>$1,690</b></div><div><span>Delivery</span><b>6–8 weeks</b></div></div>
               <div class="hw-btns"><span class="hw-btn hw-btn-p">Approve selection</span><span class="hw-btn">Request a change</span></div>`}
        </div>`,
      () => cap('Clinicmaster', 'Competitor analysis', 'https://cieden.com/article-enterprise-emr') +
        `<div class="hw-cmp">
          <div class="hw-c hw-scr"><span class="hw-lb">Competitor A</span><div class="hw-cal"><i></i><i></i><i class="hl"></i><i></i><i></i><i></i></div><span class="hw-pin">1</span><span class="hw-mt">Rescheduling sits inside the edit form</span></div>
          <div class="hw-c hw-scr"><span class="hw-lb">Competitor B</span><div class="hw-cal"><i></i><i class="hl"></i><i></i><i></i><i></i><i></i></div><span class="hw-pin">2</span><span class="hw-mt">A separate screen, 3 steps away</span></div>
        </div>
        <div class="hw-c hw-q"><span class="hw-lb">Designer note · Decision</span><p>Both tools hide rescheduling. Front-desk staff move appointments all day, so we put it on the calendar card itself.</p></div>`,
      () => {
        const col = (c, lb) => `<div class="hw-col"><span class="hw-lb">${lb}</span>${road.map((r, i) => r.col === c
          ? `<button type="button" class="hw-f${st.f === i ? ' on' : ''}" data-f="${i}" aria-pressed="${st.f === i}">${r.name}</button>` : '').join('')}</div>`;
        const r = road[st.f];
        return cap('Clinicmaster', 'Product roadmap', 'https://cieden.com/article-enterprise-emr') +
          `<div class="hw-road">${col(0, 'Now')}${col(1, 'Next')}${col(2, 'Later')}</div>
          <div class="hw-c hw-q"><span class="hw-lb">Team note · ${r.name}</span><p>${r.note}</p><div class="hw-score"><span>User value <b>${r.v}</b></span><span>Effort <b>${r.e}</b></span></div></div>`;
      },
      () => {
        const s = st.s, li = (n, label) => `<li class="${s > n ? 'done' : s === n ? 'cur' : ''}"><span class="dot" aria-hidden="true"></span>${label}</li>`;
        const actions = s === 1
          ? `<button type="button" class="hw-btn hw-btn-p" data-s="next">Approve as advisor</button><span class="hw-btn">Return with a comment</span>`
          : s === 2
            ? `<button type="button" class="hw-btn hw-btn-p" data-s="next">Approve as principal</button><span class="hw-btn">Return with a comment</span>`
            : `<span class="hw-chip hw-chip-ok">Approved</span><button type="button" class="hw-btn" data-s="reset">Replay scenario</button>`;
        return cap('Way2B1', 'Budget approval prototype', 'https://cieden.com/wealth-management-ux-design') +
          `<div class="hw-c" style="display:flex;flex-direction:column;gap:16px">
            <div class="hw-head" style="align-items:start"><div><b>Family travel, Q3</b><div class="hw-mt">Expense · Submitted by the family office</div></div><b style="font-size:22px;font-variant-numeric:tabular-nums">$8,400</b></div>
            <div><div class="hw-mt" style="display:flex;justify-content:space-between"><span>Travel budget</span><span>$21,600 of $30,000</span></div><div class="hw-bar"><i style="width:72%"></i></div></div>
            <ol class="hw-steps"><li class="done"><span class="dot" aria-hidden="true"></span>Submitted</li>${li(1, 'Advisor review')}${li(2, 'Principal approval')}</ol>
            <div class="hw-btns">${actions}</div>
          </div>
          <p class="hw-mt" style="margin:0">Accountants and advisors checked this logic on realistic data before development.</p>`;
      }
    ];
    // each step card has its own live panel
    const render = (i, focusSel) => {
      const el = hwPanels[i];
      el.innerHTML = views[i]();
      if (focusSel) { const f = $(focusSel, el); f && f.focus({ preventScroll: true }); }
    };
    hwPanels.forEach((el, i) => {
      render(i);
      if (i > 0) $$('button', el).forEach(b => b.tabIndex = -1);
    });
    // the Oak dining table card: switch between the project manager and client views
    hwPanels[0].addEventListener('click', e => {
      const b = e.target.closest('.hw-seg button');
      if (!b || b.dataset.role === st.role) return;
      st.role = b.dataset.role;
      render(0, `.hw-seg button[data-role="${st.role}"]`);
      hwPanels[0].classList.add('hw-swap');
    });
    // the card crossing the middle of the screen picks the text on the left
    const hwCards = $$('.hwx-card'), hwLines = $$('.hwx-line');
    let hwCur = -1;
    const setOn = (i) => { if (i === hwCur) return; hwCur = i; hwLines.forEach((l, n) => l.classList.toggle('on', n === i)); hwCards.forEach((c, n) => c.classList.toggle('on', n === i)); };
    // desktop: the block is pinned and the scroll position picks one card at a time
    const hwSec = $('#how'), pinned = matchMedia('(min-width: 901px)');
    const pickByScroll = () => {
      const r = hwSec.getBoundingClientRect(), pad = parseFloat(getComputedStyle(hwSec).paddingTop);
      const travel = hwSec.offsetHeight - pad - innerHeight;
      const p = Math.min(1, Math.max(0, -(r.top + pad) / Math.max(1, travel)));
      setOn(Math.round(p * (hwCards.length - 1)));
    };
    const pickHw = new IntersectionObserver(es => es.forEach(e => { if (!pinned.matches && e.isIntersecting) setOn(+e.target.dataset.i); }), { rootMargin: '-45% 0px -45% 0px' });
    hwCards.forEach(c => pickHw.observe(c));
    // desktop: cards travel up through the pinned block (text stays in place and cross-fades).
    // Each card fades out well before the next one fades in, so only one is ever on screen.
    const hwProg = () => {
      const r = hwSec.getBoundingClientRect(), pad = parseFloat(getComputedStyle(hwSec).paddingTop);
      const travel = hwSec.offsetHeight - pad - innerHeight;
      return Math.min(1, Math.max(0, -(r.top + pad) / Math.max(1, travel))) * (hwCards.length - 1);
    };
    let hwShown = -1, hwRun = false;
    const hwDraw = (f) => {
      const dist = innerHeight * .7;   // = scroll length of one step, so cards move at page speed
      hwCards.forEach((c, i) => {
        const d = i - f, o = Math.max(0, 1 - Math.abs(d) * 2.6);
        const el = $('.hwx-panel', c);
        el.style.transform = `translate3d(0, ${(d * dist).toFixed(1)}px, 0)`;
        el.style.opacity = o.toFixed(3);
        c.style.pointerEvents = o > .9 ? '' : 'none';
      });
      setOn(Math.round(f));
    };
    const hwLoop = () => {
      const f = hwProg();
      hwShown = hwShown < 0 || reduced ? f : hwShown + (f - hwShown) * (smoothOn ? 1 : .2);
      if (Math.abs(f - hwShown) < .001) hwShown = f;
      hwDraw(hwShown);
      hwRun = hwShown !== f;
      if (hwRun) requestAnimationFrame(hwLoop);
    };
    const hwKick = () => { if (pinned.matches && !hwRun) { hwRun = true; requestAnimationFrame(hwLoop); } };
    addEventListener('scroll', hwKick, { passive: true }); addEventListener('smoothscroll', hwKick);
    addEventListener('resize', hwKick);
    pinned.addEventListener('change', () => { if (!pinned.matches) hwCards.forEach(c => { const el = $('.hwx-panel', c); el.style.transform = ''; el.style.opacity = ''; c.style.pointerEvents = ''; }); else hwKick(); });
    setOn(0); if (pinned.matches) { hwShown = -1; hwLoop(); }
  }

  /* ---------- Reviews ---------- */
  const reviews = [
    { n: 'Bruce Yang', r: 'Head of Product at Way2B1', id: 'bruce-yang', v: '1096796090', li: 'thebruceyang' },
    { n: 'Mitchell Nick', r: 'Co-founder of RevvedUp', id: 'mitchell-nick', v: '1158476414', li: 'mitchnick' },
    { n: 'Vlad Shlosberg', r: 'CEO at Foqal', id: 'vlad-shlosberg', v: '1096796109', li: 'vshlos' },
    { n: 'Simran Butalia', r: 'VP Engineering at BeBop Technology', id: 'simran-butalia', q: 'They have a great sense of UX. They understand not only the business requirements of a product but also its creative vision.', li: 'sbutalia' },
    { n: 'Marcelo Fujimoto', r: 'Co-founder & CEO at Tandom', id: 'marcelo-fujimoto', v: '1158472987', li: 'marcelofujimoto' },
    { n: 'Lina Forcier', r: 'CEO & Co-Founder at Factually Health', id: 'lina-forcier', v: '1096796082', li: 'linaforcier' },
    { n: 'Annie Do', r: 'Lead of Health Initiatives at Factually Health', id: 'annie-do', v: '1096796149', li: 'annie-do-1893b6149' },
    { n: 'Rob Reinhardt', r: 'Senior Manager, Product Design at Apollo.io', id: 'rob-reinhardt', q: 'For over three years, the Cieden team has been a reliable partner in our global environment, consistently helping us move the needle on key initiatives.', li: 'robreinhardt' },
    { n: 'Nader Amiri', r: 'Founder of el Grocer', id: 'nader-amiri', q: 'The new design has contributed to a significant increase in conversions. The team is creative, helpful, and highly motivated, qualities that have led to an expanded role.', li: 'nader-amiri-0545349' },
    { n: 'Lukasz Siemaszko', r: 'Head of Digital Product at Lykon', id: 'lukasz-siemaszko', v: '1096796118', li: 'lukaszsiemaszko' },
    { n: 'Victoria George', r: 'VP of Product at Kairos', id: 'victoria-george', v: '1096796129', li: 'victoriawhaley' },
    { n: 'Michael Segal', r: 'CEO of Skylight', id: 'michael-segal', q: 'Their ability to work quickly and follow instructions is impressive. Following an effective workflow, Cieden meets deadlines and produces satisfying deliverables.', li: 'michaelsegal' },
    { n: 'Stéphane Zanoni', r: 'Chief Technology Officer at Kairos', id: 'stephane-zanoni', v: '1096796141', li: 'stephanezanoni' },
    { n: 'Paul Goode', r: 'CEO at Glucotrack, Inc.', id: 'paul-goode', v: '1158478436', li: 'paulgoodeglucotrack' }
  ];
  const loop = $('.rv-loop');
  if (loop) {
    const track = $('.rv-track', loop);
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const who = x => `<div class="rv-who"><img src="assets/img/reviews/${x.id}.webp" alt="" loading="lazy" width="44" height="44">
        <b>${esc(x.n)} <a href="https://www.linkedin.com/in/${x.li}/" target="_blank" rel="noopener" aria-label="${esc(x.n)} on LinkedIn">in</a></b>
        <span>${esc(x.r)}</span></div>`;
    const card = x => x.v
      ? `<article class="rv rv-video" data-v="${x.v}" tabindex="0" aria-label="Video review from ${esc(x.n)}, ${esc(x.r)}">
          <img class="rv-poster" src="assets/img/reviews/${x.id}-frame.webp" width="540" height="960" alt="" decoding="async">
          <span class="rv-play" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 1.5v13L14 8z"/></svg></span>
          <span class="rv-name" aria-hidden="true">${esc(x.n)}</span>
          <button type="button" class="rv-sound" aria-pressed="false" aria-label="Turn sound on">
            <svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m17 9 5 6M22 9l-5 6"/></svg>
            <svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>
          </button>
          ${who(x)}
        </article>`
      : `<article class="rv rv-quote">
          <svg viewBox="0 0 34 26" aria-hidden="true"><path d="M0 26V15.3C0 6.9 4.5 1.8 13.2 0l1.4 3.9C10 5.3 7.7 8 7.4 12.2h6.3V26H0zm19.6 0V15.3C19.6 6.9 24.1 1.8 32.8 0l1.2 3.9c-4.6 1.4-6.9 4.1-7.2 8.3h6.3V26H19.6z"/></svg>
          <p>${esc(x.q)}</p>
          ${who(x)}
        </article>`;
    const order = ['bruce-yang','mitchell-nick','simran-butalia','vlad-shlosberg','marcelo-fujimoto','lina-forcier','rob-reinhardt','annie-do','lukasz-siemaszko','nader-amiri','victoria-george','stephane-zanoni','michael-segal','paul-goode'];
    const set = order.map(id => reviews.find(r => r.id === id)).map(card).join('');
    // two identical sets → translateX(-50%) loops seamlessly; the copy is hidden from assistive tech
    track.innerHTML = `<div class="rv-set">${set}</div><div class="rv-set" aria-hidden="true">${set}</div>`;
    // the copy stays hoverable but out of the tab order
    $$('.rv-set:last-child a, .rv-set:last-child button, .rv-set:last-child [tabindex]', track).forEach(n => n.setAttribute('tabindex', '-1'));
    loop.style.setProperty('--rv-dur', `${reviews.length * 6.5}s`);
    // the strip moves on its own and can be dragged; hover/sound pauses the drift
    const setW = () => track.firstElementChild.offsetWidth;
    const speed = () => setW() / (reviews.length * 6.5);              // px per second
    // like the team orbit: the strip drifts in the last scroll direction (down = left, up = right)
    // and speeds up while the page is scrolled
    let rx = 0, last = performance.now(), drag = null, moved = 0, dir = 1, boost = 0, lastTop = null;
    const wrap = () => { const w = setW(); if (!w) return; rx = ((rx % w) - w) % w; };
    const frame = (now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const top = loop.getBoundingClientRect().top;
      if (lastTop !== null && dt > 0) {
        const v = (lastTop - top) / dt;                       // px/s, + scrolling down
        if (Math.abs(v) > 30) dir = Math.sign(v);
        const t = Math.max(-6, Math.min(6, v / 250));         // extra speed, in multiples of the base
        if (Math.abs(t) > Math.abs(boost) || Math.sign(t) !== Math.sign(boost)) boost = t;
      }
      lastTop = top;
      boost *= Math.pow(0.04, dt);
      if (!drag && !loop.classList.contains('paused') && !reduced) rx -= speed() * (dir + boost) * dt;
      wrap();
      track.style.transform = `translate3d(${rx.toFixed(2)}px,0,0)`;
      raf = rvOn ? requestAnimationFrame(frame) : 0;
    };
    // runs only while the strip is near the screen
    let raf = 0, rvOn = false;
    new IntersectionObserver(([e]) => {
      rvOn = e.isIntersecting;
      if (rvOn && !raf) { last = performance.now(); lastTop = null; raf = requestAnimationFrame(frame); }
    }, { rootMargin: '200px 0px' }).observe(loop);
    loop.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('a, .rv-sound')) return;
      drag = { x: e.clientX, rx }; moved = 0; loop.classList.add('dragging');
      loop.setPointerCapture(e.pointerId);
    });
    loop.addEventListener('pointermove', e => {
      if (!drag) return;
      moved = Math.max(moved, Math.abs(e.clientX - drag.x));
      rx = drag.rx + (e.clientX - drag.x);
    });
    const endDrag = () => { drag = null; loop.classList.remove('dragging'); };
    loop.addEventListener('pointerup', endDrag);
    loop.addEventListener('pointercancel', endDrag);
    // a drag is not a click (no sound toggle)
    loop.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);


    const vimeo = (frame, method, value) => {
      try { frame.contentWindow.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), 'https://player.vimeo.com'); } catch {}
    };
    // the iframe is sized to "cover" the 9:16 card using the poster's proportions
    const start = (el) => {
      if (el.querySelector('.rv-frame')) return;
      const img = $('.rv-poster', el);
      const ratio = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : 9 / 16;
      const w = el.clientWidth, h = el.clientHeight;
      let fw = w, fh = w / ratio;
      if (fh < h) { fh = h; fw = h * ratio; }
      const f = document.createElement('iframe');
      f.className = 'rv-frame';
      f.title = 'Video review';
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.style.width = `${Math.ceil(fw) + 2}px`;
      f.style.height = `${Math.ceil(fh) + 2}px`;
      f.src = `https://player.vimeo.com/video/${el.dataset.v}?autoplay=1&muted=1&loop=1&controls=0&title=0&byline=0&portrait=0&dnt=1&playsinline=1&autopause=0`;
      // reveal the video only once Vimeo reports it is actually playing; until then the poster stays
      f.addEventListener('load', () => { vimeo(f, 'addEventListener', 'play'); vimeo(f, 'addEventListener', 'playing'); });
      el.insertBefore(f, img.nextSibling);
    };
    window.addEventListener('message', e => {
      if (!/^https:\/\/player\.vimeo\.com$/.test(e.origin)) return;
      let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      if (!d || (d.event !== 'play' && d.event !== 'playing' && d.event !== 'timeupdate')) return;
      const f = $$('.rv-frame', track).find(x => x.contentWindow === e.source);
      if (f) f.closest('.rv').classList.add('playing');
    });

    // every video plays muted on loop while it is near the screen (iframes are created/removed on demand)
    const near = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target;
      if (e.isIntersecting) start(el);
      else if (!el.classList.contains('sound')) { const f = el.querySelector('.rv-frame'); if (f) { f.remove(); el.classList.remove('playing'); } }
    }), { root: null, rootMargin: '0px 200px 0px 200px', threshold: 0 });
    $$('.rv-video', track).forEach(el => near.observe(el));

    // hover: the strip stops and the person card pops up (CSS); click toggles sound on that video
    let hovered = 0;
    const pause = () => loop.classList.toggle('paused', hovered > 0 || !!loop.querySelector('.rv.sound'));
    // a card only counts as hovered after the mouse really moves over it:
    // while the page scrolls under a resting cursor the strip keeps running and nothing pops up
    let lastScroll = 0;
    const markScroll = () => { lastScroll = performance.now(); };
    addEventListener('scroll', markScroll, { passive: true }); addEventListener('smoothscroll', markScroll); addEventListener('wheel', markScroll, { passive: true });
    const hoverOn = (el) => { if (el.classList.contains('hov')) return; el.classList.add('hov'); hovered++; pause(); };
    const hoverOff = (el) => { if (!el.classList.contains('hov')) return; el.classList.remove('hov'); hovered = Math.max(0, hovered - 1); pause(); };
    if (hoverUI) $$('.rv', track).forEach(el => {
      el.addEventListener('mousemove', e => {
        if (!(e.movementX || e.movementY)) return;              // synthetic move caused by scrolling
        if (performance.now() - lastScroll < 250) return;        // still scrolling
        hoverOn(el);
      });
      el.addEventListener('mouseleave', () => hoverOff(el));
    });
    // scrolling away while a card is "hovered" drops the hover
    const dropHover = () => { if (performance.now() - lastScroll < 50) $$('.rv.hov', track).forEach(el => { if (!el.matches(':hover')) hoverOff(el); }); };
    addEventListener('scroll', dropHover, { passive: true });
    const setSound = (el, on) => {
      const f = el.querySelector('.rv-frame');
      el.classList.toggle('sound', on);
      const b = $('.rv-sound', el);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
      if (!f) { if (on) start(el); return; }
      vimeo(f, 'setMuted', !on);
      vimeo(f, 'setVolume', on ? 1 : 0);
      vimeo(f, 'play');
    };
    const toggle = (el) => {
      const on = !el.classList.contains('sound');
      $$('.rv.sound', track).forEach(o => o !== el && setSound(o, false));   // one voice at a time
      setSound(el, on);
      pause();
    };
    $$('.rv-video', track).forEach(el => {
      el.addEventListener('click', e => { if (e.target.closest('a')) return; e.stopPropagation(); toggle(el); });
      el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); toggle(el); } });
    });
    document.addEventListener('click', e => {
      if (e.target.closest('.rv-video')) return;
      $$('.rv.sound', track).forEach(o => setSound(o, false)); pause();
    });
  }

  /* ---------- Contact form → opens the visitor's mail app ---------- */
  const form = $('.cform');
  if (form) {
    const err = $('.form-err', form);
    /* "How did you hear about us?": "Other" opens an optional text field */
    const other = form.source_other.closest('.fld');
    form.addEventListener('change', e => { if (e.target.name === 'source') other.hidden = e.target.value !== 'Other'; });
    const sourceLine = () => {
      const src = (form.querySelector('input[name="source"]:checked') || {}).value;
      if (!src) return '';
      const more = src === 'Other' ? form.source_other.value.trim() : '';
      return `Heard about us: ${more ? `Other (${more})` : src}`;
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = form.name.value.trim(), email = form.email.value.trim();
      const okMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      form.name.setAttribute('aria-invalid', String(!name));
      form.email.setAttribute('aria-invalid', String(!okMail));
      if (!name || !okMail) {
        err.textContent = !name ? 'Please add your name.' : 'Please add a valid work email.';
        err.hidden = false;
        (!name ? form.name : form.email).focus();
        return;
      }
      err.hidden = true;
      const sit = (form.querySelector('input[name="situation"]:checked') || {}).value;
      const body = [`Name: ${name}`, `Email: ${email}`, sit ? `Situation: ${sit}` : '', sourceLine(), '', form.message.value.trim()].filter((l, i) => l || i > 3).join('\n');
      window.location.href = `mailto:hello@cieden.com?subject=${encodeURIComponent('Project details from ' + name)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* ---------- Blog subscribe → opens the visitor's mail app ---------- */
  const sform = $('.sform');
  if (sform) {
    const err = $('.form-err', sform);
    sform.addEventListener('submit', e => {
      e.preventDefault();
      const email = sform.email.value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      sform.email.setAttribute('aria-invalid', String(!ok));
      if (!ok) { err.textContent = 'Please add a valid work email.'; err.hidden = false; sform.email.focus(); return; }
      err.hidden = true;
      window.location.href = `mailto:hello@cieden.com?subject=${encodeURIComponent('Subscribe to Cieden articles')}&body=${encodeURIComponent('Please add ' + email + ' to the monthly email.')}`;
    });
  }

  /* ---------- AI in practice: elements glide between keyframes in step with the scroll ---------- */
  const ais = $('.ais');
  if (ais) {
    const stage = $('.ais-stage', ais);
    const els = $$('[data-k]', ais).map(el => ({ el, k: el.dataset.k }));
    // [x, y, scale, opacity] per keyframe (px from the scene centre)
    const H = 0, K = {
      canvas: [[-180, -25, 1, 1], [-480, -60, .75, 0], [-480, -70, .7, 0], [-480, -70, .7, 0]],
      prompt: [[-95, 120, 1, 1], [-480, 130, .75, 0], [-480, 130, .7, 0], [-480, 130, .7, 0]],
      c1: [[-230, -110, .6, 0], [60, -60, .6, 0], [60, -60, .6, H], [60, -60, .6, H]],
      c2: [[220, -90, .6, 0], [200, -40, .6, 0], [200, -40, .6, H], [200, -40, .6, H]],
      c3: [[-200, 150, .6, 0], [100, 120, .6, 0], [100, 120, .6, H], [100, 120, .6, H]],
      a: [[135, -50, .95, 1], [-210, 0, 1, 1], [-210, -20, .95, 1], [-330, 10, .82, 0]],
      b: [[192, -33, .95, 1], [0, 0, 1, 1], [0, -20, .95, 1], [0, -30, 1.1, 1]],
      c: [[248, -16, .95, 1], [210, 0, 1, 1], [210, -20, .95, 1], [330, 10, .82, 0]],
      test: [[0, 220, .9, 0], [0, 220, .9, 0], [0, 165, 1, 1], [0, 220, .9, 0]],
      ship: [[0, 250, .9, 0], [0, 250, .9, 0], [0, 250, .9, 0], [0, 175, 1, 1]],
      cd: [[40, 195, 1, 1], [-330, 160, 1, 0], [-330, 160, 1, 0], [90, 135, 1, 1]],
      ca: [[110, 72, 1, 1], [100, 80, 1, 1], [260, 90, 1, 0], [260, 90, 1, 0]],
      cu: [[180, 120, 1, 0], [180, 120, 1, 0], [60, 40, 1, 1], [140, -20, 1, 0]],
    };
    const TEXT = [0, 1, 2, 3];
    // phones: a simpler story, one picture per step, centred
    const HID = [0, 30, .6, 0];
    const KM = {
      prompt: [[0, 0, 1, 1], HID, HID, HID],
      a: [HID, [-62, -14, .86, 1], HID, HID],
      b: [HID, [0, 0, .86, 1], HID, [0, 0, 1.05, 1]],
      c: [HID, [62, 14, .86, 1], HID, HID],
      test: [HID, HID, [0, 0, 1.1, 1], HID],
    };
    const phone = window.matchMedia('(max-width: 760px)');
    const frames = (k) => phone.matches ? (KM[k] || [HID, HID, HID, HID]) : K[k];

    const n = TEXT.length;
    const ease = t => -(Math.cos(Math.PI * t) - 1) / 2;   // gentle in-out, no sharp middle
    let tick = false, cur = -1, shown = -1;
    const target = () => {
      const r = ais.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    };
    const draw = (p) => {
      const f = p * (n - 1), i = Math.min(n - 2, Math.floor(f));
      // short hold on each keyframe, then a long glide to the next
      const t = ease(Math.min(1, Math.max(0, (f - i - .15) / .7)));
      els.forEach(({ el, k }) => {
        const F = frames(k), a = F[i], b = F[i + 1];
        const v = a.map((x, m) => x + (b[m] - x) * t);
        // anything fading in grows out of a small dot
        const o = Math.max(0, Math.min(1, v[3])), g = 1 - Math.pow(1 - o, 3);
        const s = v[2] * (.04 + .96 * g);
        el.style.transform = `translate(-50%, -50%) translate(${v[0].toFixed(1)}px, ${v[1].toFixed(1)}px) scale(${s.toFixed(3)})`;
        el.style.opacity = Math.min(1, o * 2.5).toFixed(3);
      });
      const step = TEXT[Math.round(f)];
      if (step !== cur) { cur = step; stage.dataset.step = step; }
    };
    // the scene eases toward the scroll position, so one swipe carries it smoothly to the next state
    const loop = () => {
      const p = target();
      shown = shown < 0 || reduced ? p : shown + (p - shown) * (smoothOn ? 1 : .2);
      if (Math.abs(p - shown) < .0004) shown = p;
      draw(shown);
      tick = shown !== p;
      if (tick) requestAnimationFrame(loop);
    };
    const kick = () => { if (!tick) { tick = true; requestAnimationFrame(loop); } };
    addEventListener('scroll', kick, { passive: true }); addEventListener('smoothscroll', kick);
    addEventListener('resize', kick);
    loop();
  }

  /* ---------- FAQ: collapsed by default; the answer wrapper eases open and closed ---------- */
  $$('.faq details').forEach(d => {
    const sum = $('summary', d), p = $('p', d);
    const box = document.createElement('div'); box.className = 'faq-a';
    p.replaceWith(box); box.appendChild(p);
    let anim = null, opening = false;
    const run = (open) => {
      opening = open;
      const from = d.open ? box.getBoundingClientRect().height : 0;   // a closed answer still reports its height
      if (open) d.open = true;
      const to = open ? box.scrollHeight : 0;
      anim && anim.cancel();
      if (reduced) { d.open = open; return; }
      anim = box.animate([{ height: `${from}px`, opacity: open ? 0 : 1 }, { height: `${to}px`, opacity: open ? 1 : 0 }],
        { duration: open ? 520 : 380, easing: 'cubic-bezier(.4, 0, .2, 1)' });
      anim.onfinish = () => { anim = null; if (!open) d.open = false; };
    };
    sum.addEventListener('click', e => { e.preventDefault(); run(anim ? !opening : !d.open); });
  });

  /* ---------- client strip: always drifts left; drag to move it ---------- */
  const mq = $('.marquee');
  if (mq && !reduced) {
    const tracks = $$('.marquee-track', mq);
    const W = () => tracks[0].offsetWidth;
    const BASE = 40;                         // px per second
    let x = 0, v = -BASE, last = performance.now(), drag = null, hover = false, moved = false;
    const frame = (now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!drag) { const target = hover ? 0 : -BASE; v += (target - v) * Math.min(1, dt * (hover ? 6 : 2.2)); x += v * dt; }
      const w = W();
      if (w) x = ((x % w) - w) % w;
      const t = `translate3d(${x.toFixed(2)}px,0,0)`;
      tracks.forEach(tr => { tr.style.transform = t; });
      raf = mqOn ? requestAnimationFrame(frame) : 0;
    };
    // runs only while the strip is near the screen
    let raf = 0, mqOn = false;
    new IntersectionObserver(([e]) => {
      mqOn = e.isIntersecting;
      if (mqOn && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { rootMargin: '200px 0px' }).observe(mq);
    mq.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      drag = { x0: e.clientX, x, px: e.clientX, t: performance.now(), vel: 0 }; moved = false;
      mq.classList.add('dragging'); mq.setPointerCapture(e.pointerId);
    });
    mq.addEventListener('pointermove', e => {
      if (!drag) return;
      const now = performance.now(), dt = Math.max(1, now - drag.t);
      drag.vel = (e.clientX - drag.px) / dt * 1000; drag.px = e.clientX; drag.t = now;
      x = drag.x + (e.clientX - drag.x0); if (Math.abs(e.clientX - drag.x0) > 5) moved = true;
    });
    const end = () => {
      if (!drag) return;
      // a flick keeps its momentum, then eases back to the drift
      v = Math.max(-1500, Math.min(1500, drag.vel || v));
      drag = null; mq.classList.remove('dragging');
    };
    mq.addEventListener('pointerup', end); mq.addEventListener('pointercancel', end);
    // a drag is not a click on a logo
    mq.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
    // logos: the strip stops under the pointer and a card with the client's result floats below the logo
    const pop = document.createElement('div'); pop.className = 'lg-pop'; pop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pop);
    let cur = null;
    const place = () => {
      if (!cur) return;
      const r = cur.getBoundingClientRect(); pop.style.left = `${r.left + r.width / 2}px`; pop.style.top = `${r.bottom + 10}px`;
      if (pop.classList.contains('on')) requestAnimationFrame(place);
    };
    const show = (a) => {
      const tip = a.querySelector('.lg-tip'); if (!tip) return;
      cur = a; pop.innerHTML = tip.innerHTML; pop.classList.add('on'); place();
    };
    const hide = () => { cur = null; pop.classList.remove('on'); };
    mq.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; hover = true; const a = e.target.closest('.lg'); if (a && a !== cur) show(a); else if (!a) hide(); });
    mq.addEventListener('pointerleave', () => { hover = false; hide(); });
    mq.addEventListener('focusin', e => { const a = e.target.closest('.lg'); if (a) { hover = true; show(a); } });
    mq.addEventListener('focusout', () => { hover = false; hide(); });
    addEventListener('scroll', () => { if (cur && !mq.matches(':hover')) hide(); }, { passive: true });
  }

  /* ---------- CSS loops pause while their section is off screen ---------- */
  const offIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('anim-off', !e.isIntersecting)), { rootMargin: '200px 0px' });
  $$('#main > *, .ftr').forEach(el => offIO.observe(el));

  /* ---------- Dot Button: every button gets a dot that grows into a fill on hover ---------- */
  $$('.btn').forEach(b => {
    if (!b.querySelector(':scope > .dot')) b.insertAdjacentHTML('beforeend', '<span class="dot" aria-hidden="true"></span>');
  });

  /* ---------- Selected work: hovering a project shows its preview ---------- */
  const pjRows = $$('.pj-row'), pjCards = $$('.pj-card');
  if (pjRows.length) {
    const pjSet = (i) => { pjRows.forEach((r, n) => r.classList.toggle('on', n === i)); pjCards.forEach((c, n) => c.classList.toggle('on', n === i)); };
    pjRows.forEach((r, i) => { if (hoverUI) r.addEventListener('mouseenter', () => pjSet(i)); r.addEventListener('focus', () => pjSet(i)); });
    const pjBox = $('.pj'), pjList = $('.pj-list');
    if (hoverUI) {
      pjList.addEventListener('mouseenter', () => pjBox.classList.add('hov'));
      pjList.addEventListener('mouseleave', () => pjBox.classList.remove('hov'));
    }
    pjList.addEventListener('focusin', () => pjBox.classList.add('hov'));
    pjList.addEventListener('focusout', () => pjBox.classList.remove('hov'));
  }

  /* ---------- reveal on scroll + stat counters ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    const targets = $$('main > section:not(.hero) .wrap > *, .wk, .phase, .stat');
    targets.forEach(el => el.classList.add('rv-in'));
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('seen');
      io.unobserve(en.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(el => io.observe(el));

    // numbers start at 0 and count up only once they are fully on screen (after the row has faded in)
    const counters = $$('[data-count]');
    counters.forEach(el => { el.textContent = '0+'; });
    const cio = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const el = en.target, end = +el.dataset.count, d = 1800;
      setTimeout(() => {
        const t0 = performance.now();
        const tick = now => {
          const p = Math.min(1, (now - t0) / d), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
          el.textContent = v + '+';
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, 350);
    }), { threshold: 1, rootMargin: '0px 0px -12% 0px' });
    counters.forEach(el => cio.observe(el));
  }

  /* ---------- with ScrollSmoother, pinned scenes use ScrollTrigger pins (CSS sticky can't work inside it) ---------- */
  if (smoother) {
    const scenes = [];   // pinned scenes; each has 3 steps between 4 states
    const aisEl = $('.ais');
    if (aisEl) scenes.push(ScrollTrigger.create({ trigger: aisEl, start: 'top top', end: 'bottom bottom', pin: '.ais-stage', pinSpacing: false }));
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      if (!$('#how .hwx')) return;
      const st = ScrollTrigger.create({ trigger: '#how .hwx', start: 'top top', endTrigger: '#how', end: 'bottom bottom', pin: true, pinSpacing: false });
      // no snapping here: the cards simply move with the page, at the same speed as the rest of the site
    });
    mm.add('(min-width: 901px)', () => {
      // projects: the cards stack under the navbar; each stays pinned until the stack ends (what CSS sticky does without ScrollSmoother)
      const stack = $('#work .stk-stack'), cards = stack ? [...stack.querySelectorAll('.stk-card')] : [];
      if (cards.length < 2) return;
      // read the offsets from the CSS (--top, --step) so the pin matches the sticky fallback exactly
      const probe = document.createElement('i');
      probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;height:var(--top);width:var(--step)';
      stack.appendChild(probe);
      const top = i => probe.offsetHeight + i * probe.offsetWidth;
      cards.slice(0, -1).forEach((c, i) => ScrollTrigger.create({
        trigger: c, start: () => `top top+=${top(i)}`, endTrigger: stack, end: () => `bottom top+=${top(i) + c.offsetHeight}`,
        pin: true, pinSpacing: false, invalidateOnRefresh: true
      }));
      return () => probe.remove();
    });
    mm.add('(min-width: 901px)', () => {
      // case pages, Results and metrics: the 1st and 3rd columns trail the others and catch up as the grid scrolls into place.
      // Driven by where the grid is on screen (not by fixed scroll offsets), so late-loading images above it cannot throw it off.
      const grid = $('.rm-grid'), lag = grid ? [...grid.querySelectorAll('.rm-lag')] : [];
      if (!lag.length) return;
      const setY = gsap.quickSetter(lag, 'y', 'px');
      let near = false;
      const update = () => {
        if (!near) return;
        const vh = innerHeight, p = Math.min(1, Math.max(0, (vh - grid.getBoundingClientRect().top) / (vh - 72)));
        setY(90 * (1 - p));
      };
      const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; }, { rootMargin: '0px 0px 120px 0px' });
      io.observe(grid);
      gsap.ticker.add(update);
      return () => { gsap.ticker.remove(update); io.disconnect(); gsap.set(lag, { clearProps: 'transform' }); };
    });
    addEventListener('load', () => ScrollTrigger.refresh());

    // one swipe = one step: when a scroll inside a pinned scene settles, glide on to the next state in that direction
    let lastY = scrollY, dir = 1, endTimer = 0, snapping = false;
    addEventListener('scroll', () => {
      const y = scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
      if (snapping) return;
      clearTimeout(endTimer);
      endTimer = setTimeout(() => {
        const sc = scenes.find(s => y > s.start + 2 && y < s.end - 2);
        if (!sc) return;
        const step = (sc.end - sc.start) / 3, k = (y - sc.start) / step;
        const target = sc.start + step * (dir > 0 ? Math.ceil(k - .02) : Math.floor(k + .02));
        snapping = true;
        smoother.scrollTo(target, true);
        setTimeout(() => { snapping = false; lastY = scrollY; }, 700);
      }, 120);
    }, { passive: true });
  }
})();
