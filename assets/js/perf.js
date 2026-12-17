/* Performance tier. Runs first, in <head>, before any styles or scripts that animate.
   <html data-perf="lite">  : the reduced-motion version of the site (no smooth scroll, no loops, no reveals).
   <html data-device="weak">: a slow device or Save-Data; also skips the 3D studio model (5 MB) and keeps the poster.
   Lite comes from the visitor's reduced-motion setting, Save-Data, few CPU cores or little memory,
   or a short frame-rate check after load. A slow check is remembered for the rest of the visit,
   so the next page opens in lite from the start.
   For testing: ?perf=lite or ?perf=full forces a tier for that page. */
(() => {
  const root = document.documentElement;
  const nav = navigator;
  const forced = new URLSearchParams(location.search).get('perf');
  let remembered = null;
  try { remembered = sessionStorage.getItem('perf'); } catch (_) { /* storage blocked */ }

  const cores = nav.hardwareConcurrency || 8, memory = nav.deviceMemory || 8;   // deviceMemory is Chromium only
  const weakHardware = cores <= 2 || memory <= 2 || (cores <= 4 && memory <= 4);
  const saveData = !!(nav.connection && nav.connection.saveData);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const weak = forced ? forced === 'lite' : remembered === 'weak' || weakHardware || saveData;
  const lite = forced ? forced === 'lite' : weak || reducedMotion;
  if (lite) root.dataset.perf = 'lite';
  if (weak) root.dataset.device = 'weak';
  if (forced || weak) return;

  /* Frame-rate check: about 2 seconds of frames, a second after load, while the tab is visible.
     The median frame time ignores one-off spikes such as image decoding. */
  const SLOW_MS = 1000 / 40;   // a typical frame slower than 40 fps
  const probe = () => {
    // the 3D studio compiles its shaders while it loads: measure only once it is on screen
    if (root.dataset.scene === 'loading') { addEventListener('scene:ready', () => setTimeout(probe, 1000), { once: true }); return; }
    if (document.hidden) { document.addEventListener('visibilitychange', probe, { once: true }); return; }
    const times = [];
    let start = 0, prev = 0;
    const step = now => {
      if (prev) times.push(now - prev); else start = now;
      prev = now;
      if (document.hidden) { document.addEventListener('visibilitychange', probe, { once: true }); return; }
      if (now - start < 2000) { requestAnimationFrame(step); return; }
      times.sort((a, b) => a - b);
      if (times[times.length >> 1] <= SLOW_MS) return;
      root.dataset.device = 'weak';
      try { sessionStorage.setItem('perf', 'weak'); } catch (_) { /* storage blocked */ }
      dispatchEvent(new Event('perf:weak'));
    };
    requestAnimationFrame(step);
  };
  addEventListener('load', () => setTimeout(probe, 1000), { once: true });
})();
