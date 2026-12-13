/* Hero "Work email + Book a call" pill and the booking dialog (day -> time -> details -> done).
   There is no scheduling backend: the confirmed request opens the visitor's mail app, like the other forms. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const dlg = $('#bk'), hero = $('.hero-book');
  if (!dlg || !hero) return;

  const MAIL = 'hello@cieden.com';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const HORIZON_DAYS = 60, SLOT_MIN = 30, FIRST_SLOT = 9.5, LAST_SLOT = 16.5, MAX_GUESTS = 5;
  const tzIana = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const tzName = () => new Intl.DateTimeFormat(undefined, { timeZoneName: 'long' }).formatToParts(new Date()).find(p => p.type === 'timeZoneName').value;

  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const today = midnight(new Date());
  const first = addDays(today, 1), last = addDays(today, HORIZON_DAYS);
  const isFree = (d) => d >= first && d <= last && d.getDay() !== 0 && d.getDay() !== 6;
  const weekStart = (d) => addDays(midnight(d), -d.getDay());
  const fmtTime = (d) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const ordinal = (n) => { const t = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (t[(v - 20) % 10] || t[v] || t[0]); };
  const longDay = (d) => `${d.toLocaleDateString('en-US', { weekday: 'long' })}, ${d.toLocaleDateString('en-US', { month: 'short' })} ${ordinal(d.getDate())}`;

  const st = { view: 'week', anchor: first, day: null, slot: null };
  let firstFree = first; while (!isFree(firstFree)) firstFree = addDays(firstFree, 1);
  st.day = firstFree; st.anchor = firstFree;

  const steps = { time: $('[data-step="time"]', dlg), details: $('[data-step="details"]', dlg), done: $('[data-step="done"]', dlg) };
  const title = $('.bk-title', dlg), back = $('.bk-back', dlg);
  const TITLES = { time: 'Pick a time:', details: 'Pick a time:', done: 'Thank you' };
  let step = 'time';
  const go = (name) => {
    step = name;
    Object.entries(steps).forEach(([k, el]) => { el.hidden = k !== name; });
    title.textContent = TITLES[name]; back.hidden = name !== 'details';
    $('.bk-body', dlg).scrollTop = 0;
  };

  /* ---------- calendar ---------- */
  const daysEl = $('.bk-days', dlg), monthEl = $('.bk-month', dlg), prev = $('[data-nav="-1"]', dlg), next = $('[data-nav="1"]', dlg);
  const dayBtn = (d, withMonth) => {
    const b = document.createElement('button');
    b.type = 'button'; b.disabled = !isFree(d);
    b.setAttribute('aria-pressed', String(sameDay(d, st.day)));
    b.setAttribute('aria-label', d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));
    b.className = 'bk-day';
    b.innerHTML = `${d.getDate()}${withMonth ? `<small>${d.toLocaleDateString('en-US', { month: 'short' })}</small>` : ''}`;
    b.addEventListener('click', () => { st.day = d; st.slot = null; renderCal(); renderSlots(); });
    return b;
  };
  function renderCal() {
    const month = st.view === 'month';
    daysEl.classList.toggle('is-month', month);
    daysEl.replaceChildren();
    if (month) {
      const a = new Date(st.anchor.getFullYear(), st.anchor.getMonth(), 1);
      monthEl.textContent = a.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      for (let i = 0; i < a.getDay(); i++) daysEl.append(document.createElement('span'));
      for (let d = new Date(a); d.getMonth() === a.getMonth(); d = addDays(d, 1)) daysEl.append(dayBtn(d, false));
      prev.disabled = a <= new Date(today.getFullYear(), today.getMonth(), 1);
      next.disabled = new Date(a.getFullYear(), a.getMonth() + 1, 1) > last;
    } else {
      const ws = weekStart(st.anchor);
      monthEl.textContent = ws.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      for (let i = 0; i < 7; i++) daysEl.append(dayBtn(addDays(ws, i), true));
      prev.disabled = ws <= weekStart(first);
      next.disabled = addDays(ws, 7) > last;
    }
    $$('[data-view]', dlg).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === st.view)));
  }
  $$('[data-view]', dlg).forEach(b => b.addEventListener('click', () => {
    st.view = b.dataset.view; st.anchor = st.day; renderCal();
  }));
  $$('[data-nav]', dlg).forEach(b => b.addEventListener('click', () => {
    const n = +b.dataset.nav;
    st.anchor = st.view === 'month' ? new Date(st.anchor.getFullYear(), st.anchor.getMonth() + n, 1) : addDays(st.anchor, 7 * n);
    renderCal();
  }));

  /* ---------- time slots ---------- */
  const slotsEl = $('.bk-slots', dlg);
  function renderSlots() {
    slotsEl.replaceChildren();
    for (let h = FIRST_SLOT; h <= LAST_SLOT; h += SLOT_MIN / 60) {
      const t = new Date(st.day.getFullYear(), st.day.getMonth(), st.day.getDate(), Math.floor(h), Math.round((h % 1) * 60));
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = fmtTime(t);
      b.addEventListener('click', () => { st.slot = t; showDetails(); });
      slotsEl.append(b);
    }
  }
  // the visitor's own clock, kept current while the dialog is open
  const tzEl = $('.bk-tz', dlg);
  const tickTz = () => { tzEl.textContent = `${tzName()} (${fmtTime(new Date())})`; };
  let tzTimer = 0;

  /* ---------- details ---------- */
  const form = $('.bk-form', dlg), err = $('.bk-err', form);
  const whenText = () => `${longDay(st.slot)}, ${fmtTime(st.slot)} - ${fmtTime(new Date(st.slot.getTime() + SLOT_MIN * 60000))}`;
  function showDetails() { $('.bk-when-text', dlg).textContent = whenText(); go('details'); form.first.focus({ preventScroll: true }); }
  $('.bk-change', dlg).addEventListener('click', () => go('time'));
  back.addEventListener('click', () => go('time'));

  const guestsEl = $('.bk-guests', dlg), addBtn = $('.bk-add', dlg);
  addBtn.addEventListener('click', () => {
    const row = document.createElement('label'); row.className = 'bk-guests-row';
    row.innerHTML = '<span class="sr-only">Guest email</span><input type="email" name="guest" placeholder="guest@company.com" autocomplete="off">';
    guestsEl.append(row); $('input', row).focus();
    addBtn.hidden = $$('input', guestsEl).length >= MAX_GUESTS;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (n) => form[n].value.trim();
    const needs = $$('input[name="need"]:checked', form).map(i => i.value);
    const guests = $$('input[name="guest"]', form).map(i => i.value.trim()).filter(Boolean);
    const checks = [['first', !!val('first'), 'your first name'], ['last', !!val('last'), 'your last name'],
      ['email', EMAIL_RE.test(val('email')), 'a valid work email'], ['company', !!val('company'), 'your company name']];
    checks.forEach(([n, ok]) => form[n].setAttribute('aria-invalid', String(!ok)));
    const needsBox = $('.bk-needs', form); needsBox.setAttribute('aria-invalid', String(!needs.length));
    const bad = checks.find(c => !c[1]);
    const badGuest = $$('input[name="guest"]', form).find(i => i.value.trim() && !EMAIL_RE.test(i.value.trim()));
    if (bad || !needs.length || badGuest) {
      err.textContent = bad ? `Please add ${bad[2]}.` : !needs.length ? 'Please choose at least one need.' : 'Please check the guest emails.';
      err.hidden = false;
      (bad ? form[bad[0]] : !needs.length ? $('input[name="need"]', form) : badGuest).focus();
      return;
    }
    err.hidden = true;
    const name = `${val('first')} ${val('last')}`;
    const body = [`Name: ${name}`, `Email: ${val('email')}`, `Company: ${val('company')}`, `Needs: ${needs.join(', ')}`,
      `Requested time: ${whenText()} (${tzIana || tzName()})`, guests.length ? `Guests: ${guests.join(', ')}` : '', '', val('notes')]
      .filter((l, i) => l || i > 6).join('\n');
    $('.bk-done-name', dlg).textContent = val('first');
    $('.bk-done-when', dlg).textContent = whenText();
    go('done');
    window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Call request from ' + name)}&body=${encodeURIComponent(body)}`;
  });
  $$('.bk-f input, .bk-f textarea, .bk-needs input', form).forEach(i => i.addEventListener('input', () => {
    i.removeAttribute('aria-invalid'); err.hidden = true; if (i.name === 'need') $('.bk-needs', form).setAttribute('aria-invalid', 'false');
  }));

  /* ---------- open / close ---------- */
  const open = (name) => {
    if (step === 'done') { form.reset(); guestsEl.replaceChildren(); addBtn.hidden = false; st.slot = null; }
    const [given, ...rest] = name.split(' ');
    form.first.value = given; form.last.value = rest.join(' ');
    st.view = 'week'; st.anchor = st.day; renderCal(); renderSlots(); go('time');
    tickTz(); tzTimer = setInterval(tickTz, 15000);
    dlg.showModal();
  };
  dlg.addEventListener('close', () => clearInterval(tzTimer));
  $('.bk-x', dlg).addEventListener('click', () => dlg.close());
  $('.bk-close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  /* ---------- hero pill ---------- */
  const input = $('input', hero), hErr = $('.form-err', hero);
  hero.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = input.value.trim().replace(/\s+/g, ' ');
    input.setAttribute('aria-invalid', String(!name));
    if (!name) { hErr.textContent = 'Please add your name.'; hErr.hidden = false; input.focus(); return; }
    hErr.hidden = true; open(name);
  });
  input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); hErr.hidden = true; });
})();
