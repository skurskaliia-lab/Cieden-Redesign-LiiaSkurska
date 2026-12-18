// Self-contained so the existing offscreen worker and main-thread fallback share one renderer.
const heroArtCode = () => {
  const heroArt = (cv, { still, fps, purple, orange }) => {
    const ctx = cv.getContext('2d');
    const schedule = typeof requestAnimationFrame === 'function'
      ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 1000 / fps);
    let width = 0, height = 0, pitch = 0, box, progress = 0, visible = true;
    let pending = false, previous = 0, time = 0;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, target: 0 };
    const clamp = x => Math.max(0, Math.min(1, x));
    const smooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };

    // Cache antialiased dots of different ink densities instead of tracing thousands of arcs per frame.
    const atlas = typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
    const levels = 64, shades = 48;
    let tile;
    function buildDots(dpr) {
      tile = Math.ceil(pitch * 1.6 * dpr);
      atlas.width = tile * levels;
      atlas.height = tile * shades;
      const pen = atlas.getContext('2d');
      for (let shade = 0; shade < shades; shade++) {
        const f = shade / (shades - 1);
        // Keep the transition through magenta and coral saturated.
        const hue = purple.map((c, i) => c + (orange[i] - c) * f + [64, -18, 8][i] * Math.sin(Math.PI * f));
        for (let i = 1; i < levels; i++) {
          const density = i / (levels - 1);
          const light = .16 * smooth((density - .76) / .24);
          const rgb = hue.map(c => Math.round(Math.min(255, c + (255 - c) * light)));
          pen.fillStyle = 'rgba(' + rgb.join(',') + ',' + (.24 + .76 * smooth(density / .62)) + ')';
          pen.beginPath();
          pen.arc(tile * (i + .5), tile * (shade + .5), pitch * dpr * .56 * density, 0, 2 * Math.PI);
          pen.fill();
        }
      }
    }

    function draw(dt) {
      time += dt * .22;
      const follow = 1 - Math.exp(-dt * 8);
      mouse.x += (mouse.tx - mouse.x) * follow;
      mouse.y += (mouse.ty - mouse.y) * follow;
      mouse.strength += (mouse.target - mouse.strength) * (1 - Math.exp(-dt * (mouse.target ? 6 : 3.8)));
      ctx.clearRect(0, 0, width, height);
      const scale = Math.max(height, width * .54);
      const radius = Math.max(115, Math.min(320, scale * .32));
      // Bounded lag gives the folds a little inertia even on fast pointer moves.
      const dragX = Math.tanh((mouse.tx - mouse.x) / radius);
      const dragY = Math.tanh((mouse.ty - mouse.y) / radius);
      const size = tile / (cv.width / width);
      const middle = box ? box.y + box.h / 2 - progress * 60 : height / 2;
      const half = box ? box.h / 2 : height * .32;
      const t = time + progress * 1.5;
      for (let row = 0, y = 0; y < height + pitch; row++, y += pitch) {
        const v = (y - height * .5) / scale;
        const top = smooth(y / Math.min(180, height * .24));
        const textY = smooth((half + height * .08 - Math.abs(y - middle)) / (height * .22));
        const dy = (y - mouse.y) / radius;
        for (let x = (row % 2 - 1) * pitch * .5; x < width + pitch; x += pitch) {
          const u = (x - width * .5) / scale;
          const dx = (x - mouse.x) / radius;
          const influence = mouse.strength * smooth(1 - dx * dx - dy * dy);
          // Warp the ink field, keeping the printing screen fixed as the folds move through it.
          const a = u + .19 * Math.sin(5 * v + 1.8 * u + t) + .07 * Math.cos(7 * u - 3 * v - t);
          const b = v + .22 * Math.cos(3.9 * a - t * .8) + .09 * Math.sin(6 * a + 4 * v + t);
          const fold = 8 * b + 3 * a + 1.8 * Math.sin(4 * a - 3 * b + t) + .7 * Math.cos(8 * b + t);
          // Bend the pattern only. Keep the palette, ink range and text mask independent of the pointer.
          const bend = influence * (.45 * dy - .32 * dx - .38 * dragY - .24 * dragX);
          const wave = .5 + .5 * Math.sin(fold + bend);
          const vein = .5 + .5 * Math.cos(3 * (fold + bend) + 2 * a - t);
          const side = Math.abs(x / width - .5) * 2;
          const edge = smooth((side - .28) / .55);
          const contrast = width < 900 ? .42 : .95;
          const mask = top * (1 - .84 * textY * (1 - edge * contrast));
          const ink = (.12 + .64 * wave + .19 * vein * wave) * (.72 + .28 * edge);
          const level = Math.round((levels - 1) * clamp(mask * ink));
          if (level < 4) continue;
          const warmth = .52 * x / width + .48 * y / height + .14 * Math.sin(fold * .55 + t);
          const shade = Math.round((shades - 1) * smooth((warmth - .30) / .51));
          ctx.drawImage(atlas, level * tile, shade * tile, tile, tile, x - size / 2, y - size / 2, size, size);
        }
      }
    }

    function tick(now) {
      pending = false;
      if (!visible || !width || progress >= 1) return;
      if (now - previous >= 1000 / fps - 1 || !previous) {
        draw(previous ? Math.min(.08, (now - previous) / 1000) : 0);
        previous = now;
      }
      if (!still) kick();
    }
    function kick() {
      if (!pending && visible && width && progress < 1) { pending = true; schedule(tick); }
    }
    return {
      size(w, h, dpr) {
        if (!w || !h) return;
        width = w; height = h;
        pitch = Math.max(4, Math.sqrt(w * h / 26000));
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildDots(dpr);
        draw(0); kick();
      },
      copy(bounds) { box = bounds; },
      visible(value) { visible = value; previous = 0; kick(); },
      progress(value) { progress = value; if (!still) kick(); },
      pointer(x, y) {
        if (mouse.strength < .01) { mouse.x = x; mouse.y = y; }
        mouse.tx = x; mouse.ty = y; mouse.target = 1; kick();
      },
      leave() { mouse.target = 0; kick(); }
    };
  };

  if (typeof window === 'undefined') {
    let art;
    onmessage = ({ data: [name, ...args] }) => { if (name === 'init') art = heroArt(...args); else art[name](...args); };
  }
  return heroArt;
};

