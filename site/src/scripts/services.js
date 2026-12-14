/* Dr. Emily · script for the Services page only. Plain JavaScript, no dependencies, nothing stored,
   nothing sent, nothing loaded.
   Part 1 works for everyone, with or without motion: the "Who is it for?" chooser and the slim index
   that follows the reader. Part 2 is decoration on the site's motion kit (see
   concepts/v0-4-2/README.md, "Motion kit"); without the kit (reduced motion) it does not run and the
   page is complete and still. */
(function () {
  'use strict';
  var doc = document, win = window, kit = win.fxKit || null;
  var page = doc.getElementById('services'); if (!page) return;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ================= 1a. The chooser ================================================== */
  var tiles = $('#sv-tiles'), items = $$('.sv-tiles__i', page), status = $('#sv-status');
  var COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
  var WHO = { child: 'my child', teen: 'my teen', self: 'myself', org: 'a school or organization' };
  function choose(who) {
    var n = 0;
    items.forEach(function (li) {
      var hit = who !== 'all' && (' ' + li.getAttribute('data-who') + ' ').indexOf(' ' + who + ' ') > -1;
      li.classList.toggle('is-match', hit); if (hit) n++;
    });
    if (tiles) tiles.classList.toggle('is-filtered', who !== 'all');
    if (status) status.textContent = who === 'all' ? 'Eight services' : COUNT[n] + ' of eight for ' + WHO[who];
  }
  $$('input[name="sv-who"]', page).forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) choose(r.value); });
    if (r.checked && r.value !== 'all') choose(r.value);   /* a browser may restore the choice on Back */
  });

  /* ================= 1b. The index that follows the reader ============================= */
  var index = $('#sv-index'), body = $('#sv-body');
  if (index && body) (function () {
    var links = $$('a', index), targets = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    var tick = false, cur = -1, shown = null;
    function update() {
      tick = false;
      var vh = win.innerHeight, r = body.getBoundingClientRect(), on = r.top < vh * .55 && r.bottom > vh * .55;
      if (on !== shown) { shown = on; index.classList.toggle('is-on', on); }
      if (!on) return;
      var best = 0, bestTop = -Infinity, i, t;
      for (i = 0; i < targets.length; i++) {
        if (!targets[i]) continue;
        t = targets[i].getBoundingClientRect().top;
        if (t <= vh * .45 && t > bestTop + 4) { best = i; bestTop = t; }   /* two side by side: the first */
      }
      if (best !== cur) {
        cur = best;
        links.forEach(function (a, k) { if (k === best) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      }
    }
    function ask() { if (!tick) { tick = true; win.requestAnimationFrame(update); } }
    win.addEventListener('scroll', ask, { passive: true });
    win.addEventListener('resize', ask);
    win.addEventListener('load', ask);
    update();
  })();

  /* ================= 2. Motion ========================================================== */
  if (!kit || !('IntersectionObserver' in win)) return;

  /* the evaluations and the four steps come up in order, each once */
  var rows = $$('.sv-eval, .sv-step', page);
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('sv-in'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  rows.forEach(function (r) { io.observe(r); });
  $$('.sv-step', page).forEach(function (s, i) { s.style.transitionDelay = (i * 110) + 'ms'; });
  win.addEventListener('beforeprint', function () { rows.forEach(function (r) { r.classList.add('sv-in'); }); });
  /* arriving on a service's own address: it is there at once, not waiting to rise */
  function landed() {
    var t = location.hash.length > 1 && doc.getElementById(location.hash.slice(1));
    if (t && t.classList.contains('sv-eval')) rows.forEach(function (r) { if (r.classList.contains('sv-eval')) r.classList.add('sv-in'); });
  }
  landed(); win.addEventListener('hashchange', landed);

  /* things that follow the scroll */
  var hero = $('.sv-hero', page), art = $('.sv-hero__art', page), line = $('.sv-path__line', page), end = $('.sv-path__end', page);
  var mark = $('.sv-ct__sprig', page), ct = $('.sv-ct', page), nums = $$('.sv-num', page);
  var vh = win.innerHeight;
  function scroll() {
    if (!kit.isOn()) return;
    var c, r, i, p;
    if (art && (c = kit.progress(hero)) !== null) kit.set(art, 'translate', '0 ' + (Math.max(0, c) * 60).toFixed(1) + 'px');
    if (mark && (c = kit.progress(ct)) !== null) { kit.set(mark, 'translate', '0 ' + (c * -60).toFixed(1) + 'px'); kit.set(mark, 'rotate', (c * 9).toFixed(2) + 'deg'); }
    if (line) {
      r = line.getBoundingClientRect();
      if (r.top < vh + 120 && r.bottom > -120) { p = kit.smooth(vh * .94, vh * .42, r.top).toFixed(3); kit.set(line, '--p', p); if (end) kit.set(end, '--p', p); }
    }
    for (i = 0; i < nums.length; i++) { c = kit.progress(nums[i]); if (c !== null) kit.set(nums[i], 'translate', '0 ' + (c * -14).toFixed(1) + 'px'); }
  }
  kit.onScroll(scroll);
  kit.onLayout(function () { vh = win.innerHeight; scroll(); });
  kit.onToggle(function (on) { if (on) scroll(); });
})();
