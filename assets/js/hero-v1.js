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
        const light = .52 * smooth((density - .74) / .26);
        const rgb = purple.map(c => Math.round(c + (255 - c) * light));
        pen.fillStyle = 'rgba(' + rgb.join(',') + ',' + (.24 + .76 * smooth(density / .62)) + ')';
        pen.beginPath();
        pen.arc(tile * (i + .5), tile / 2, pitch * dpr * .68 * density, 0, 2 * Math.PI);
        pen.fill();
      }
    }

    // Sample botanical shapes onto the staggered print grid once per resize.
    let dots = [];
    function orchard() {
      dots = [];
      const narrow = width < 760;
      const unit = Math.min(width / (narrow ? 1000 : 1510), height / 720);
      const cols = Math.ceil(width / pitch) + 2;
      const field = new Map();
      function branch(right, base, tilt) {
        const direction = right ? -1 : 1;
        const origin = right ? width : 0;
        function stamp(x, y, reach, sample) {
          const cx = origin + direction * x * unit, cy = base + (y + tilt * x) * unit;
          const pad = reach * unit * (1 + Math.abs(tilt));
          for (let row = Math.max(0, Math.floor((cy - pad) / pitch)); row <= (cy + pad) / pitch && row * pitch <= height; row++) {
            const offset = (row % 2) * .5;
            for (let col = Math.max(0, Math.floor((cx - pad) / pitch - offset)); col <= (cx + pad) / pitch && col < cols; col++) {
              const px = (col + offset) * pitch, py = row * pitch;
              const u = (px - origin) * direction / unit;
              const ink = sample(u - x, (py - base) / unit - tilt * u - y);
              if (ink > 0) field.set(row * cols + col, { x: px, y: py, ink, reach: u / 440, phase: base / height * 5 + (right ? 2 : 0) });
            }
          }
        }
        function wood(points, radius) {
          for (let i = 1; i < points.length; i++) {
            const [x,y] = points[i-1], dx = points[i][0]-x, dy = points[i][1]-y;
            const length = Math.hypot(dx, dy);
            stamp(x + dx/2, y + dy/2, length/2 + radius, (u,v) => {
              const f = clamp(.5 + (u*dx + v*dy)/(length*length));
              const d = Math.hypot(u - dx*(f-.5), v - dy*(f-.5));
              const r = 3 + radius * (1 - (i-1+f)/(points.length-1));
              return d < r ? .74 - .20*d/r : 0;
            });
          }
        }
        function leaf(x,y,angle,length,light) {
          const a = angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
          stamp(x + c*length/2,y + s*length/2,length*.62,(u,v) => {
            const f = (u*c+v*s)/length + .5;
            if (f <= 0 || f >= 1) return 0;
            const curve = Math.sin(Math.PI*f);
            const d = ((v*c-u*s)/length + .065*curve) / (.21*curve);
            if (Math.abs(d) > 1) return 0;
            return 1.12 * light * (Math.abs(d) < .075 ? .28 : (d < 0 ? .9 : .65) - .22*Math.abs(d) + .09*Math.cos(40*f-4*Math.abs(d)));
          });
        }
        function apple(x,y,r) {
          wood([[x-12,y-r-23],[x-3,y-r+3],[x,y-r*.56]],2);
          leaf(x-8,y-r-11,-24,r*1.16,.94);
          stamp(x,y,r*1.15,(dx,dy) => {
            const v = (dy + dx * tilt)/r, u = dx/r * (1+.14*v);
            const notch = Math.exp(-u*u*19);
            const dist = u*u + (v * (1 + (v < 0 ? .36 : .14)*notch))**2;
            if (dist > 1) return 0;
            const shine = Math.exp(-14*((u+.39)**2+(v+.43)**2));
            return .48 + .29*Math.sqrt(1-dist) - .13*u - .13*v + .23*shine + .18*dist**9 - .25*notch*Math.max(0,-v);
          });
        }
        wood([[-28,66],[64,17],[118,5],[188,-51],[266,-72],[321,-113],[395,-130]],15);
        wood([[97,10],[130,-62],[189,-119],[196,-178]],7);
        wood([[35,36],[96,50],[150,98],[232,106]],8);
        wood([[254,-69],[293,-40],[356,-36],[405,-5]],6);
        leaf(60,14,-118,127,.77);
        leaf(86,15,156,117,.86);
        leaf(127,-54,-139,122,.95);
        leaf(152,-88,-99,107,.65);
        leaf(190,-125,-34,110,.94);
        leaf(190,-123,7,82,.6);
        leaf(195,-55,-72,81,.8);
        leaf(264,-72,-102,108,.62);
        leaf(312,-104,-68,112,.88);
        leaf(360,-121,-22,126,.86);
        leaf(375,-126,24,90,.68);
        leaf(300,-40,47,105,.65);
        leaf(356,-36,-29,97,.84);
        leaf(397,-10,28,101,.84);
        leaf(147,93,136,135,.95);
        leaf(175,99,66,125,.78);
        leaf(224,105,19,131,.88);
        leaf(95,50,73,112,.68);
        apple(49,120,right ? 54 : 48);
        apple(219,34,right ? 61 : 66);
      }
      if (narrow) {
        branch(false,height*.215,.12);
        branch(true,height*.86,-.04);
      } else {
        branch(false,height*.56,-.27);
        branch(true,height*.37,.31);
      }
      dots = [...field.values()];
    }

    function draw(dt) {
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
      for (const dot of dots) {
        const wind = t * 3 + dot.phase + dot.x / scale * 2 + dot.y / scale;
        const x = dot.x + pitch * dot.reach * Math.sin(wind);
        const y = dot.y + pitch * dot.reach * 1.65 * Math.cos(wind * .87);
        const dx = (x - mouse.x) / radius, dy = (y - mouse.y) / radius;
        const bloom = mouse.strength * smooth(1 - dx * dx - dy * dy);
        const side = Math.abs(x / width - .5) * 2;
        const textY = smooth((half + height * .06 - Math.abs(y - middle)) / (height * .22));
        const edge = smooth((side - .32) / .32);
        const mask = smooth(y / Math.min(140, height * .18)) * (1 - .86 * textY * (1 - edge));
        const wave = Math.sin(12*x/scale + 6*y/scale + 2*Math.sin(wind*2) - t*5);
        const ink = dot.ink * (.94 + .12 * wave) + .36 * bloom;
        const level = Math.round((levels - 1) * clamp(mask * ink));
        if (level < 4) continue;
        ctx.drawImage(atlas, level * tile, 0, tile, tile, x - size / 2, y - size / 2, size, size);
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
        pitch = Math.max(3, Math.min(w / 210, Math.sqrt(w * h / 34000)));
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildDots(dpr); orchard();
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
