// inner pages: reveal, listing filters, table of contents, pricing calculator, matrix levels
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- reveal ---------- */
  const rev = $$('[data-q]');
  if (reduced || !('IntersectionObserver' in window)) rev.forEach(el => el.classList.add('q-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('q-in'); io.unobserve(en.target); } }), { threshold: .08, rootMargin: '0px 0px -4% 0px' });
    rev.forEach(el => io.observe(el));
  }
  const refresh = () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); };

  /* ---------- listing filters ---------- */
  $$('[data-filter]').forEach(bar => {
    const grid = document.getElementById(bar.dataset.filter);
    if (!grid) return;
    const items = $$('.pg-item', grid);
    const hasTag = (it, f) => f === 'all' || (it.dataset.tags || '').split(',').includes(f);
    $$('button', bar).forEach(b => {
      const n = document.createElement('span');
      n.className = 'pg-count';
      n.textContent = items.filter(it => hasTag(it, b.dataset.f)).length;
      b.appendChild(n);
    });
    $$('button', bar).forEach(b => b.addEventListener('click', () => {
      const f = b.dataset.f;
      $$('button', bar).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      items.forEach(it => {
        it.hidden = !hasTag(it, f);
        if (!it.hidden) it.classList.add('q-in');
      });
      refresh();
    }));
  });

  /* ---------- table of contents ---------- */
  const toc = $('.pg-toc');
  if (toc) {
    const links = $$('a', toc);
    const heads = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
    links.forEach(a => a.addEventListener('click', e => {
      const t = document.getElementById(a.hash.slice(1));
      if (!t) return;
      e.preventDefault();
      const sm = window.ScrollSmoother && ScrollSmoother.get();
      if (sm) sm.scrollTo(t, true, 'top 110px'); else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }));
    const spy = () => {
      let on = heads[0];
      heads.forEach(h => { if (h.getBoundingClientRect().top < 160) on = h; });
      links.forEach(a => a.classList.toggle('on', !!on && a.hash === '#' + on.id));
    };
    addEventListener('scroll', spy, { passive: true });
    spy();

    /* keep the list in view while reading: pinned under the navbar until the article ends.
       ScrollSmoother transforms the content, so CSS sticky can't work here; ScrollTrigger pins instead. */
    const TOP = 120;
    const art = toc.closest('.pg-art');
    if (window.gsap && window.ScrollTrigger && art) {
      gsap.matchMedia().add('(min-width: 901px)', () => {
        if (toc.offsetHeight > innerHeight - TOP - 40) return;
        const st = ScrollTrigger.create({
          trigger: toc, pin: true, pinSpacing: false, start: `top ${TOP}px`,
          endTrigger: art, end: () => `bottom ${TOP + toc.offsetHeight}px`, invalidateOnRefresh: true,
        });
        return () => st.kill();
      });
      addEventListener('load', refresh);
    }
  }

  /* ---------- pricing calculator ---------- */
  const calc = $('.calc');
  if (calc) {
    const out = $('.calc-out', calc);
    const money = n => '$' + (Math.round(n / 500) * 500).toLocaleString('en-US');
    const pick = name => $('input[name="' + name + '"]:checked', calc);
    const run = () => {
      const d = name => (pick(name) || {}).dataset || {};
      const type = d('type'), size = d('size'), stage = d('stage'), speed = d('speed');
      const extras = $$('input[name="extra"]:checked', calc);
      const weeks = (+type.w || 8) * (+size.k || 1) * (+stage.k || 1);
      const perWeek = 4200 * (+speed.k || 1);            // blended cost of the team per week
      const add = extras.reduce((s, e) => s + (+e.dataset.c || 0), 0);
      const lo = weeks * perWeek * .85 + add, hi = weeks * perWeek * 1.2 + add;
      const pace = +speed.t || 1;
      $('[data-o="range"]', out).textContent = money(lo) + ' – ' + money(hi);
      $('[data-o="weeks"]', out).textContent = Math.max(2, Math.round(weeks * .85 / pace)) + '–' + Math.max(3, Math.round(weeks * 1.15 / pace)) + ' weeks';
      $('[data-o="team"]', out).textContent = speed.team || '2–3 people';
      $('[data-o="model"]', out).textContent = weeks / pace > 20 ? 'Team extension' : 'Project-based';
      const mail = $('[data-o="mail"]', out);
      if (mail) {
        const chosen = ['type', 'size', 'stage', 'speed'].map(n => (pick(n) || {}).value).filter(Boolean).concat(extras.map(e => e.value)).join(', ');
        const body = 'Hi Cieden,\n\nMy project: ' + chosen + '.\nCalculator estimate: ' + money(lo) + ' – ' + money(hi) + '.\n\nCould we talk about it?';
        mail.href = 'mailto:hello@cieden.com?subject=' + encodeURIComponent('Project estimate') + '&body=' + encodeURIComponent(body);
      }
    };
    calc.addEventListener('change', run);
    run();

    // the estimate stays in view while the options are picked (desktop, side-by-side layout)
    const gap = () => {
      const cs = getComputedStyle(document.documentElement);
      return (parseFloat(cs.getPropertyValue('--pill-top')) || 10) + (parseFloat(cs.getPropertyValue('--pill-h')) || 60) + 20;
    };
    // follows the smoothed scroll frame by frame, so the gap under the navbar never drifts
    const wide = matchMedia('(min-width: 901px)');
    let raf = 0;
    const place = () => {
      raf = 0;
      if (!wide.matches) { out.style.top = ''; return; }
      const c = calc.getBoundingClientRect();
      const y = Math.max(0, Math.min(gap() - c.top, c.height - out.offsetHeight));
      out.style.top = y.toFixed(1) + 'px';
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(place); };
    out.style.position = 'relative';
    addEventListener('scroll', kick, { passive: true });
    addEventListener('smoothscroll', place);
    addEventListener('resize', kick);
    wide.addEventListener('change', kick);
    calc.addEventListener('change', kick);
    place();
  }

  /* ---------- skills matrix: show expectations for one level ---------- */
  $$('[data-mx]').forEach(bar => {
    const tbl = document.getElementById(bar.dataset.mx);
    if (!tbl) return;
    $$('button', bar).forEach(b => b.addEventListener('click', () => {
      $$('button', bar).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      tbl.dataset.lvl = b.dataset.l;
    }));
  });

  /* ---------- handbook / newsletter forms: static site, so open a mail draft ---------- */
  $$('.pg-sub').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const em = $('input[type=email]', f);
    if (!em.value || !em.checkValidity()) { em.focus(); if (em.reportValidity) em.reportValidity(); return; }
    location.href = 'mailto:hello@cieden.com?subject=' + encodeURIComponent(f.dataset.subject || 'Subscribe') + '&body=' + encodeURIComponent('Please send it to ' + em.value);
  }));
})();
