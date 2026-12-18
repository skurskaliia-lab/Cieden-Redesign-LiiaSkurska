// Self-contained so the existing offscreen worker and main-thread fallback share one renderer.
const heroArtCode = () => {
  const heroArt = (cv, { still, fps, purple }) => {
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
    const levels = 64;
    let tile;
    function buildDots(dpr) {
      tile = Math.ceil(pitch * 1.6 * dpr);
      atlas.width = tile * levels;
      atlas.height = tile;
      const pen = atlas.getContext('2d');
      for (let i = 1; i < levels; i++) {
        const density = i / (levels - 1);
        const light = .24 * smooth((density - .58) / .42);
        const rgb = purple.map(c => Math.round(c + (255 - c) * light));
        pen.fillStyle = 'rgba(' + rgb.join(',') + ',' + (.55 + .45 * smooth(density / .55)) + ')';
        pen.beginPath();
        pen.arc(tile * (i + .5), tile / 2, pitch * dpr * .51 * density, 0, 2 * Math.PI);
        pen.fill();
      }
    }

    // The print grid stays fixed. Sample the moving branches between pixels
    // so the leaf edges change density continuously even at low speeds.
    let texture, stride;
    function tone(u, v) {
      if (u < 0 || u >= 1 || v < 0 || v >= 1) return 0;
      const x = u * (stride - 1), y = v * (stride - 1);
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy, i = iy * stride + ix;
      const a = texture[i] * (1 - fx) + texture[i + 1] * fx;
      const b = texture[i + stride] * (1 - fx) + texture[i + stride + 1] * fx;
      return (a * (1 - fy) + b * fy) / 255;
    }

    function draw(dt) {
      if (!width) return;
      time += dt * .22;
      const follow = 1 - Math.exp(-dt * 11);
      mouse.x += (mouse.tx - mouse.x) * follow;
      mouse.y += (mouse.ty - mouse.y) * follow;
      mouse.strength += (mouse.target - mouse.strength) * follow;
      ctx.clearRect(0, 0, width, height);
      const scale = Math.max(height, width * .54);
      const radius = Math.max(95, Math.min(245, scale * .24));
      const size = tile / (cv.width / width);
      const middle = box ? box.y + box.h / 2 - progress * 60 : height / 2;
      const half = box ? box.h / 2 : height * .32;
      const t = time + progress * 1.5;
      const phone = width < 760;
      const span = Math.min(width * (phone ? .96 : .69), height * (phone ? .45 : 1.12));
      const spacing = pitch * .866;
      for (let row = 0, y = 0; y < height + pitch; row++, y += spacing) {
        const dy = (y - mouse.y) / radius;
        const top = smooth(y / Math.min(140, height * .18));
        const textY = smooth((half + height * .06 - Math.abs(y - middle)) / (height * .2));
        const fy = (y - height * .5) / scale;
        for (let x = (row % 2) * pitch * .5; x < width + pitch; x += pitch) {
          const dx = (x - mouse.x) / radius;
          const bloom = mouse.strength * smooth(1 - dx * dx - dy * dy);
          const edge = smooth((Math.abs(x / width - .5) * 2 - .29) / .32);
          const right = phone ? y >= height / 2 : x >= width / 2;
          const reach = (right ? width - x : x) / span;
          const start = phone ? (right ? height - span * .91 : height * .05) : height * .53 - span * .45;
          const v = (y - start) / span;
          let density = 0;
          if (texture && reach <= .55 && v >= 0 && v <= .9) {
            const wind = 2.8 * t + v * 3 + (right ? 2 : 0);
            const u = (right ? 1 - reach : reach) + reach * .009 * Math.sin(wind);
            const drift = v + reach * .019 * Math.cos(wind + reach * 3);
            // Follow the black gap between the two boughs in the source.
            const luminance = (u > (drift < .42 ? .54 : .45)) === right ? tone(u, drift) : 0;
            if (luminance >= .018) {
              const fold = 9 * drift + u * 4 + 1.7 * Math.sin(6*u - 4*drift + t);
              const flow = Math.sin(fold + 1.3 * Math.cos(5*drift + t) - t * 2 + bloom);
              const ink = Math.sqrt(luminance);
              density = (ink * .94 + ink * (1 - ink) * (.55 * flow + .46 * bloom + .16))
                * (1 - textY * (.85 - edge * (phone ? .36 : .85)));
            }
          }
          // Use the same dot screen in the negative space, never overprint the fruit.
          if (!density) {
            const fx = (x - width * .5) / scale;
            const a = fx + .17 * Math.sin(5 * fy + 2 * fx + t) + .06 * Math.cos(7 * fx - 3 * fy - t);
            const b = fy + .19 * Math.cos(4 * a - t) + .09 * Math.sin(6 * a + 4 * fy + t);
            const fold = 10 * b + 3 * a + 1.8 * Math.sin(4 * a - 3 * b + t) + .7 * Math.cos(8 * b + t);
            const wave = .5 + .5 * Math.sin(fold + .85 * bloom);
            const ripple = .5 + .5 * Math.cos(3 * fold + 2 * a - t);
            const strength = 1 - textY * (.63 - .38 * edge);
            density = strength * (.06 + wave * wave * (.4 + .13 * ripple) + .14 * bloom);
          }
          const level = Math.round((levels - 1) * clamp(top * density));
          if (level < 6) continue;
          ctx.drawImage(atlas, level * tile, 0, tile, tile, x - size / 2, y - size / 2, size, size);
        }
      }
    }

    function tick(now) {
      pending = false;
      if (!texture || !visible || !width || progress >= 1) return;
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
      texture(data, side) {
        texture = data; stride = side;
        draw(0); kick();
      },
      size(w, h, dpr) {
        if (!w || !h) return;
        width = w; height = h;
        pitch = Math.max(2.6, Math.min(w / 240, Math.sqrt(w * h / 52000)));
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
  const accent = getComputedStyle(hero).getPropertyValue('--c-purple').trim();
  const purple = (accent.match(/^#[0-9a-f]{6}$/i) ? accent : '#651fff').slice(1).match(/../g).map(c => parseInt(c, 16));
  const opts = { still, purple, fps: lite ? 20 : 30 };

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
  // Decode once, then send just the monochrome channel to the renderer.
  const source = new Image();
  source.onload = () => {
    const side = source.naturalWidth;
    const buffer = document.createElement('canvas');
    buffer.width = buffer.height = side;
    const ctx = buffer.getContext('2d');
    ctx.drawImage(source, 0, 0);
    const pixels = ctx.getImageData(0, 0, side, side).data;
    const tones = new Uint8Array(side * side);
    for (let i = 0; i < tones.length; i++) tones[i] = pixels[4 * i];
    send('texture', tones, side);
  };
  source.src = 'assets/img/hero-apple-light.webp';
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
