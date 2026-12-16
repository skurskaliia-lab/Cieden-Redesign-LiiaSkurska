// Hero variant "trees": looking up through a tree canopy with a fisheye lens, blue sky in the middle.
// The canopy is three transparent renders (far, mid, near; made in Blender) that a WebGL shader sways in the wind.
// On scroll the layers fly outward past the edges at different speeds and the sky fades to the page background.
// Without WebGL2 the three images are stacked still; with reduced motion one frame is drawn.
import { pinHero } from './hero-pin.js';

const hero = document.querySelector('.hv1');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
hero.querySelector('canvas.hv-art')?.remove();

const LAYERS = ['far', 'mid', 'near'];
// how far each layer flies out on scroll (zoom about the centre), how much it sways, and how fast
const ZOOM = [1.1, 2.2, 4.2], SWAY = [0.004, 0.007, 0.012], SPEED = [0.35, 0.5, 0.65];
const SKY = { mid: '#4fa6ee', rim: '#b9defa' };
const base = 'assets/img/hero-trees/';
const phone = () => matchMedia('(max-width: 900px)').matches;
const files = () => LAYERS.map(n => base + n + (phone() ? '-m' : '') + '.webp');

const color = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const pageBg = () => {
  const m = getComputedStyle(document.documentElement).getPropertyValue('--white').trim();
  return color(m.length === 4 ? '#' + [...m.slice(1)].map(c => c + c).join('') : m);
};

const VERT = `#version 300 es
in vec2 a; out vec2 vUv;
void main() { vUv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex0, uTex1, uTex2;
uniform vec2 uRes, uImg;
uniform float uT, uP;
uniform vec3 uSkyMid, uSkyRim, uBg;
uniform vec3 uZoom, uSway, uSpeed;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// premultiplied colour of layer i at centred coordinates c (cover-fitted image, -.5..+.5)
vec4 layer(int i, vec2 c, float r) {
  float k = uZoom[i], amp = uSway[i], spd = uSpeed[i], seed = float(i) * 7.3;
  vec2 q = c / (1. + uP * k);
  // wind: slow noise pushes the leaves, more towards the rim; the whole layer also rocks a little
  vec2 d = vec2(noise(q * 3. + vec2(uT * spd, seed)), noise(q * 3. + vec2(seed + 9., uT * spd * 1.1))) - .5;
  q += d * amp * 6. * (.3 + r * 1.4);
  float a = sin(uT * spd * .8 + seed) * amp * .5;
  q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
  vec2 uv = q + .5;
  vec4 col = i == 0 ? texture(uTex0, uv) : i == 1 ? texture(uTex1, uv) : texture(uTex2, uv);
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) col = vec4(0.);
  // layers thin out once they have flown past the frame
  return col * (1. - smoothstep(.55 + float(i) * .1, 1., uP));
}
void main() {
  float ca = uRes.x / uRes.y, ia = uImg.x / uImg.y;
  vec2 c = vUv - .5; c.y = -c.y;
  c *= ca > ia ? vec2(1., ia / ca) : vec2(ca / ia, 1.);
  c *= .9;   // a little overscan, so the sway never shows the edge of the image
  float r = length(vUv - .5) * 1.4142;
  vec3 sky = mix(uSkyMid, uSkyRim, smoothstep(.0, .9, r));
  sky = mix(sky, uBg, smoothstep(.05, .85, uP));
  vec4 acc = vec4(sky, 1.);
  for (int i = 0; i < 3; i++) { vec4 l = layer(i, c, r); acc = vec4(l.rgb + acc.rgb * (1. - l.a), 1.); }
  o = acc;
}`;

const stillFallback = () => {
  const wrap = document.createElement('div');
  wrap.className = 'hv-art hv-trees-still';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = files().map(src => `<img src="${src}" alt="">`).join('');
  hero.prepend(wrap);
  pinHero(hero, p => { wrap.style.opacity = String(1 - p); });
};

const load = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });

async function init() {
  const canvas = document.createElement('canvas');
  canvas.className = 'hv-art';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false });
  if (!gl) { stillFallback(); return; }
  hero.prepend(canvas);

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('Trees hero shader failed.', gl.getProgramInfoLog(prog)); canvas.remove(); stillFallback(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(prog, n);
  LAYERS.forEach((_, i) => gl.uniform1i(u('uTex' + i), i));
  gl.uniform3fv(u('uZoom'), ZOOM); gl.uniform3fv(u('uSway'), SWAY); gl.uniform3fv(u('uSpeed'), SPEED);
  gl.uniform3fv(u('uSkyMid'), color(SKY.mid)); gl.uniform3fv(u('uSkyRim'), color(SKY.rim)); gl.uniform3fv(u('uBg'), pageBg());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const textures = LAYERS.map(() => gl.createTexture());
  let set = null;
  const loadSet = async () => {
    const key = phone() ? 'm' : 'd';
    if (key === set) return;
    const imgs = await Promise.all(files().map(load));
    set = key;
    imgs.forEach((im, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });
    gl.uniform2f(u('uImg'), imgs[0].naturalWidth, imgs[0].naturalHeight);
  };
  await loadSet();

  let p = 0, t = 0, last = performance.now(), visible = true, running = false;
  const draw = () => {
    gl.uniform1f(u('uT'), t); gl.uniform1f(u('uP'), p);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const frame = (now) => {
    t += Math.min(0.05, (now - last) / 1000); last = now;
    draw();
    running = visible && !reduced && p < 1;
    if (running) requestAnimationFrame(frame);
  };
  const wake = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

  const size = () => {
    const r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u('uRes'), canvas.width, canvas.height);
    wake();
  };
  size();
  new ResizeObserver(() => { size(); loadSet().then(wake); }).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }, { threshold: 0 }).observe(hero);

  pinHero(hero, v => { p = v; wake(); });
}

init().catch(err => { console.warn('Trees hero unavailable.', err); });
