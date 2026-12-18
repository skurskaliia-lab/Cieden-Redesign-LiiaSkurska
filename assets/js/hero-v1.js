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
      if (!texture || !width) return;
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
          const start = phone ? (right ? height - span * .91 : height * .05) : height * .53 - span * .45;
          const v = (y - start) / span;
          const wind = 2.8 * t + v * 3 + (right ? 2 : 0);
          const u = (right ? 1 - reach : reach) + reach * .009 * Math.sin(wind);
          const drift = v + reach * .019 * Math.cos(wind + reach * 3);
          const branch = reach <= .55 && v >= 0 && v <= .9 && (u > (drift < .42 ? .54 : .45)) === right;
          const luminance = branch ? tone(u, drift) : 0;
          const reveal = sunset && trail[index] ? smooth((trail[index] - now) / 1100) : 0;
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

          // Register the two orchard boughs to the wider sunset; stretch only the empty sky.
          const sideX = right ? .43 + .57*u : .554*u;
          const sideY = (right ? .184 : .05) + drift * .79;
          const mix = Math.max(smooth((reach - .43) / .12), smooth((Math.abs(v - .47) - .36) / .09));
          const i = 4 * (Math.round(clamp(sideY) * (sh - 1)) * sw + Math.round(clamp(sideX) * (sw - 1)));
          // Only sample open sky between the branches, including on portrait screens.
          const skyX = .345 + .31 * clamp(x / width);
          const sky = 4 * (Math.round(clamp(y / height) * (sh - 1)) * sw + Math.round(skyX * (sw - 1)));
          const r = sunset[i] + mix * (sunset[sky] - sunset[i]);
          const g = sunset[i+1] + mix * (sunset[sky+1] - sunset[i+1]);
          const b = sunset[i+2] + mix * (sunset[sky+2] - sunset[i+2]);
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
        columns = Math.ceil(w / pitch) + 2;
        trail = new Float64Array(columns * (Math.ceil(h / (pitch * .866)) + 3));
        stroke = null;
        buildDots(dpr);
        draw(0); kick();
      },
      copy(bounds) { box = bounds; },
      visible(value) { visible = value; previous = 0; kick(); },
      progress(value) { progress = value; if (!still) kick(); },
      sunset(data, w, h) { sunset = data; sw = w; sh = h; },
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
  if (!still) {
    const scene = new Image();
    scene.onload = () => {
      const buffer = document.createElement('canvas');
      const w = buffer.width = scene.naturalWidth, h = buffer.height = scene.naturalHeight;
      const pen = buffer.getContext('2d');
      pen.drawImage(scene, 0, 0);
      send('sunset', pen.getImageData(0, 0, w, h).data, w, h);
    };
    scene.src = 'assets/img/hero-eden-sunset.webp';
  }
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
