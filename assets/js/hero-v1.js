// Preview hero v1: two apple branches with leaves, drawn in grey and white code at the screen edges.
// A soft flashlight follows the cursor and reveals faint code.
// On scroll the next section slides over the pinned hero and the branches curl in.
// Phones get one still frame: no scroll curl, no wind; the hero is pinned with CSS sticky.
// The drawing lives in hero-v1-art.js and runs in a worker where the browser supports OffscreenCanvas,
// so the page's main thread stays free for scrolling. This file measures the page and passes events on.
(() => {
  const hero = document.querySelector('.hv1'); if (!hero) return;
  const cv = hero.querySelector('.hv-art');
  const copy = hero.querySelector('.hv-copy'), mouse = hero.querySelector('.hv-mouse');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches, still = reduced || mobile;
  // phones with few cores or little memory draw the canvas at a lower resolution
  const lite = mobile && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4);
  const ART = 'assets/js/hero-v1-art.js';

  let send;
  if (cv.transferControlToOffscreen && window.Worker && window.OffscreenCanvas) {
    const off = cv.transferControlToOffscreen(), worker = new Worker(ART);
    worker.postMessage(['init', off, { still, reduced }], [off]);
    send = (...m) => worker.postMessage(m);
  } else {
    // older browsers: the same drawing code on the page, called directly once it has loaded
    const queue = []; send = (...m) => queue.push(m);
    const s = document.createElement('script'); s.src = ART;
    s.onload = () => { const art = window.heroArt(cv, { still, reduced }); send = (name, ...a) => art[name](...a); queue.forEach(m => send(...m)); };
    document.head.appendChild(s);
  }

  let p = 0;
  const size = () => {
    const r = hero.getBoundingClientRect(), c = copy.getBoundingClientRect();
    send('size', r.width, r.height, Math.min(devicePixelRatio || 1, lite ? 1.5 : 2));
    // the text box without the scroll transform from setP (it moves up 60px and shrinks 6% at full progress)
    const k = 1 - p * .06, w = c.width / k, h = c.height / k;
    send('copy', { x: c.left + c.width / 2 - r.left - w / 2, y: c.top + c.height / 2 - r.top + p * 60 - h / 2, w, h });
  };
  size();
  addEventListener('resize', size);
  addEventListener('load', size);
  if (document.fonts) document.fonts.ready.then(size);
  new IntersectionObserver(([e]) => send('visible', e.isIntersecting)).observe(hero);
  if (!still) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect(); send('pointer', e.clientX - r.left, e.clientY - r.top);
    });
    hero.addEventListener('pointerleave', () => send('leave'));
  }

  // pin the hero; the next section slides over it
  const setP = (v) => {
    p = v; send('progress', v);
    copy.style.transform = `translateY(${-v * 60}px) scale(${1 - v * .06})`; copy.style.opacity = String(1 - v * 1.1);
    mouse.style.opacity = String(Math.max(0, 1 - v * 5));
  };
  const init = () => {
    if (!window.ScrollTrigger || mobile) return;
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', pin: true, pinSpacing: false, scrub: true, onUpdate: s => setP(s.progress) });
  };
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
