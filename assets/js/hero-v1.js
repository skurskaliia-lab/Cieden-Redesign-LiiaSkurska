// Self-contained so the existing offscreen worker and main-thread fallback share one renderer.
const heroArtCode = () => {
  const heroArt = (cv, { still, fps }) => {
    const ctx = cv.getContext('2d');
    const schedule = typeof requestAnimationFrame === 'function'
      ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 1000 / fps);
    let width = 0, height = 0, pitch = 0, box, progress = 0, visible = true;
    let pending = false, previous = 0, time = 0;
    let sunset, sw, sh, stroke, trail, columns;
    const brush = () => Math.min(290, Math.max(130, Math.min(width, height) * .34));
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
        const grey = Math.round(88 + 122 * density);
        const rgb = [grey, grey, grey];
        pen.fillStyle = 'rgba(' + rgb.join(',') + ',' + (.55 + .45 * smooth(density / .55)) + ')';
        pen.beginPath();
        pen.arc(tile * (i + .5), tile / 2, pitch * dpr * .51 * density, 0, 2 * Math.PI);
        pen.fill();
      }
    }

    // The print grid stays fixed. Sample the moving branches between pixels
    // so the leaf edges change density continuously even at low speeds.
    // Extract the foreground from the sunset itself. The warm leaves and fruit
    // separate from the blue sky; below the horizon, restrict the orchard floor.
    let tones;
    function prepare(data, w, h) {
      sunset = data; sw = w; sh = h;
      tones = new Float32Array(w*h);
      for (let p = 0; p < tones.length; p++) {
        const x = (p % w) * 900 / w, y = Math.floor(p/w) * 585 / h;
        const r = data[4*p], g = data[4*p+1], b = data[4*p+2];
        if (x < 310) {
          if (y > 392 || (y > 328 && x > 116)) continue;
        } else if (x > 615) {
          if (y > 375 && x > 851) continue;
          if (y > 410 && (x < 629 || y > 540 ||
              (x > 667 && y > 512) || (x > 731 && y > 471) || (x > 765 && y > 446))) continue;
        } else continue;
        const leaf = smooth((g - b + 3) / 10);
        const fruit = smooth((r - 1.94*g - 3) / 22);
        const matte = Math.max(leaf, fruit);
        tones[p] = matte * Math.pow((.45*r + .45*g + .1*b) / 255, .66);
      }
    }

    function draw(dt) {
      if (!tones || !width) return;
      time += dt * .22;
      const now = performance.now();
      ctx.clearRect(0, 0, width, height);
      const size = tile / (cv.width / width);
      const middle = box ? box.y + box.h / 2 - progress * 60 : height / 2;
      const half = box ? box.h / 2 : height * .32;
      const t = time + progress * 1.5;
      const phone = width < 760;
      const span = Math.min(width * (phone ? .96 : .69), height * (phone ? .45 : 1.12));
      const spacing = pitch * .866;
      for (let row = 0, y = 0; y < height + pitch; row++, y += spacing) {
        const top = smooth(y / Math.min(140, height * .18));
        const textY = smooth((half + height * .06 - Math.abs(y - middle)) / (height * .2));
        for (let col = 0, x = row % 2 * pitch / 2; x < width + pitch; col++, x += pitch) {
          const index = row * columns + col;
          const right = phone ? y > height / 2 : x > width / 2;
          const reach = (right ? width - x : x) / span;
          const start = phone ? (right ? height - span * .95 : height * .05) : height * .53 - span * (right ? .515 : .45);
          const v = (y - start) / span;
          const wind = 2.8 * t + v * 3 + (right ? 2 : 0);
          const u = (right ? 1 - reach : reach) + reach * .009 * Math.sin(wind);
          const drift = v + reach * .019 * Math.cos(wind + reach * 3);
          // Both states share one UV and one set of interpolation weights.
          const sx = clamp(right ? .43 + .57*u : .554*u) * (sw - 1);
          const sy = clamp((right ? .184 : .05) + drift * .79) * (sh - 1);
          const ix = Math.min(sw - 2, Math.floor(sx)), iy = Math.min(sh - 2, Math.floor(sy));
          const fx = sx - ix, fy = sy - iy, p = iy * sw + ix;
          const a = (1-fx)*(1-fy), b0 = fx*(1-fy), c = (1-fx)*fy, e = fx*fy;
          const vertical = phone && !right ? smooth((v - .775) / .085) : smooth((Math.abs(v - .47) - .42) / .07);
          const mix = Math.max(smooth((reach - .52) / .07), vertical);
          const luminance = (1-mix) * (tones[p]*a + tones[p+1]*b0 + tones[p+sw]*c + tones[p+sw+1]*e);
          const reveal = trail[index] ? smooth((trail[index] - now) / 1100) : 0;
          if (!reveal && luminance < .018) continue;
          const edge = smooth((Math.abs(x / width - .5) * 2 - .29) / .32);
          const mask = top * (1 - textY * (.85 - edge * (phone ? .36 : .85)));
          const fold = 9 * drift + u * 4 + 1.7 * Math.sin(6*u - 4*drift + t);
          const flow = Math.sin(fold + 1.3 * Math.cos(5*drift + t) - t * 2);
          const ink = Math.sqrt(luminance);
          const density = mask * (ink * .94 + ink * (1 - ink) * (.55 * flow + .16));
          const level = Math.round((levels - 1) * clamp(density));
          if (!reveal) {
            if (level >= 4) ctx.drawImage(atlas, level * tile, 0, tile, tile, x - size / 2, y - size / 2, size, size);
            continue;
          }

          const skyX = .345 + .31 * clamp(x / width);
          const sky = 4 * (Math.round(clamp(y / height) * (sh - 1)) * sw + Math.round(skyX * (sw - 1)));
          const channel = k => {
            const i = 4*p + k, below = i + 4*sw;
            const value = sunset[i]*a + sunset[i+4]*b0 + sunset[below]*c + sunset[below+4]*e;
            return value + mix * (sunset[sky+k] - value);
          };
          const r = channel(0), g = channel(1), b = channel(2);
          const light = Math.max(r,g,b) / 255;
          const coverage = top * (1 - textY * (.59 - .54 * edge));
          const fill = (.48 + .5 * Math.sqrt(light)) * coverage;
          const d = density + (fill - density) * reveal;
          if (d < .06) continue;
          const grey = (88 + 122 * density) * (1 - reveal);
          const tint = reveal * (1.55 - .5 * light);
          ctx.fillStyle = 'rgb(' + Math.round(grey+r*tint) + ',' + Math.round(grey+g*tint) + ',' + Math.round(grey+b*tint) + ')';
          ctx.beginPath();
          ctx.arc(x, y, pitch * .51 * d, 0, 2*Math.PI);
          ctx.fill();
        }
      }
    }

    // Stamp an expiry time per dot along the movement segment, never on a stationary pointer.
    function paint(x, y) {
      if (!trail || still) return;
      const now = performance.now(), radius = brush(), spacing = pitch * .866;
      const from = stroke && now - stroke.time < 120 ? stroke : { x, y };
      const dx = x - from.x, dy = y - from.y, len = dx*dx + dy*dy;
      if (stroke && x === stroke.x && y === stroke.y) return;
      stroke = { x, y, time: now };
      const begin = Math.max(0, Math.floor((Math.min(y, from.y)-radius)/spacing));
      const end = Math.min(height+pitch, Math.max(y, from.y)+radius);
      const left = Math.max(0, Math.floor((Math.min(x, from.x)-radius)/pitch));
      const limit = Math.min(width+pitch, Math.max(x, from.x)+radius);
      for (let row = begin; row*spacing < end; row++) {
        for (let col = left; col*pitch < limit; col++) {
          const a = (col + row%2*.5)*pitch - from.x, b = row*spacing - from.y;
          const f = len ? clamp((a*dx + b*dy)/len) : 0;
          const dist = Math.hypot(a-f*dx, b-f*dy) / radius;
          if (dist >= 1) continue;
          const i = row*columns + col;
          trail[i] = Math.max(trail[i], now + 1300 * (1 - dist*dist));
        }
      }
      kick();
    }

    function tick(now) {
      pending = false;
      if (!tones || !visible || !width || progress >= 1) return;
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
        pitch = Math.max(2.6, Math.min(w / 240, Math.sqrt(w * h / 52000)));
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        columns = Math.ceil(w / pitch) + 2;
        trail = new Float64Array(columns * (Math.ceil(h / (pitch * .866)) + 3));
        stroke = null;
        buildDots(dpr);
        draw(0); kick();
      },
      copy(bounds) { box = bounds; },
      visible(value) { visible = value; previous = 0; kick(); },
      progress(value) { progress = value; if (!still) kick(); },
      sunset(data, w, h) { prepare(data, w, h); draw(0); kick(); },
      pointer: paint,
      leave() { stroke = null; }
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
  const opts = { still, fps: lite ? 20 : 30 };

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
  // One decode also supplies the grayscale still for reduced motion.
  const scene = new Image();
  scene.onload = () => {
    const buffer = document.createElement('canvas');
    const w = buffer.width = scene.naturalWidth, h = buffer.height = scene.naturalHeight;
    const pen = buffer.getContext('2d');
    pen.drawImage(scene, 0, 0);
    send('sunset', pen.getImageData(0, 0, w, h).data, w, h);
  };
  scene.src = 'assets/img/hero-eden-sunset.webp';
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
