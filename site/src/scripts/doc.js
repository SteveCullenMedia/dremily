/* Dr. Emily · the reading pages (Notice of Privacy Practices, Website Privacy, Accessibility
   Statement). Plain JavaScript, no dependencies. Both parts are enhancements: without scripts the
   pages are complete, the print button stays hidden and the browser's own Print command works.
   Nothing is stored or sent. */
(function () {
  'use strict';
  var doc = document;

  /* 1. "Print this notice": shown only when it can work */
  Array.prototype.forEach.call(doc.querySelectorAll('[data-doc-print]'), function (b) {
    if (typeof window.print !== 'function') return;
    b.hidden = false;
    b.addEventListener('click', function () { window.print(); });
  });

  /* 2. "On this page": mark the section being read (the link's underline; aria-current for
        assistive technology). The heading nearest above a line one third down the window wins. */
  var toc = doc.querySelector('.doc-toc'); if (!toc) return;
  var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
  var heads = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
  if (!links.length || heads.indexOf(null) !== -1) return;
  var current = -1, queued = false;
  function mark() {
    queued = false;
    var line = window.innerHeight / 3, at = -1;
    for (var i = 0; i < heads.length; i++) { if (heads[i].getBoundingClientRect().top <= line) at = i; }
    if (at === current) return;
    if (current > -1) links[current].removeAttribute('aria-current');
    if (at > -1) links[at].setAttribute('aria-current', 'location');
    current = at;
  }
  function ask() { if (!queued) { queued = true; window.requestAnimationFrame(mark); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  mark();
})();
