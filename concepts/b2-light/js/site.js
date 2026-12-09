/* Dr. Emily · Concept B2 "Light". Plain JavaScript, no dependencies.
   Everything here is an enhancement: with scripts off, both views show in full,
   the three licence lines are drawn and the report page is in focus. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function onReduceChange(fn) { if (reduce.addEventListener) reduce.addEventListener('change', fn); else if (reduce.addListener) reduce.addListener(fn); }

  /* ---- 1. "Highlight items to confirm" toggle -------------------------------- */
  var tbc = $('#tbc-toggle');
  if (tbc) tbc.addEventListener('click', function () {
    var on = tbc.getAttribute('aria-pressed') !== 'true';
    tbc.setAttribute('aria-pressed', String(on));
    root.classList.toggle('show-tbc', on);
    window.dispatchEvent(new Event('scroll'));
  });

  /* ---- 2. Two views switched by the hash (#home, #fees, or a section id) ----- */
  var views = $$('.view'), main = $('#main'), firstRoute = true, focusAfterRoute = null;
  function route() {
    var id = decodeURIComponent((location.hash || '#home').slice(1));
    var target = id ? doc.getElementById(id) : null;
    var view = target && target.closest('.view');
    if (!view) { if (target && !firstRoute) return; view = views[0]; target = view; }
    var changed = view.hidden || firstRoute;
    views.forEach(function (v) { v.hidden = v !== view; });
    doc.title = view.getAttribute('data-title');
    $$('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === view.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    closeMenu();
    if (target === view) {
      window.scrollTo(0, 0);
      if (!firstRoute) main.focus({ preventScroll: true });
    } else if (changed) {
      target.scrollIntoView();
    }
    if (focusAfterRoute) { focusAfterRoute.focus({ preventScroll: true }); focusAfterRoute = null; }
    firstRoute = false;
    window.dispatchEvent(new Event('scroll'));
  }
  window.addEventListener('hashchange', route);
  /* a bare #home or #fees means "top of that view": undo the browser's own jump past the header */
  window.addEventListener('load', function () {
    var el = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el || el.classList.contains('view')) { window.scrollTo(0, 0); setTimeout(function () { if (window.scrollY < 400) window.scrollTo(0, 0); }, 60); }
  });

  /* ---- 3. Menu items for pages that are not in the concept ------------------- */
  var soon = $('#soon'), soonTimer;
  doc.addEventListener('click', function (e) {
    var el = e.target.closest('[data-soon]');
    if (!el || !soon) return;
    var r = el.getBoundingClientRect();
    soon.textContent = 'Not part of this preview';
    var w = soon.offsetWidth, h = soon.offsetHeight;
    var x = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    var y = r.bottom + 6; if (y + h > window.innerHeight - 70) y = r.top - h - 6;
    soon.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    soon.classList.add('is-on');
    clearTimeout(soonTimer);
    soonTimer = setTimeout(function () { soon.classList.remove('is-on'); }, 2400);
  });
  window.addEventListener('scroll', function () { if (soon) soon.classList.remove('is-on'); }, { passive: true });

  /* ---- 4. Phone and tablet menu ---------------------------------------------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function closeMenu() { if (nav) nav.classList.remove('is-open'); if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; } }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) { closeMenu(); menuBtn.focus(); } });

  /* ---- 5. Consultation bar: steps aside while a contact pair is on screen ----- */
  var cbar = $('#cbar');
  if (cbar && 'IntersectionObserver' in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      cbar.classList.toggle('is-away', seen.size > 0);
    }, { threshold: 0.35 });
    $$('[data-cta-zone]').forEach(function (z) { io.observe(z); });
  }

  /* ---- 6. Three licenses: three lines draw in and become one, once ------------
     The drawn state is the default in the stylesheet. The script only holds the
     lines back until the diagram is on screen. Reduced motion: drawn, no movement. */
  var braid = $('#braid');
  if (braid) {
    if ('IntersectionObserver' in window) {
      var bio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { braid.classList.add('is-in'); bio.disconnect(); }
      }, { threshold: 0.55 });
      bio.observe(braid);
    } else braid.classList.add('is-in');
  }

  /* ---- 7. Process: the report comes into focus --------------------------------
     The page starts soft and sharpens by one stop as each of the four steps is
     reached, ending crisp. It only ever sharpens; it does not blur again on the
     way back up. Decorative (aria-hidden). Without scripts or with reduced
     motion the page is simply in focus. */
  var rep = $('#rep'), stepsEl = $('#steps');
  if (rep && stepsEl) (function () {
    var steps = $$('.step', stepsEl), ticks = $$('.rep__ticks li', rep), best = -1, queued = false;
    function setStop(n) {
      rep.setAttribute('data-stop', String(n));
      ticks.forEach(function (t, i) { t.classList.toggle('is-on', i < n); });
    }
    function measure() {
      queued = false;
      if (reduce.matches || !stepsEl.offsetParent) return;
      var line = window.innerHeight * 0.6, n = 0;
      steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i + 1; });
      if (n > best) { best = n; setStop(n); }
    }
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(measure); } }
    if (!reduce.matches) { measure(); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); }
    onReduceChange(function () { if (reduce.matches) { best = 4; setStop(4); } });
    if ('IntersectionObserver' in window) {
      var cur = new IntersectionObserver(function (en) {
        en.forEach(function (e) { e.target.classList.toggle('is-current', e.isIntersecting); });
      }, { rootMargin: '-35% 0px -45% 0px' });
      steps.forEach(function (s) { cur.observe(s); });
    }
  })();

  /* ---- 8. Fee estimator (content/concepts/fees.md section 13; ported from Concept C) */
  var CARDS = {
    adhd:          { name: 'an ADHD evaluation',                    lo: 1800, hi: 2800, typ: 2300, hours: '3 to 4 hours', id: 'fee-adhd' },
    autism:        { name: 'an autism evaluation',                  lo: 2400, hi: 3400, typ: 2900, hours: '4 to 5 hours', id: 'fee-autism' },
    learning:      { name: 'a dyslexia and learning evaluation',    lo: 2400, hi: 3600, typ: 3000, hours: '4 to 6 hours', id: 'fee-learning' },
    comprehensive: { name: 'a comprehensive diagnostic evaluation', lo: 3800, hi: 4800, typ: 4200, hours: '6 to 8 hours', id: 'fee-comprehensive' },
    iee:           { name: 'an Independent Educational Evaluation', lo: 3200, hi: 4800, typ: 4000, hours: '6 to 8 hours', id: 'fee-iee' }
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
  /* The mapping table, in order: a school evaluation wins; otherwise one concern maps to its
     own card, and two or more of the first four map to the comprehensive evaluation. */
  function pickCard(concerns) {
    if (concerns.indexOf('school') > -1) return 'iee';
    var core = concerns.filter(function (c) { return SINGLE[c]; });
    if (core.length === 1) return SINGLE[core[0]];
    if (core.length >= 2) return 'comprehensive';
    return null;
  }

  var form = $('[data-estimator]'), out = $('[data-result]'), scale = $('[data-scale]');
  var actions = $('[data-result-actions]'), cardLink = $('[data-card-link]'), lastKey = null;

  function el(tag, cls, html, quiet) { var n = doc.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; if (quiet) n.setAttribute('aria-hidden', 'true'); return n; }
  function mark(s) { return '<span class="tbc">' + s + '</span>'; }
  function markCard(id) {
    $$('.fee').forEach(function (f) {
      var on = f.id === id;
      f.classList.toggle('is-match', on);
      var m = $('.fee__match', f);
      if (m) m.hidden = !on;
    });
  }

  function updateEstimate(animate) {
    if (!form || !out) return;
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
      nodes.push(el('p', 'result__empty', who ? 'Now choose what you’re hoping to understand.' : 'Choose at least one option to see a range.'));
    } else if (onlyUnsure) {
      lo = MIN; hi = MAX;
      nodes.push(el('p', 'result__figure', mark(money(MIN) + ' to ' + money(MAX)), true)); /* the sentence below says the same to screen readers */
      nodes.push(el('p', '', 'That’s a fine place to start, and it’s what the 15-minute consultation is for. Most evaluations I do cost between <strong>' +
        mark(money(MIN) + ' and ' + money(MAX)) + '</strong>. Tell me what you’ve noticed, and I’ll tell you which kind fits.'));
    } else if (!who) {
      nodes.push(el('p', 'result__empty', 'Now choose who the evaluation is for.'));
    } else {
      var c = CARDS[pickCard(concerns)];
      lo = c.lo; hi = c.hi; typ = c.typ; cardId = c.id;
      nodes.push(el('p', 'result__figure', mark(money(c.lo) + ' to ' + money(c.hi)), true));
      nodes.push(el('p', 'result__typ', 'Most fall around ' + mark(money(c.typ)), true));
      nodes.push(el('p', '', 'For <strong>' + WHO[who] + '</strong>, with questions about <strong>' +
        joinList(concerns.map(function (k) { return CONCERN[k]; })) + '</strong>, I’d most likely suggest <strong>' + c.name +
        '</strong>. Evaluations like this typically cost <strong>' + mark(money(c.lo) + ' to ' + money(c.hi)) +
        '</strong>, and most fall around <strong>' + mark(money(c.typ)) + '</strong>. Expect about <strong>' + mark(c.hours) +
        '</strong> of testing in person, and your written report about <strong>' + mark(TURNAROUND) + '</strong> after the last visit.'));
    }

    out.textContent = '';
    nodes.forEach(function (n) { out.appendChild(n); });
    out.classList.remove('is-fresh');
    if (animate !== false && !reduce.matches) { void out.offsetWidth; out.classList.add('is-fresh'); }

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
    /* "See this fee card": move focus to the card as well as scrolling to it */
    cardLink.addEventListener('click', function () {
      var card = doc.getElementById(cardLink.getAttribute('href').slice(1));
      if (card && card.classList.contains('fee')) setTimeout(function () { card.focus({ preventScroll: true }); }, 0);
    });
  }

  /* ---- 9. "Where would you like to start?" cards -------------------------------
     Each card is one link to the estimator. The script carries the choice into
     question 1 before the Fees view opens. */
  $$('.route[data-who]').forEach(function (a) {
    a.addEventListener('click', function () {
      var radio = form && $('input[name="who"][value="' + a.getAttribute('data-who') + '"]', form);
      if (!radio) return;
      radio.checked = true;
      updateEstimate(false);
      focusAfterRoute = $('#est-h');
      if (location.hash === '#estimator') { history.replaceState(null, '', '#home'); }
    });
  });

  updateEstimate(false);
  route();
})();
