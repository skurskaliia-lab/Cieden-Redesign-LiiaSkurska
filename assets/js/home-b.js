// home-b only: live mock-ups in "AI-native design for real product challenges"
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = $('#practice');
  if (!sec) return;

  /* ---------- the interfaces are drawn at 760x520 and scaled to the column ---------- */
  const shots = $$('.ip-shot', sec);
  const fit = () => shots.forEach(s => s.style.setProperty('--k', (s.clientWidth / 760).toFixed(4)));
  new ResizeObserver(fit).observe(sec); fit();

  /* ---------- Omnilert: locations list ---------- */
  const LOC = [
    { n: 'AEC: Arlington', on: false, u: 6, addr: '750 Market St, San Francisco', util: 77, cams: 11, app: 0, issue: true },
    { n: 'AEC: Dallas', on: false, u: 6, addr: '2200 Ross Ave, Dallas', util: 12, cams: 4, app: 1 },
    { n: 'AEC: NYC HQ', on: true, u: 63, addr: '11 Hudson Yards, New York', util: 63, cams: 38, app: 6, issue: true },
    { n: 'AEC: San Francisco', on: true, u: 45, addr: '1 Market St, San Francisco', util: 45, cams: 22, app: 3 },
    { n: 'AEC: Chicago', on: false, u: 8, addr: '233 S Wacker Dr, Chicago', util: 8, cams: 9, app: 1 },
    { n: 'AEC: Boston', on: true, u: 59, addr: '100 Federal St, Boston', util: 59, cams: 17, app: 2 },
    { n: 'AEC: Denver', on: true, u: 73, addr: '1801 California St, Denver', util: 73, cams: 14, app: 2, issue: true },
  ];
  const list = $('.om-list', sec), count = $('.om-count', sec);
  let filter = null, open = -1;
  const drawOm = (animate) => {
    const rows = LOC.map((l, i) => ({ l, i })).filter(({ l }) => !filter || (filter === 'inactive' ? !l.on : l.issue)).slice(0, 6);
    list.innerHTML = rows.map(({ l, i }) => `
      <div class="om-row${open === i ? ' open' : ''}" data-i="${i}">
        <span class="om-box"></span><span class="om-loc">${l.n}</span><span class="om-grp">General</span>
        <span class="om-st${l.on ? ' on' : ''}">${l.on ? 'Active' : 'Inactive'}</span>
        <span class="om-util"><span class="om-bar"><i class="${l.u > 55 ? 'hi' : ''}" data-w="${l.u}"></i></span>${l.u}%</span>
      </div>
      <div class="om-more${open === i ? ' open' : ''}">
        <div><span>Address</span><b style="font:500 10.5px/1.3 var(--f-text)">${l.addr}</b></div>
        <div><span>System utilization</span><b>${l.util}%</b><em>GPU decoder · worst metric</em></div>
        <div><span>Total cameras</span><b>${l.cams}</b><em>${Math.max(1, l.cams - 2)} active streams</em></div>
        <div><span>Assigned appliances</span><b>${l.app}</b><em>${l.app} online</em></div>
      </div>`).join('');
    count.textContent = filter ? `${rows.length} of 243 locations` : '243 locations';
    const bars = $$('.om-bar i', list);
    const grow = () => bars.forEach(b => { b.style.width = b.dataset.w + '%'; });
    if (animate && !reduced) requestAnimationFrame(() => requestAnimationFrame(grow)); else grow();
  };
  list.addEventListener('click', e => {
    const r = e.target.closest('.om-row'); if (!r) return;
    const i = +r.dataset.i; open = open === i ? -1 : i;
    $$('.om-row', list).forEach(x => x.classList.toggle('open', +x.dataset.i === open));
    $$('.om-more', list).forEach(x => x.classList.toggle('open', x.previousElementSibling && +x.previousElementSibling.dataset.i === open));
  });
  $$('.om-chip', sec).forEach(c => c.addEventListener('click', () => {
    filter = filter === c.dataset.filter ? null : c.dataset.filter;
    $$('.om-chip', sec).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.filter === filter)));
    open = -1; drawOm(true);
  }));
  $$('.om-chip', sec).forEach(x => x.setAttribute('aria-pressed', 'false'));
  drawOm(false);
  $$('.om-bar i', list).forEach(b => { b.style.width = '0'; });

  /* ---------- Tandom: real-time run tracking (each step runs, step 4 fails with its reason, Rerun fixes it) ---------- */
  const tdr = $('.tdr', sec), steps = $('.tdr-steps', sec), tChip = $('.tdr-head .tdr-chip', sec), prog = $('.tdr-prog i', sec), tTime = $('.tdr-time', sec), rerun = $('.tdr-rerun', sec);
  const STEPS = [
    ['Search for relevant emails', 'Look through your inbox for emails that contain the word “invoice”'],
    ['Retrieve existing invoice records', 'Read the “Invoice details” sheet in Google Sheets'],
    ['Identify already logged invoices', 'Collect invoice numbers to avoid duplicates'],
    ['Process each email for PDF invoices', 'Extract invoice number, due date, amounts and seller'],
    ['Append new rows to the sheet', 'Write the extracted fields, flag anything missing'],
  ];
  const LABEL = { wait: 'Pending', run: 'In Progress', ok: 'Success', bad: 'Fail' };
  steps.innerHTML = STEPS.map(([t, d], i) => `<li class="tdr-step" data-s="wait"><span class="tdr-n">${i + 1}</span><b>${t}</b><span class="tdr-chip" data-s="wait">Pending</span><small>${d}</small>${i === 3 ? '<div class="tdr-log">Fail reason: attachment “INV-2207.pdf” is password-protected. 2 of 3 emails processed.</div>' : ''}</li>`).join('');
  const stepEls = $$('.tdr-step', steps);
  const setStep = (i, s) => { const el = stepEls[i]; el.dataset.s = s; const c = $('.tdr-chip', el); c.dataset.s = s; c.textContent = LABEL[s]; };
  const setRun = (s) => { tChip.dataset.s = s; tChip.textContent = LABEL[s]; tdr.classList.toggle('is-bad', s === 'bad'); tdr.classList.toggle('is-ok', s === 'ok'); };
  let tdTimers = [], secs = 0, clock = 0, tdBusy = false;
  const later = (fn, ms) => tdTimers.push(setTimeout(fn, ms));
  const tick = (on) => { clearInterval(clock); if (on) clock = setInterval(() => { secs++; tTime.textContent = `${secs}s`; }, 400); };
  const runFrom = (start, failAt) => {
    tdTimers.forEach(clearTimeout); tdTimers = []; tdBusy = true; rerun.disabled = true;
    if (start === 0) { secs = 0; tTime.textContent = '0s'; stepEls.forEach((_, i) => setStep(i, 'wait')); }
    else for (let i = start; i < stepEls.length; i++) setStep(i, 'wait');
    setRun('run'); tick(true);
    let t = 250;
    for (let i = start; i < stepEls.length; i++) {
      later(() => { setStep(i, 'run'); prog.style.width = `${(i + .5) / stepEls.length * 100}%`; }, t);
      t += reduced ? 0 : 1100;
      if (i === failAt) { later(() => { setStep(i, 'bad'); setRun('bad'); tick(false); tdBusy = false; rerun.disabled = false; afterFail(); }, t); return; }
      later(() => { setStep(i, 'ok'); prog.style.width = `${(i + 1) / stepEls.length * 100}%`; }, t);
    }
    later(() => { setRun('ok'); tick(false); tdBusy = false; rerun.disabled = false; afterOk(); }, t + 100);
  };
  rerun.addEventListener('click', () => { if (!tdBusy) runFrom(tChip.dataset.s === 'bad' ? 3 : 0, -1); });
  let played = false;
  const play = () => runFrom(0, 3);

  /* ---------- one animated function per interface: a cursor shows it, stops as soon as the visitor takes over ---------- */
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const cursorFor = (shot) => {
    const cur = $('.ip-cur', shot), stage = $('.ip-stage', shot);
    const at = { x: 600, y: 470 };
    const place = (x, y) => { at.x = x; at.y = y; cur.style.transform = `translate(${x}px, ${y}px)`; };
    place(at.x, at.y);
    const to = async (el, dx = .5, dy = .55, ms = 650) => {
      const k = parseFloat(getComputedStyle(shot).getPropertyValue('--k')) || 1;
      const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
      const x = (r.left - s.left + r.width * dx) / k, y = (r.top - s.top + r.height * dy) / k;
      cur.style.transition = `transform ${ms}ms cubic-bezier(.45, 0, .2, 1), opacity .3s`;
      cur.classList.add('on'); place(x, y); await sleep(ms + 60);
    };
    const tap = async () => { cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); await sleep(260); };
    const hide = () => cur.classList.remove('on');
    return { to, tap, hide };
  };
  const [omShot, tdShot] = $$('.ip-shot', sec);
  let omUser = false, tdUser = false, omRunning = false;
  omShot.addEventListener('pointerdown', () => { omUser = true; cursorFor(omShot).hide(); }, { capture: true });
  tdShot.addEventListener('pointerdown', () => { tdUser = true; cursorFor(tdShot).hide(); }, { capture: true });

  // Omnilert: open a location row to see its details, then the next one
  const omCur = cursorFor(omShot);
  const demoOm = async () => {
    if (omRunning || reduced) return; omRunning = true;
    const seq = [2, 0, 3];
    for (let n = 0; !omUser; n = (n + 1) % seq.length) {
      const row = $(`.om-row[data-i="${seq[n]}"]`, list);
      if (!row || filter) break;
      await omCur.to(row, .22, .5); if (omUser) break;
      row.classList.add('hot'); await omCur.tap(); row.click(); row.classList.remove('hot');
      await sleep(2600);
    }
    omCur.hide(); omRunning = false;
  };

  // Tandom: when a step fails, the cursor reads the reason and presses Rerun; after a clean run the story starts again
  const tdCur = cursorFor(tdShot);
  async function afterFail() {
    if (tdUser || reduced) return;
    await sleep(1400); if (tdUser) return;
    await tdCur.to(stepEls[3], .55, .35, 700); await sleep(900); if (tdUser) return tdCur.hide();
    await tdCur.to(rerun, .5, .55, 650); if (tdUser) return tdCur.hide();
    await tdCur.tap(); rerun.click(); await sleep(400); tdCur.hide();
  }
  function afterOk() { if (!tdUser && !reduced) setTimeout(() => { if (!tdUser) play(); }, 3800); }

  if (reduced) { play(); }
  else new IntersectionObserver(([en]) => { if (en.isIntersecting && !played) { played = true; play(); drawOm(true); setTimeout(demoOm, 1200); } }, { threshold: .35 }).observe(sec);
})();

// home-b: "What we believe in" — the chosen principle opens and shows its case on the right
(() => {
  const tabs = [...document.querySelectorAll('.wb-tab')], cards = [...document.querySelectorAll('.wb-card')];
  if (!tabs.length) return;
  const set = (i) => {
    tabs.forEach((t, n) => { t.classList.toggle('on', n === i); t.setAttribute('aria-expanded', String(n === i)); });
    cards.forEach((c, n) => c.classList.toggle('on', n === i));
  };
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => set(i));
    t.addEventListener('mouseenter', () => { if (fine.matches) set(i); });
  });
})();
