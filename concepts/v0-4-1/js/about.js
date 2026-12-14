/* Dr. Emily · version 0.4.0 · script for the About page only. See README: "Motion kit".
   Decoration only. Without the kit (reduced motion) nothing here runs and the page is complete. */
(function () {
  'use strict';
  var kit = window.fxKit; if (!kit) return;
  var view = document.getElementById('about-me'); if (!view) return;
  var portrait = view.querySelector('.ab-hi__portrait');
  var mark = view.querySelector('.ab-hi__sprig'), hi = view.querySelector('.ab-hi');
  var endMark = view.querySelector('.ab-end__sprig'), end = view.querySelector('.ab-end');
  var ground = document.getElementById('ab-roots'), stem = document.getElementById('ab-stem');
  var vh = window.innerHeight;

  /* the portrait is uncovered the first time it is seen */
  if (portrait) new IntersectionObserver(function (en, io) {
    if (en[0].isIntersecting) { portrait.classList.add('ab-in'); io.disconnect(); }
  }, { threshold: 0.2 }).observe(portrait);

  function draw() {
    if (!kit.isOn() || view.hidden) return;
    var r, c;
    /* watermark sprigs drift a little against the scroll */
    if (mark && (c = kit.progress(hi)) !== null) { kit.set(mark, 'translate', '0 ' + (c * 60).toFixed(1) + 'px'); kit.set(mark, 'rotate', (c * -9).toFixed(2) + 'deg'); }
    if (endMark && (c = kit.progress(end)) !== null) { kit.set(endMark, 'translate', '0 ' + (c * -70).toFixed(1) + 'px'); kit.set(endMark, 'rotate', (c * 11).toFixed(2) + 'deg'); }
    /* deep roots: 0 when the ground line enters at the bottom of the screen, 1 by the time it is a third of the way down */
    if (ground) {
      r = ground.getBoundingClientRect();
      if (r.height && r.top < vh + 80 && r.bottom > -80) kit.set(ground, '--p', kit.clamp((vh * .94 - r.top) / (vh * .6), 0, 1).toFixed(3));
    }
    /* the stem grows as the end of the band comes up */
    if (stem) {
      r = stem.getBoundingClientRect();
      if (r.width && r.top < vh + 80 && r.bottom > -80) kit.set(stem, '--p', kit.smooth(vh * .98, vh * .52, r.top).toFixed(3));
    }
  }
  kit.onScroll(draw);
  kit.onLayout(function () { vh = window.innerHeight; draw(); });
  kit.onToggle(function (on) { if (on) draw(); });
})();
