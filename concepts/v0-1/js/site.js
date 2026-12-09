/* Dr. Emily · version 0.1 (from concept B1 "Deep"). Plain JavaScript, no dependencies.
   Everything here is an enhancement: with scripts off, both views show in full.
   Nothing is stored or sent: the estimator's choices live in memory for this page view only. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasIO = 'IntersectionObserver' in window;
  root.classList.add('js');
  /* "motion" turns on every animated start state in the CSS. It is set only here, so a page
     whose script failed, or a visitor who asked for reduced motion, sees finished states. */
  var motion = !reduce.matches && hasIO;
  if (motion) root.classList.add('motion');
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  /* ---- 1. "Highlight items to confirm" toggle -------------------------------- */
  var tbcBtn = $('#tbc-toggle');
  if (tbcBtn) tbcBtn.addEventListener('click', function () {
    var on = tbcBtn.getAttribute('aria-pressed') !== 'true';
    tbcBtn.setAttribute('aria-pressed', String(on));
    root.classList.toggle('show-tbc', on);
    window.dispatchEvent(new Event('resize'));
  });

  /* ---- 2. Two views switched by the hash (#home, #fees, or a section id) ----- */
  var views = $$('.view'), main = $('#main'), firstRoute = true;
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
  function closeMenu() { if (nav) nav.classList.remove('is-open'); root.classList.remove('menu-open'); if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; } }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);   /* the page behind the open menu does not scroll */
    if (open) showHeader();
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  if (nav) nav.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) closeMenu(); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) { closeMenu(); menuBtn.focus(); } });

  /* ---- 4b. Persistent header ----------------------------------------------------
     48rem and up: always at the top edge; compact after about 200px of scrolling.
     Narrower: slides away on the way down and returns as soon as the visitor scrolls up
     (a 10px threshold stops jitter). Always shown near the top of the page, while the menu
     is open and while focus is inside it. */
  var header = $('.header'), wideHeader = window.matchMedia('(min-width: 48rem)'), lastY = window.scrollY, headTick = false;
  function showHeader() { if (header) header.classList.remove('is-hidden'); }
  function updateHeader() {
    headTick = false;
    if (!header) return;
    var y = window.scrollY, wide = wideHeader.matches;
    header.classList.toggle('is-compact', wide && y > 200);
    if (wide || y < 140 || (nav && nav.classList.contains('is-open'))) { showHeader(); lastY = y; return; }
    if (y > lastY + 10) { header.classList.add('is-hidden'); lastY = y; }
    else if (y < lastY - 10) { showHeader(); lastY = y; }
  }
  function queueHeader() { if (!headTick) { headTick = true; requestAnimationFrame(updateHeader); } }
  window.addEventListener('scroll', queueHeader, { passive: true });
  window.addEventListener('resize', function () { if (nav && nav.classList.contains('is-open') && menuBtn && getComputedStyle(menuBtn).display === 'none') closeMenu(); queueHeader(); });
  updateHeader();

  /* ---- 5. Contact bar: steps aside while the two contact buttons are on screen */
  var cbar = $('#cbar');
  if (cbar && hasIO) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      cbar.classList.toggle('is-away', seen.size > 0);
    }, { threshold: 0.35 });
    $$('[data-cta-zone]').forEach(function (z) { io.observe(z); });
  }

  /* ---- 6. The changing word ---------------------------------------------------
     "Evaluations for ADHD" → autism → dyslexia → learning differences → mental health →
     "the whole picture", each underlined by hand as it arrives (CSS). Runs once when the band is in view and rests on the last phrase. The button
     pauses it, and replays it afterwards. Decorative: the full sentence is in the markup. */
  (function () {
    var band = $('#swap'), btn = $('#swap-pause');
    if (!band || !btn || !motion) return;
    var words = $$('.swap__w', band), ticks = $$('.swap__ticks i', band);
    var i = 0, timer = null, paused = false, started = false, done = false;
    var HOLD = 2000, LAST = words.length - 1;
    function show(n) {
      words.forEach(function (w, k) { w.classList.toggle('is-on', k === n); w.classList.toggle('is-out', k < n); });
      ticks.forEach(function (t, k) { t.classList.toggle('is-on', k <= n); });
      i = n;
    }
    function label() {
      btn.classList.toggle('is-done', done);
      btn.setAttribute('aria-pressed', String(paused && !done));
      btn.setAttribute('aria-label', done ? 'Replay the changing words' : (paused ? 'Play the changing words' : 'Pause the changing words'));
    }
    function tick() {
      if (paused) return;
      if (i >= LAST) { done = true; label(); return; }
      show(i + 1);
      if (i >= LAST) { done = true; label(); return; }
      timer = setTimeout(tick, HOLD);
    }
    function start() { started = true; done = false; label(); clearTimeout(timer); timer = setTimeout(tick, HOLD); }
    btn.addEventListener('click', function () {
      if (done) { paused = false; show(0); start(); return; }
      paused = !paused; label();
      clearTimeout(timer);
      if (!paused) timer = setTimeout(tick, 500);
    });
    new IntersectionObserver(function (en, obs) {
      if (en[0].isIntersecting) { obs.disconnect(); start(); }
    }, { threshold: 0.6 }).observe($('.swap__in', band));
    reduce.addEventListener && reduce.addEventListener('change', function () { if (reduce.matches) { clearTimeout(timer); root.classList.remove('motion'); } });
  })();

  /* ---- 7. Entry motion, once: sections fade and rise a little; the time line, the fee
     range bars and the relative-time bars draw in. Finished states without motion. */
  (function () {
    var els = $$('.rv, .tl, .stages');
    if (!motion) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
    /* nothing stays hidden when the page is printed */
    window.addEventListener('beforeprint', function () { els.forEach(function (e) { e.classList.add('is-in'); }); });
  })();

  /* ---- 8. Process: the tangle that pulls straight ------------------------------
     The tangle scribbles itself in when it comes into view. One line leaves it and follows
     the visitor down the page: the stretch behind the moving end is still loose and wavy,
     and it is pulled straight as the end moves on. It passes a bead at each of the four
     numerals and finishes in the leaf sprig. The line only ever advances. Decorative.
     Reduced motion or no observer: the finished drawing, with no movement. */
  (function () {
    var box = $('#thread'), svg = $('#thread-rail'), tangle = $('#thread-tangle'), sprig = $('#thread-sprig'), mark = $('#thread-mark');
    if (!box || !svg || !tangle || !sprig) return;
    var NS = 'http://www.w3.org/2000/svg';
    var path = doc.createElementNS(NS, 'path'); svg.appendChild(path);
    var steps = $$('.step', box), beads = steps.map(function () { var c = doc.createElementNS(NS, 'circle'); c.setAttribute('r', '5.5'); svg.appendChild(c); return c; });
    var pts = [], total = 0, beadAt = [], startY = 0, endY = 1;
    var p = motion ? 0 : 1, best = 0, running = false, armed = !motion;

    function cubic(a, b, c, d, n, out) {
      for (var k = 1; k <= n; k++) {
        var t = k / n, u = 1 - t;
        out.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
                  u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
      }
    }
    /* the finished centre line, as points about 4 px apart, with the distance along it */
    function layout() {
      var b = box.getBoundingClientRect(); if (!b.width) return;
      var t = tangle.getBoundingClientRect(), s = sprig.getBoundingClientRect();
      var S = [t.left - b.left + t.width / 2, t.bottom - b.top];
      var railX = mark ? mark.offsetLeft : S[0];
      /* the stem's foot in the sprig artwork (the sprig's own grow-in is on its <use>, so this box is steady) */
      var E = [s.left - b.left + s.width * 0.078, s.top - b.top + s.height * 0.888];
      var raw = [S.slice()];
      var y0 = S[1];
      if (Math.abs(S[0] - railX) > 2) { cubic(S, [S[0], S[1] + 46], [railX, S[1] + 30], [railX, S[1] + 92], 28, raw); y0 = S[1] + 92; }
      var hookTop = E[1] - 34;
      for (var y = y0 + 4; y < hookTop; y += 4) raw.push([railX, y]);
      raw.push([railX, hookTop]);
      cubic([railX, hookTop], [railX, E[1] + 46], [E[0] - 34, E[1] + 30], E, 30, raw);
      pts = []; total = 0;
      raw.forEach(function (q, k) {
        if (k) total += Math.hypot(q[0] - raw[k - 1][0], q[1] - raw[k - 1][1]);
        pts.push([q[0], q[1], total]);
      });
      startY = S[1]; endY = E[1] + 20;
      beadAt = steps.map(function (st, k) {
        var n = $('.step__n', st).getBoundingClientRect();
        var by = n.top - b.top + n.height * 0.46;
        beads[k].setAttribute('cx', railX.toFixed(1)); beads[k].setAttribute('cy', by.toFixed(1));
        return by - startY + (Math.abs(S[0] - railX) > 2 ? 14 : 0);
      });
      svg.setAttribute('viewBox', '0 0 ' + b.width.toFixed(1) + ' ' + b.height.toFixed(1));
      draw();
    }
    function draw() {
      if (!pts.length) return;
      var loose = Math.min(15, pts[pts.length > 40 ? 40 : 0][0] * 0.55);   /* a narrow rail on a phone keeps the loose end clear of the text */
      var head = total * p, calm = 1 - smooth(0.9, 1, p), d = '';
      for (var k = 0; k < pts.length; k++) {
        var q = pts[k], s = q[2];
        if (s > head) break;
        var behind = head - s;
        /* far behind the moving end the line is straight: fewer points are enough */
        if (behind > 460 && s > 300 && total - s > 260 && k % 6) continue;
        var off = 8.5 * Math.exp(-s / 58) * Math.sin(s / 10.5)                           /* leaving the tangle */
                + (1.5 * Math.sin(s / 97 + 1.3) + 0.8 * Math.sin(s / 41)) * smooth(60, 200, s) * smooth(0, 150, total - s)   /* a hand, not a ruler */
                + calm * loose * (behind / 85) * Math.exp(1 - behind / 85) * (Math.sin(s / 21 - head / 60) + 0.4 * Math.sin(s / 8.7 + head / 33));   /* the loose end */
        d += (d ? 'L' : 'M') + (q[0] + off).toFixed(1) + ' ' + q[1].toFixed(1);
      }
      path.setAttribute('d', d || ('M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1)));
      steps.forEach(function (st, k) {
        var on = head >= beadAt[k];
        st.classList.toggle('is-reached', on); beads[k].classList.toggle('is-on', on);
      });
      box.classList.toggle('is-done', p > 0.992);
    }
    function target() {
      var r = box.getBoundingClientRect();
      var t = (window.innerHeight * 0.64 - r.top - startY) / (endY - startY);
      /* once the sprig's place is comfortably on screen, the line runs on to meet it */
      var sr = sprig.getBoundingClientRect();
      if (t > 0.965 || (t > 0.5 && sr.bottom < window.innerHeight * 0.9)) return 1;
      return clamp(t, 0, 1);
    }
    function frame() {
      if (!running) return;
      if (armed) { best = Math.max(best, target()); p += (best - p) * 0.085; if (best - p < 0.0004) p = best; }
      draw();
      if (p >= 1) { running = false; return; }
      requestAnimationFrame(frame);
    }
    function start() { if (!running && motion && p < 1) { running = true; requestAnimationFrame(frame); } }

    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(box); else window.addEventListener('resize', layout);
    window.addEventListener('resize', layout);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(layout);
    layout();
    if (!motion) { box.classList.add('is-in', 'is-done'); return; }
    /* the tangle draws itself first; the line starts once it is nearly finished */
    new IntersectionObserver(function (en, obs) {
      if (!en[0].isIntersecting) return;
      obs.disconnect(); box.classList.add('is-in');
      setTimeout(function () { armed = true; }, 1500);
    }, { threshold: 0.55 }).observe(tangle);
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else running = false; }, { rootMargin: '10% 0px' }).observe(box);
  })();

  /* ---- 9. Fee estimator (fees.md section 13), ported from concept C ------------- */
  var CARDS = {
    adhd:          { name: 'an ADHD evaluation',                    lo: 1500, hi: 1800, id: 'fee-adhd' },
    autism:        { name: 'an autism evaluation',                  lo: 1900, hi: 2400, id: 'fee-autism' },
    learning:      { name: 'a dyslexia and learning evaluation',    lo: 1950, hi: 2400, id: 'fee-learning' },
    comprehensive: { name: 'a comprehensive diagnostic evaluation', lo: 2250, hi: 3150, id: 'fee-comprehensive' },
    iee:           { name: 'an Independent Educational Evaluation', quote: true, id: 'fee-iee' }
  };
  var WHO = { child: 'your child', teen: 'your teen', self: 'you' };
  var CONCERN = { attention: 'attention and organization', autism: 'autism', learning: 'reading, writing or math', mood: 'anxiety, mood or OCD', school: 'a school evaluation you disagree with' };
  var SINGLE = { attention: 'adhd', autism: 'autism', learning: 'learning', mood: 'comprehensive' };
  var MIN = 1500, MAX = 3150;
  var AST = '\u2060<a class="ast" href="#note-est" tabindex="-1" aria-label="Typical. See the note below.">*</a>';
  var form = $('#est-form'), out = $('#est-out'), scale = $('#est-scale'), actions = $('#est-actions'), cardLink = $('#est-card'), lastKey = '';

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
  function el(tag, cls, html, quiet) { var n = doc.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; if (quiet) n.setAttribute('aria-hidden', 'true'); return n; }
  function figure(lo, hi) { return money(lo) + ' <i>to</i> ' + money(hi) + AST; }
  function markCard(id) {
    $$('.fee').forEach(function (f) {
      var on = f.id === id;
      f.classList.toggle('is-match', on);
      var m = $('.fee__match', f); if (m) m.hidden = !on;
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
    var nodes = [], lo = null, hi = null, cardId = null, quote = false;
    if (!picked.length) {
      nodes.push(el('p', 'est__empty', who ? 'Now choose what you’re hoping to understand.' : 'Choose at least one option to see a range.'));
    } else if (onlyUnsure) {
      lo = MIN; hi = MAX;
      nodes.push(el('p', 'est__figure', figure(MIN, MAX), true));   /* the sentence below says the same to screen readers */
      nodes.push(el('p', '', 'That’s a fine place to start, and it’s what the 15-minute consultation is for. Most evaluations I do cost between <strong>' +
        money(MIN) + ' and ' + money(MAX) + '</strong>.' + AST + ' Tell me what you’ve noticed, and I’ll tell you which kind fits.'));
    } else if (!who) {
      nodes.push(el('p', 'est__empty', 'Now choose who the evaluation is for.'));
    } else {
      var c = CARDS[pickCard(concerns)];
      cardId = c.id;
      var lead = 'For <strong>' + WHO[who] + '</strong>, with questions about <strong>' +
        joinList(concerns.map(function (k) { return CONCERN[k]; })) + '</strong>, I’d most likely suggest <strong>' + c.name + '</strong>. ';
      if (c.quote) {
        quote = true;
        nodes.push(el('p', 'est__quote', 'Individualized <em>quote</em>', true));
        nodes.push(el('p', '', lead + 'The fee is an <strong>individualized quote</strong>: tell me about the district’s evaluation and I’ll quote a fee in writing.'));
      } else {
        lo = c.lo; hi = c.hi;
        nodes.push(el('p', 'est__figure', figure(c.lo, c.hi), true));
        nodes.push(el('p', '', lead + 'Evaluations like this typically cost <strong>' + money(c.lo) + ' to ' + money(c.hi) +
          '</strong>.' + AST + ' You receive your written report within <strong>two weeks</strong> of the last session.' + AST));
      }
    }
    out.textContent = '';
    nodes.forEach(function (n) { out.appendChild(n); });
    out.classList.remove('is-fresh');
    if (animate !== false && motion) { void out.offsetWidth; out.classList.add('is-fresh'); }
    var hasRange = lo !== null;
    scale.hidden = !hasRange; actions.hidden = !(hasRange || quote);
    if (hasRange) {
      var r = $('#est-range');
      r.style.left = ((lo - MIN) / (MAX - MIN) * 100) + '%';
      r.style.width = ((hi - lo) / (MAX - MIN) * 100) + '%';
    }
    cardLink.hidden = !cardId;
    if (cardId) cardLink.setAttribute('href', '#' + cardId);
    markCard(cardId);
  }
  if (form) {
    form.addEventListener('change', function () { updateEstimate(true); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('#est-reset').addEventListener('click', function () {
      form.reset(); updateEstimate(true);
      var first = $('input[name="who"]', form); if (first) first.focus();
    });
    /* the three "Who is the evaluation for?" cards on Home open Fees at the estimator with question 1 answered */
    $$('[data-who]').forEach(function (a) {
      a.addEventListener('click', function () {
        var radio = $('input[name="who"][value="' + a.getAttribute('data-who') + '"]', form);
        if (radio) { radio.checked = true; updateEstimate(false); }
        setTimeout(function () {
          var est = $('#estimator');
          if (est && !est.closest('.view').hidden) { est.scrollIntoView(); if (radio) radio.focus({ preventScroll: true }); }
        }, 60);
      });
    });
    /* "See this fee card" moves keyboard focus to the card as well */
    cardLink.addEventListener('click', function () {
      var card = doc.getElementById(cardLink.getAttribute('href').slice(1));
      if (card) setTimeout(function () { card.focus({ preventScroll: true }); }, 60);
    });
  }

  route();
  updateEstimate(false);
})();
