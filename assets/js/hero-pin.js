// Shared by the hero variants: pins the hero while the next section slides over it,
// fades the copy out and reports the progress (0..1) to the artwork.
// Desktop uses ScrollTrigger; phones use CSS sticky, so the progress is read from the scroll position.
export function pinHero(hero, onProgress) {
  const copy = hero.querySelector('.hv-copy'), mouse = hero.querySelector('.hv-mouse');
  const mobile = matchMedia('(max-width: 900px)').matches;
  let p = 0, coverAt = Infinity, heroH = 1;
  const setP = (v) => {
    p = v; onProgress(v);
    copy.style.transform = `translateY(${-v * 60}px) scale(${1 - v * .06})`;
    copy.style.opacity = String(1 - v * 1.1);
    if (mouse) mouse.style.opacity = String(Math.max(0, 1 - v * 5));
  };
  if (mobile) {
    // 0 while the next section is below the screen, 1 once it reaches the top and covers the sticky hero
    const onScroll = () => { const v = Math.min(1, Math.max(0, 1 - (coverAt - scrollY) / heroH)); if (v !== p) setP(v); };
    const measure = () => {
      const next = hero.nextElementSibling;
      heroH = hero.getBoundingClientRect().height || 1;
      if (next) coverAt = next.getBoundingClientRect().top + scrollY;
      onScroll();
    };
    measure();
    addEventListener('resize', measure);
    addEventListener('load', measure);
    addEventListener('scroll', onScroll, { passive: true });
    return;
  }
  const init = () => {
    if (!window.ScrollTrigger) return;
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', pin: true, pinSpacing: false, scrub: true, onUpdate: s => setP(s.progress) });
  };
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
}
