/* The booking dialog (day -> time -> details -> done), opened by the hero and contact "Your name + Book a call" pills on the home page
   and by the "Book a call" button of the navbar on every page. The markup lives here, so each page only loads this file.
   There is no scheduling backend: the confirmed request opens the visitor's mail app, like the other forms. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DIALOG = `<dialog class="bk" id="bk" aria-labelledby="bkTitle">
  <div class="bk-bar">
    <button class="bk-back" type="button" aria-label="Back" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
    <p class="bk-title" id="bkTitle">Pick a time:</p>
    <button class="bk-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
  <div class="bk-body">
    <section class="bk-step" data-step="time">
      <h2 class="bk-q">What day is best for you?</h2>
      <div class="bk-seg" role="group" aria-label="Calendar view"><button type="button" data-view="week" aria-pressed="true">Week</button><button type="button" data-view="month" aria-pressed="false">Month</button></div>
      <div class="bk-cal">
        <div class="bk-cal-head">
          <button class="bk-nav" type="button" data-nav="-1" aria-label="Previous"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
          <p class="bk-month" aria-live="polite"></p>
          <button class="bk-nav" type="button" data-nav="1" aria-label="Next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
        </div>
        <div class="bk-dow" aria-hidden="true"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
        <div class="bk-days"></div>
      </div>
      <h2 class="bk-q">What time works?</h2>
      <p class="bk-meta"><span>30 minute meeting</span><i aria-hidden="true">•</i><span class="bk-tz"></span></p>
      <div class="bk-slots" role="group" aria-label="Available times"></div>
    </section>

    <form class="bk-step bk-form" data-step="details" hidden novalidate>
      <h2 class="bk-h">Almost there!</h2>
      <p class="bk-when"><span class="bk-when-text"></span><button class="bk-change" type="button">Change</button></p>
      <label class="bk-f"><span>First name <i aria-hidden="true">*</i></span><input name="first" autocomplete="given-name" placeholder="Your first name..." required></label>
      <label class="bk-f"><span>Last name <i aria-hidden="true">*</i></span><input name="last" autocomplete="family-name" placeholder="Your last name..." required></label>
      <label class="bk-f"><span>Email <i aria-hidden="true">*</i></span><input name="email" type="email" autocomplete="email" placeholder="youremail@domain.com" required></label>
      <label class="bk-f"><span>Company name <i aria-hidden="true">*</i></span><input name="company" autocomplete="organization" required></label>
      <div class="bk-needs" role="group" aria-labelledby="bkNeedsT">
        <p class="bk-needs-t" id="bkNeedsT">Tell us more about your needs <i aria-hidden="true">*</i></p>
          <label><input type="checkbox" name="need" value="UX/UI design"><span>UX/UI design</span></label>
          <label><input type="checkbox" name="need" value="UX audit"><span>UX audit</span></label>
          <label><input type="checkbox" name="need" value="AI prototyping and PoC"><span>AI prototyping and PoC</span></label>
          <label><input type="checkbox" name="need" value="Dedicated design team"><span>Dedicated design team</span></label>
          <label><input type="checkbox" name="need" value="Web app development"><span>Web app development</span></label>
          <label><input type="checkbox" name="need" value="Something else"><span>Something else</span></label>
      </div>
      <label class="bk-f"><span>Anything else that will help us prepare</span><textarea name="notes" rows="4"></textarea></label>
      <div class="bk-needs" role="radiogroup" aria-labelledby="bkSrcT">
        <p class="bk-needs-t" id="bkSrcT">How did you hear about us? <span>(optional)</span></p>
          <label><input type="radio" name="source" value="Referral from someone I know"><span>Referral from someone I know</span></label>
          <label><input type="radio" name="source" value="ChatGPT / Perplexity / AI assistant"><span>ChatGPT / Perplexity / AI assistant</span></label>
          <label><input type="radio" name="source" value="Google search"><span>Google search</span></label>
          <label><input type="radio" name="source" value="Clutch"><span>Clutch</span></label>
          <label><input type="radio" name="source" value="LinkedIn"><span>LinkedIn</span></label>
          <label><input type="radio" name="source" value="Other"><span>Other</span></label>
      </div>
      <label class="bk-f" hidden><span>Where did you hear about us?</span><input name="sourceOther" placeholder="A podcast, an event, a newsletter..."></label>
      <div class="bk-guests"></div>
      <button class="bk-add" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Invite additional guests</span></button>
      <p class="bk-err" role="alert" hidden></p>
      <button class="bk-go" type="submit">Confirm meeting</button>
    </form>

    <section class="bk-step bk-done" data-step="done" hidden>
      <h2 class="bk-h">Thank you, <span class="bk-done-name"></span>.</h2>
      <p>Your email app should have opened with the request for <b class="bk-done-when"></b>. Press send and we will confirm the time by email.</p>
      <button class="bk-go bk-close" type="button">Close</button>
    </section>
  </div>
</dialog>`;
  document.body.insertAdjacentHTML('beforeend', DIALOG);
  const dlg = $('#bk');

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
    const src = (form.querySelector('input[name="source"]:checked') || {}).value;
    const srcMore = src === 'Other' ? val('sourceOther') : '';
    const body = [`Name: ${name}`, `Email: ${val('email')}`, `Company: ${val('company')}`, `Needs: ${needs.join(', ')}`,
      `Requested time: ${whenText()} (${tzIana || tzName()})`, guests.length ? `Guests: ${guests.join(', ')}` : '',
      src ? `Heard about us: ${srcMore ? `Other (${srcMore})` : src}` : '', '', val('notes')]
      .filter((l, i) => l || i > 7).join('\n');
    $('.bk-done-name', dlg).textContent = val('first');
    $('.bk-done-when', dlg).textContent = whenText();
    go('done');
    window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Call request from ' + name)}&body=${encodeURIComponent(body)}`;
  });
  /* "How did you hear about us?": "Other" opens an optional text field */
  const srcOther = form.sourceOther.closest('.bk-f');
  form.addEventListener('change', (e) => { if (e.target.name === 'source') srcOther.hidden = e.target.value !== 'Other'; });
  $$('.bk-f input, .bk-f textarea, input[name="need"]', form).forEach(i => i.addEventListener('input', () => {
    i.removeAttribute('aria-invalid'); err.hidden = true; if (i.name === 'need') $('.bk-needs', form).setAttribute('aria-invalid', 'false');
  }));

  /* ---------- open / close ---------- */
  const open = (name) => {
    if (step === 'done') { form.reset(); guestsEl.replaceChildren(); addBtn.hidden = false; srcOther.hidden = true; st.slot = null; }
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

  /* ---------- booking pills (home page) ---------- */
  for (const pill of $$('.hero-book')) {
    const input = $('input', pill), hErr = $('.form-err', pill);
    pill.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = input.value.trim().replace(/\s+/g, ' ');
      input.setAttribute('aria-invalid', String(!name));
      if (!name) { hErr.textContent = 'Please add your name.'; hErr.hidden = false; input.focus(); return; }
      hErr.hidden = true; open(name);
    });
    input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); hErr.hidden = true; });
  }

  /* ---------- navbar "Book a call" (desktop bar and mobile menu) ---------- */
  /* capture phase: the page's smooth in-page-link handler (main.js) would otherwise scroll to #contact first */
  document.addEventListener('click', (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!e.target.closest('.hdr-cta, #mnav .btn')) return;
    e.preventDefault(); e.stopPropagation();
    const burger = $('.burger');
    if (burger && burger.getAttribute('aria-expanded') === 'true') burger.click();  /* close the mobile menu behind the dialog */
    open('');
  }, true);
})();
