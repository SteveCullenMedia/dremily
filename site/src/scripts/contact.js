/* Dr. Emily · script for the Contact page only. Plain JavaScript, no dependencies, nothing stored,
   nothing sent, nothing loaded: the map is already in the page (src/components/ContactMap.astro).
   Part 1 makes the map movable and zoomable for everyone, with or without motion.
   Part 2 is decoration on the site's motion kit (see concepts/v0-4-2/README.md, "Motion kit");
   without the kit (reduced motion) it does not run and the page is complete and still. */
(function () {
  'use strict';
  var doc = document, win = window, kit = win.fxKit || null;
  var page = doc.getElementById('contact'); if (!page) return;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function moving() { return !!(kit && kit.isOn()); }

  /* ================= 1. The map ====================================================== */
  var root = $('#ct-map'), view = $('#ct-map-view'), svg = $('#ct-map-svg'), world = $('#ct-map-world'), pin = $('#ct-map-pin');
  var map = null;
  if (root && view && svg && world && pin) map = (function () {
    var box = root.getAttribute('data-box').split(' ').map(Number), rb = root.getAttribute('data-route').split(' ').map(Number);
    var labels = $$('.ctm-lb', svg).map(function (t) { return { el: t, len: +t.getAttribute('data-len'), need: +t.getAttribute('data-need'), minz: +t.getAttribute('data-minz'), off: t.classList.contains('is-off') }; });
    var bIn = $('#ct-map-in'), bOut = $('#ct-map-out'), bReset = $('#ct-map-reset'), status = $('#ct-map-status'), wheelNote = $('#ct-map-wheel');
    var W = 0, H = 0, cx = 0, cy = 0, z = 1, zMin = .2, zMax = 6, touched = false, raf = 0, anim = null, wideOn = false;

    function home() { return { cx: (rb[0] + rb[2]) / 2, cy: (rb[1] + rb[3]) / 2, z: clamp(Math.min(W, H) / 250, zMin, zMax) }; }
    function base() { var h = home(); if (wideOn) { h.cy -= 20; h.z = clamp(h.z * .5, zMin, zMax); } return h; }
    function limit() {
      z = clamp(z, zMin, zMax);
      var hw = W / 2 / z, hh = H / 2 / z;
      cx = hw * 2 >= box[2] - box[0] ? (box[0] + box[2]) / 2 : clamp(cx, box[0] + hw, box[2] - hw);
      cy = hh * 2 >= box[3] - box[1] ? (box[1] + box[3]) / 2 : clamp(cy, box[1] + hh, box[3] - hh);
    }
    function paint() {
      raf = 0; if (!W) return;
      var k = 1 / z, i, l, off;
      world.setAttribute('transform', 'translate(' + (W / 2 - cx * z).toFixed(2) + ' ' + (H / 2 - cy * z).toFixed(2) + ') scale(' + z.toFixed(5) + ')');
      pin.setAttribute('transform', 'scale(' + k.toFixed(5) + ')');
      svg.style.setProperty('--k', k.toFixed(5));
      for (i = 0; i < labels.length; i++) { l = labels[i]; off = !(l.len * z >= l.need && z >= l.minz); if (off !== l.off) { l.off = off; l.el.classList.toggle('is-off', off); } }
      bIn.setAttribute('aria-disabled', z >= zMax - 1e-6 ? 'true' : 'false');
      bOut.setAttribute('aria-disabled', z <= zMin + 1e-6 ? 'true' : 'false');
    }
    function draw() { limit(); if (!raf) raf = win.requestAnimationFrame(paint); }
    function stop() { anim = null; }
    /* glide to a view; at once when motion is off */
    function go(to, ms) {
      if (!moving() || !ms) { stop(); cx = to.cx; cy = to.cy; z = to.z; draw(); return; }
      var from = { cx: cx, cy: cy, z: z }, t0 = performance.now(), me = anim = {};
      (function step(now) {
        if (anim !== me) return;
        var t = clamp((now - t0) / ms, 0, 1), e = 1 - Math.pow(1 - t, 3);
        z = from.z * Math.pow(to.z / from.z, e); cx = from.cx + (to.cx - from.cx) * e; cy = from.cy + (to.cy - from.cy) * e;
        limit(); paint();
        if (t < 1) win.requestAnimationFrame(step); else anim = null;
      })(t0);
    }
    /* zoom by a factor, keeping the point under (px, py) where it is */
    function zoomAt(f, px, py, ms) {
      var nz = clamp(z * f, zMin, zMax), wx = cx + (px - W / 2) / z, wy = cy + (py - H / 2) / z;
      var to = { z: nz, cx: wx - (px - W / 2) / nz, cy: wy - (py - H / 2) / nz };
      if (ms) go(to, ms); else { stop(); z = to.z; cx = to.cx; cy = to.cy; draw(); }
    }
    function say(t) { if (status) status.textContent = t; }
    function size() {
      var r = view.getBoundingClientRect(); if (!r.width || !r.height) return;
      var first = !W, same = Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1;
      W = r.width; H = r.height;
      zMin = Math.max(.2, W / (box[2] - box[0]), H / (box[3] - box[1]));
      svg.setAttribute('viewBox', '0 0 ' + W.toFixed(1) + ' ' + H.toFixed(1));
      svg.setAttribute('preserveAspectRatio', 'none');
      if (first || (!touched && !same && !anim)) { var h = base(); cx = h.cx; cy = h.cy; z = h.z; }
      limit(); paint();
    }

    /* pointer: drag to move; two pointers pinch. Touch scrolls the page vertically as usual
       (touch-action: pan-y), so the map never traps the page: a sideways drag moves the map. */
    var ptrs = {}, count = 0, last = null;
    function mid() { var k = Object.keys(ptrs), a = ptrs[k[0]], b = ptrs[k[1]]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; }
    view.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var r = view.getBoundingClientRect();
      /* a finger does not move the map until it has clearly gone sideways: until then the browser may still take the gesture as a page scroll */
      ptrs[e.pointerId] = { x: e.clientX - r.left, y: e.clientY - r.top, held: e.pointerType === 'touch', x0: e.clientX, y0: e.clientY }; count = Object.keys(ptrs).length;
      try { view.setPointerCapture(e.pointerId); } catch (err) {}
      if (count === 2) Object.keys(ptrs).forEach(function (k) { ptrs[k].held = false; });
      last = count === 2 ? mid() : null; stop(); touched = true;
      view.classList.add('is-drag');
    });
    view.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId]; if (!p) return;
      var r = view.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, m;
      if (count === 1) {
        if (p.held) { if (Math.abs(e.clientX - p.x0) < 8 || Math.abs(e.clientX - p.x0) < Math.abs(e.clientY - p.y0)) return; p.held = false; p.x = x; p.y = y; }
        cx -= (x - p.x) / z; cy -= (y - p.y) / z; p.x = x; p.y = y; draw();
      }
      else if (count === 2) {
        p.x = x; p.y = y; m = mid();
        if (last) { cx -= (m.x - last.x) / z; cy -= (m.y - last.y) / z; zoomAt(m.d / last.d, m.x, m.y, 0); }
        last = m;
      }
    });
    function up(e) {
      if (!ptrs[e.pointerId]) return;
      delete ptrs[e.pointerId]; count = Object.keys(ptrs).length; last = null;
      if (!count) view.classList.remove('is-drag');
    }
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up); view.addEventListener('lostpointercapture', up);
    view.addEventListener('dblclick', function (e) { var r = view.getBoundingClientRect(); touched = true; zoomAt(1.8, e.clientX - r.left, e.clientY - r.top, 260); });

    /* wheel: zooms only with Ctrl or ⌘ held (a trackpad pinch arrives that way too); otherwise the page scrolls and a short note explains */
    var noteT = 0;
    view.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault(); touched = true;
        var r = view.getBoundingClientRect(), dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
        zoomAt(Math.exp(-clamp(dy, -160, 160) * .0045), e.clientX - r.left, e.clientY - r.top, 0);
        if (wheelNote) wheelNote.classList.remove('is-on');
      } else if (wheelNote && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        wheelNote.classList.add('is-on'); clearTimeout(noteT);
        noteT = setTimeout(function () { wheelNote.classList.remove('is-on'); }, 1500);
      }
    }, { passive: false });

    /* keyboard, when the map has focus */
    view.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var step = (e.shiftKey ? 180 : 70) / z, k = e.key, done = true;
      if (k === 'ArrowLeft') cx -= step; else if (k === 'ArrowRight') cx += step;
      else if (k === 'ArrowUp') cy -= step; else if (k === 'ArrowDown') cy += step;
      else if (k === '+' || k === '=') { zoomAt(1.6, W / 2, H / 2, 220); say('Map zoomed in'); }
      else if (k === '-' || k === '_') { zoomAt(1 / 1.6, W / 2, H / 2, 220); say('Map zoomed out'); }
      else if (k === '0' || k === 'Home') { go(home(), 420); say('Map reset to the office'); }
      else done = false;
      if (!done) return;
      e.preventDefault(); touched = true;
      if (k.indexOf('Arrow') === 0) { stop(); draw(); }
    });

    bIn.addEventListener('click', function () { if (bIn.getAttribute('aria-disabled') === 'true') return; touched = true; zoomAt(1.6, W / 2, H / 2, 220); say('Map zoomed in'); });
    bOut.addEventListener('click', function () { if (bOut.getAttribute('aria-disabled') === 'true') return; touched = true; zoomAt(1 / 1.6, W / 2, H / 2, 220); say('Map zoomed out'); });
    bReset.addEventListener('click', function () { touched = true; go(home(), 420); say('Map reset to the office'); });

    size();
    win.addEventListener('resize', size);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(size);
    win.addEventListener('load', size);
    root.classList.add('is-live');
    return {
      touched: function () { return touched; },
      /* the opening move: start wide, settle on the way in (Part 2) */
      wide: function () { if (touched) return; wideOn = true; var h = base(); stop(); cx = h.cx; cy = h.cy; z = h.z; draw(); },
      settle: function (ms) { wideOn = false; if (!touched) go(home(), ms); },
      rest: function () { wideOn = false; if (!touched) { var h = home(); stop(); cx = h.cx; cy = h.cy; z = h.z; draw(); } }
    };
  })();

  /* ================= 2. Motion ========================================================= */
  if (!kit || !('IntersectionObserver' in win)) { if (root) root.classList.add('ct-in'); return; }

  /* the map: seen for the first time, the camera settles while the way in draws itself */
  var seen = false;
  if (root) {
    if (kit.isOn() && map) map.wide();
    new IntersectionObserver(function (en, io) {
      if (!en[0].isIntersecting) return;
      io.disconnect(); seen = true; root.classList.add('ct-in');
      if (map && kit.isOn()) map.settle(2600);
    }, { threshold: .45 }).observe(view);
  }

  /* when you arrive: the three photographs come up in order */
  var steps = $$('.ct-step', page);
  var stepIO = new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('ct-in'); stepIO.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .15 });
  steps.forEach(function (s) { stepIO.observe(s); });
  win.addEventListener('beforeprint', function () { steps.forEach(function (s) { s.classList.add('ct-in'); }); if (root) root.classList.add('ct-in'); });

  /* things that follow the scroll */
  var art = $('.ct-hero__art', page), hero = $('.ct-hero', page), mark = $('.ct-find__sprig', page), find = $('.ct-find', page);
  var line = $('#ct-arr-line'), end = $('.ct-arr__end', page), nums = $$('.ct-step__n', page);
  var vh = win.innerHeight;
  function scroll() {
    if (!kit.isOn()) return;
    var c, r, i, p;
    if (art && (c = kit.progress(hero)) !== null) kit.set(art, 'translate', '0 ' + (Math.max(0, c) * 70).toFixed(1) + 'px');
    if (mark && (c = kit.progress(find)) !== null) { kit.set(mark, 'translate', '0 ' + (c * -60).toFixed(1) + 'px'); kit.set(mark, 'rotate', (c * 9).toFixed(2) + 'deg'); }
    if (line) {
      r = line.getBoundingClientRect();
      if (r.top < vh + 120 && r.bottom > -120) { p = kit.smooth(vh * .96, vh * .46, r.top).toFixed(3); kit.set(line, '--p', p); if (end) kit.set(end, '--p', p); }
    }
    for (i = 0; i < nums.length; i++) { c = kit.progress(nums[i]); if (c !== null) kit.set(nums[i], 'translate', '0 ' + (c * -18).toFixed(1) + 'px'); }
  }
  kit.onScroll(scroll);
  kit.onLayout(function () { vh = win.innerHeight; scroll(); });
  kit.onToggle(function (on) {
    if (on) { scroll(); return; }
    /* switched off: everything in its finished place */
    if (root) root.classList.add('ct-in');
    if (map) map.rest();
  });
})();
