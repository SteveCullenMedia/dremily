/* Dr. Emily · Concept A · Quiet Luxury
   Plain JavaScript. The page reads and works without it; this adds the two-view
   switch, the preview toggle, the menu and the quiet motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------------- views */
  var views = { home: $('#view-home'), fees: $('#view-fees') };
  var navFees = $('[data-nav="fees"]');

  function viewFor(hash) {
    if (!hash || hash === 'home' || hash === 'top' || hash === 'main') return { view: 'home', target: null };
    if (hash === 'fees') return { view: 'fees', target: null };
    var el = document.getElementById(hash);
    if (!el) return { view: 'home', target: null };
    var v = el.closest ? el.closest('.view') : null;
    return { view: v ? v.getAttribute('data-view-name') : root.getAttribute('data-view'), target: el };
  }

  function route(initial) {
    var hash = decodeURIComponent((location.hash || '').slice(1));
    var r = viewFor(hash);
    var changed = root.getAttribute('data-view') !== r.view;
    root.setAttribute('data-view', r.view);
    document.title = views[r.view].getAttribute('data-title');
    if (navFees) {
      if (r.view === 'fees') navFees.setAttribute('aria-current', 'page');
      else navFees.removeAttribute('aria-current');
    }
    closeMenu();
    if (r.target) {
      if (changed || initial) r.target.scrollIntoView();
    } else {
      /* a view always opens at the very top, preview bar included */
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (initial) {
        /* keep the top through late layout (font swap), unless the visitor has already moved */
        var settle = function () { if ((window.pageYOffset || 0) < 40) window.scrollTo({ top: 0, behavior: 'instant' }); };
        window.addEventListener('load', settle);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
      }
    }
    if (changed && !initial && !r.target) {
      var h1 = $('h1', views[r.view]);
      if (h1) h1.focus({ preventScroll: true });
    }
    observeReveals();
  }
  window.addEventListener('hashchange', function () { route(false); });

  /* ------------------------------------------- highlight items to confirm */
  var toggle = $('#tbc-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var on = toggle.getAttribute('aria-pressed') !== 'true';
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      root.classList.toggle('show-tbc', on);
      observeReveals();
    });
  }

  /* ------------------------------------- pages that are not in the preview */
  var note = $('#stub-note');
  var noteTimer;
  document.addEventListener('click', function (e) {
    var stub = e.target.closest ? e.target.closest('[data-stub]') : null;
    if (!stub || !note) return;
    e.preventDefault();
    var r = stub.getBoundingClientRect();
    note.hidden = false;
    note.textContent = '';
    note.textContent = 'Not part of this preview';
    var w = note.offsetWidth, h = note.offsetHeight;
    var left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
    var top = r.bottom + 6;
    if (top + h > window.innerHeight - 8) top = r.top - h - 6;
    note.style.left = left + 'px';
    note.style.top = top + 'px';
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { note.hidden = true; }, 2600);
  });
  window.addEventListener('scroll', function () { if (note && !note.hidden) note.hidden = true; }, { passive: true });

  /* ------------------------------------------------------------------ menu */
  var header = $('.header');
  var menuBtn = $('#menu-toggle');
  function closeMenu() {
    if (!menuBtn) return;
    root.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    $('.header__menu-label', menuBtn).textContent = 'Menu';
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = !root.classList.contains('menu-open');
      if (!open) return closeMenu();
      root.style.setProperty('--nav-top', Math.round(header.getBoundingClientRect().bottom) + 'px');
      root.classList.add('menu-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      $('.header__menu-label', menuBtn).textContent = 'Close';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('menu-open')) { closeMenu(); menuBtn.focus(); }
    });
    $('#site-nav').addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a[href^="#"]')) closeMenu();
    });
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 82em)');
      var onWide = function () { if (wide.matches) closeMenu(); };
      if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
    }
  }

  /* -------------------------------------------- email: prefilled, no form */
  var subject = 'A question for Dr. Emily';
  var body = [
    'Hi Emily,', '',
    "I'm asking about: (an evaluation for my child / my teen / myself, therapy, or training)", '',
    'My name:', 'Phone number:', 'A good time to reach me:', '',
    '(Please leave out health or clinical details. Those are for a private conversation.)'
  ].join('\n');
  $$('[data-email]').forEach(function (a) {
    a.setAttribute('href', 'mailto:emily@dremilywh.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body));
  });

  /* ------------------------------------------------- header settles, drift */
  var drifters = $$('[data-drift]');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || 0;
    if (header) header.classList.toggle('is-settled', y > 60);
    if (!reduce) {
      /* the hero portrait drifts a few pixels, never more than 16 */
      var d = Math.max(-16, Math.min(16, y * -0.035));
      drifters.forEach(function (el) { el.style.setProperty('--drift', d.toFixed(1) + 'px'); });
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ------------------------------------------------------ reveal on scroll */
  var io = null;
  if ('IntersectionObserver' in window && !reduce) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('.draw', en.target).forEach(function (d) { d.classList.add('is-drawn'); });
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  }
  function observeReveals() {
    $$('.reveal:not(.is-in)').forEach(function (el) {
      if (!io) {
        el.classList.add('is-in');
        $$('.draw', el).forEach(function (d) { d.classList.add('is-drawn'); });
      } else io.observe(el);
    });
  }
  /* the hero sprig draws in once, on load */
  window.requestAnimationFrame(function () {
    $$('.hero .draw').forEach(function (d) { d.classList.add('is-drawn'); });
  });

  route(true);
})();
