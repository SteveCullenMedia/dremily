/* Dr. Emily · the site script, carried over from preview version 0.4.2. Plain JavaScript, no dependencies.
   Everything here is an enhancement: with scripts off, every page shows in full.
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

  /* ---- 0. "Now scheduling <Month Year>" ------------------------------------------
     The month moves forward on the 15th: before the 15th it is next month, from the 15th onward the
     month after next (Eastern time). The page is built with the value for its build date
     (src/data/scheduling.ts, the same rule); this keeps it right between builds. */
  (function () {
    var els = $$('[data-sched]'); if (!els.length) return;
    var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var now = new Date(), p = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(now).forEach(function (x) { if (x.type !== 'literal') p[x.type] = Number(x.value); });
    } catch (e) { /* no time-zone data: the visitor's own date is close enough */ }
    var m = p.month - 1 + (p.day >= 15 ? 2 : 1), text = names[m % 12] + ' ' + (p.year + Math.floor(m / 12));
    if (p.year * 10000 + p.month * 100 + p.day < 20270101) text = 'January 2027';   // hold (see src/data/scheduling.ts): remove with HOLD there
    els.forEach(function (el) { if (el.textContent !== text) el.textContent = text; });
  })();

  /* ---- 1 and 2. Pages ----------------------------------------------------------
     In the 0.4.2 preview every page was a "view" inside one document, switched by the hash. Here
     each page has its own address, so the browser does the navigating; what is left is the behaviour
     the preview had on top of that. */
  var main = $('#main');
  function plain(e) { return !(e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button); }
  function samePage(a) { return a.origin === location.origin && a.pathname === location.pathname; }
  /* a link to the page you are on, with no section (the logo on Home, "Fees" on Fees): top of the page */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !plain(e) || !samePage(a) || a.hash || a.search || a.getAttribute('href').charAt(0) === '#') return;
    e.preventDefault(); closeMenu();
    if (location.hash) history.pushState(null, '', location.pathname);
    window.scrollTo(0, 0);
    if (main) main.focus({ preventScroll: true });
  });
  /* "Get started" in the header goes to the Get started section of the page you are on, when it
     has one of its own (About does); otherwise to the one on Home. */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="#get-started"]'); if (!a) return;
    var own = $('[data-get-started]');
    if (!own || own.id === 'get-started') return;
    e.preventDefault(); e.stopPropagation();
    closeMenu();   /* not in 0.4.2, where the phone menu stayed open over the page after this button was used on About */
    own.scrollIntoView(); own.focus({ preventScroll: true });
  }, true);
  /* arriving on a section from another page (/#services, /fees/#estimator): the browser jumps as soon
     as it finds the section, before fonts, photos and the pinned scenes above it have their final
     height. Put the section back under the header once the page has settled, unless the visitor has
     already moved. scroll-padding-top in site.css keeps it clear of the sticky header. */
  var moved = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, function () { moved = true; }, { passive: true, once: true }); });
  function toHash() {
    if (moved || location.hash.length < 2) return;
    var el; try { el = doc.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (err) { return; }
    if (el && el.getClientRects().length) el.scrollIntoView();
  }
  window.addEventListener('load', function () { toHash(); setTimeout(toHash, 250); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(toHash);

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
  if (nav) nav.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (a && samePage(a)) closeMenu(); });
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
     "the whole picture"; each word lights up as it arrives (CSS: a pop and a fading glow). Runs once when the band is in view and rests on the last phrase. The button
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
    function start() { started = true; done = false; label(); band.classList.add('is-live'); clearTimeout(timer); timer = setTimeout(tick, HOLD); }
    btn.addEventListener('click', function () {
      if (done) { paused = false; band.classList.remove('is-live'); void band.offsetWidth; show(0); start(); return; }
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
    var els = $$('.rv, .tl, .stages, .routes');
    if (!motion) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
    /* nothing stays hidden when the page is printed */
    window.addEventListener('beforeprint', function () { els.forEach(function (e) { e.classList.add('is-in'); }); });
  })();

  /* ---- 8. Process: the tangle that pulls straight ------------------------------
     ONE path, in one coordinate space, from the loose end of the tangle to the stem of the
     sprig, so the joins cannot drift: the tangle's own points are read from the inline
     tangle artwork and placed where it sits, the line carries on from its last point, and
     it ends on the foot of the sprig's stem, travelling in the stem's direction. A short
     filled flare widens the 3px line to the stem's width over its last stretch.
     The tangle draws itself when it comes into view (time); the rest follows the visitor
     down the page (scroll): the stretch behind the moving end is loose and is pulled
     straight as the end moves on. It only ever advances. Decorative.
     Reduced motion: the finished drawing, with no movement. */
  (function () {
    var box = $('#thread'), svg = $('#thread-rail'), tangle = $('#thread-tangle'), sprig = $('#thread-sprig'), mark = $('#thread-mark');
    if (!box || !svg || !tangle || !sprig) return;
    var tpath = $('path', tangle);
    if (!tpath || !tpath.getTotalLength) return;
    var NS = 'http://www.w3.org/2000/svg';
    var path = doc.createElementNS(NS, 'path'); svg.appendChild(path);
    var flare = doc.createElementNS(NS, 'path'); flare.setAttribute('class', 'thread__flare'); svg.appendChild(flare);
    var steps = $$('.step', box), beads = steps.map(function () { var c = doc.createElementNS(NS, 'circle'); c.setAttribute('r', '5.5'); svg.appendChild(c); return c; });
    var STEM = [0.8158, -0.5783];          /* direction of the sprig's stem at its foot, from the artwork */
    var FOOT = [14.65 / 186.98, 120.645 / 135.82], STEM_W = 5.75 / 186.98;   /* foot centre and stem width, as fractions of the sprig box */
    var pts = [], total = 0, tLen = 0, beadAt = [], startY = 0, endY = 1, railLoose = 15;
    var tp = motion ? 0 : 1, p = motion ? 0 : 1, best = 0, running = false, armed = !motion, tStart = 0;
    box.classList.add('is-live');           /* the inline tangle artwork steps aside; this path draws it instead */

    function cubic(a, b, c, d, n, out) {
      for (var k = 1; k <= n; k++) {
        var t = k / n, u = 1 - t;
        out.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
                  u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
      }
    }
    /* Reading points off the tangle artwork is slow (each one walks the path from its start), so
       it is done once, in short slices between frames, and kept. Every later layout only scales
       the stored points, which costs nothing. */
    var unit = null, sampling = false;
    function sample() {
      sampling = true;
      var L = tpath.getTotalLength(), n = Math.max(120, Math.round(L / 3)), out = [], i = 0;
      (function slice() {
        var t0 = performance.now();
        while (i <= n && performance.now() - t0 < 5) { var q = tpath.getPointAtLength(L * i / n); out.push([q.x, q.y]); i++; }
        if (i <= n) setTimeout(slice, 0); else { unit = out; layout(); }
      })();
    }
    function layout() {
      if (!unit) { if (!sampling) sample(); return; }
      var b = box.getBoundingClientRect(); if (!b.width) return;
      var t = tangle.getBoundingClientRect(), s = sprig.getBoundingClientRect();
      var k = t.width / 320, ox = t.left - b.left, oy = t.top - b.top;
      /* 1. the tangle, from its own artwork (read once, see sample() below) */
      var raw = [];
      for (var i = 0; i < unit.length; i++) raw.push([ox + unit[i][0] * k, oy + unit[i][1] * k]);
      var S = raw[raw.length - 1].slice(), nT = raw.length;
      /* 2. the line: straight down from the tangle's last point (or a soft S across to the rail on a phone) */
      var railX = mark ? mark.offsetLeft : S[0];
      if (Math.abs(S[0] - railX) <= 4) railX = S[0];
      var y0 = S[1];
      if (railX !== S[0]) { cubic(S, [S[0], S[1] + 46], [railX, S[1] + 30], [railX, S[1] + 92], 28, raw); y0 = S[1] + 92; }
      /* 3. the foot of the sprig's stem, and a hook that arrives along the stem's own direction */
      var E = [s.left - b.left + s.width * FOOT[0], s.top - b.top + s.height * FOOT[1]];
      var hookTop = E[1] - 30;
      for (var y = y0 + 4; y < hookTop; y += 4) raw.push([railX, y]);
      raw.push([railX, hookTop]);
      cubic([railX, hookTop], [railX, E[1] + 48], [E[0] - STEM[0] * 46, E[1] - STEM[1] * 46], E, 36, raw);
      var nE = raw.length;
      /* a few points on into the stem, so the round end of the line is hidden inside it */
      for (var e = 2; e <= 8; e += 2) raw.push([E[0] + STEM[0] * e, E[1] + STEM[1] * e]);
      pts = []; total = 0;
      raw.forEach(function (q, i) {
        if (i) total += Math.hypot(q[0] - raw[i - 1][0], q[1] - raw[i - 1][1]);
        pts.push([q[0], q[1], total]);
      });
      tLen = pts[nT - 1][2];
      startY = S[1]; endY = E[1] + 20;
      railLoose = Math.min(15, railX * 0.55);   /* a narrow rail on a phone keeps the loose end clear of the text */
      beadAt = steps.map(function (st, i) {
        var r = $('.step__n', st).getBoundingClientRect();
        var by = r.top - b.top + r.height * 0.46;
        beads[i].setAttribute('cx', railX.toFixed(1)); beads[i].setAttribute('cy', by.toFixed(1));
        return tLen + by - startY + (railX !== S[0] ? 14 : 0);
      });
      /* 4. the flare: from the line's 3px to the stem's width, ending square on the stem's foot */
      var half = Math.max(1.5, s.width * STEM_W / 2), from = Math.max(nT, nE - 26), left = [], right = [];
      for (var f = from; f < nE; f++) {
        var a = raw[Math.max(f - 1, 0)], c = raw[Math.min(f + 1, nE - 1)], g = raw[f];
        var dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy) || 1;
        if (f === nE - 1) { dx = STEM[0]; dy = STEM[1]; len = 1; }
        var w = 1.5 + (half - 1.5) * smooth(0, 1, (f - from) / (nE - 1 - from));
        left.push((g[0] - dy / len * w).toFixed(2) + ' ' + (g[1] + dx / len * w).toFixed(2));
        right.unshift((g[0] + dy / len * w).toFixed(2) + ' ' + (g[1] - dx / len * w).toFixed(2));
      }
      /* end exactly on the two corners of the stem's foot, then run a little way up inside the stem,
         all taken from the sprig artwork itself, so line and stem are one shape with no seam */
      var sx = s.left - b.left, sy = s.top - b.top, sk = s.width / 186.98;
      var art = function (x, y) { return (sx + x * sk).toFixed(2) + ' ' + (sy + y * sk).toFixed(2); };
      left[left.length - 1] = art(16.41, 122.92); right[0] = art(12.89, 118.37);
      left.push(art(19.95, 119.6)); right.unshift(art(16.4, 116.35));
      flare.setAttribute('d', 'M' + left.concat(right).join('L') + 'Z');
      svg.setAttribute('viewBox', '0 0 ' + b.width.toFixed(1) + ' ' + b.height.toFixed(1));
      draw();
    }
    function draw() {
      if (!pts.length) return;
      var rest = total - tLen, head = tLen * tp + rest * p, h = head - tLen, calm = 1 - smooth(0.9, 1, p), d = '';
      for (var k = 0; k < pts.length; k++) {
        var q = pts[k], s = q[2];
        if (s > head) break;
        var off = 0, r = s - tLen;
        if (r > 0) {
          var behind = h - r;
          /* far behind the moving end the line is straight: fewer points are enough */
          if (behind > 460 && r > 300 && rest - r > 260 && k % 6) continue;
          off = 8.5 * Math.exp(-r / 58) * Math.sin(r / 10.5) * smooth(0, 34, r)                 /* leaving the tangle, with no kink at the join */
              + (1.5 * Math.sin(r / 97 + 1.3) + 0.8 * Math.sin(r / 41)) * smooth(60, 200, r) * smooth(120, 280, rest - r)   /* a hand, not a ruler; dead straight into the hook */
              + calm * railLoose * smooth(0, 70, r) * (behind / 85) * Math.exp(1 - behind / 85) * (Math.sin(r / 21 - h / 60) + 0.4 * Math.sin(r / 8.7 + h / 33));   /* the loose end, pinned where it leaves the tangle */
        }
        d += (d ? 'L' : 'M') + (q[0] + off).toFixed(2) + ' ' + q[1].toFixed(2);
      }
      path.setAttribute('d', d || ('M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1)));
      steps.forEach(function (st, i) {
        var on = head >= beadAt[i];
        st.classList.toggle('is-reached', on); beads[i].classList.toggle('is-on', on);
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
    function frame(now) {
      if (!running) return;
      if (!pts.length) { if (tStart) tStart = now; requestAnimationFrame(frame); return; }   /* the artwork is still being read */
      if (tStart && tp < 1) { var u = clamp((now - tStart) / 1900, 0, 1); tp = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; if (u >= 1) { tp = 1; armed = true; } }
      if (armed) { best = Math.max(best, target()); p += (best - p) * 0.085; if (best - p < 0.0004) p = best; }
      draw();
      if (p >= 1 && tp >= 1) { running = false; return; }
      requestAnimationFrame(frame);
    }
    function start() { if (!running && motion && (p < 1 || tp < 1)) { running = true; requestAnimationFrame(frame); } }

    if ('ResizeObserver' in window) { var ro = new ResizeObserver(layout); ro.observe(box); ro.observe(tangle); ro.observe(sprig); }
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(layout);
    layout();
    if (!motion) { box.classList.add('is-in', 'is-done'); return; }
    /* the tangle draws itself first; the line follows once it is finished */
    new IntersectionObserver(function (en, obs) {
      if (!en[0].isIntersecting) return;
      obs.disconnect(); box.classList.add('is-in'); layout();
      tStart = performance.now(); start();
    }, { threshold: 0.55 }).observe(tangle);
    new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) { running = false; return; }
      /* arriving from below or by a jump, with the tangle already above the screen:
         skip its drawing-in so the line, the sprig and its label are not left waiting for it */
      if (!tStart && tangle.getBoundingClientRect().bottom < 0) { box.classList.add('is-in'); tp = 1; armed = true; tStart = performance.now() - 1900; }
      layout(); start();
    }, { rootMargin: '10% 0px' }).observe(box);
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
    /* the three "Who is the evaluation for?" cards on Home open Fees at the estimator with question 1
       answered. The answer travels in the link (/fees/?who=child#estimator) and is taken out of the
       address again here; nothing is stored. */
    var who = /[?&]who=(child|teen|self)(?:&|$)/.exec(location.search);
    if (who) {
      var radio = $('input[name="who"][value="' + who[1] + '"]', form);
      if (radio) radio.checked = true;
      history.replaceState(null, '', location.pathname + location.hash);
      window.addEventListener('load', function () {
        setTimeout(function () {
          var est = $('#estimator');
          if (est && !moved) { est.scrollIntoView(); if (radio) radio.focus({ preventScroll: true }); }
        }, 60);
      });
    }
    /* "See this fee card" moves keyboard focus to the card as well */
    cardLink.addEventListener('click', function () {
      var card = doc.getElementById(cardLink.getAttribute('href').slice(1));
      if (card) setTimeout(function () { card.focus({ preventScroll: true }); }, 60);
    });
  }

  updateEstimate(false);
})();
