/* Dr. Emily · Concept C, Warm Editorial. Plain JavaScript, no dependencies.
   Nothing here stores or sends anything: choices live in memory for this page view only. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = !reduce && 'IntersectionObserver' in window;
  if (motion) doc.classList.add('motion');

  /* ------------------------------------------------------------ views */
  var views = $$('[data-view]');
  var titles = {
    home: 'ADHD, Autism & Dyslexia Evaluations in Dublin, OH | Dr. Emily',
    fees: 'Fees for Psychological Evaluations & Therapy | Dr. Emily, Dublin, Ohio'
  };
  var current = null;

  function showView(id) {
    if (current === id) return false;
    current = id;
    views.forEach(function (v) { v.classList.toggle('is-active', v.id === id); });
    $$('[data-view-link]').forEach(function (a) {
      if (a.getAttribute('data-view-link') === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.title = titles[id] || titles.home;
    return true;
  }

  function route(initial) {
    var hash = decodeURIComponent(location.hash.replace(/^#/, ''));
    var target = hash ? document.getElementById(hash) : null;
    var view = target ? (target.hasAttribute('data-view') ? target : target.closest('[data-view]')) : null;
    if (!view) { view = document.getElementById('home'); if (hash !== 'top' && hash !== 'main') target = null; }
    var changed = showView(view.id);
    closeMenu();
    if (target && target !== view) {
      // a section inside a view: let layout settle, then scroll to it
      var go = function (b) { target.scrollIntoView({ behavior: b, block: 'start' }); };
      requestAnimationFrame(function () { go((reduce || changed) ? 'instant' : 'smooth'); });
      // on first load the web fonts can arrive after this and move everything down; land again
      if (initial && document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(function () { go('instant'); }, 60); });
    } else if (initial) {
      window.scrollTo(0, 0);
    } else if (changed) {
      window.scrollTo(0, 0);
      var h = $('h1', view);
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
    updateTimeline();
  }
  window.addEventListener('hashchange', function () { route(false); });

  /* ------------------------------------------------------------ header */
  var header = $('.site-header');
  var menuBtn = $('.menu-btn');
  var nav = $('#site-nav');
  function closeMenu() {
    if (!menuBtn) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') !== 'true';
      menuBtn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { closeMenu(); menuBtn.focus(); }
    });
  }

  /* ------------------------------------------------------------ "Not part of this preview" */
  var toast = $('[data-toast]');
  var toastTimer;
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-soon]');
    if (!el) return;
    toast.textContent = '';
    clearTimeout(toastTimer);
    requestAnimationFrame(function () {
      toast.textContent = 'Not part of this preview';
      toast.classList.add('is-on');
      toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2400);
    });
  });

  /* ------------------------------------------------------------ hero routing */
  var chosenWho = null;
  var routeOpts = $$('[data-route]');
  function chooseWho(who, focusCard) {
    chosenWho = who;
    routeOpts.forEach(function (a) {
      if (a.getAttribute('data-route') === who) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    $$('[data-who]').forEach(function (card) {
      var on = card.getAttribute('data-who') === who;
      card.classList.toggle('is-chosen', on);
      $('.who-card__chosen', card).hidden = !on;
      if (on && focusCard) {
        card.classList.add('in');
        card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        card.focus({ preventScroll: true });
      }
    });
    // carry the choice to the estimator's first question
    var radio = $('[data-estimator] input[name="who"][value="' + who + '"]');
    if (radio && !radio.checked) { radio.checked = true; updateEstimate(false); }
  }
  routeOpts.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      chooseWho(a.getAttribute('data-route'), true);
    });
  });

  /* ------------------------------------------------------------ fee estimator (fees.md section 13) */
  var CARDS = {
    adhd:          { name: 'an ADHD evaluation',                       lo: 1800, hi: 2800, typ: 2300, hours: '3 to 4 hours',  id: 'fee-adhd' },
    autism:        { name: 'an autism evaluation',                     lo: 2400, hi: 3400, typ: 2900, hours: '4 to 5 hours',  id: 'fee-autism' },
    learning:      { name: 'a dyslexia and learning evaluation',       lo: 2400, hi: 3600, typ: 3000, hours: '4 to 6 hours',  id: 'fee-learning' },
    comprehensive: { name: 'a comprehensive diagnostic evaluation',    lo: 3800, hi: 4800, typ: 4200, hours: '6 to 8 hours',  id: 'fee-comprehensive' },
    iee:           { name: 'an Independent Educational Evaluation',    lo: 3200, hi: 4800, typ: 4000, hours: '6 to 8 hours',  id: 'fee-iee' }
  };
  var WHO = { child: 'your child', teen: 'your teen', self: 'you' };
  var CONCERN = {
    attention: 'attention and organization',
    autism: 'autism',
    learning: 'reading, writing or math',
    mood: 'anxiety, mood or OCD',
    school: 'a school evaluation you disagree with'
  };
  var SINGLE = { attention: 'adhd', autism: 'autism', learning: 'learning', mood: 'comprehensive' };
  var MIN = 1800, MAX = 4800, TURNAROUND = 'two to three weeks';

  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function joinList(items) {
    if (items.length === 1) return items[0];
    var hasComma = items.some(function (s) { return s.indexOf(',') > -1; });
    var hasAnd = items.some(function (s) { return s.indexOf(' and ') > -1; });
    if (items.length === 2 && !hasComma) return items[0] + (hasAnd ? ', and ' : ' and ') + items[1];
    var sep = hasComma ? '; ' : ', ';
    return items.slice(0, -1).join(sep) + sep + 'and ' + items[items.length - 1];
  }
  /* The mapping table, in order: school evaluation wins; otherwise one concern maps to its
     own card and two or more of the first four map to the comprehensive evaluation. */
  function pickCard(concerns) {
    if (concerns.indexOf('school') > -1) return 'iee';
    var core = concerns.filter(function (c) { return SINGLE[c]; });
    if (core.length === 1) return SINGLE[core[0]];
    if (core.length >= 2) return 'comprehensive';
    return null;
  }

  var form = $('[data-estimator]');
  var out = $('[data-result]');
  var scale = $('[data-scale]');
  var actions = $('[data-result-actions]');
  var cardLink = $('[data-card-link]');
  var lastKey = '';

  function el(tag, cls, html, quiet) { var n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; if (quiet) n.setAttribute('aria-hidden', 'true'); return n; }
  function tbc(s) { return '<span class="tbc">' + s + '</span>'; }

  function markCard(id) {
    $$('.fee').forEach(function (f) {
      var on = f.id === id;
      f.classList.toggle('is-match', on);
      var m = $('.fee__match', f);
      if (m) m.hidden = !on;
    });
  }

  function updateEstimate(animate) {
    if (!form) return;
    var whoEl = $('input[name="who"]:checked', form);
    var who = whoEl ? whoEl.value : null;
    var picked = $$('input[name="concern"]:checked', form).map(function (i) { return i.value; });
    var concerns = picked.filter(function (c) { return c !== 'unsure'; });
    var onlyUnsure = picked.length > 0 && concerns.length === 0;
    var key = who + '|' + picked.join(',');
    if (key === lastKey) return;
    lastKey = key;

    var nodes = [], lo = null, hi = null, typ = null, cardId = null;

    if (!picked.length) {
      nodes.push(el('p', 'result__empty', 'Choose at least one option to see a range.'));
    } else if (onlyUnsure) {
      lo = MIN; hi = MAX;
      nodes.push(el('p', 'result__figure', tbc(money(MIN) + ' to ' + money(MAX)), true)); // the sentence below says the same to screen readers
      nodes.push(el('p', '', 'That’s a fine place to start, and it’s what the 15-minute consultation is for. Most evaluations I do cost between <strong>' +
        tbc(money(MIN) + ' and ' + money(MAX)) + '</strong>. Tell me what you’ve noticed, and I’ll tell you which kind fits.'));
    } else if (!who) {
      nodes.push(el('p', 'result__empty', 'Now choose who the evaluation is for.'));
    } else {
      var c = CARDS[pickCard(concerns)];
      lo = c.lo; hi = c.hi; typ = c.typ; cardId = c.id;
      nodes.push(el('p', 'result__figure', tbc(money(c.lo) + ' to ' + money(c.hi)), true));
      nodes.push(el('p', 'result__typ', 'Most fall around ' + tbc(money(c.typ)), true));
      nodes.push(el('p', '', 'For <strong>' + WHO[who] + '</strong>, with questions about <strong>' +
        joinList(concerns.map(function (k) { return CONCERN[k]; })) + '</strong>, I’d most likely suggest <strong>' + c.name +
        '</strong>. Evaluations like this typically cost <strong>' + tbc(money(c.lo) + ' to ' + money(c.hi)) +
        '</strong>, and most fall around <strong>' + tbc(money(c.typ)) + '</strong>. Expect about <strong>' + tbc(c.hours) +
        '</strong> of testing in person, and your written report about <strong>' + tbc(TURNAROUND) + '</strong> after the last visit.'));
    }

    out.textContent = '';
    nodes.forEach(function (n) { out.appendChild(n); });
    out.classList.remove('is-fresh');
    if (animate !== false && motion) { void out.offsetWidth; out.classList.add('is-fresh'); }

    var hasRange = lo !== null;
    scale.hidden = !hasRange;
    actions.hidden = !hasRange;
    if (hasRange) {
      var r = $('[data-scale-range]'), t = $('[data-scale-typ]');
      r.style.left = ((lo - MIN) / (MAX - MIN) * 100) + '%';
      r.style.width = ((hi - lo) / (MAX - MIN) * 100) + '%';
      t.hidden = typ === null;
      if (typ !== null) t.style.left = ((typ - MIN) / (MAX - MIN) * 100) + '%';
    }
    cardLink.hidden = !cardId;
    if (cardId) cardLink.setAttribute('href', '#' + cardId);
    markCard(cardId);
  }

  if (form) {
    form.addEventListener('change', function () { updateEstimate(true); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('[data-reset]').addEventListener('click', function () {
      form.reset();
      updateEstimate(true);
      var first = $('input[name="who"]', form);
      if (first) first.focus();
    });
  }

  /* ------------------------------------------------------------ scroll: header, sticky cta, timeline */
  var timeline = $('[data-timeline]');
  var steps = timeline ? $$('.step', timeline) : [];
  var best = 0;
  var sticky = $('[data-stickycta]');

  function updateTimeline() {
    if (!timeline || !motion || !timeline.offsetParent) return;
    var r = timeline.getBoundingClientRect();
    var line = window.innerHeight * 0.62;
    var p = Math.max(0, Math.min(1, (line - r.top) / r.height));
    if (p > best) best = p; // the line only ever fills; it does not empty on the way back up
    timeline.style.setProperty('--p', (best * 100) + '%');
    var filled = r.height * best;
    steps.forEach(function (s) { s.classList.toggle('is-reached', s.offsetTop + 22 <= filled + 1 || best >= 0.995); });
  }
  if (timeline && motion) timeline.style.setProperty('--p', '0%');

  // the phone bar steps aside whenever a consultation button in the page is already on screen
  var ctaInView = 0;
  if (sticky && 'IntersectionObserver' in window) {
    var ctaIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { ctaInView += en.isIntersecting ? 1 : (en.target._seen ? -1 : 0); en.target._seen = en.isIntersecting; });
      ctaInView = Math.max(0, ctaInView);
      onScroll();
    });
    $$('main .btn--primary').forEach(function (n) { ctaIo.observe(n); });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      header.classList.toggle('is-stuck', y > 48);
      if (sticky) sticky.classList.toggle('is-on', y > 700 && ctaInView === 0);
      updateTimeline();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ------------------------------------------------------------ reveal on scroll */
  if (motion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    // a sprig clipped to nothing has no area to observe, so watch its parent instead
    $$('.reveal').forEach(function (n) { io.observe(n); });
    $$('.sprig--grow').forEach(function (n) { if (!n.closest('.reveal')) io.observe(n.parentElement); });
  }

  route(true);
  updateEstimate(false);
  onScroll();
})();
