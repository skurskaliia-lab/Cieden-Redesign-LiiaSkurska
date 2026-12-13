// home-b only: live interface demos in "AI-native design for real product challenges"
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = $('#practice');
  if (!sec) return;

  /* ---------- each interface is drawn at its own size (data-w on .ip-stage) and scaled to the column ---------- */
  const SHRINK = .88;  /* the interface sits smaller on its background, offset by --ip-x / --ip-y in the CSS */
  const shots = $$('.ip-shot', sec);
  const fit = () => shots.forEach(s => {
    const media = $('.ip-media', s), stage = $('.ip-stage', s);
    s.style.setProperty('--k', (media.clientWidth / +stage.dataset.w * SHRINK).toFixed(4));
  });
  new ResizeObserver(fit).observe(sec); fit();

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  // the demos only continue while the section is on screen and the tab is open
  let on = false, wake = [];
  const whenOn = () => on && !document.hidden ? Promise.resolve() : new Promise(r => wake.push(r));
  const wakeUp = () => { if (on && !document.hidden) wake.splice(0).forEach(r => r()); };
  const wait = async (ms) => { await whenOn(); await sleep(ms); };
  new IntersectionObserver(([en]) => { on = en.isIntersecting; wakeUp(); }).observe(sec);
  addEventListener('visibilitychange', wakeUp);

  /* ---------- the demo cursor: moves to an element of the interface and taps it ---------- */
  const cursorFor = (shot) => {
    const cur = $('.ip-cur', shot), stage = $('.ip-stage', shot);
    const place = (x, y) => { cur.style.transform = `translate(${x}px, ${y}px)`; };
    place(+stage.dataset.w * .6, +stage.dataset.h * .9);
    const to = async (el, dx = .5, dy = .5, ms = 700) => {
      const k = parseFloat(getComputedStyle(shot).getPropertyValue('--k')) || 1;
      const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
      cur.style.transition = `transform ${ms}ms cubic-bezier(.45, 0, .2, 1), opacity .3s`;
      cur.classList.add('on'); place((r.left - s.left + r.width * dx) / k, (r.top - s.top + r.height * dy) / k);
      await wait(ms + 60);
    };
    const tap = async () => { cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); await sleep(260); };
    return { to, tap, hide: () => cur.classList.remove('on') };
  };

  /* ---------- interior design platform: the dashboard builds itself (timeline of the product demo) ---------- */
  const dsv = $('.dsv', sec);
  const q = (id) => $('#' + id, dsv);
  const show = (...ids) => ids.forEach(id => q(id).classList.add('dsv-on'));
  const stagger = async (ids, ms) => { for (const id of ids) { await wait(ms); show(id); } };
  const count = async (el, target, ms, pct) => {
    const steps = 14;
    for (let i = 1; i <= steps; i++) { el.textContent = Math.round(target * i / steps) + (pct ? '%' : ''); await wait(ms / steps); }
  };
  const ALL = ['dsvT', 'dsvSub', 'dsvBan', 'dsvNum', 'dsvStH', 'dsvTblH', 'dsvActH', 'dsvTbl', 'dsvAct', 'dsvA1', 'dsvA2', 'dsvA3',
    'dsvS0', 'dsvS1', 'dsvS2', 'dsvS3', 'dsvR0', 'dsvR1', 'dsvR2', 'dsvAct1', 'dsvAct2'];
  async function runDsv() {
    for (;;) {
      ALL.forEach(id => q(id).classList.remove('dsv-on'));
      ['dsvV0', 'dsvV1', 'dsvV2', 'dsvV3'].forEach((id, i) => { q(id).textContent = i === 2 ? '0%' : '0'; });
      await wait(400); show('dsvT');
      await wait(350); show('dsvSub');
      await wait(300); show('dsvBan');
      await wait(350); show('dsvNum');
      await stagger(['dsvA1', 'dsvA2', 'dsvA3'], 380);
      await wait(350); show('dsvStH');
      await stagger(['dsvS0', 'dsvS1', 'dsvS2', 'dsvS3'], 100);
      await wait(300);
      await Promise.all([count(q('dsvV0'), 2, 400), count(q('dsvV1'), 23, 450), count(q('dsvV2'), 62, 450, true), count(q('dsvV3'), 0, 350)]);
      await wait(300); show('dsvTblH', 'dsvActH', 'dsvTbl', 'dsvAct');
      await stagger(['dsvR0', 'dsvR1', 'dsvR2'], 280);
      await wait(350);
      await stagger(['dsvAct1', 'dsvAct2'], 400);
      await wait(3500);
    }
  }

  /* ---------- Way2B1 · Decisions: approve a decision, add a new one, filter by category ---------- */
  const wy = $('.wy', sec);
  const wyList = $('.wy-list', wy);
  const wyRows = $$('.wy-row', wyList);
  const rowOf = (name) => wyRows.find(r => $('.wy-n', r) && $('.wy-n', r).textContent === name);
  const tech = rowOf('Technology Equipment Refresh');
  const techHtml = tech.innerHTML, techState = tech.dataset.s;
  const newRow = $('.wy-new', wyList);
  const cats = $$('.wy-cat', wy);
  const catBtn = (name) => cats.find(c => c.dataset.cat === name);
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
    const cur = cursorFor(wy.closest('.ip-shot'));
    const body = wyRows.filter(r => !r.classList.contains('wy-th') && r !== newRow);
    for (;;) {
      wyReset();
      await wait(500);
      for (const r of body) { r.classList.add('rev'); await wait(70); }
      await wait(900);
      // approve "Technology Equipment Refresh": two more steps
      const stepsCell = $('.wy-steps', tech);
      await cur.to(stepsCell, .4); tech.classList.add('sel'); await cur.tap();
      setSteps(tech, 3, 4); await wait(1000);
      await cur.tap(); setSteps(tech, 4, 4); await wait(600);
      tech.dataset.s = 'ok'; $('.wy-st', tech).textContent = 'Approved'; $('.wy-cur', tech).textContent = '–';
      const av = document.createElement('span'); av.className = 'wy-av pop'; av.textContent = 'AL'; $('.wy-ap', tech).append(av);
      tech.classList.remove('sel'); await wait(1500);
      // a new decision lands at the top of the list
      await cur.to($('.wy-newbtn', wy), .5); await cur.tap();
      newRow.classList.add('in'); await wait(1800);
      // filter the list by a category, then back to everything
      await cur.to(catBtn('Expenses'), .5); await cur.tap(); pick('Expenses'); await wait(2400);
      await cur.to(catBtn(''), .5); await cur.tap(); pick(''); await wait(1600);
      cur.hide(); await wait(2200);
      wyList.style.opacity = '0'; await sleep(400); wyReset(); wyList.style.opacity = '';
    }
  }

  if (reduced) return;  /* static pictures: both interfaces are fully drawn in the markup */
  dsv.classList.add('is-anim'); wy.classList.add('is-anim');
  let played = false;
  new IntersectionObserver(([en]) => { if (en.isIntersecting && !played) { played = true; runDsv(); runWy(); } }, { threshold: .35 }).observe(sec);
})();

// home-b: "What we believe in" is driven by scroll in home-b-q.js