(() => {
  const hero = document.querySelector('.hv1'); if (!hero) return;
  const cv = hero.querySelector('.hv-art');
  const copy = hero.querySelector('.hv-copy'), mouse = hero.querySelector('.hv-mouse');
  const reduced = document.documentElement.dataset.perf === 'lite' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches;
  // phones with few cores or little memory draw the canvas at a lower resolution and frame rate
  const lite = mobile && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4);
  const canWorker = !!(cv.transferControlToOffscreen && window.Worker && window.OffscreenCanvas);
  // phones animate only when the drawing runs in a worker, so scrolling never waits for it
  const still = reduced || (mobile && !canWorker);
  const styles = getComputedStyle(hero);
  function color(token, fallback) {
    const hex = styles.getPropertyValue(token).trim();
    return (/^#[0-9a-f]{6}$/i.test(hex) ? hex : fallback).slice(1).match(/../g).map(c => parseInt(c, 16));
  }
  const opts = { still, purple: color('--c-purple', '#651fff'), orange: color('--c-orange', '#ff9102'), fps: lite ? 20 : 30 };

  let send;
  if (canWorker) {
    const worker = new Worker(URL.createObjectURL(new Blob([`(${heroArtCode})()`], { type: 'text/javascript' })));
    const off = cv.transferControlToOffscreen();
    worker.postMessage(['init', off, opts], [off]);
    send = (...m) => worker.postMessage(m);
  } else {
    // older browsers: the same drawing code on the page
    const art = heroArtCode()(cv, opts); send = (name, ...a) => art[name](...a);
  }

  // pin the hero; the next section slides over it
  let p = 0, coverAt = Infinity, heroH = 1;
  const setP = (v) => {
    p = v; send('progress', v);
    copy.style.transform = `translateY(${-v * 60}px) scale(${1 - v * .06})`; copy.style.opacity = String(1 - v * 1.1);
    mouse.style.opacity = String(Math.max(0, 1 - v * 5));
  };
  // phones: 0 while the next section is below the screen, 1 once it reaches the top and covers the sticky hero
  const onScroll = () => { const v = Math.min(1, Math.max(0, 1 - (coverAt - scrollY) / heroH)); if (v !== p) setP(v); };
  const size = () => {
    const r = hero.getBoundingClientRect(), c = copy.getBoundingClientRect(), next = hero.nextElementSibling;
    if (mobile && next) { heroH = r.height || 1; coverAt = next.getBoundingClientRect().top + scrollY; if (!still) onScroll(); }
    // the text box without the scroll transform from setP (it moves up 60px and shrinks 6% at full progress);
    // sent before the size, which draws the first frame
    const k = 1 - p * .06, w = c.width / k, h = c.height / k;
    send('copy', { x: c.left + c.width / 2 - r.left - w / 2, y: c.top + c.height / 2 - r.top + p * 60 - h / 2, w, h });
    send('size', r.width, r.height, Math.min(devicePixelRatio || 1, lite ? 1.5 : 2));
  };
  size();
  addEventListener('resize', size);
  addEventListener('DOMContentLoaded', size);
  addEventListener('load', size);
  if (document.fonts) document.fonts.ready.then(size);
  new IntersectionObserver(([e]) => send('visible', e.isIntersecting)).observe(hero);
  if (mobile && !still) addEventListener('scroll', onScroll, { passive: true });
  if (!still) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' && !e.isPrimary) return;
      const r = hero.getBoundingClientRect(); send('pointer', e.clientX - r.left, e.clientY - r.top);
    });
    hero.addEventListener('pointerleave', () => send('leave'));
    hero.addEventListener('pointercancel', () => send('leave'));
  }

  const init = () => {
    if (!window.ScrollTrigger || mobile) return;
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', pin: true, pinSpacing: false, scrub: true, onUpdate: s => setP(s.progress) });
  };
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
