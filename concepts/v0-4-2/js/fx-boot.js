/* Motion layer boot. Loaded in the head so it runs before first paint and the opening
   sequence has no flash. Skipped for visitors who ask for reduced motion; nothing is stored. */
(function () {
  var r = document.documentElement, h = location.hash;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  if (!h || h === '#home' || h === '#') r.classList.add('fx-intro');
})();
