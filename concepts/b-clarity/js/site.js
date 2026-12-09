/* Dr. Emily · Concept B "Clarity". Plain JavaScript, no dependencies.
   Everything here is an enhancement: with scripts off, both views show in full. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- 1. "Highlight items to confirm" toggle -------------------------------- */
  var tbc = $('#tbc-toggle');
  if (tbc) tbc.addEventListener('click', function () {
    var on = tbc.getAttribute('aria-pressed') !== 'true';
    tbc.setAttribute('aria-pressed', String(on));
    root.classList.toggle('show-tbc', on);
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
  function closeMenu() { if (nav) nav.classList.remove('is-open'); if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; } }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) { closeMenu(); menuBtn.focus(); } });

  /* ---- 5. Consultation bar: steps aside while a main call to action is on screen */
  var cbar = $('#cbar');
  if (cbar && 'IntersectionObserver' in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      cbar.classList.toggle('is-away', seen.size > 0);
    }, { threshold: 0.35 });
    $$('[data-cta-zone]').forEach(function (z) { io.observe(z); });
  }

  /* ---- 6. Moving word band: pause button -------------------------------------- */
  var mq = $('#marquee'), mqBtn = $('#marquee-pause');
  if (mqBtn) mqBtn.addEventListener('click', function () {
    var paused = mqBtn.getAttribute('aria-pressed') !== 'true';
    mqBtn.setAttribute('aria-pressed', String(paused));
    mqBtn.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' the moving band of evaluation types');
    mq.classList.toggle('is-paused', paused);
  });

  /* ---- 7. Process: "from questions to answers" --------------------------------
     100 leaf marks start scattered and settle into five ordered groups, one per
     step, as the visitor scrolls through the steps. Decorative (aria-hidden).
     Reduced motion: the finished, ordered state with no movement. */
  var svg = $('#viz'), stepsEl = $('#steps'), bar = $('#viz-bar');
  if (svg && stepsEl) (function () {
    var NS = 'http://www.w3.org/2000/svg', N = 100, GROUPS = 5;
    var LEAF = 'M0-11C6.5-5.5 6.5 5.5 0 11C-6.5 5.5-6.5-5.5 0-11Z';
    var fb = $('.viz__fallback', svg); if (fb) fb.remove();
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var marks = [], W = 0, H = 0, p = 0, shown = -1, running = false, t0 = performance.now();
    for (var i = 0; i < N; i++) {
      var el = doc.createElementNS(NS, 'path'); el.setAttribute('d', LEAF); svg.appendChild(el);
      marks.push({ el: el, rx: rnd(), ry: rnd(), rr: rnd() * 360, rs: .65 + rnd() * 1.1, d: rnd(), ph: rnd() * 6.28, sp: .35 + rnd() * .5 });
    }
    function layout() {
      var r = svg.getBoundingClientRect(); if (!r.width) return;
      W = r.width; H = r.height;
      svg.setAttribute('viewBox', '0 0 ' + W.toFixed(1) + ' ' + H.toFixed(1));
      var rowsPer = W / H > 1.7 ? 1 : 2, rows = GROUPS * rowsPer, cols = N / rows;
      var m = Math.min(W, H) * (rowsPer === 1 ? .16 : .11);
      var cw = (W - 2 * m) / cols, gapG = rowsPer === 2 ? (H - 2 * m) * .045 : 0;
      var rh = (H - 2 * m - gapG * (GROUPS - 1)) / rows;
      var s = Math.min(cw, rh) * .78 / 22;
      marks.forEach(function (k, i) {
        var g = Math.floor(i / (N / GROUPS)), j = i % (N / GROUPS), row = g * rowsPer + Math.floor(j / cols), col = j % cols;
        k.g = g; k.tx = m + cw * (col + .5); k.ty = m + rh * (row + .5) + gapG * g; k.ts = s;
        k.sx = m * .6 + k.rx * (W - m * 1.2); k.sy = m * .6 + k.ry * (H - m * 1.2);
      });
      shown = -1; draw();
    }
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function draw(now) {
      var time = ((now || performance.now()) - t0) / 1000, still = reduce.matches;
      marks.forEach(function (k) {
        var t = still ? 1 : ease(Math.max(0, Math.min(1, (p * GROUPS - k.g - k.d * .4) / .6)));
        var u = 1 - t, wob = still ? 0 : u;
        var x = k.sx + (k.tx - k.sx) * t + Math.sin(time * k.sp + k.ph) * 7 * wob;
        var y = k.sy + (k.ty - k.sy) * t + Math.cos(time * k.sp * .8 + k.ph) * 7 * wob;
        var rot = (k.rr + Math.sin(time * k.sp * .6 + k.ph) * 16) * u + 35 * t;
        var sc = k.ts * (k.rs * u + t);
        k.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(1) + ') scale(' + sc.toFixed(3) + ')');
        k.el.setAttribute('fill', 'rgb(' + Math.round(130 + 124 * t) + ',' + Math.round(155 + 97 * t) + ',' + Math.round(122 + 121 * t) + ')');
        k.el.setAttribute('opacity', (.5 + .5 * t).toFixed(2));
      });
      if (bar) bar.style.transform = 'scaleX(' + (still ? 1 : Math.max(0, Math.min(1, p))).toFixed(3) + ')';
    }
    function target() {
      var r = stepsEl.getBoundingClientRect(), vh = window.innerHeight;
      return Math.max(0, Math.min(1, (vh * .7 - r.top) / (r.height * .92)));
    }
    function frame(now) {
      if (!running) return;
      p += (target() - p) * .09;
      draw(now);
      requestAnimationFrame(frame);
    }
    function start() { if (!running && !reduce.matches) { running = true; requestAnimationFrame(frame); } }
    function stop() { running = false; }
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(svg); else window.addEventListener('resize', layout);
    layout();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else stop(); }, { rootMargin: '20% 0px' }).observe($('#process'));
      var cur = new IntersectionObserver(function (en) {
        en.forEach(function (e) { e.target.classList.toggle('is-current', e.isIntersecting); });
      }, { rootMargin: '-35% 0px -45% 0px' });
      $$('.step', stepsEl).forEach(function (s) { cur.observe(s); });
    } else { p = 1; draw(); }
    var onMotion = function () { if (reduce.matches) { stop(); draw(); } else start(); };
    if (reduce.addEventListener) reduce.addEventListener('change', onMotion); else if (reduce.addListener) reduce.addListener(onMotion);
  })();

  route();
})();
