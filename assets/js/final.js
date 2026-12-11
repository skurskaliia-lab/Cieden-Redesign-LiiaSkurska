// FINAL — editorial motion: loader, masked word reveals, curtain reveals, hairline draws,
// parallax on project images, magnetic buttons, section indicator.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- loader: counts 000 → 100 while the page settles, then lifts ---------- */
  const loader = $('.q-loader');
  if (loader && !reduced) {
    const n = $('.q-loader-n', loader);
    const t0 = performance.now(); let loaded = document.readyState === 'complete', done = false;
    addEventListener('load', () => { loaded = true; });
    const min = 1300, max = 3200;
    const tick = (now) => {
      const el = now - t0;
      let p = Math.min(1, el / min);
      if (!loaded && el < max) p = Math.min(p, .9);
      const v = Math.round((1 - Math.pow(1 - p, 3)) * 100);
      n.textContent = String(v).padStart(3, '0');
      loader.style.setProperty('--p', v / 100);
      if (v >= 100 && !done) {
        done = true;
        setTimeout(() => { loader.classList.add('out'); document.documentElement.classList.add('q-ready'); }, 180);
        setTimeout(() => loader.remove(), 1400);
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  } else if (loader) { loader.remove(); document.documentElement.classList.add('q-ready'); }

  /* ---------- split headings into masked words ---------- */
  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'q-w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.append(s); frag.append(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    };
    el.setAttribute('aria-label', el.textContent.trim());
    walk(el);
    $$('.q-w', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
    el.classList.add('q-split');
  };

  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('q-in'); io.unobserve(en.target);
  }), { rootMargin: '0px 0px -10% 0px' });

  if (!reduced) {
    $$('.hero h1, main .h2, .stat h3, .hb-ch-q').forEach(splitWords);
    // the hero headline waits for the loader
    const heroH = $('.hero h1');
    const goHero = () => setTimeout(() => heroH && heroH.classList.add('q-in'), 350);
    if (document.documentElement.classList.contains('q-ready')) goHero();
    else new MutationObserver((_, mo) => { if (document.documentElement.classList.contains('q-ready')) { mo.disconnect(); goHero(); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    $$('main .q-split').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

    $$('.hb-eyebrow').forEach(el => io.observe(el));
    $$('.hb-pl-img, .ip-shot, .wb-cards').forEach(el => { el.classList.add('q-reveal'); io.observe(el); });
  } else {
    $$('.hb-eyebrow').forEach(el => el.classList.add('q-in'));
  }

  /* ---------- parallax inside project images (scrubbed with scroll) ---------- */
  const startScroll = () => {
    if (reduced || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    $$('.hb-pl-img img').forEach(img => {
      gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, {
        yPercent: 6, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    // big stat numbers drift slightly slower than the page
    $$('.hb-why-grid .stat-n').forEach((el, k) => {
      gsap.fromTo(el, { y: 40 + k * 12 }, { y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 45%', scrub: true } });
    });
  };
  addEventListener('load', () => setTimeout(startScroll, 50));

  /* ---------- magnetic buttons ---------- */
  if (!reduced && !matchMedia('(max-width: 900px)').matches) {
    $$('.btn, .ip-case-go i').forEach(b => {
      b.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .18, y = (e.clientY - r.top - r.height / 2) * .28;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener('pointerleave', () => {
        b.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1), color .5s';
        b.style.transform = '';
        setTimeout(() => { b.style.transition = ''; }, 700);
      });
    });
  }

  /* ---------- section indicator: [index] name ——— progress ---------- */
  const ind = $('.q-index');
  if (ind) {
    const secs = $$('main > section').filter(s => s.querySelector('.hb-eyebrow:not(.ip-case-tag)'));
    const names = secs.map(s => s.querySelector('.hb-eyebrow:not(.ip-case-tag)').textContent.trim());
    const nEl = $('.q-index-n', ind), tEl = $('.q-index-t', ind), pEl = $('.q-index-p i', ind);
    let cur = -2;
    const update = () => {
      const mid = innerHeight * .45;
      let idx = -1;
      secs.forEach((s, k) => { if (s.getBoundingClientRect().top < mid) idx = k; });
      const hero = $('.hero'), contact = $('#contact');
      const inDark = hero.getBoundingClientRect().bottom > mid || contact.getBoundingClientRect().top < innerHeight * .7;
      ind.classList.toggle('hide', idx < 0 || inDark);
      if (idx >= 0) {
        const r = secs[idx].getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
        pEl.style.setProperty('--p', p.toFixed(3));
      }
      if (idx !== cur && idx >= 0) {
        cur = idx;
        nEl.textContent = `[${String(idx + 1).padStart(2, '0')}/${String(secs.length).padStart(2, '0')}]`;
        tEl.innerHTML = `<span>${names[idx]}</span>`;
      }
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('smoothscroll', update);
    addEventListener('resize', update);
    update();
  }
})();
