// home-b only: the live Way2B1 interface demo in "Real workflows redesigned around AI"
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = $('#practice');
  if (!sec) return;

  /* ---------- the interface is drawn at its own size (data-w on .ip-stage) and scaled to the frame ---------- */
  const SHRINK = .86;  /* the interface sits smaller on its background, offset by --ip-x / --ip-y in the CSS */
  const shot = $('.ip-shot', sec);
  const media = $('.ip-media', shot), stage = $('.ip-stage', shot), cta = $('.ip-cta', shot);
  /* the frame has a notch cut out of the middle of its top edge for the button: 16px of air at the sides,
     less below it; the top corners keep their radius (button radius - half its height), the bottom ones take the rest */
  const notch = () => {
    const w = media.clientWidth, h = media.clientHeight, r = parseFloat(getComputedStyle(media).borderTopLeftRadius) || 0;
    const gx = 16, gy = 10, half = cta.offsetWidth / 2 + gx, d = cta.offsetHeight / 2 + gy, x0 = w / 2 - half, x1 = w / 2 + half;
    const rt = cta.offsetHeight / 2 - (parseFloat(getComputedStyle(cta).borderTopLeftRadius) || 0), rb = d - rt;
    media.style.clipPath = `path('M${r} 0H${x0 - rt}A${rt} ${rt} 0 0 1 ${x0} ${rt}V${d - rb}A${rb} ${rb} 0 0 0 ${x0 + rb} ${d}H${x1 - rb}A${rb} ${rb} 0 0 0 ${x1} ${d - rb}V${rt}A${rt} ${rt} 0 0 1 ${x1 + rt} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z')`;
  };
  const fit = () => { shot.style.setProperty('--k', (media.clientWidth / +stage.dataset.w * SHRINK).toFixed(4)); notch(); };
  new ResizeObserver(fit).observe(sec); fit();
  document.fonts.ready.then(fit);  /* the button width, and so the notch, depends on the web font */

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  // the demos only continue while the section is on screen and the tab is open
  let on = false, wake = [];
  const whenOn = () => on && !document.hidden ? Promise.resolve() : new Promise(r => wake.push(r));
  const wakeUp = () => { if (on && !document.hidden) wake.splice(0).forEach(r => r()); };
  const wait = async (ms) => { await whenOn(); await sleep(ms); };
  new IntersectionObserver(([en]) => { on = en.isIntersecting; wakeUp(); }).observe(sec);
  addEventListener('visibilitychange', wakeUp);

  /* ---------- Way2B1 · Decisions: approve a decision, add a new one, filter by category ---------- */
  const wy = $('.wy', sec);
  const wyList = $('.wy-list', wy);
  const wyRows = $$('.wy-row', wyList);
  const rowOf = (name) => wyRows.find(r => $('.wy-n', r) && $('.wy-n', r).textContent === name);
  const tech = rowOf('Technology Equipment Refresh');
  const techHtml = tech.innerHTML, techState = tech.dataset.s;
  const newRow = $('.wy-new', wyList);
  const cats = $$('.wy-cat', wy);
  const setSteps = (row, done, total) => {
    $('.wy-steps em', row).textContent = `${done}/${total}`;
    $('.wy-bar u', row).style.setProperty('--p', `${Math.round(100 * done / total)}%`);
  };
  const pick = (name) => {
    cats.forEach(c => c.classList.toggle('on', c.dataset.cat === name));
    wyRows.forEach(r => r.classList.toggle('hide', !!name && r.dataset.cat !== name));
  };
  const wyReset = () => {
    tech.innerHTML = techHtml; tech.dataset.s = techState; tech.classList.remove('sel');
    newRow.classList.remove('in', 'hide'); pick('');
    wyRows.forEach(r => r.classList.remove('rev'));
  };
  async function runWy() {
    const body = wyRows.filter(r => !r.classList.contains('wy-th') && r !== newRow);
    for (;;) {
      wyReset();
      await wait(500);
      for (const r of body) { r.classList.add('rev'); await wait(70); }
      await wait(900);
      // approve "Technology Equipment Refresh": two more steps
      await wait(960); tech.classList.add('sel');
      setSteps(tech, 3, 4); await wait(1000);
      await wait(260); setSteps(tech, 4, 4); await wait(600);
      tech.dataset.s = 'ok'; $('.wy-st', tech).textContent = 'Approved'; $('.wy-cur', tech).textContent = '–';
      const av = document.createElement('span'); av.className = 'wy-av pop'; av.textContent = 'AL'; $('.wy-ap', tech).append(av);
      tech.classList.remove('sel'); await wait(1500);
      // a new decision lands at the top of the list
      await wait(960);
      newRow.classList.add('in'); await wait(1800);
      // filter the list by a category, then back to everything
      await wait(960); pick('Expenses'); await wait(2400);
      await wait(960); pick(''); await wait(1600);
      await wait(2200);
      wyList.style.opacity = '0'; await sleep(400); wyReset(); wyList.style.opacity = '';
    }
  }

  if (reduced) return;  /* static picture: the interface is fully drawn in the markup */
  wy.classList.add('is-anim');
  let played = false;
  new IntersectionObserver(([en]) => { if (en.isIntersecting && !played) { played = true; runWy(); } }, { threshold: .35 }).observe(sec);
})();

// home-b: "What we believe in" is driven by scroll in home-b-q.js
