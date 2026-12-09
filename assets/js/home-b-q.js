// home-b (qoves-styled): reveals, challenge tabs, counters, review tabs with map and topics, principles autoplay
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DATA = {"map": [{"c": "cal", "q": "For over three years, the Cieden team has been a reliable partner in our global environment, consistently helping us move the needle on key initiatives.", "n": "Rob Reinhardt", "r": "Senior Manager, Product Design at Apollo.io", "loc": "California, United States", "img": "assets/home-b/reviews/rob.webp"}, {"c": "cal", "q": "Cieden’s detailed, clearly articulated design facilitated seamless, efficient, and engaged product development. The team actively participates in the creative process and welcomes feedback.", "n": "Simran Butalia", "r": "VP Engineering at BeBop Technology", "loc": "Los Angeles, United States", "img": "assets/home-b/reviews/simran.webp"}, {"c": "cal", "q": "Their ability to work quickly and follow instructions is impressive. Following an effective workflow, Cieden meets deadlines and produces satisfying deliverables.", "n": "Michael Segal", "r": "CEO of Skylight", "loc": "Los Angeles, United States", "img": "assets/home-b/reviews/michael.webp"}, {"c": "cal", "q": "They are extremely knowledgeable about design - everyone is talented and understands the area of UX. A dedicated partner, Cieden proactively researched competitors’ products to develop industry-relevant designs that would allow us to stand out.", "n": "Laika Kayani", "r": "Founder & CEO, Hygrid Health", "loc": "San Francisco, United States", "img": "assets/home-b/reviews/laika.webp"}, {"c": "cal", "q": "The team exceeded expectations and delivered the final prototype ahead of schedule and budget.", "n": "Co-Founder, Health & Wellness Business", "r": "", "loc": "Los Angeles, United States", "img": ""}, {"c": "cal", "q": "Cieden was very friendly and professional.", "n": "Vlad Shlosberg", "r": "CEO, Foqal", "loc": "San Francisco, United States", "img": "assets/home-b/reviews/vlad-shlosberg.webp"}, {"c": "cal", "q": "Their experience and professionalism were impressive.", "n": "Head of Product, Sports Training Company", "r": "", "loc": "San Diego, United States", "img": ""}, {"c": "van", "q": "They're responsive and dedicated to helping us be successful.", "n": "Operations Manager, PLAYR.gg", "r": "", "loc": "Vancouver, Canada", "img": ""}, {"c": "van", "q": "They can think on their feet and provide valuable feedback to our product team.", "n": "Stéphane Zanoni", "r": "CTO, RivaEngine.com", "loc": "Canada", "img": "assets/home-b/reviews/stephane-zanoni.webp"}, {"c": "tx", "q": "Their design expertise is outstanding, and their willingness to dive deep into the details is refreshing.", "n": "CTO, Tech Company", "r": "", "loc": "Fort Worth, United States", "img": ""}, {"c": "msp", "q": "They seemed to simply understand us and our aesthetic.", "n": "CEO, SaaS Company", "r": "", "loc": "Minneapolis, United States", "img": ""}, {"c": "mar", "q": "They were professional, and they were extremely good at what they did.", "n": "CEO, Combat Sales LLC", "r": "", "loc": "Marietta, United States", "img": ""}, {"c": "mia", "q": "They are extremely adaptive, responsive, and are a pleasure to work with.", "n": "Ryan McHenry", "r": "Product Manager, Gridics", "loc": "Miami, United States", "img": ""}, {"c": "va", "q": "In addition to being accommodating and fun to work with, Cieden acts as a true partner by providing invaluable feedback to help improve end products.", "n": "Rachael T.", "r": "Healthcare", "loc": "Virginia, United States", "img": "assets/home-b/reviews/rachael.webp"}, {"c": "va", "q": "They were enthusiastic about the product and excited to give suggestions regarding features and subtleties of the app.", "n": "Lucas Mezalira", "r": "Founder, Education Startup", "loc": "Richmond, United States", "img": "assets/home-b/reviews/lucas-mezalira.webp"}, {"c": "bos", "q": "They went above and beyond on everything, offering multiple designs when I wasn’t sure what I wanted, responding quickly to all feedback, and even improving mobile screens after I had approved a final design, simply because they thought they could do better.", "n": "Heather Cole-Mullen", "r": "IT Solutions", "loc": "Boston, United States", "img": "assets/home-b/reviews/heather.webp"}, {"c": "bos", "q": "Their team can synthesize and distill provided information to develop comprehensive solutions.", "n": "CEO, Data Software Company", "r": "", "loc": "New York, United States", "img": ""}, {"c": "lon", "q": "Working with Cieden was an enjoyable experience from start to finish. In addition to providing excellent documentation, Cieden’s attention to detail helped us to think about many of the deeper features in ways that will directly translate into better UX for our clients.", "n": "Katherine O’Donnell", "r": "CIO, Immobel", "loc": "London, United Kingdom", "img": "assets/home-b/reviews/katherine.webp"}, {"c": "lon", "q": "Katya and Cieden were great to work with and very responsive to changes in the project. They were especially good at the over design and taking our apps to an easier-to-use level.", "n": "Vance Russell", "r": "Biodiversity Lead, Ecosulis", "loc": "United Kingdom", "img": "assets/home-b/reviews/vance.webp"}, {"c": "lon", "q": "They treated this project with the utmost respect and gave it the attention it deserved.", "n": "Tristan Senycia", "r": "Founding Partner, Product Management Consultancy", "loc": "London, United Kingdom", "img": ""}, {"c": "lon", "q": "Their scope of knowledge and ability to execute to our satisfaction is most impressive.", "n": "Director, Healthcare Company", "r": "", "loc": "United Kingdom", "img": ""}, {"c": "nl", "q": "Cieden was able to break down a large project into bitesize chunks and then delivered amazing results.", "n": "Simon D", "r": "Co-Founder, Logistics Company", "loc": "Amsterdam, Netherlands", "img": ""}, {"c": "bdx", "q": "Cieden team was responsive and easy to work with, not to mention skilled. They immediately had ideas about how to approach the project. I also liked that they clearly had a set process.", "n": "Lorraine Tobias", "r": "Product Manager, Education", "loc": "Bordeaux, France", "img": "assets/home-b/reviews/lorraine.webp"}, {"c": "es", "q": "They worked very efficiently, delivering high-quality work at a fast pace.", "n": "CEO, SaaS Platform", "r": "", "loc": "Bilbao, Spain", "img": ""}, {"c": "de", "q": "They've always been professional and timely in their responses.", "n": "Nuno Umbelino", "r": "CPO, Lykon", "loc": "Berlin, Germany", "img": ""}, {"c": "de", "q": "I'm impressed with how they adjust to our workflows and schedule.", "n": "Viktor Shcherban", "r": "CTO, TimberBase", "loc": "Berlin, Germany", "img": "assets/home-b/reviews/viktor-shcherban.webp"}, {"c": "fi", "q": "The quality of the designs and very good communication stood out.", "n": "Riku Poutanen", "r": "CMO, Fiksu Ruoka Oy", "loc": "Finland", "img": "assets/home-b/reviews/riku-poutanen.webp"}, {"c": "bg", "q": "I really liked the professionalism and speed that they showed.", "n": "Product Manager, Banking Services Company", "r": "", "loc": "Sofia, Bulgaria", "img": ""}, {"c": "kw", "q": "Their organization and timeliness provided us with a satisfying working experience.", "n": "Owner & General Manager, IT Company", "r": "", "loc": "Kuwait City, Kuwait", "img": ""}, {"c": "sa", "q": "Their efforts were amazing, which led to great results.", "n": "Imad Mousa", "r": "CBDO, Alphaiota", "loc": "Riyadh, Saudi Arabia", "img": ""}, {"c": "dxb", "q": "Cieden overhauled the UI/UX of a delivery app, with the goal of generating more revenue. The new design has contributed to a significant increase in conversions.", "n": "Nader Amiri", "r": "Founder of el Grocer", "loc": "Dubai, United Arab Emirates", "img": "assets/home-b/reviews/nader.webp"}, {"c": "ph", "q": "Cieden went above and beyond just delivering the final piece (Figma designs), as they really took it upon themselves to understand our users’ challenges, the actual use cases for the features we wanted.", "n": "Jen", "r": "Food delivery company", "loc": "Philippines", "img": "assets/home-b/reviews/jen.webp"}, {"c": "per", "q": "They are prompt, concise, and on time.", "n": "Director, BlueSky Digital Labs", "r": "", "loc": "Perth, Australia", "img": ""}, {"c": "syd", "q": "They knew what they were doing and had a passion for their job, which showed in their work quality.", "n": "Shad Mortazavi", "r": "CEO & Managing Director, Openiq", "loc": "Sydney, Australia", "img": ""}], "topics": [{"c": "comm", "q": "They are prompt, concise, and on time.", "n": "Director, BlueSky Digital Labs", "r": "", "loc": "Perth, Australia", "img": ""}, {"c": "comm", "q": "The quality of the designs and very good communication stood out.", "n": "Riku Poutanen", "r": "CMO, Fiksu Ruoka Oy", "loc": "Finland", "img": "assets/home-b/reviews/riku-poutanen.webp"}, {"c": "comm", "q": "They took a lot of work off our plate but kept us informed throughout the project.", "n": "Katherine O'Donnell", "r": "CIO, Immobel", "loc": "London, UK", "img": "assets/home-b/reviews/katherine-odonnell.webp"}, {"c": "quality", "q": "Their design expertise is outstanding, and their willingness to dive deep into the details is refreshing.", "n": "CTO, Tech Company", "r": "", "loc": "Fort Worth, USA", "img": ""}, {"c": "quality", "q": "They worked very efficiently, delivering high-quality work at a fast pace.", "n": "CEO, SaaS Platform", "r": "", "loc": "Bilbao, Spain", "img": ""}, {"c": "quality", "q": "They knew what they were doing and had a passion for their job, which showed in their work quality.", "n": "Shad Mortazavi", "r": "CEO & Managing Director, Openiq", "loc": "Sydney, Australia", "img": ""}, {"c": "easy", "q": "They are extremely adaptive, responsive, and are a pleasure to work with.", "n": "Ryan McHenry", "r": "Product Manager, Gridics", "loc": "Miami, USA", "img": ""}, {"c": "easy", "q": "They seemed to simply understand us and our aesthetic.", "n": "CEO, SaaS Company", "r": "", "loc": "Minneapolis, USA", "img": ""}, {"c": "easy", "q": "Cieden was very friendly and professional.", "n": "Vlad Shlosberg", "r": "CEO, Foqal", "loc": "San Francisco, USA", "img": "assets/home-b/reviews/vlad-shlosberg.webp"}, {"c": "timely", "q": "The team exceeded expectations and delivered the final prototype ahead of schedule and budget.", "n": "Co-Founder, Health & Wellness Business", "r": "", "loc": "Los Angeles, USA", "img": ""}, {"c": "timely", "q": "We were impressed with their responsiveness and quick turnaround time.", "n": "Director, Healthcare Firm", "r": "", "loc": "London, UK", "img": ""}, {"c": "timely", "q": "They've always been professional and timely in their responses.", "n": "Nuno Umbelino", "r": "CPO, Lykon", "loc": "Berlin, Germany", "img": ""}, {"c": "pro", "q": "I really liked the professionalism and speed that they showed.", "n": "Product Manager, Banking Services Company", "r": "", "loc": "Sofia, Bulgaria", "img": ""}, {"c": "pro", "q": "They were professional, and they were extremely good at what they did.", "n": "CEO, Combat Sales LLC", "r": "", "loc": "Marietta, USA", "img": ""}, {"c": "pro", "q": "Their experience and professionalism were impressive.", "n": "Head of Product, Sports Training Company", "r": "", "loc": "San Diego, USA", "img": ""}, {"c": "feedback", "q": "Feedback was well received, and the team at Cieden was not afraid to push for things they felt strongly about.", "n": "Lorraine Tobias", "r": "Product Manager", "loc": "Bordeaux, France", "img": ""}, {"c": "feedback", "q": "They can think on their feet and provide valuable feedback to our product team.", "n": "Stéphane Zanoni", "r": "CTO, RivaEngine.com", "loc": "Canada", "img": "assets/home-b/reviews/stephane-zanoni.webp"}, {"c": "feedback", "q": "They were enthusiastic about the product and excited to give suggestions regarding features and subtleties of the app.", "n": "Lucas Mezalira", "r": "Founder, Education Startup", "loc": "Richmond, USA", "img": "assets/home-b/reviews/lucas-mezalira.webp"}, {"c": "flex", "q": "I'm impressed with how they adjust to our workflows and schedule.", "n": "Viktor Shcherban", "r": "CTO, TimberBase", "loc": "Berlin, Germany", "img": "assets/home-b/reviews/viktor-shcherban.webp"}, {"c": "flex", "q": "They are extremely adaptive, responsive, and are a pleasure to work with.", "n": "Ryan McHenry", "r": "Product Manager, Gridics", "loc": "Miami, USA", "img": ""}, {"c": "pm", "q": "Cieden was able to break down a large project into bitesize chunks and then delivered amazing results.", "n": "Simon D", "r": "Co-Founder, Logistics Company", "loc": "Amsterdam, Netherlands", "img": ""}, {"c": "pm", "q": "Their organization and timeliness provided us with a satisfying working experience.", "n": "Owner & General Manager, IT Company", "r": "", "loc": "Kuwait City, Kuwait", "img": ""}, {"c": "pm", "q": "Their team can synthesize and distill provided information to develop comprehensive solutions.", "n": "CEO, Data Software Company", "r": "", "loc": "New York, USA", "img": ""}]};
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- soft reveal: fade, rise and un-blur as blocks enter ---------- */
  const rev = $$('[data-q]');
  if (reduced) rev.forEach(el => el.classList.add('q-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('q-in'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(el => io.observe(el));
  }

  /* ---------- challenge tabs ---------- */
  const chTabs = $$('.q-ch .q-tab'), chPanes = $$('.q-ch .q-chp');
  chTabs.forEach((t, i) => t.addEventListener('click', () => {
    chTabs.forEach((x, n) => { x.classList.toggle('on', n === i); x.setAttribute('aria-selected', String(n === i)); });
    chPanes.forEach((x, n) => x.classList.toggle('on', n === i));
  }));

  /* ---------- why: numbers count up and bars fill once visible ---------- */
  const nums = $$('.q-num [data-to]');
  const count = (el) => {
    const to = +el.dataset.to, t0 = performance.now(), dur = 1400;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), v = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * v); if (k < 1) requestAnimationFrame(step); };
    reduced ? (el.textContent = to) : requestAnimationFrame(step);
  };
  const cio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { count(en.target); en.target.closest('.q-stat').classList.add('q-go'); cio.unobserve(en.target); } }), { threshold: .6 });
  nums.forEach(n => cio.observe(n));

  /* ---------- reviews: tabs with a sliding underline ---------- */
  const rts = $$('.q-rt'), rps = $$('.q-rp'), bar = $('.q-rt-bar');
  const moveBar = () => { const on = $('.q-rt.on'); if (!on || !bar) return; bar.style.width = on.offsetWidth + 'px'; bar.style.transform = `translateX(${on.offsetLeft}px)`; };
  const showPanel = (name) => {
    rts.forEach(t => { const on = t.dataset.p === name; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); });
    rps.forEach(p => { const on = p.dataset.p === name; p.hidden = !on; p.classList.toggle('on', on); });
    moveBar();
    if (name === 'map') mapView.start(); else mapView.stop();
    if (name === 'topics') topView.start(); else topView.stop();
  };
  rts.forEach(t => t.addEventListener('click', () => showPanel(t.dataset.p)));
  addEventListener('resize', moveBar); setTimeout(moveBar, 50); document.fonts && document.fonts.ready.then(moveBar);

  /* a quote card with arrows and a counter; the set decides which pin/chip lights up */
  const quoteView = (set, list, onChange) => {
    const box = $(`.q-qc[data-set="${set}"]`);
    box.innerHTML = `<figure class="q-q"><svg class="q-qm" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5a2 2 0 0 1 2 2v6c0 3.1-1.9 5.6-5 6.3l-.6-1.6c1.7-.6 2.8-2 3-3.7H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3Zm9 0a2 2 0 0 1 2 2v6c0 3.1-1.9 5.6-5 6.3l-.6-1.6c1.7-.6 2.8-2 3-3.7H15a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3Z"/></svg><blockquote></blockquote><figcaption></figcaption></figure>
      <div class="q-qn"><button type="button" class="q-arr" data-d="-1" aria-label="Previous review">←</button><span class="q-ct"></span><button type="button" class="q-arr" data-d="1" aria-label="Next review">→</button></div>`;
    const fig = $('.q-q', box), bq = $('blockquote', box), cap = $('figcaption', box), ct = $('.q-ct', box);
    let i = 0, timer = 0, live = false, hover = false;
    const draw = (n, anim = true) => {
      i = (n + list.length) % list.length; const r = list[i];
      const fill = () => {
        bq.textContent = r.q;
        cap.innerHTML = `${r.img ? `<img src="${r.img}" alt="">` : `<span class="q-av" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4"/><path d="M4.5 20.5c.9-3.8 3.9-6 7.5-6s6.6 2.2 7.5 6"/></svg></span>`}<span><b>${esc(r.n)}</b>${r.r ? `<span>${esc(r.r)}</span>` : ''}<em>${esc(r.loc)}</em></span>`;
        ct.textContent = `${i + 1} / ${list.length}`; onChange(r, i);
        fig.classList.remove('out');
      };
      if (anim && !reduced) { fig.classList.add('out'); setTimeout(fill, 260); } else fill();
    };
    box.addEventListener('click', e => { const a = e.target.closest('.q-arr'); if (a) { draw(i + +a.dataset.d); restart(); } });
    box.addEventListener('mouseenter', () => hover = true); box.addEventListener('mouseleave', () => hover = false);
    const restart = () => { clearInterval(timer); if (live && !reduced) timer = setInterval(() => { if (!hover && !document.hidden) draw(i + 1); }, 6000); };
    draw(0, false);
    return { go: (n) => { draw(n); restart(); }, start: () => { live = true; restart(); }, stop: () => { live = false; clearInterval(timer); }, get i() { return i; } };
  };

  // clients worldwide: the pin of the current reviewer pulses
  const pins = $$('.q-pin');
  const mapView = quoteView('map', DATA.map, (r) => pins.forEach(p => p.classList.toggle('on', p.dataset.c === r.c)));
  pins.forEach(p => {
    p.addEventListener('click', () => mapView.go(+p.dataset.r));
    p.addEventListener('mouseenter', () => p.classList.add('hot')); p.addEventListener('mouseleave', () => p.classList.remove('hot'));
  });

  // what clients mention: the topic of the current review lifts out of the cloud
  const chips = $$('.q-chip');
  const topView = quoteView('topics', DATA.topics, (r) => chips.forEach(c => c.classList.toggle('on', c.dataset.c === r.c)));
  chips.forEach(c => c.addEventListener('click', () => topView.go(+c.dataset.r)));

})();

