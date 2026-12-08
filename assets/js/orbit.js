/* Team orbit: icons travel on an ellipse around the copy. Bottom of the ellipse is "front"
   (large, sharp), top is "back" (small, blurred, faded). Rotation = slow time drift + scroll. */
(() => {
  const sec = document.querySelector('.orb');
  if (!sec) return;
  const stage = sec.querySelector('.orb-stage');
  const icons = [...sec.querySelectorAll('.orb-ic')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = icons.length;

  // With ScrollSmoother, CSS sticky can't work: pin the stage with ScrollTrigger instead.
  const pinWith = () => {
    if (window.ScrollTrigger && window.ScrollSmoother && ScrollSmoother.get()) {
      stage.style.position = 'relative';
      ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', pin: stage, pinSpacing: false });
    }
  };
  if (document.readyState === 'complete') pinWith(); else addEventListener('load', pinWith);

  let visible = false, t0 = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(frame); }, { rootMargin: '200px' }).observe(sec);

  function frame(now) {
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    const prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));          // 0..1 while pinned
    const enter = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.8)));                    // copy fade-in on approach
    sec.style.setProperty('--orb-in', enter.toFixed(3));

    const w = stage.clientWidth, h = stage.clientHeight, mob = w < 700;
    const rx = Math.min(w * (mob ? 0.42 : 0.4), 640), ry = h * (mob ? 0.38 : 0.36);
    const cx = w / 2, cy = h / 2;
    const spin = reduce ? 0 : (now - t0) / 1000 * 0.12 + prog * Math.PI * 1.6;           // rad
    const size = icons[0].offsetWidth;

    icons.forEach((el, i) => {
      const a = spin + (i / N) * Math.PI * 2;
      const s = Math.sin(a), d = (s + 1) / 2;                                              // depth 0 back .. 1 front
      const x = cx + Math.cos(a) * rx - size / 2, y = cy + s * ry - size / 2;
      const sc = 0.55 + d * 0.6;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
      el.style.filter = `blur(${((1 - d) * 7).toFixed(2)}px)`;
      el.style.opacity = ((mob ? 0.12 + Math.pow(d, 1.6) * 0.88 : 0.25 + d * 0.75) * enter).toFixed(3);
      el.style.zIndex = d > 0.5 ? 1 : 0;
    });
    if (visible && !reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('scroll', () => reduce && requestAnimationFrame(frame), { passive: true });
})();
