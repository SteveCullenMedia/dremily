/* Dr. Emily · version 0.4.0 · script for the Media page only. Plain JavaScript, nothing stored or sent.
   Two parts:
   A. Works with or without motion: the slim section index, and the route line that joins the three
      presentations (drawn complete when motion is off or reduced).
   B. Motion only (needs window.fxKit from js/fx.js): entry states, the route line drawing itself as
      the page is read with a sprig travelling at its head, the gallery wall's depth and light. */
(function () {
  'use strict';
  var doc = document, win = window;
  var view = doc.getElementById('media-contributions');
  if (!view || !('IntersectionObserver' in win)) return;
  var $ = function (s, c) { return (c || view).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || view).querySelectorAll(s)); };
  var kit = win.fxKit || null;
  function moving() { return !!(kit && kit.isOn()); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---- A1. Section index: slides in while the four sections are being read; marks the current one */
  var index = $('#md-index'), body = $('#md-body');
  if (index && body) {
    var links = $$('a', index);
    index.inert = true;   /* off screen until the sections are being read: not focusable meanwhile */
    new IntersectionObserver(function (en) { var on = en[0].isIntersecting; index.classList.toggle('is-on', on); index.inert = !on; }, { rootMargin: '-45% 0px -45% 0px' }).observe(body);
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('[data-md-sec]').forEach(function (s) { secIO.observe(s); });
  }

  /* ---- A2. The route line between the three presentations -------------------------------
     Wide screens: an S-curve from the foot of each plate to the head of the next, and a short tail.
     Narrow screens: one straight line down the left edge with a mark at each presentation. */
  var list = $('#md-talks'), route = null;
  if (list) route = (function () {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = doc.createElementNS(NS, 'svg'); svg.setAttribute('class', 'md-route'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    list.insertBefore(svg, list.firstChild);
    var mark = null, segs = [], nodes = [];
    if (kit) { mark = kit.sprig('md-route__mark fx-only'); list.appendChild(mark); }
    function node(x, y) { var r = doc.createElementNS(NS, 'rect'); r.setAttribute('x', x - 4.5); r.setAttribute('y', y - 4.5); r.setAttribute('width', 9); r.setAttribute('height', 9); r.setAttribute('transform', 'rotate(45 ' + x + ' ' + y + ')'); svg.appendChild(r); nodes.push({ el: r, y: y }); }
    function seg(d, ya, yb) { var p = doc.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', '1'); p.setAttribute('stroke-dasharray', '1 1'); svg.insertBefore(p, svg.firstChild); segs.push({ el: p, a: ya, b: yb, len: 0 }); }
    function build() {
      var R = list.getBoundingClientRect(); if (!R.width) return;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      segs = []; nodes = [];
      var talks = $$('.md-talk', list), wide = win.matchMedia('(min-width: 60rem)').matches;
      var boxes = talks.map(function (t) { var f = $('.md-plate__f', t).getBoundingClientRect(), r = t.getBoundingClientRect(); return { cx: f.left + f.width / 2 - R.left, top: f.top - R.top, bottom: f.bottom - R.top, ttop: r.top - R.top, tbottom: r.bottom - R.top }; });
      if (wide) {
        var off = parseFloat(getComputedStyle($('.md-plate', list)).marginBottom) || 14;
        boxes.forEach(function (b, i) {
          var y0 = b.bottom + off + 6, n = boxes[i + 1];
          if (n) {
            var y1 = n.top - 8, k = (y1 - y0) * .85;
            seg('M' + b.cx + ' ' + y0 + 'C' + b.cx + ' ' + (y0 + k) + ' ' + n.cx + ' ' + (y1 - k) + ' ' + n.cx + ' ' + y1, y0, y1);
            node(b.cx, y0); node(n.cx, y1);
          } else {
            var y2 = Math.min(R.height - 6, y0 + 34);
            seg('M' + b.cx + ' ' + y0 + 'L' + b.cx + ' ' + y2, y0, y2); node(b.cx, y0);
          }
        });
      } else {
        var x = 6;
        boxes.forEach(function (b, i) {
          var y0 = b.ttop + 4, y1 = boxes[i + 1] ? boxes[i + 1].ttop + 4 : b.tbottom;
          seg('M' + x + ' ' + y0 + 'L' + x + ' ' + y1, y0, y1); node(x, y0);
        });
      }
      segs.forEach(function (s) { s.len = s.el.getTotalLength(); });
      draw();
    }
    function draw() {
      var live = moving(), R = list.getBoundingClientRect();
      if (!R.width) return;
      if (live && (R.bottom < -300 || R.top > win.innerHeight + 300)) return;   /* far off screen: nothing to draw */
      var head = live ? win.innerHeight * .68 - R.top : 1e9, onSeg = null;
      segs.forEach(function (s) {
        var t = clamp((head - s.a) / Math.max(1, s.b - s.a), 0, 1);
        s.el.style.strokeDashoffset = (1 - t).toFixed(4);
        if (t > 0 && t < 1) onSeg = { s: s, t: t };
      });
      nodes.forEach(function (n) { n.el.classList.toggle('is-on', head >= n.y); });
      if (mark) {
        if (live && onSeg) {
          var p = onSeg.s.el.getPointAtLength(onSeg.t * onSeg.s.len), q = onSeg.s.el.getPointAtLength(Math.min(onSeg.s.len, onSeg.t * onSeg.s.len + 2));
          var ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 28;
          kit.set(mark, 'transform', 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) rotate(' + ang.toFixed(1) + 'deg)');
          mark.classList.add('is-on');
        } else mark.classList.remove('is-on');
      }
    }
    return { build: build, draw: draw };
  })();

  if (route) {
    var rz; function rebuild() { clearTimeout(rz); rz = setTimeout(route.build, 140); }
    if (kit) { kit.onLayout(route.build); kit.onScroll(route.draw); kit.onToggle(function () { setTimeout(route.build, 200); }); }
    else { win.addEventListener('resize', rebuild); win.addEventListener('load', route.build); win.addEventListener('hashchange', rebuild); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(route.build); }
    doc.getElementById('tbc-toggle') && doc.getElementById('tbc-toggle').addEventListener('click', rebuild);   /* reviewer notes change the heights */
    if ('ResizeObserver' in win) new ResizeObserver(rebuild).observe(list);
    route.build();
  }

  if (!kit) return;

  /* ---- B1. Entry states: wait off screen, then arrive once ------------------------------ */
  var waiting = $$('.md-plate, .md-page, .md-wall, .md-sheet');
  $$('#md-sheet i').forEach(function (l, i) { l.style.setProperty('--i', i); });
  waiting.forEach(function (e) { e.classList.add('md-wait'); });
  var inIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.remove('md-wait'); inIO.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -14% 0px', threshold: 0.18 });
  waiting.forEach(function (e) { inIO.observe(e); });
  win.addEventListener('beforeprint', function () { waiting.forEach(function (e) { e.classList.remove('md-wait'); }); });

  /* ---- B2. Scroll: the outlined years slide inside their plates; the frames hang at different depths */
  var years = $$('.md-plate__yr'), frames = $$('.md-fr').map(function (f) { return { el: f, d: +f.getAttribute('data-md-depth') || 20 }; });
  var wall = $('#md-wall'), nums = $$('.md-num');
  kit.onScroll(function () {
    if (view.hidden) return;
    var i, c;
    for (i = 0; i < years.length; i++) { c = kit.progress(years[i]); if (c !== null) kit.set(years[i], 'translate', (c * -26).toFixed(1) + 'px 0'); }
    for (i = 0; i < nums.length; i++) { c = kit.progress(nums[i]); if (c !== null) kit.set(nums[i], 'translate', '0 ' + (c * -22).toFixed(1) + 'px'); }
    if (wall) { c = kit.progress(wall); if (c !== null) for (i = 0; i < frames.length; i++) kit.set(frames[i].el, 'translate', '0 ' + (c * -frames[i].d).toFixed(1) + 'px'); }
  });

  /* ---- B3. A soft gallery light follows the pointer across the wall ---------------------- */
  if (wall && win.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    wall.addEventListener('pointermove', function (e) {
      if (!kit.isOn()) return;
      var r = wall.getBoundingClientRect();
      kit.set(wall, '--gx', (e.clientX - r.left + 64).toFixed(0) + 'px'); kit.set(wall, '--gy', (e.clientY - r.top + 32).toFixed(0) + 'px');
      wall.classList.add('is-lit');
    });
    wall.addEventListener('pointerleave', function () { wall.classList.remove('is-lit'); });
  }
})();
