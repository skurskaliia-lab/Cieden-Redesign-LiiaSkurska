// home-b only: the live Omnilert and Tandom mock-ups in "AI-native design for real product challenges"
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = $('#practice');
  if (!sec) return;

  /* ---------- the interfaces are drawn at 760x520 and scaled to the tile: they start 10.5% in and show 81% of their width, the rest runs off the edges (Figma: Cover / Enterprise EMR) ---------- */
  const OFFSET = .105, SHOWN = .81;
  const shots = $$('.ip-shot', sec);
  const fit = () => shots.forEach(s => s.style.setProperty('--k', (s.clientWidth * (1 - OFFSET) / (760 * SHOWN)).toFixed(4)));
  new ResizeObserver(fit).observe(sec); fit();
  const enter = new IntersectionObserver((es, io) => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('ip-in'); io.unobserve(en.target); } }), { threshold: .3 });
  shots.forEach(s => enter.observe(s));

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

  /* ---------- Tandom · agent creation: type a task, the plan builds, integrations get connected ---------- */
  const tw = $('.tw', sec), twTx = $('.tw-tx', sec), twSteps = $$('.tw-steps li', sec), twGo = $('.tw-go', sec);
  const TASK = 'Every morning, find new emails with “invoice”, pull the PDF fields and log them in the “Invoice details” sheet.';
  let twT = [], played = false;
  const at = (ms, fn) => twT.push(setTimeout(fn, ms));
  const beat = (b) => { tw.dataset.b = b; };
  const play = () => {
    twT.forEach(clearTimeout); twT = [];
    beat('empty'); twTx.textContent = ''; twSteps.forEach(li => li.classList.remove('in'));
    if (reduced) { beat('done'); twSteps.forEach(li => li.classList.add('in')); return; }
    let t = 700;
    for (let i = 1; i <= TASK.length; i++) { at(t, () => { twTx.textContent = TASK.slice(0, i); }); t += 22; }
    t += 500; at(t, () => { twTx.textContent = ''; beat('sent'); });
    t += 1400; at(t, () => beat('plan'));
    twSteps.forEach((li, i) => at(t + 400 + i * 450, () => li.classList.add('in')));
    t += 400 + twSteps.length * 450 + 300; at(t, () => beat('int'));
    t += 600; at(t, () => demoTd());
  };
  function finish() { beat('done'); at(5200, () => whenOn().then(play)); }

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
      await sleep(2600); await whenOn();
    }
    omCur.hide(); omRunning = false;
  };

  // Tandom: the cursor connects Gmail with Continue, the trigger appears; then the story starts again
  const tdCur = cursorFor(tdShot);
  async function demoTd() {
    if (tdUser) return finish();
    await tdCur.to(twGo, .5, .55, 750); if (tdUser) { tdCur.hide(); return finish(); }
    await tdCur.tap(); twGo.classList.add('press'); setTimeout(() => twGo.classList.remove('press'), 180);
    finish(); await sleep(500); tdCur.hide();
  }

  // the demos only start a new round while the section is on screen and the tab is open
  let on = false, wake = [];
  const whenOn = () => on && !document.hidden ? Promise.resolve() : new Promise(r => wake.push(r));
  const wakeUp = () => { if (on && !document.hidden) wake.splice(0).forEach(r => r()); };
  new IntersectionObserver(([en]) => { on = en.isIntersecting; wakeUp(); }).observe(sec);
  addEventListener('visibilitychange', wakeUp);

  if (reduced) { play(); }
  else new IntersectionObserver(([en]) => { if (en.isIntersecting && !played) { played = true; play(); drawOm(true); setTimeout(demoOm, 1200); } }, { threshold: .35 }).observe(sec);
})();

// home-b: "What we believe in" is driven by scroll in home-b-q.js