// What we believe in: each case picture is drawn at 560x385 and stepped through one function while its card is open
(() => {
  const arts = [...document.querySelectorAll('#believe .wb-art')];
  if (!arts.length) return;
  const fit = () => arts.forEach(a => a.style.setProperty('--ws', (a.clientWidth / 560).toFixed(4)));
  new ResizeObserver(fit).observe(document.querySelector('#believe')); fit();
  const MAX = [4, 7, 4, 5, 3, 4];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let step = 0, hold = 0, vis = false, cur = -1;
  const tick = () => {
    const card = document.querySelector('#believe .wb-card.on'); if (!card) return;
    const i = +card.dataset.i, st = card.querySelector('.wbs');
    if (i !== cur) { cur = i; step = 0; hold = 0; document.querySelectorAll('#believe .wbs').forEach(w => w.dataset.s = '0'); }
    if (reduced) { st.dataset.s = MAX[i]; return; }
    if (!vis) return;
    if (step < MAX[i]) step++; else if (++hold > 2) { step = 0; hold = 0; }
    st.dataset.s = String(step);
  };
  setInterval(tick, 1100); tick();
  new IntersectionObserver(([en]) => { vis = en.isIntersecting; }, { threshold: .2 }).observe(document.querySelector('#believe'));
})();

