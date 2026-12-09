/* Dr. Emily · Concept B3 "Split". Plain JavaScript, no dependencies.
   Everything here is an enhancement: with scripts off, both views show in full and
   every animated piece shows its finished state. Nothing is stored or sent anywhere. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = !reduce && 'IntersectionObserver' in window;
  if (anim) root.classList.add('anim');
  function clamp(n) { return Math.max(0, Math.min(1, n)); }

  /* ---- 1. "Highlight items to confirm" toggle -------------------------------- */
  var tbc = $('#tbc-toggle');
  if (tbc) tbc.addEventListener('click', function () {
    var on = tbc.getAttribute('aria-pressed') !== 'true';
    tbc.setAttribute('aria-pressed', String(on));
    root.classList.toggle('show-tbc', on);
    window.dispatchEvent(new Event('scroll'));
  });

  /* ---- 2. Two views switched by the hash (#home, #fees, or a section id) ----- */
  var views = $$('.view'), main = $('#main'), firstRoute = true;
  function route() {
    var id = decodeURIComponent((location.hash || '#home').slice(1));
    var target = id ? doc.getElementById(id) : null;
    var view = target && target.closest('.view');
    if (!view) { if (target && !firstRoute) return; view = views[0]; target = view; }
    /* a section that only exists in the review layer: fall back to the top of its view */
    if (target !== view && !target.getClientRects().length && !view.hidden) target = view;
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
      /* web fonts can land after this and move the page; land on the target again */
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { setTimeout(function () { target.scrollIntoView(); }, 60); });
    }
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

  /* ---- 5. Consultation bar: steps aside while the two contact buttons are on screen */
  var cbar = $('#cbar');
  if (cbar && 'IntersectionObserver' in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      cbar.classList.toggle('is-away', seen.size > 0);
    }, { threshold: 0.5 });
    $$('[data-cta-zone]').forEach(function (z) { io.observe(z); });
  }

  /* ---- 6. Figures band: count up once when scrolled into view ----------------- */
  var figs = $('#figs');
  if (figs && anim) (function () {
    var nums = $$('[data-count]', figs).map(function (el) {
      var f = el.closest('.fig'), i = $$('.fig', figs).indexOf(f);
      el.textContent = '1';
      return { el: el, to: +el.getAttribute('data-count'), delay: i * 140 };
    });
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    function run() {
      figs.classList.add('is-in');
      var t0 = performance.now(), D = 1500;
      (function tick(now) {
        var live = false;
        nums.forEach(function (n) {
          var t = clamp((now - t0 - n.delay) / D);
          if (t < 1) live = true;
          n.el.textContent = String(Math.max(1, Math.round(n.to * ease(t)))); /* never shows 0: "0 psychologist" would be wrong even for a moment */
        });
        if (live) requestAnimationFrame(tick);
      })(t0);
    }
    var fio = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { fio.disconnect(); run(); }
    }, { threshold: 0.45 });
    fio.observe(figs);
  })();

  /* ---- 7. Gentle reveals ------------------------------------------------------ */
  if (anim) (function () {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); rio.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    $$('.reveal').forEach(function (n) { rio.observe(n); });
  })();

  /* ---- 8. Process: a path with four milestones ---------------------------------
     The line between milestones fills as the visitor scrolls; each dot turns solid
     and its sprig, one leaf fuller than the last, grows in. It only ever fills.
     Without script, or with reduced motion, the finished path is shown. */
  var path = $('#path');
  if (path && anim) (function () {
    var ms = $$('.ms', path), wide = window.matchMedia('(min-width: 62rem)');
    var tgt = ms.map(function () { return 0; }), cur = tgt.slice(), started = false, running = false;
    ms.forEach(function (m) { m.style.setProperty('--f', '0'); });
    function measure() {
      if (!path.getClientRects().length) return;
      var vh = window.innerHeight, tops = ms.map(function (m) { return m.getBoundingClientRect().top; });
      if (wide.matches) {
        var p = clamp((vh * 0.86 - tops[0]) / (vh * 0.4));
        if (p > 0.02) started = true;
        for (var i = 0; i < 3; i++) tgt[i] = Math.max(tgt[i], clamp(p * 3 - i));
      } else {
        if (tops[0] < vh * 0.8) started = true;
        for (var j = 0; j < 3; j++) tgt[j] = Math.max(tgt[j], clamp((vh * 0.66 - tops[j]) / (tops[j + 1] - tops[j])));
      }
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
    function frame() {
      var moving = false;
      for (var i = 0; i < 3; i++) {
        var d = tgt[i] - cur[i];
        if (Math.abs(d) > 0.002) { cur[i] += d * 0.11; moving = true; } else cur[i] = tgt[i];
        ms[i].style.setProperty('--f', cur[i].toFixed(3));
      }
      ms.forEach(function (m, k) { m.classList.toggle('is-on', k === 0 ? started : cur[k - 1] >= 0.985); });
      if (moving) requestAnimationFrame(frame); else running = false;
    }
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    measure();
  })();

  /* ---- 9. Fee estimator (fees.md section 13), ported from Concept C ----------- */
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
     own card and two or more of the first four map to the comprehensive evaluation. */
  function pickCard(concerns) {
    if (concerns.indexOf('school') > -1) return 'iee';
    var core = concerns.filter(function (c) { return SINGLE[c]; });
    if (core.length === 1) return SINGLE[core[0]];
    if (core.length >= 2) return 'comprehensive';
    return null;
  }

  var form = $('[data-estimator]'), out = $('[data-result]'), scale = $('[data-scale]');
  var actions = $('[data-result-actions]'), cardLink = $('[data-card-link]'), lastKey = '';
  function el(tag, cls, html, quiet) { var n = doc.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; if (quiet) n.setAttribute('aria-hidden', 'true'); return n; }
  function tb(s) { return '<span class="tbc">' + s + '</span>'; }
  function fig(lo, hi) { return money(lo) + '<i>to</i>' + money(hi); }
  function markCard(id) {
    $$('.fcard').forEach(function (f) {
      var on = f.id === id;
      f.classList.toggle('is-match', on);
      var m = $('.fcard__match', f);
      if (m) m.hidden = !on;
    });
  }
  function updateEstimate(animate) {
    if (!form) return;
    var whoEl = $('input[name="who"]:checked', form), who = whoEl ? whoEl.value : null;
    var picked = $$('input[name="concern"]:checked', form).map(function (i) { return i.value; });
    var concerns = picked.filter(function (c) { return c !== 'unsure'; });
    var onlyUnsure = picked.length > 0 && concerns.length === 0;
    var key = who + '|' + picked.join(',');
    if (key === lastKey) return;
    lastKey = key;
    var nodes = [], lo = null, hi = null, typ = null, cardId = null;

    if (!picked.length) {
      nodes.push(el('p', 'est__empty', who ? 'Now choose what you’re hoping to understand.' : 'Choose at least one option to see a range.'));
    } else if (onlyUnsure) {
      lo = MIN; hi = MAX;
      nodes.push(el('p', 'est__figure', fig(MIN, MAX), true)); /* the sentence below says the same to screen readers */
      nodes.push(el('p', '', 'That’s a fine place to start, and it’s what the 15-minute consultation is for. Most evaluations I do cost between <strong>' +
        money(MIN) + ' and ' + money(MAX) + '</strong>. Tell me what you’ve noticed, and I’ll tell you which kind fits.'));
    } else if (!who) {
      nodes.push(el('p', 'est__empty', 'Now choose who the evaluation is for.'));
    } else {
      var c = CARDS[pickCard(concerns)];
      lo = c.lo; hi = c.hi; typ = c.typ; cardId = c.id;
      nodes.push(el('p', 'est__figure', fig(c.lo, c.hi), true));
      nodes.push(el('p', 'est__typ', 'Most fall around ' + money(c.typ), true));
      nodes.push(el('p', '', 'For <strong>' + WHO[who] + '</strong>, with questions about <strong>' +
        joinList(concerns.map(function (k) { return CONCERN[k]; })) + '</strong>, I’d most likely suggest <strong>' + c.name +
        '</strong>. Evaluations like this typically cost <strong>' + money(c.lo) + ' to ' + money(c.hi) +
        '</strong>, and most fall around <strong>' + money(c.typ) + '</strong>. Expect about <strong>' + tb(c.hours) +
        '</strong> of testing in person, and your written report about <strong>' + tb(TURNAROUND) + '</strong> after the last visit.'));
    }

    out.textContent = '';
    nodes.forEach(function (n) { out.appendChild(n); });
    out.classList.remove('is-fresh');
    if (animate !== false && anim) { void out.offsetWidth; out.classList.add('is-fresh'); }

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

  /* ---- 10. "Who needs answers?" cards: carry the choice to question 1 --------- */
  $$('[data-who]').forEach(function (a) {
    a.addEventListener('click', function () {
      var radio = form && $('input[name="who"][value="' + a.getAttribute('data-who') + '"]', form);
      if (!radio) return;
      radio.checked = true;
      updateEstimate(false);
      /* after the view has switched and scrolled, put the keyboard on the chosen answer */
      setTimeout(function () { radio.focus({ preventScroll: true }); }, 80);
    });
  });

  route();
  updateEstimate(false);
})();
