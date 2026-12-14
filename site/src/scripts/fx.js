/* Dr. Emily · motion layer, carried over from preview version 0.4.2. Plain JavaScript, no dependencies,
   nothing sent. Everything here is decoration on top of site.js. It switches itself off for visitors who
   ask for reduced motion, and the "Motion effects" button in the footer turns it off and on again; that
   choice is remembered for the tab (sessionStorage, see fx-boot.js) so it holds from page to page. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, win = window;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var toggle = $('#fx-toggle');
  var reduce = win.matchMedia('(prefers-reduced-motion: reduce)');

  if (reduce.matches || !('IntersectionObserver' in win)) {
    root.classList.remove('fx-intro', 'fx-arrive');
    if (toggle) { toggle.setAttribute('aria-pressed', 'false'); toggle.disabled = true; toggle.lastChild.nodeValue = 'Motion effects are off (your device asks for reduced motion)'; }
    return;
  }

  var on = true;
  root.classList.add('fx');
  var fine = win.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var vw = win.innerWidth, vh = win.innerHeight;
  var SVGNS = 'http://www.w3.org/2000/svg';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function easeIO(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function sprig(cls) { var s = doc.createElementNS(SVGNS, 'svg'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); var u = doc.createElementNS(SVGNS, 'use'); u.setAttribute('href', '#sprig'); s.appendChild(u); return s; }
  function shown(e) { return !!(e && e.offsetParent !== null) || (e && e.getClientRects().length > 0); }

  /* every element whose inline style this file touches, so that turning motion off can undo it */
  var styled = new Set();
  function S(e, prop, val) { if (prop.charAt(0) === '-') e.style.setProperty(prop, val); else e.style[prop] = val; styled.add(e); }
  function cleanup() {
    styled.forEach(function (e) {
      ['transform', 'translate', 'rotate', 'scale', 'opacity'].forEach(function (p) { e.style[p] = ''; });
      ['--c', '--ac', '--px', '--p', '--gx', '--gy'].forEach(function (p) { e.style.removeProperty(p); });
    });
  }

  /* ---- for other pages' own scripts (js/about.js, js/media.js): a small kit so that custom motion
     runs on the same clock, obeys the same off switch and is undone the same way. Most pages need
     none of this; the data-fx-* attributes cover the common effects (see README). */
  var kit = win.fxKit = {
    isOn: function () { return on; },
    onFrame: function (f) { kit._frame.push(f); },     /* f(dt seconds, now ms), every frame while motion is on and the tab is visible */
    onScroll: function (f) { kit._scroll.push(f); },   /* f(scrollY), at most once a frame while scrolling */
    onLayout: function (f) { kit._layout.push(f); },   /* f(), after load, resize, fonts, and a change of view */
    onToggle: function (f) { kit._toggle.push(f); },   /* f(on), when the Motion effects switch is used */
    set: S,                                            /* set(el, prop, value): an inline style that is cleared when motion is switched off */
    progress: function (e) { return prog(e); },        /* -1 (entering at the bottom) to 1 (leaving at the top); null when far off screen */
    clamp: clamp, lerp: lerp, smooth: smooth, ease: easeIO, el: el, sprig: sprig, pointer: null,
    _frame: [], _scroll: [], _layout: [], _toggle: []
  };

  /* ---- text splitting ---------------------------------------------------------- */
  function eachText(node, fn) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) fn(n);
      else if (n.nodeType === 1 && n.tagName !== 'BR' && n.tagName.toLowerCase() !== 'svg' && !n.classList.contains('ast')) eachText(n, fn);
    });
  }
  /* each word becomes <span class="fxw"><span>word</span></span>; spaces stay as they are */
  function splitWords(host) {
    var i = 0;
    eachText(host, function (n) {
      var frag = doc.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(p)); return; }
        var w = el('span', 'fxw'), inner = el('span');
        w.style.setProperty('--i', i++); inner.textContent = p; w.appendChild(inner); frag.appendChild(w);
      });
      n.parentNode.replaceChild(frag, n);
    });
    return i;
  }
  /* each word becomes a mask, each letter a span that rises inside it */
  function splitChars(host, start) {
    var i = start || 0;
    eachText(host, function (n) {
      var frag = doc.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(p)); return; }
        var w = el('span', 'fxwd');
        p.split('').forEach(function (ch) { var c = el('span', 'fxc'); c.style.setProperty('--i', i++); c.textContent = ch; w.appendChild(c); });
        frag.appendChild(w);
      });
      n.parentNode.replaceChild(frag, n);
    });
    return i;
  }

  /* ---- 1. Hero headline, letter by letter --------------------------------------- */
  var h1 = $('.hero__h1');
  if (h1) {
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    h1.classList.add('fxchars');
    var l1 = $('.hero__l1', h1), l2 = $('.hero__l2', h1);
    if (l1) splitChars(l1, 0);
    if (l2) {
      splitChars(l2, 0);
    }
  }
  $$('.proof__list li').forEach(function (li, i) { li.style.setProperty('--i', i); });

  /* ---- 2. Headings rise word by word; lists arrive in order ----------------------- */
  var heads = $$('.h-xl, .h-xxl, .h-huge, .fhero__h1, .qsc__h, .tour__endt, [data-fx-words]');
  heads.forEach(function (h) { splitWords(h); h.classList.add('fxh'); });
  $$('.four').forEach(function (l) { $$('.four__i', l).forEach(function (it, i) { it.style.setProperty('--i', i); }); });
  $$('.svc__list').forEach(function (l) { $$('li', l).forEach(function (it, i) { it.style.setProperty('--i', i); }); });
  $$('[data-fx-stagger]').forEach(function (l) { Array.prototype.forEach.call(l.children, function (it, i) { it.style.setProperty('--i', i); }); });

  /* the phone number rolls into place like a counter */
  $$('.closing__tel, [data-fx-reel]').forEach(function (a) {
    var txt = a.textContent.trim(), k = 0;
    a.setAttribute('aria-label', txt);
    a.textContent = '';
    txt.split('').forEach(function (ch, at) {
      if (!/\d/.test(ch)) { a.appendChild(doc.createTextNode(ch)); return; }
      var d = el('span', 'fx-d'), col = el('span'), n = 9;
      if (ch === '1' && txt.charAt(at + 1) === '4') d.classList.add('fx-d14');   /* this pair sits too far apart in the typeface */
      d.setAttribute('aria-hidden', 'true'); d.style.setProperty('--i', k++); d.style.setProperty('--n', n);
      for (var j = 0; j < n; j++) col.appendChild(el('i', '', String(Math.floor(Math.random() * 10))));
      col.appendChild(el('i', '', ch)); d.appendChild(col); a.appendChild(d);
    });
    /* each reel takes the width of the digit it lands on (css/fx.css): nothing is measured here, so the
       spacing is right whichever font has loaded and whether or not the page is showing yet */
  });

  var inIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('fx-in'); inIO.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
  heads.forEach(function (h) { if (!h.classList.contains('qsc__h')) inIO.observe(h); });
  $$('.four, .svc__list, .closing__tel, .fee__range, [data-fx-stagger], [data-fx-reel]').forEach(function (e) { inIO.observe(e); });
  win.addEventListener('beforeprint', function () { $$('.fxh, .four, .svc__list, .closing__tel, [data-fx-stagger], [data-fx-reel]').forEach(function (e) { e.classList.add('fx-in'); }); root.classList.add('fx-ready'); });

  /* Get started: one line comes down from the heading and becomes two, one for each route.
     Drawn in the section's own pixel space, so it is measured again whenever the layout changes. */
  $$('.gs__fork').forEach(function (svg) {
    var sec = svg.closest('.gs'), ways = $$('.gs__way', sec); if (ways.length < 2) return;
    var mk = function (tag) { var n = doc.createElementNS(SVGNS, tag); svg.appendChild(n); return n; };
    var paths = ways.map(function () { var p = mk('path'); p.setAttribute('pathLength', '1'); return p; });
    var top = mk('circle'), dots = ways.map(function () { return mk('circle'); });
    [top].concat(dots).forEach(function (c) { c.setAttribute('r', '5'); });
    kit.onLayout(function () {
      var r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
      var W = r.width, H = r.height, c = W / 2;
      svg.setAttribute('viewBox', '0 0 ' + W.toFixed(1) + ' ' + H.toFixed(1));
      top.setAttribute('cx', c.toFixed(1)); top.setAttribute('cy', '5');
      ways.forEach(function (w, i) {
        var x = w.offsetLeft - ways[0].offsetLeft + w.offsetWidth / 2;
        paths[i].setAttribute('d', 'M' + c.toFixed(1) + ' 5V' + (H * .2).toFixed(1) + 'C' + c.toFixed(1) + ' ' + (H * .68).toFixed(1) + ' ' + x.toFixed(1) + ' ' + (H * .34).toFixed(1) + ' ' + x.toFixed(1) + ' ' + (H - 6).toFixed(1));
        dots[i].setAttribute('cx', x.toFixed(1)); dots[i].setAttribute('cy', (H - 6).toFixed(1));
      });
    });
    inIO.observe(svg);
  });

  /* ---- 3. Thread field: a canvas of fine lines ------------------------------------
     hero: a skein at the left that settles into level, parallel lines toward the right, and
     calms wherever the pointer rests. closing: level lines that draw together into one path. */
  var pointer = kit.pointer = { x: -9999, y: -9999, on: false };
  var fields = [];
  function Field(host, mode) {
    var c = el('canvas', 'fx-field fx-only'); c.setAttribute('aria-hidden', 'true');
    host.insertBefore(c, host.firstChild);
    var ctx = c.getContext('2d'), self = this, w = 0, h = 0, dpr = 1, n = 0, lines = [], beads = [];
    this.visible = false; this.t = rnd(0, 100);
    function size() {
      var r = host.getBoundingClientRect(); if (!r.width) return;
      dpr = Math.min(win.devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      n = Math.round(clamp(h / 15, 20, 54));
      lines = []; for (var i = 0; i < n; i++) lines.push({ y: (i + .5 + rnd(-.3, .3)) / n, ph: rnd(0, 6.283), a: rnd(.13, .36), w: Math.random() < .16 ? 1.7 : 1 });
      beads = []; for (var b = 0; b < (w < 700 ? 4 : 8); b++) beads.push({ l: Math.floor(rnd(0, n)), p: Math.random(), v: rnd(.045, .11) });
    }
    function yAt(L, i, x, t, px, py) {
      var u = clamp(x / w, 0, 1), env, base;
      if (mode === 'hero') {
        env = Math.pow(1 - u, 1.7);
        base = lerp(L.y * h, h * .44 + (i - n / 2) * 2.2, env * .9);
      } else {
        env = .1 * (1 - u);
        base = lerp(L.y * h, h * .5 + (i - n / 2) * 1.2, Math.pow(u, 1.5) * .96);
      }
      var wob = Math.sin(x * .011 + t * .52 + L.ph) * .5 + Math.sin(x * .023 - t * .37 + L.ph * 2.3) * .32 + Math.sin(x * .0052 + t * .2 + L.ph * 4.1) * .42;
      var amp = (mode === 'hero' ? 10 + Math.min(h * .34, 190) * env : 7 + 60 * env);
      if (pointer.on) { var dx = x - px, dy = base - py; amp *= 1 - .88 * Math.exp(-(dx * dx + dy * dy) / 52000); }
      return base + wob * amp;
    }
    this.size = size;
    this.draw = function (dt) {
      if (!self.visible || !w) return;
      self.t += dt;
      var t = self.t, r = c.getBoundingClientRect(), px = pointer.x - r.left, py = pointer.y - r.top, step = w < 700 ? 14 : 16;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.lineJoin = 'round';
      for (var i = 0; i < n; i++) {
        var L = lines[i];
        ctx.beginPath();
        for (var x = -step; x <= w + step; x += step) { var y = yAt(L, i, x, t, px, py); if (x === -step) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.strokeStyle = 'rgba(206,220,200,' + L.a + ')'; ctx.lineWidth = L.w; ctx.stroke();
      }
      for (var b = 0; b < beads.length; b++) {
        var B = beads[b]; B.p += B.v * dt; if (B.p > 1.05) { B.p = -.05; B.l = Math.floor(rnd(0, n)); }
        var bx = B.p * w, by = yAt(lines[B.l], B.l, bx, t, px, py);
        ctx.beginPath(); ctx.arc(bx, by, 7, 0, 6.283); ctx.fillStyle = 'rgba(254,252,243,.1)'; ctx.fill();
        ctx.beginPath(); ctx.arc(bx, by, 2.1, 0, 6.283); ctx.fillStyle = 'rgba(254,252,243,.9)'; ctx.fill();
      }
    };
    new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; }).observe(host);
    size(); fields.push(this);
  }
  var hero = $('.hero');
  if (hero) new Field(hero, 'hero');
  $$('.closing').forEach(function (c) { new Field(c, 'path'); });
  $$('[data-fx-field]').forEach(function (c) { new Field(c, c.getAttribute('data-fx-field') === 'hero' ? 'hero' : 'path'); });

  /* drifting sprigs on the dark bands */
  function leaves(host, n) {
    for (var i = 0; i < n; i++) {
      var s = sprig('fx-leaf fx-only'), t = rnd(16, 30);
      s.style.cssText = '--x:' + rnd(4, 94).toFixed(1) + '%;--y:' + rnd(18, 96).toFixed(1) + '%;--s:' + rnd(1.1, 2.9).toFixed(2) + 'rem;--t:' + t.toFixed(1) + 's;--dl:-' + rnd(0, t).toFixed(1) + 's;--dx:' + rnd(-9, 22).toFixed(1) + 'vw;--dy:-' + rnd(10, 30).toFixed(1) + 'vh;--r0:' + Math.round(rnd(0, 360)) + 'deg;--rr:' + Math.round(rnd(-170, 170)) + 'deg;--o:' + rnd(.16, .42).toFixed(2);
      var first = $('.wrap', host); host.insertBefore(s, first);
    }
  }
  if (hero) leaves(hero, vw < 700 ? 4 : 7);
  $$('.closing, [data-fx-leaves]').forEach(function (c) { leaves(c, vw < 700 ? 3 : 6); });

  /* ---- 4. Motes over the quote ---------------------------------------------------- */
  var motesAll = [], motes = { size: function () { motesAll.forEach(function (m) { m.size(); }); }, draw: function (dt, now) { for (var i = 0; i < motesAll.length; i++) motesAll[i].draw(dt, now); } };
  $$('.vq, [data-fx-motes]').forEach(function (host) {
    var c = el('canvas', 'fx-motes fx-only'); c.setAttribute('aria-hidden', 'true'); host.insertBefore(c, host.firstChild);
    var ctx = c.getContext('2d'), w = 0, h = 0, dpr = 1, ps = [], vis = false;
    function size() { var r = host.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(win.devicePixelRatio || 1, 1.5); w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ps = []; for (var i = 0; i < (w < 700 ? 26 : 54); i++) ps.push({ x: rnd(0, w), y: rnd(0, h), r: rnd(.8, 2.6), v: rnd(6, 22), ph: rnd(0, 6.283), a: rnd(.12, .5) }); }
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(host);
    motesAll.push({ size: size, draw: function (dt, now) {
      if (!vis || !w) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < ps.length; i++) { var p = ps[i]; p.y -= p.v * dt; p.x += Math.sin(now * .0006 + p.ph) * 9 * dt; if (p.y < -6) { p.y = h + 6; p.x = rnd(0, w); }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = 'rgba(200,214,196,' + (p.a * (.6 + .4 * Math.sin(now * .0011 + p.ph))).toFixed(3) + ')'; ctx.fill(); }
    } });
    size();
  });

  /* the quote lights up word by word as it is scrolled through */
  var quotes = $$('.vq__quote p, [data-fx-lit]').map(function (q) { splitWords(q); q.classList.add('fxq'); return { el: q, words: $$('.fxw', q) }; });

  /* ---- 5. Questions scene ------------------------------------------------------------
     Pinned for about three screens of scrolling. Questions surface one at a time and drift at
     different depths while a thread loops among them. Then the thread pulls straight, the
     questions gather into it, and the line becomes the rule of the logo with one sentence below. */
  var qs = (function () {
    var sec = $('#questions'); if (!sec) return null;
    var pin = $('.qsc__pin', sec), cv = $('.qsc__canvas', sec), list = $$('.qsc__list li', sec), end = $('.qsc__end', sec), sp = $('.qsc__sprig', sec), h = $('.qsc__h', sec);
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, lineY = 0, vis = false, pos = [];
    var wide = [[.07, .25, 1.0], [.56, .19, .78], [.29, .41, 1.28], [.64, .47, 1.0], [.05, .6, .82], [.47, .68, 1.2], [.2, .82, 1.0], [.68, .83, .78], [.4, .55, .66]];
    var tall = [[.06, .2, 1.05], [.3, .28, .8], [.07, .37, 1.15], [.24, .46, .9], [.07, .55, 1.05], [.16, .64, 1.15], [.34, .72, .8], [.06, .8, 1.0], [.44, .87, .7]];
    function layout() {
      var r = pin.getBoundingClientRect(); if (!r.width) return;
      dpr = Math.min(win.devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var set = W < 760 ? tall : wide;
      list.forEach(function (li, i) {
        var d = set[i % set.length][2];
        li.style.setProperty('--d', d.toFixed(2));
        li.classList.toggle('is-far', d < .85); li.classList.toggle('is-near', d > 1.1);
        pos[i] = { x: set[i][0] * W, y: set[i][1] * H, d: d, w: li.offsetWidth, h: li.offsetHeight };
      });
      lineY = H * .5 - .46 * end.offsetHeight + (parseFloat(getComputedStyle(sp).height) || 60) / 2;
    }
    function knot(u, t, k, out) {
      var x0 = W * .09, x1 = W * .91, sx = lerp(x0, x1, u), sy = lineY;
      var e = Math.pow(Math.sin(Math.PI * u), .55), live = 1 - k;
      var kx = W * .5 + W * .37 * (.62 * Math.sin(6.283 * 2.5 * u + .5 + t * .11 * live) + .42 * Math.sin(6.283 * 6 * u + 1.4 - t * .07 * live));
      var ky = H * .5 + H * .3 * (.66 * Math.sin(6.283 * 3.5 * u + 2.2 + t * .09 * live) + .4 * Math.cos(6.283 * 8 * u + t * .06 * live));
      var tx = lerp(sx, kx, e), ty = lerp(sy, ky, e), m = easeIO(k);
      out.x = lerp(tx, sx, m); out.y = lerp(ty, sy, m) + Math.sin(u * 22 + k * 9) * (1 - k) * k * 26;
    }
    var P = { x: 0, y: 0 };
    function draw(now) {
      if (!vis || !W) return;
      var r = sec.getBoundingClientRect(), total = r.height - vh; if (total <= 0) return;
      var p = clamp(-r.top / total, 0, 1), t = now / 1000;
      var g = smooth(.6, .8, p), fade = 1 - smooth(.63, .79, p);
      for (var i = 0; i < list.length; i++) {
        var q = pos[i], a = .02 + i * .052, o = smooth(a, a + .07, p);
        var fx = Math.sin(t * .5 + i * 1.7) * 13 * q.d, fy = Math.cos(t * .41 + i * 2.3) * 10 * q.d;
        var par = (.35 - p) * 150 * (q.d - .55);
        var x = q.x + fx + (W * .5 - (q.x + q.w * .5)) * g * .92;
        var y = q.y + fy + par + (lineY - (q.y + q.h * .5)) * g * .92 + (1 - o) * 34;
        var sc = (1 - (1 - o) * .06) * (1 - g * .5);
        S(list[i], 'transform', 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')');
        S(list[i], 'opacity', (o * fade).toFixed(3));
      }
      /* the thread */
      var f = smooth(0, .5, p), k = smooth(.6, .83, p), N = 320, last = Math.max(2, Math.round(N * f));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (f > .002) {
        ctx.beginPath();
        for (var j = 0; j <= last; j++) { knot(j / N, t, k, P); if (!j) ctx.moveTo(P.x, P.y); else ctx.lineTo(P.x, P.y); }
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(' + Math.round(lerp(254, 167, k)) + ',' + Math.round(lerp(252, 187, k)) + ',' + Math.round(lerp(243, 161, k)) + ',' + lerp(.5, .95, k).toFixed(2) + ')';
        ctx.lineWidth = lerp(1.5, 2.5, k); ctx.stroke();
        if (k < .98 && last < N) { ctx.beginPath(); ctx.arc(P.x, P.y, 4, 0, 6.283); ctx.fillStyle = 'rgba(254,252,243,.95)'; ctx.fill(); }
      }
      var isEnd = p > .81;
      if (sec.classList.contains('is-end') !== isEnd) { sec.classList.toggle('is-end', isEnd); h.classList.toggle('fx-in', isEnd); }
      sec.classList.toggle('is-late', p > .26);
      S(end, 'opacity', smooth(.77, .83, p).toFixed(3));
    }
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(sec);
    return { layout: layout, draw: draw };
  })();

  /* ---- 6. Office walk-through: pinned, moves sideways as the page scrolls ---------- */
  var tour = (function () {
    var sec = $('#tour'); if (!sec) return null;
    var track = $('#tour-track'), bar = $('#tour-bar'), panels = $$('.tour__p', track), len = 0, vis = false, geo = [];
    function layout() {
      if (!on) return;
      track.style.transform = '';
      len = Math.max(0, track.offsetWidth - vw);
      sec.style.setProperty('--tour-len', Math.round(len) + 'px');
      geo = panels.map(function (p) { return { l: p.offsetLeft, w: p.offsetWidth }; });
    }
    function update() {
      if (!vis) return;
      var r = sec.getBoundingClientRect(), total = r.height - vh; if (total <= 0) return;
      var p = clamp(-r.top / total, 0, 1), x = -p * len;
      S(track, 'transform', 'translate3d(' + x.toFixed(1) + 'px,0,0)');
      for (var i = 0; i < panels.length; i++) {
        var c = clamp(((geo[i].l + x + geo[i].w / 2) - vw / 2) / vw, -1, 1);
        S(panels[i], '--c', c.toFixed(3)); S(panels[i], '--ac', Math.abs(c).toFixed(3)); S(panels[i], '--px', ((c + 1) / 2).toFixed(3));
      }
      if (bar) S(bar, '--p', p.toFixed(4));
    }
    /* keyboard: when focus lands on the buttons at the end, bring the end of the walk into view */
    var pinBox = $('.tour__pin', sec);
    pinBox.addEventListener('scroll', function () { if (on) pinBox.scrollLeft = 0; });   /* focus must not shift the strip inside its window; the page scroll moves it */
    track.addEventListener('focusin', function (e) {
      if (!on || e.target === track) return;
      pinBox.scrollLeft = 0;
      var total = sec.offsetHeight - vh; win.scrollTo(0, sec.getBoundingClientRect().top + win.scrollY + total);
    });
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(sec);
    return { layout: layout, update: update };
  })();

  /* ---- 7. Footer marquee -------------------------------------------------------------- */
  var mq = (function () {
    var foot = $('.footer'); if (!foot) return null;
    var box = el('div', 'fx-mq fx-only'); box.setAttribute('aria-hidden', 'true');
    var grp = '<span>Thoughtful answers.<b>A clear path forward.</b><svg><use href="#sprig"/></svg></span>';
    var inner = el('div', 'fx-mq__in', grp + grp + grp + grp);
    box.appendChild(inner); foot.insertBefore(box, foot.firstChild);
    var x = 0, half = 0, vis = false, vel = 0;
    function size() { half = inner.offsetWidth / 2; }
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(box);
    return { size: size, kick: function (v) { vel = clamp(v, -90, 90); }, draw: function (dt) {
      if (!vis || !half) return;
      vel *= Math.pow(.02, dt);
      x -= (46 + Math.abs(vel) * 9) * dt * (vel < -2 ? -1 : 1);
      if (x <= -half) x += half; if (x > 0) x -= half;
      inner.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) skewX(' + (clamp(vel, -40, 40) * -.12).toFixed(2) + 'deg)';
    } };
  })();

  /* ---- 8. Scroll-linked details ---------------------------------------------------------
     the page thread at the right edge, the watermark sprigs, photos that slide inside their
     frames, the step numerals, the quote. One pass per frame, only while scrolling. */
  var rail = el('div', 'fx-rail fx-only', '<i></i>'); rail.setAttribute('aria-hidden', 'true'); rail.appendChild(sprig('')); doc.body.appendChild(rail);
  var marks = $$('.hero__sprig, .swap__sprig, .closing__sprig, .pp__sprig');
  var photos = $$('.framed-photo img, [data-fx-parallax]');
  var nums = $$('.step__n');
  var heroImg = $('.hero__ph img');
  var lastY = win.scrollY, tick = false;
  function prog(e) { var r = e.getBoundingClientRect(); if (!r.height || r.bottom < -200 || r.top > vh + 200) return null; return clamp((vh - r.top) / (vh + r.height), 0, 1) * 2 - 1; }
  function update() {
    tick = false; if (!on) return;
    var y = win.scrollY, max = Math.max(1, doc.documentElement.scrollHeight - vh), c, i;
    if (mq) mq.kick(y - lastY); lastY = y;
    S(rail, '--p', clamp(y / max, 0, 1).toFixed(4));
    for (i = 0; i < marks.length; i++) { c = prog(marks[i].parentNode); if (c === null) continue; S(marks[i], 'translate', '0 ' + (c * -70).toFixed(1) + 'px'); S(marks[i], 'rotate', (c * 11).toFixed(2) + 'deg'); }
    for (i = 0; i < photos.length; i++) { c = prog(photos[i]); if (c === null) continue; S(photos[i], 'translate', '0 ' + (c * -20).toFixed(1) + 'px'); }
    for (i = 0; i < nums.length; i++) { c = prog(nums[i]); if (c === null) continue; S(nums[i], 'translate', '0 ' + (c * -38).toFixed(1) + 'px'); }
    if (heroImg && y < vh * 1.3) S(heroImg, 'translate', '0 ' + (y * .07).toFixed(1) + 'px');
    quotes.forEach(function (q) {
      if (!shown(q.el)) return;
      var r = q.el.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        var lit = Math.round(clamp((vh * .86 - r.top) / (r.height + vh * .34), 0, 1) * q.words.length);
        for (var k = 0; k < q.words.length; k++) q.words[k].classList.toggle('is-lit', k < lit);
      }
    });
    if (tour) tour.update();
    for (i = 0; i < kit._scroll.length; i++) kit._scroll[i](y);
  }
  function queue() { if (!tick) { tick = true; requestAnimationFrame(update); } }
  win.addEventListener('scroll', queue, { passive: true });

  /* ---- 9. Pointer: the hero portrait tilts, cards tilt, buttons lean in, a frame follows -- */
  win.addEventListener('pointermove', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = e.pointerType !== 'touch'; }, { passive: true });
  doc.addEventListener('pointerleave', function () { pointer.on = false; });
  if (fine) {
    var ph = $('.hero__ph');
    if (hero && ph) {
      hero.addEventListener('pointermove', function (e) {
        if (!on) return;
        var r = hero.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        S(ph, 'transform', 'rotateY(' + (nx * 9).toFixed(2) + 'deg) rotateX(' + (ny * -7).toFixed(2) + 'deg)');
      });
      hero.addEventListener('pointerleave', function () { ph.style.transform = ''; });
    }
    $$('.route, [data-fx-tilt]').forEach(function (card) {
      var glare = el('span', 'fx-glare fx-only'); glare.setAttribute('aria-hidden', 'true'); card.appendChild(glare);
      card.addEventListener('pointermove', function (e) {
        if (!on) return;
        var r = card.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        S(card, 'transform', 'perspective(900px) translateY(-.6rem) rotateY(' + ((nx - .5) * 9).toFixed(2) + 'deg) rotateX(' + ((.5 - ny) * 7).toFixed(2) + 'deg)');
        S(glare, '--gx', (nx * 100).toFixed(1) + '%'); S(glare, '--gy', (ny * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
    $$('.cta--primary, .header__cta').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        if (!on) return;
        var r = b.getBoundingClientRect();
        S(b, 'translate', ((e.clientX - r.left - r.width / 2) * .2).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
    /* Pointer: a small leaf sprig tucked beside the arrow, with a trail of fainter sprigs that melt into it when the pointer rests. */
    var cur = el('div', 'fx-cur fx-only'); cur.setAttribute('aria-hidden', 'true'); cur.appendChild(sprig('')); doc.body.appendChild(cur);
    var cx = -100, cy = -100, crot = 0, hist = [], ghosts = [];
    for (var gi = 0; gi < 8; gi++) { var gh = el('div', 'fx-cur fx-cur--ghost fx-only'); gh.setAttribute('aria-hidden', 'true'); gh.appendChild(sprig('')); gh.style.opacity = '0'; doc.body.appendChild(gh); ghosts.push(gh); }
    doc.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      cur.classList.add('is-on');
      cur.classList.toggle('is-link', !!e.target.closest('a, button, summary, label, input, select'));
    }, { passive: true });
    doc.addEventListener('pointerdown', function () { cur.classList.add('is-down'); });
    doc.addEventListener('pointerup', function () { cur.classList.remove('is-down'); });
    doc.documentElement.addEventListener('pointerleave', function () { cur.classList.remove('is-on'); });
    var drawCursor = function () {
      var dx = pointer.x - cx, dy = pointer.y - cy;
      cx += dx * .2; cy += dy * .2; crot += (clamp(dx * .9, -45, 45) - crot) * .15;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + crot.toFixed(1) + 'deg)';
      hist.push({ x: cx, y: cy, r: crot }); if (hist.length > 50) hist.shift();
      var shown = cur.classList.contains('is-on');
      for (var k = 0; k < ghosts.length; k++) {
        var gg = ghosts[k];
        if (!shown) { gg.style.opacity = '0'; continue; }
        var h = hist[Math.max(0, hist.length - 1 - (k + 1) * 4)];
        var fade = Math.min(1, Math.hypot(h.x - cx, h.y - cy) / 16);   /* near the main sprig it has caught up: it fades out */
        gg.style.opacity = ((.55 - k * .06) * fade).toFixed(3);
        gg.style.transform = 'translate3d(' + h.x.toFixed(1) + 'px,' + h.y.toFixed(1) + 'px,0) rotate(' + h.r.toFixed(1) + 'deg) scale(' + (1 - (k + 1) * .07).toFixed(2) + ')';
      }
    };
  }

  /* ---- 10. Moving between pages: a green sheet sweeps up and away ---------------------
     In the preview the pages were views of one document. Here the sheet rises, the browser loads
     the next page behind it (fx-boot.js keeps that page covered from its first paint), and the
     sheet lifts off there. */
  var wipe = el('div', 'fx-wipe fx-only'); wipe.setAttribute('aria-hidden', 'true'); wipe.appendChild(sprig('')); doc.body.appendChild(wipe);
  var wiping = false;
  doc.addEventListener('click', function (e) {
    if (!on || wiping || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (e.altKey) return;
    var a = e.target.closest('a[href]'); if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    if (a.origin !== location.origin || a.pathname === location.pathname) return;   /* another site, an email or phone link, or this page */
    var url = a.href;
    e.preventDefault(); wiping = true; wipe.className = 'fx-wipe fx-only is-in';
    try { sessionStorage.setItem('fx-wipe', '1'); } catch (err) {}
    setTimeout(function () { location.href = url; }, 570);
  });
  function lift() {
    wipe.style.transition = ''; wipe.className = 'fx-wipe fx-only is-out'; relayout();
    setTimeout(function () { wipe.className = 'fx-wipe fx-only'; wiping = false; }, 650);
  }
  /* arriving from another page under the sheet: it is already up, and lifts once this page is ready */
  if (root.classList.contains('fx-arrive')) {
    wiping = true; wipe.style.transition = 'none'; wipe.className = 'fx-wipe fx-only is-in';
    root.classList.remove('fx-arrive');
    requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(lift, 160); }); });
  }
  /* coming back to a page the browser kept whole (Back): it must not still be under the sheet */
  win.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    try { sessionStorage.removeItem('fx-wipe'); } catch (err) {}
    wipe.style.transition = 'none'; wipe.className = 'fx-wipe fx-only'; wiping = false;
    requestAnimationFrame(function () { wipe.style.transition = ''; });
  });

  /* ---- 11. Opening sequence ---------------------------------------------------------------
     A tangled line draws itself, pulls straight and becomes the rule of the logo; the name rises
     above it and the sprig grows at its centre; then the sheet lifts off the page. About three
     seconds; any click, key or scroll skips it. Only on a fresh visit to the top of Home. */
  function ready() { if (on) root.classList.add('fx-ready'); }
  (function () {
    if (!root.classList.contains('fx-intro')) { requestAnimationFrame(function () { requestAnimationFrame(ready); }); return; }
    var word = 'DR. EMILY'.split('').map(function (ch, i) { return ch === ' ' ? '<span class="sp"></span>' : '<span style="--i:' + i + '">' + ch + '</span>'; }).join('');
    var box = el('div', 'fxi fx-only', '<canvas></canvas><div class="fxi__in"><div class="fxi__word">' + word + '</div><div class="fxi__rule"></div><div class="fxi__tag">Psychological Evaluations &nbsp;•&nbsp; Therapy</div></div><span class="fxi__skip">Click to skip</span>');
    box.setAttribute('aria-hidden', 'true');
    var rule = $('.fxi__rule', box), sp = sprig('fxi__sprig'); rule.appendChild(sp);
    doc.body.appendChild(box);
    root.classList.remove('fx-intro'); root.classList.add('fx-lock');
    win.scrollTo(0, 0);
    var cv = $('canvas', box), ctx = cv.getContext('2d'), dpr = Math.min(win.devicePixelRatio || 1, 2);
    var W = win.innerWidth, H = win.innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    var rr = rule.getBoundingClientRect(), x0 = rr.left, x1 = rr.right, ly = rr.top + rr.height / 2, R = Math.min(W * .34, H * .3);
    var t = 0, pn = 0, out = false, gone = false, N = 300;   /* its own clock: starts with the first painted frame, and a stalled frame pauses it instead of skipping ahead */
    function pt(u, k, o) {
      var sx = lerp(x0, x1, u), e = Math.pow(Math.sin(Math.PI * u), .6);
      var kx = W * .5 + R * 1.25 * (.62 * Math.sin(6.283 * 3 * u + .4) + .4 * Math.sin(6.283 * 7 * u + 1.3));
      var ky = H * .5 + R * .8 * (.64 * Math.sin(6.283 * 4 * u + 2.1) + .42 * Math.cos(6.283 * 9 * u));
      var m = easeIO(k);
      o.x = lerp(lerp(sx, kx, e), sx, m); o.y = lerp(lerp(ly, ky, e), ly, m) + Math.sin(u * 24 + k * 10) * (1 - k) * k * 30;
    }
    var o = { x: 0, y: 0 };
    function leave() {
      if (out) return; out = true;
      box.classList.add('is-word', 'is-out'); root.classList.remove('fx-lock');
      setTimeout(ready, 180);
      setTimeout(function () { gone = true; if (box.parentNode) box.parentNode.removeChild(box); }, 1150);
    }
    function frame(now) {
      if (gone) return;
      if (pn) t += Math.min(now - pn, 50); pn = now;
      var f = easeIO(clamp((t - 150) / 1150, 0, 1)), k = clamp((t - 1150) / 900, 0, 1), last = Math.max(1, Math.round(N * f));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.beginPath();
      for (var j = 0; j <= last; j++) { pt(j / N, k, o); if (!j) ctx.moveTo(o.x, o.y); else ctx.lineTo(o.x, o.y); }
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = lerp(1.6, 2.6, k);
      ctx.strokeStyle = 'rgba(' + Math.round(lerp(254, 167, k)) + ',' + Math.round(lerp(252, 187, k)) + ',' + Math.round(lerp(243, 161, k)) + ',.95)'; ctx.stroke();
      if (f < 1) { ctx.beginPath(); ctx.arc(o.x, o.y, 4.5, 0, 6.283); ctx.fillStyle = '#FEFCF3'; ctx.fill(); }
      if (t > 1650) box.classList.add('is-word');
      if (t > 3250) leave();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { win.addEventListener(ev, function h() { win.removeEventListener(ev, h); leave(); }, { passive: true }); });
  })();

  /* ---- 12. One clock for everything that moves on its own ------------------------------ */
  var prev = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - prev) / 1000); prev = now;
    if (!on || doc.hidden) return;
    for (var i = 0; i < fields.length; i++) fields[i].draw(dt);
    if (motes) motes.draw(dt, now);
    if (qs) qs.draw(now);
    if (mq) mq.draw(dt);
    if (fine && drawCursor) drawCursor();
    for (var k = 0; k < kit._frame.length; k++) kit._frame[k](dt, now);
  }
  requestAnimationFrame(frame);

  /* ---- 13. Layout, resize, and the off switch -------------------------------------------- */
  function relayout() {
    vw = win.innerWidth; vh = win.innerHeight;
    fields.forEach(function (f) { f.size(); });
    if (motes) motes.size();
    if (qs) qs.layout();
    if (tour) tour.layout();
    if (mq) mq.size();
    kit._layout.forEach(function (f) { f(); });
    queue();
  }
  var rz;
  win.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(relayout, 120); });
  win.addEventListener('load', function () { relayout(); win.dispatchEvent(new Event('resize')); });
  win.addEventListener('hashchange', function () { setTimeout(relayout, 60); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout);
  relayout();

  function flip() {
    on = !on;
    if (toggle) toggle.setAttribute('aria-pressed', String(on));
    root.classList.toggle('fx', on); root.classList.toggle('fx-ready', on);
    if (!on) cleanup();
    kit._toggle.forEach(function (f) { f(on); });
    win.dispatchEvent(new Event('resize'));
    setTimeout(relayout, 150);
  }
  if (toggle) toggle.addEventListener('click', function () {
    flip();
    try { if (on) sessionStorage.removeItem('fx'); else sessionStorage.setItem('fx', 'off'); } catch (err) {}
  });
  /* switched off on an earlier page in this tab: start this page with motion off, exactly as if the switch had just been used */
  if (root.classList.contains('fx-stay-off')) { root.classList.remove('fx-stay-off'); flip(); }
})();