// Clients worldwide: hovering a pin shows its city and country
(() => {
  const map = document.querySelector('.q-map'); if (!map) return;
  const tip = document.createElement('span'); tip.className = 'q-pin-tip'; tip.setAttribute('aria-hidden', 'true'); map.appendChild(tip);
  const show = (p) => {
    tip.textContent = (p.getAttribute('aria-label') || '').replace(/,\s*\d+\s+reviews?$/, '');
    tip.style.left = p.style.left; tip.style.top = p.style.top; tip.classList.add('on');
  };
  const hide = () => tip.classList.remove('on');
  map.querySelectorAll('.q-pin').forEach(p => {
    p.addEventListener('mouseenter', () => show(p)); p.addEventListener('focus', () => show(p));
    p.addEventListener('mouseleave', hide); p.addEventListener('blur', hide);
  });
})();

// What makes complex product design work: a full-screen pinned scene. Scrolling through it walks the
// numbered principles on the left (active one darkens) and swaps the matching case card on the right.
(() => {
  const sec = document.querySelector('#believe'); if (!sec) return;
  const root = sec.querySelector('.card-swap');
  const stage = sec.querySelector('.wb-stage');
  const tabs = [...sec.querySelectorAll('.wb-tab')], cards = [...sec.querySelectorAll('.wb-card')];
  const n = tabs.length; if (!n) return;
  const desk = matchMedia('(min-width: 901px)');
  let cur = 0;
  const mark = i => {
    tabs.forEach((t, k) => { t.classList.toggle('on', k === i); t.classList.toggle('past', k < i); t.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    cards.forEach((c, k) => c.classList.toggle('on', k === i));
  };
  const api = root && window.CardSwap ? window.CardSwap(root, {
    width: 520, height: 398, delay: 4500, theme: 'light', cardRadius: 18, autoplay: !desk.matches, pauseOnHover: true, draggable: !desk.matches,
    skewAmount: 0, cardDistance: 0, verticalDistance: 44, depth: 45, visibleCards: 6, hoverSpread: 0.15, parallax: 0, fadeOut: true,
    onChange: i => { if (!desk.matches) { cur = i; mark(i); } }
  }) : null;
  // bring card i to the front by the shortest way round the deck
  const show = i => {
    if (!api) return;
    const f = api.front(); if (f === i) return;
    const fwd = (i - f + n) % n;
    if (n - fwd < fwd) for (let k = 0; k < n - fwd; k++) api.prev(); else api.goTo(i);
  };
  const go = i => { if (i === cur) return; cur = i; mark(i); show(i); };
  mark(0);

  // pin the stage: CSS sticky without ScrollSmoother, a ScrollTrigger pin with it
  let pinned = null;
  const pin = () => {
    if (pinned || !desk.matches) return;
    if (window.ScrollTrigger && window.ScrollSmoother && ScrollSmoother.get()) {
      stage.style.position = 'relative';
      pinned = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', pin: stage, pinSpacing: false });
    }
  };
  if (document.readyState === 'complete') pin(); else addEventListener('load', pin);

  const progress = () => { const r = sec.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); };
  const tick = () => {
    if (!desk.matches) return;
    const p = progress();
    sec.style.setProperty('--wb-p', p.toFixed(4));
    go(Math.min(n - 1, Math.floor(p * n * 0.999)));
  };
  let raf = 0;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  // ScrollSmoother moves content with transforms: keep ticking while the section is near the viewport
  let near = false;
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) loop(); }, { rootMargin: '100px' }).observe(sec);
  const loop = () => { tick(); if (near) requestAnimationFrame(loop); };

  // clicking a principle scrolls to its step
  tabs.forEach((t, i) => {
    t.setAttribute('tabindex', '0');
    const jump = () => {
      if (!desk.matches) { go(i); return; }
      const r = sec.getBoundingClientRect(), y = scrollY + r.top + (i + 0.5) / n * (r.height - innerHeight);
      const sm = window.ScrollSmoother && ScrollSmoother.get();
      sm ? sm.scrollTo(y, true) : scrollTo({ top: y, behavior: 'smooth' });
    };
    t.addEventListener('click', e => { if (!e.target.closest('a')) jump(); });
    t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); } });
  });
})();
