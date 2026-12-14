/* Motion layer boot. Loaded in the head so it runs before first paint and the opening
   sequence has no flash. Skipped for visitors who ask for reduced motion.
   Two things are kept in sessionStorage, for this tab only and never sent anywhere: "fx" = "off"
   when the visitor has switched motion off (so it stays off from page to page), and "fx-wipe"
   for the moment between two pages while the green sheet covers the change. */
(function () {
  var r = document.documentElement, h = location.hash, off = false, wipe = false, type = 'navigate', inside = false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  try { off = sessionStorage.getItem('fx') === 'off'; wipe = sessionStorage.getItem('fx-wipe') === '1'; sessionStorage.removeItem('fx-wipe'); } catch (e) {}
  if (off) { r.classList.add('fx-stay-off'); return; }
  if (wipe) { r.classList.add('fx-arrive'); return; }
  /* the opening sequence: only on a fresh visit to the top of Home, not when coming from another page of the site */
  if (r.getAttribute('data-page') !== 'home' || (h && h !== '#')) return;
  try { type = performance.getEntriesByType('navigation')[0].type; } catch (e) {}
  inside = document.referrer.indexOf(location.origin + '/') === 0;
  if (type === 'back_forward' || (inside && type !== 'reload')) return;
  r.classList.add('fx-intro');
})();
