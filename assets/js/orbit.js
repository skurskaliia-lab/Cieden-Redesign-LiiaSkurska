/* Team orbit: icons travel on an ellipse around the copy. Bottom of the ellipse is "front"
   (large, sharp), top is "back" (small, blurred, faded). The page scrolls normally (no pin);
   the ring drifts slowly, speeds up while the user scrolls and turns the way they scroll. */
(() => {
  const sec = document.querySelector('.orb');
  if (!sec) return;
  const stage = sec.querySelector('.orb-stage');
  const icons = [...sec.querySelectorAll('.orb-ic')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = icons.length;
  const BASE = 0.12;                      // rad/s idle drift

  let visible = false, angle = 0, boost = 0, dir = 1, last = performance.now(), lastTop = null;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { last = performance.now(); lastTop = null; requestAnimationFrame(frame); }
  }, { rootMargin: '200px' }).observe(sec);

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    if (lastTop !== null && dt > 0) {
      const v = (lastTop - r.top) / dt;                     // px/s, + when scrolling down, - when up
      if (Math.abs(v) > 30) dir = Math.sign(v);             // ring follows the scroll direction
      const target = Math.max(-1.4, Math.min(1.4, v / 900)); // extra rad/s while scrolling
      if (Math.abs(target) > Math.abs(boost) || Math.sign(target) !== Math.sign(boost)) boost = target;
    }
    lastTop = r.top;
    boost *= Math.pow(0.04, dt);                            // eases back to idle in ~1s
    if (!reduce) angle += (BASE * dir + boost) * dt;

    const enter = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.8)));
    sec.style.setProperty('--orb-in', enter.toFixed(3));

    const w = stage.clientWidth, h = stage.clientHeight, mob = w < 700;
    const rx = Math.min(w * (mob ? 0.42 : 0.4), 640), ry = h * (mob ? 0.38 : 0.36);
    const cx = w / 2, cy = h / 2, size = icons[0].offsetWidth;

    icons.forEach((el, i) => {
      const a = angle + (i / N) * Math.PI * 2;
      const s = Math.sin(a), d = (s + 1) / 2;
      const x = cx + Math.cos(a) * rx - size / 2, y = cy + s * ry - size / 2;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(0.55 + d * 0.6).toFixed(3)})`;
      el.style.filter = `blur(${((1 - d) * 7).toFixed(2)}px)`;
      el.style.opacity = ((mob ? 0.12 + Math.pow(d, 1.6) * 0.88 : 0.25 + d * 0.75) * enter).toFixed(3);
      el.style.zIndex = d > 0.5 ? 1 : 0;
    });
    if (visible && !reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (reduce) addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
})();
