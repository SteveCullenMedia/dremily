/* Anonymous counting for the practice's own statistics page. See notes/analytics.md.

   What this does: tells this site's own address (/api/m) that a page was viewed or a button was
   pressed, so daily totals can be kept. Nothing goes to any other site.
   What it never does: no cookies, no localStorage, no identifier of any kind, no fingerprinting.
   Nothing a visitor types and none of the fee estimator's answers are read or sent.
   The one thing kept in the browser is a marker in sessionStorage ("visit" = "1") that says "this
   tab has already been counted as a visit". It is never sent, and it is gone when the tab closes.
   The practice's own devices can also opt out with ?nostats=1 (undo: ?nostats=0), which keeps a flag
   on that device only; pages loaded in the background (preloads) are not counted.
   Browsers that send Global Privacy Control or Do Not Track are not counted at all.
   It must never slow or break a page: it loads after everything else and fails silently. */
(function () {
  'use strict';
  try {
    var nav = navigator, doc = document, loc = location;
    if (nav.globalPrivacyControl === true || nav.doNotTrack === '1' || nav.doNotTrack === 'yes' || window.doNotTrack === '1' || nav.msDoNotTrack === '1') return;
    if (nav.webdriver) return;                               // automated browsers are not visitors
    /* The practice's own devices can opt out: open the site once with ?nostats=1 (and ?nostats=0 to undo).
       The only thing kept is a flag on that device saying "do not count me". It never leaves the browser. */
    try {
      var optParam = new URLSearchParams(loc.search).get('nostats');
      if (optParam === '1') localStorage.setItem('nostats', '1');
      else if (optParam === '0') localStorage.removeItem('nostats');
      if (localStorage.getItem('nostats') === '1') return;
    } catch (eo) {}
    var id = doc.documentElement.getAttribute('data-page');
    if (id === 'stats') return;                              // the statistics page does not count itself
    var page = id === 'not-found' ? '/404' : loc.pathname;

    var send = function (data) {
      try {
        data.p = page;
        var body = JSON.stringify(data);
        if (nav.sendBeacon && nav.sendBeacon('/api/m', new Blob([body], { type: 'text/plain' }))) return;
        fetch('/api/m', { method: 'POST', body: body, keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain' } }).catch(function () {});
      } catch (e) {}
    };

    /* ---- page views, and visits ---- */
    var view = function () {
      var data = { e: 'view' }, first = false;
      try {
        if (!sessionStorage.getItem('visit')) { sessionStorage.setItem('visit', '1'); first = true; }
      } catch (e) {
        // storage blocked: a page reached from somewhere other than this site starts a visit
        try { first = !doc.referrer || new URL(doc.referrer).host !== loc.host; } catch (e2) { first = true; }
      }
      if (first) {
        data.v = 1;
        // only the referring site's name is ever sent: never its full address
        try { if (doc.referrer) { var h = new URL(doc.referrer).hostname; if (h && h !== loc.hostname) data.r = h; } } catch (e3) {}
      }
      send(data);
    };
    /* Browsers may load a page in the background before anyone opens it (Safari's top-hit preload,
       Chrome's prerender). Such a copy is not a visitor, so wait until the page is actually shown. */
    var counted = false;
    var countWhenShown = function () {
      if (counted) return;
      if (doc.prerendering || doc.visibilityState !== 'visible') return;
      counted = true;
      view();
    };
    if (doc.prerendering) doc.addEventListener('prerenderingchange', countWhenShown, { once: true });
    doc.addEventListener('visibilitychange', countWhenShown);
    countWhenShown();
    window.addEventListener('pageshow', function (e) { if (e.persisted && doc.visibilityState === 'visible') send({ e: 'view' }); });   // Back to a page the browser kept

    /* ---- where on the page a link sits ---- */
    var placement = function (el) {
      if (el.closest('.cbar')) return 'contact-bar';
      if (el.closest('footer')) return 'footer';
      if (el.closest('header')) {
        var btn = doc.getElementById('menu-btn');
        return el.closest('#nav') && btn && btn.offsetParent !== null ? 'menu' : 'header';
      }
      if (el.closest('#estimator')) return 'estimator';
      if (el.closest('[data-get-started]')) return 'get-started';
      if (el.closest('.closing')) return 'closing';
      if (el.closest('.hero, .fhero, .ab-hi, .md-open, [data-hero]')) return 'hero';
      return 'body';
    };

    /* ---- button presses: one listener for the whole page; nothing is attached to any button ---- */
    var press = function (e) {
      try {
        if (e.type === 'auxclick' && e.button !== 1) return;
        var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        var raw = a.getAttribute('href') || '', data = null;
        if (/^mailto:/i.test(raw)) data = { e: 'email' };
        else if (/^tel:/i.test(raw)) data = { e: 'phone' };
        else {
          var u = new URL(raw, loc.href);
          if (!/^https?:$/.test(u.protocol)) return;
          var host = u.hostname.toLowerCase().replace(/^www\./, '');
          if (u.host === loc.host) {
            if (a.hasAttribute('data-who')) data = { e: 'est_open' };                                    // Home's "Who is the evaluation for?" cards (which card is not sent)
            else if (/get-started$/.test(u.hash) || a.classList.contains('header__cta') || a.classList.contains('nav__cta')) data = { e: 'getstarted' };
          } else if (/(^|\.)clientsecure\.me$/.test(host)) {
            if (/^\/request/.test(u.pathname)) data = { e: 'consult' };
            else if (/^\/sign-in/.test(u.pathname)) data = { e: 'portal' };
            else data = { e: 'outbound', t: host };
          } else if (/^maps\.apple\.com$|^maps\.google\.|^maps\.app\.goo\.gl$/.test(host) || (/(^|\.)google\.[a-z.]+$/.test(host) && /^\/maps/.test(u.pathname)) || (host === 'goo.gl' && /^\/maps/.test(u.pathname))) data = { e: 'map' };
          else if (/(^|\.)linkedin\.com$/.test(host)) data = { e: 'linkedin' };
          else data = { e: 'outbound', t: host };                                                        // only the domain, never the address
        }
        if (!data) return;
        data.w = placement(a);
        send(data);
      } catch (err) {}
    };
    doc.addEventListener('click', press, { capture: true, passive: true });
    doc.addEventListener('auxclick', press, { capture: true, passive: true });

    /* ---- the fee estimator: that it was started, and that it reached a result. Never the answers. ---- */
    var form = doc.getElementById('est-form'), actions = doc.getElementById('est-actions');
    if (form && actions) {
      var started = false, reached = false;
      var result = function () { if (started && !reached && !actions.hidden) { reached = true; send({ e: 'est_result' }); } };
      form.addEventListener('change', function () {
        if (!started) { started = true; send({ e: 'est_start' }); }
        setTimeout(result, 0);
      }, { passive: true });
      if (window.MutationObserver) new MutationObserver(result).observe(actions, { attributes: true, attributeFilter: ['hidden'] });
    }
  } catch (e) {}
})();
