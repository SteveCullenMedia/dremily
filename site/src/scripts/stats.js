/* The statistics page (/stats/): asks /stats/data for the totals and draws them.
   No libraries. Every chart is drawn here and has a table or text equivalent.
   Names that come from the data (domains, cities) are always written with textContent. */
(function () {
  'use strict';
  var doc = document, $ = function (s, c) { return (c || doc).querySelector(s); };
  var root = $('#stats'); if (!root) return;
  var content = $('#st-content'), msg = $('#st-msg'), period = $('#st-period'), latest = null, token = 0;
  var custom = $('#st-custom'), fromBox = $('#st-from'), toBox = $('#st-to'), customNote = $('#st-custom-msg');

  /* ---------- words ---------- */
  var PAGE = { '/': 'Home', '/fees/': 'Fees', '/about/': 'About Dr. Emily', '/media/': 'Media & Professional Contributions', '/services/': 'Services', '/contact/': 'Contact',
    '/privacy-practices/': 'Notice of Privacy Practices', '/privacy/': 'Website Privacy', '/accessibility/': 'Accessibility Statement', '/404': '“Page not found” page' };
  var PLACE = { 'header': 'Top of the page (header)', 'menu': 'Menu on a phone', 'hero': 'Opening section of a page', 'contact-bar': 'Bar along the bottom of the screen',
    'get-started': '“Get started” section', 'estimator': 'Fee estimator result', 'closing': 'Closing section of a page', 'footer': 'Footer', 'body': 'Elsewhere on a page' };
  var BUTTONS = [
    ['consult', 'Consultation request', 'Every link to the SimplePractice request page: “Request a free 15-minute consultation”, “Meet with Dr. Emily”, “Schedule a consultation”.'],
    ['email', '“Email me”', 'Every link that opens an email to Dr. Emily.'],
    ['phone', 'Phone number', 'Taps on the phone number or “Call me”.'],
    ['portal', 'Client Portal', 'Links to the SimplePractice sign-in page for current clients.'],
    ['getstarted', '“Get started”', 'The buttons that lead to the “Two ways to begin” section.'],
    ['map', 'Map and directions', 'Links to Google Maps or Apple Maps.'],
    ['linkedin', 'LinkedIn', 'Links to Dr. Emily’s LinkedIn profile.']
  ];
  var DEVICE = { phone: 'Phone', tablet: 'Tablet', computer: 'Computer' };
  var SOURCES = [
    [/^direct$/, 'No referring site (typed address, bookmark, email or app)'],
    [/(^|\.)google\.[a-z.]+$/, 'Google'], [/(^|\.)bing\.com$/, 'Bing'], [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo'], [/(^|\.)yahoo\.com$/, 'Yahoo'],
    [/(^|\.)brave\.com$/, 'Brave Search'], [/(^|\.)ecosia\.org$/, 'Ecosia'],
    [/(^|\.)psychologytoday\.com$/, 'Psychology Today'], [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'LinkedIn'],
    [/(^|\.)facebook\.com$|^fb\.me$/, 'Facebook'], [/(^|\.)instagram\.com$/, 'Instagram'], [/^t\.co$|(^|\.)twitter\.com$|^x\.com$/, 'X (Twitter)'],
    [/(^|\.)nextdoor\.com$/, 'Nextdoor'], [/(^|\.)youtube\.com$|^youtu\.be$/, 'YouTube'], [/(^|\.)clientsecure\.me$|(^|\.)simplepractice\.com$/, 'SimplePractice']
  ];
  var regionNames = null; try { regionNames = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}

  /* ---------- small helpers ---------- */
  var nf = new Intl.NumberFormat('en-US');
  function num(n) { return nf.format(n || 0); }
  function el(tag, cls, text) { var n = doc.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function svg(tag, attrs) { var n = doc.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function date(day) { var p = day.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function fmt(day, opts) { opts.timeZone = 'UTC'; return new Intl.DateTimeFormat('en-US', opts).format(date(day)); }
  function span(from, to) {
    if (from === to) return fmt(from, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    var sameYear = from.slice(0, 4) === to.slice(0, 4);
    return fmt(from, sameYear ? { month: 'long', day: 'numeric' } : { month: 'long', day: 'numeric', year: 'numeric' }) + ' to ' + fmt(to, { month: 'long', day: 'numeric', year: 'numeric' });
  }
  function rangeWords(days) { return days === 1 ? 'day' : days === 365 ? '12 months' : days + ' days'; }
  function plural(n, one, many) { return num(n) + ' ' + (n === 1 ? one : many); }

  /* ---------- a list with bars: a real table (name, number or numbers), with a bar under each name ---------- */
  function barTable(host, o) {
    clear(host);
    var rows = o.rows.filter(function (r) { return r.n > 0 || r.keep; });
    if (!rows.length) { host.appendChild(el('p', 'st-none', o.none || 'Nothing in this period.')); return; }
    var max = Math.max.apply(null, rows.map(function (r) { return r.n; })) || 1;
    var total = o.share ? rows.reduce(function (s, r) { return s + r.n; }, 0) : 0;
    var extra = (o.second ? 1 : 0) + (o.share ? 1 : 0);
    var table = el('table', 'st-bars'); table.style.setProperty('--nums', 1 + extra);
    var cap = el('caption', 'vh', o.caption); table.appendChild(cap);
    var thead = el('thead'), hr = el('tr');
    var h1 = el('th', '', o.name); h1.scope = 'col'; hr.appendChild(h1);
    var h2 = el('th', 'st-num', o.value); h2.scope = 'col'; hr.appendChild(h2);
    if (o.second) { var h3 = el('th', 'st-num', o.second); h3.scope = 'col'; hr.appendChild(h3); }
    if (o.share) { var h4 = el('th', 'st-num', 'Share'); h4.scope = 'col'; hr.appendChild(h4); }
    thead.appendChild(hr); table.appendChild(thead);
    var tbody = el('tbody'), limit = o.limit || 8, hidden = [];
    rows.forEach(function (r, i) {
      var tr = el('tr'), th = el('th', '', r.label); th.scope = 'row';
      var bar = el('span', 'st-bar'); bar.setAttribute('aria-hidden', 'true'); bar.style.width = (r.n / max * 100).toFixed(2) + '%';
      th.appendChild(bar); tr.appendChild(th);
      tr.appendChild(el('td', 'st-num', num(r.n)));
      if (o.second) tr.appendChild(el('td', 'st-num st-num--quiet', num(r.second)));
      if (o.share) tr.appendChild(el('td', 'st-num st-num--quiet', total ? Math.round(r.n / total * 100) + '%' : '0%'));
      if (i >= limit) { tr.hidden = true; hidden.push(tr); }
      tbody.appendChild(tr);
    });
    table.appendChild(tbody); host.appendChild(table);
    if (hidden.length) {
      var more = el('button', 'st-more', 'Show all ' + rows.length); more.type = 'button';
      more.addEventListener('click', function () { hidden.forEach(function (tr) { tr.hidden = false; }); more.remove(); var f = hidden[0].querySelector('th'); f.tabIndex = -1; f.focus(); });
      host.appendChild(more);
    }
  }

  /* ---------- headline numbers ---------- */
  function compare(cur, prev, d) {
    var p = el('p', 'st-tile__delta'), before = 'the ' + rangeWords(d.range.days) + ' before';
    if (d.range.kind === 'all') { p.hidden = true; return p; }              // nothing earlier to compare with
    if (!d.firstDay || d.firstDay > d.range.prevFrom) { p.textContent = 'No full earlier period to compare with yet.'; return p; }
    if (!prev && !cur) p.textContent = 'None in ' + before + ' either.';
    else if (!prev) p.textContent = 'There were none in ' + before + '.';
    else if (cur === prev) p.textContent = 'The same as ' + before + '.';
    else {
      var pct = Math.round(Math.abs(cur - prev) / prev * 100), up = cur > prev;
      p.appendChild(el('b', '', (up ? '▲ ' : '▼ ') + (pct < 1 ? 'under 1' : num(pct)) + '% ' + (up ? 'more' : 'fewer')));
      p.appendChild(doc.createTextNode(' than ' + before + ' (' + num(prev) + ').'));
    }
    return p;
  }
  function tiles(d) {
    var t = d.totals, pv = d.previous, host = clear($('#st-tiles'));
    var list = [
      ['Visits', t.visit, pv.visit, 'Times the site was opened in a browser tab. Not the number of people.'],
      ['Page views', t.pageview, pv.pageview, 'Pages opened, counting every page in every visit.'],
      ['Consultation requests started', t.consult, pv.consult, 'Presses of the consultation buttons. Not bookings.'],
      ['“Email me” presses', t.email, pv.email, 'Presses of any link that opens an email to you.'],
      ['Phone taps', t.phone, pv.phone, 'Taps on the phone number or “Call me”.'],
      ['Client Portal opens', t.portal, pv.portal, 'Presses of “Client Portal”.'],
      ['Fee estimator used', t.est_start, pv.est_start, null]
    ];
    list.forEach(function (x, i) {
      var cur = x[1] || 0, prev = x[2] || 0, li = el('li', 'st-tile');
      li.appendChild(el('p', 'st-tile__label', x[0]));
      li.appendChild(el('p', 'st-tile__value', num(cur)));
      if (i === 6) {
        var r = t.est_result || 0;
        li.appendChild(el('p', 'st-tile__extra', cur ? num(r) + ' of them reached a result (' + Math.round(r / cur * 100) + '%).' : 'Times someone began answering its questions.'));
        li.appendChild(el('p', 'st-tile__what', 'Counted when someone answers a question. The answers themselves are never recorded.'));
      } else li.appendChild(el('p', 'st-tile__what', x[3]));
      li.appendChild(compare(cur, prev, d));
      host.appendChild(li);
    });
  }

  /* ---------- visits over time ---------- */
  function buckets(d) {
    var days = d.range.days, by = {}, out = [], cur = date(d.range.from), end = date(d.range.to), i = 0;
    d.daily.forEach(function (r) { by[r.day] = r; });
    var unit = days <= 30 ? 'day' : days <= 90 ? 'week' : 'month', b = null;
    for (; cur <= end; cur.setUTCDate(cur.getUTCDate() + 1), i++) {
      var day = iso(cur), startNew = unit === 'day' || !b || (unit === 'week' ? (days - i) % 7 === 0 : day.slice(8) === '01');
      if (startNew) { b = { from: day, to: day, visits: 0, pageviews: 0 }; out.push(b); }
      b.to = day;
      if (by[day]) { b.visits += by[day].visits; b.pageviews += by[day].pageviews; }
    }
    out.forEach(function (x) {
      if (unit === 'day') { x.label = fmt(x.from, { month: 'short', day: 'numeric' }); x.long = fmt(x.from, { weekday: 'long', month: 'long', day: 'numeric' }); }
      else if (unit === 'week') { x.label = fmt(x.from, { month: 'short', day: 'numeric' }); x.long = x.from === x.to ? fmt(x.from, { month: 'long', day: 'numeric' }) : fmt(x.from, { month: 'short', day: 'numeric' }) + ' to ' + fmt(x.to, { month: 'short', day: 'numeric' }); }
      else { x.label = fmt(x.from, { month: 'short' }); x.long = fmt(x.from, { month: 'long', year: 'numeric' }) + (x.from.slice(8) !== '01' || iso(new Date(date(x.to).getTime() + 864e5)).slice(8) !== '01' ? ' (part of the month)' : ''); }
    });
    return { unit: unit, list: out };
  }
  function niceMax(v) {
    if (v <= 4) return 4;
    var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 4 ? 4 : m <= 5 ? 5 : m <= 8 ? 8 : 10) * p;
  }
  function chart(d) {
    var host = clear($('#st-chart')), bk = buckets(d), list = bk.list;
    var words = { day: 'Each bar is one day.', week: 'Each bar is one week.', month: 'Each bar is one calendar month.' }[bk.unit];
    var total = d.totals.visit || 0;
    $('#st-time-sub').textContent = words + ' ' + plural(total, 'visit', 'visits') + ' in all.';
    timeTable(bk);
    if (!total) { host.appendChild(el('p', 'st-none', 'No visits in this period yet.')); return; }

    var W = Math.max(280, Math.floor(host.clientWidth)), small = W < 520, H = small ? 220 : 280;
    var m = { t: 22, r: 4, b: 30, l: 0 }, peak = Math.max.apply(null, list.map(function (x) { return x.visits; })), top = niceMax(peak);
    m.l = 14 + String(num(top)).length * 8;
    var pw = W - m.l - m.r, ph = H - m.t - m.b, slot = pw / list.length, bw = Math.max(2, Math.min(24, slot - 2));
    var y = function (v) { return m.t + ph - v / top * ph; };
    var peakAt = list.reduce(function (best, x, i) { return x.visits > list[best].visits ? i : best; }, 0);
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img' });
    s.setAttribute('aria-label', 'Bar chart of visits. ' + words + ' ' + plural(total, 'visit', 'visits') + ' in all; the most was ' + num(peak) + ', ' + (bk.unit === 'day' ? 'on ' : 'in ') + list[peakAt].long + '. The table below the chart has every number.');
    for (var i = 0; i <= 4; i++) {
      var v = top / 4 * i, gy = Math.round(y(v)) + .5;
      s.appendChild(svg('line', { x1: m.l, x2: W - m.r, y1: gy, y2: gy, 'class': i ? 'st-grid' : 'st-base' }));
      var tx = svg('text', { x: m.l - 8, y: gy + 4, 'text-anchor': 'end' }); tx.textContent = num(v); s.appendChild(tx);
    }
    var every = Math.max(1, Math.ceil(list.length / Math.max(2, Math.floor(pw / (bk.unit === 'month' ? 44 : 62))))), cols = [];
    list.forEach(function (x, i) {
      var cx = m.l + slot * i + slot / 2, h = x.visits ? Math.max(2, ph - (y(x.visits) - m.t)) : 0;
      var r = svg('rect', { x: (cx - bw / 2).toFixed(1), y: (m.t + ph - h).toFixed(1), width: bw.toFixed(1), height: h.toFixed(1), 'class': 'st-col' });
      s.appendChild(r); cols.push(r);
      if ((list.length - 1 - i) % every === 0) { var t = svg('text', { x: cx.toFixed(1), y: H - 9, 'text-anchor': i === list.length - 1 && slot < 40 ? 'end' : 'middle' }); if (i === list.length - 1 && slot < 40) t.setAttribute('x', (cx + bw / 2).toFixed(1)); t.textContent = x.label; s.appendChild(t); }
      if (i === peakAt) { var pk = svg('text', { x: cx.toFixed(1), y: (m.t + ph - h - 6).toFixed(1), 'text-anchor': 'middle', 'class': 'st-peak' }); pk.textContent = num(x.visits); s.appendChild(pk); }
    });
    var tip = el('div', 'st-tip'); tip.hidden = true; tip.setAttribute('aria-hidden', 'true');
    var on = -1;
    function show(i) {
      if (i === on) return;
      if (on > -1) cols[on].classList.remove('is-on');
      on = i;
      if (i < 0) { tip.hidden = true; return; }
      cols[i].classList.add('is-on');
      clear(tip); tip.appendChild(el('span', '', list[i].long)); tip.appendChild(el('b', '', plural(list[i].visits, 'visit', 'visits'))); tip.appendChild(el('span', '', plural(list[i].pageviews, 'page view', 'page views')));
      tip.hidden = false;
      var cx = m.l + slot * i + slot / 2, tw = tip.offsetWidth, left = Math.min(Math.max(0, cx - tw / 2), W - tw);
      var topY = y(list[i].visits) - tip.offsetHeight - 10; if (topY < -6) topY = Math.min(y(list[i].visits) + 10, H - m.b - tip.offsetHeight);
      tip.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(topY) + 'px)';
    }
    var hit = svg('rect', { x: m.l, y: 0, width: pw, height: H, 'class': 'st-hit' });
    function at(e) { var b = s.getBoundingClientRect(); show(Math.max(0, Math.min(list.length - 1, Math.floor((e.clientX - b.left - m.l) / slot)))); }
    hit.addEventListener('pointermove', at); hit.addEventListener('pointerdown', at);
    hit.addEventListener('pointerleave', function () { show(-1); });
    s.appendChild(hit);
    host.appendChild(s); host.appendChild(tip);
  }
  function timeTable(bk) {
    var host = clear($('#st-time-table')), table = el('table', 'st-plain');
    table.appendChild(el('caption', 'vh', 'Visits and page views over time'));
    var thead = el('thead'), hr = el('tr');
    [{ day: 'Day', week: 'Week', month: 'Month' }[bk.unit], 'Visits', 'Page views'].forEach(function (t) { var th = el('th', '', t); th.scope = 'col'; hr.appendChild(th); });
    thead.appendChild(hr); table.appendChild(thead);
    var tbody = el('tbody');
    bk.list.slice().reverse().forEach(function (x) {
      var tr = el('tr'), th = el('th', '', x.long); th.scope = 'row';
      tr.appendChild(th); tr.appendChild(el('td', '', num(x.visits))); tr.appendChild(el('td', '', num(x.pageviews))); tbody.appendChild(tr);
    });
    table.appendChild(tbody); host.appendChild(table);
  }

  /* ---------- the lists ---------- */
  function lists(d) {
    barTable($('#st-pages'), { caption: 'Most-read pages', name: 'Page', value: 'Page views', second: 'Visits began here', limit: 9, none: 'No pages were read in this period.',
      rows: d.pages.map(function (r) { return { label: PAGE[r.page] || r.page, n: r.pageviews, second: r.visits }; }) });

    var src = {}, order = [];
    d.sources.forEach(function (r) {
      var name = r.ref;
      for (var i = 0; i < SOURCES.length; i++) if (SOURCES[i][0].test(r.ref)) { name = SOURCES[i][1]; break; }
      if (!(name in src)) { src[name] = 0; order.push(name); }
      src[name] += r.n;
    });
    barTable($('#st-sources'), { caption: 'Where visits come from', name: 'Source', value: 'Visits', share: true, none: 'No visits in this period yet.',
      rows: order.map(function (k) { return { label: k, n: src[k] }; }).sort(function (a, b) { return b.n - a.n; }) });

    barTable($('#st-cities'), { caption: 'Visits from Ohio, by city', name: 'City', value: 'Visits', none: 'No visits from Ohio in this period yet.',
      rows: d.ohioCities.map(function (r) { return { label: r.city || 'City not known', n: r.n }; }) });
    barTable($('#st-states'), { caption: 'Visits from the United States, by state', name: 'State', value: 'Visits', none: 'No visits from the United States in this period yet.',
      rows: d.states.map(function (r) { return { label: r.region || 'State not known', n: r.n }; }) });
    barTable($('#st-countries'), { caption: 'Visits by country', name: 'Country', value: 'Visits', none: 'No visits in this period yet.',
      rows: d.countries.map(function (r) { var name = r.country; try { if (regionNames && r.country) name = regionNames.of(r.country) || r.country; } catch (e) {} return { label: name || 'Country not known', n: r.n }; }) });

    barTable($('#st-devices'), { caption: 'Visits by kind of device', name: 'Device', value: 'Visits', share: true, none: 'No visits in this period yet.',
      rows: d.devices.map(function (r) { return { label: DEVICE[r.device] || 'Not known', n: r.n }; }) });
    barTable($('#st-outbound'), { caption: 'Links to other websites that were followed', name: 'Website', value: 'Presses', none: 'No other links were followed in this period.',
      rows: d.outbound.map(function (r) { return { label: r.target, n: r.n }; }) });

    var host = clear($('#st-buttons')), t = d.totals;
    function card(title, what, total, unit, opts) {
      var box = el('div'); box.appendChild(el('h3', 'st-h3', title));
      var p = el('p', 'st-total'); p.appendChild(el('b', '', num(total))); p.appendChild(doc.createTextNode(unit)); box.appendChild(p);
      box.appendChild(el('p', 'st-sub', what));
      var holder = el('div'); box.appendChild(holder); barTable(holder, opts); host.appendChild(box);
    }
    BUTTONS.forEach(function (b) {
      var rows = d.buttons.filter(function (r) { return r.event === b[0]; }).map(function (r) { return { label: PLACE[r.placement] || 'Elsewhere on a page', n: r.n }; });
      if (!rows.length && (b[0] === 'map' || b[0] === 'linkedin')) return;   // quiet extras: shown once they have been used
      card(b[1], b[2], t[b[0]] || 0, (t[b[0]] || 0) === 1 ? 'press' : 'presses', { caption: b[1] + ': presses by where the button sits', name: 'Where the button sits', value: 'Presses', none: 'Not pressed in this period.', rows: rows });
    });
    card('Fee estimator', 'How far people get. “Opened from Home” counts the three “Who is the evaluation for?” cards. Which answers were chosen is never recorded.', t.est_start || 0, (t.est_start || 0) === 1 ? 'start' : 'starts',
      { caption: 'Fee estimator: steps', name: 'Step', value: 'Times', none: 'Not used in this period.', rows: [
        { label: 'Opened from Home’s cards', n: t.est_open || 0, keep: !!(t.est_start || t.est_result) },
        { label: 'Started (a question answered)', n: t.est_start || 0, keep: !!(t.est_open || t.est_result) },
        { label: 'Reached a result', n: t.est_result || 0, keep: !!(t.est_open || t.est_start) }] });
  }

  /* ---------- load and draw ---------- */
  function fail(text) { clear(msg).appendChild(el('p', '', text)); msg.hidden = false; content.hidden = true; period.textContent = ''; }
  function draw(d) {
    latest = d; msg.hidden = true; content.hidden = false;
    clear(period);
    period.appendChild(el('strong', '', span(d.range.from, d.range.to)));
    var kind = d.range.kind;
    period.appendChild(doc.createTextNode(kind === 'all'
      ? '. Every day since counting began. Days are counted in Eastern time.'
      : kind === 'preset' && d.range.days === 1
        ? '. Today so far, compared with the whole of the day before (' + span(d.range.prevFrom, d.range.prevTo) + '). Days are counted in Eastern time.'
        : '. Compared with the ' + rangeWords(d.range.days) + ' before (' + span(d.range.prevFrom, d.range.prevTo) + '). Days are counted in Eastern time.'));
    // the date boxes cannot go past today
    if (d.range.today) { fromBox.max = d.range.today; toBox.max = d.range.today; }
    custom.classList.toggle('is-active', kind === 'custom');
    var any = Object.keys(d.totals).some(function (k) { return d.totals[k] > 0; });
    $('#st-empty').hidden = any;
    tiles(d); chart(d); lists(d);
  }
  function load(query) {
    var mine = ++token;
    content.classList.add('st-busy'); content.setAttribute('aria-busy', 'true');
    fetch('/stats/data?' + query, { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (r.status === 404) throw new Error('The numbers are only available on the live website. This copy of the site has no statistics service behind it.');
        if (r.status === 401 || r.status === 403) throw new Error('The password was not accepted. Close this tab, open the page again and enter the password.');
        if (r.status === 400) return r.json().then(function (j) { throw new Error('The ' + (j && j.message ? j.message : 'dates could not be used.')); });
        if (!r.ok) throw new Error('The statistics service is not answering (error ' + r.status + '). Nothing is lost: counting carries on separately. Please try again in a few minutes, and tell Steve if it continues.');
        return r.json();
      })
      .then(function (d) { if (mine === token) draw(d); })
      .catch(function (e) { if (mine === token) fail(e && /^The /.test(e.message) ? e.message : 'The numbers could not be loaded. Check the internet connection and reload the page.'); })
      .then(function () { if (mine === token) { content.classList.remove('st-busy'); content.removeAttribute('aria-busy'); } });
  }
  var radios = doc.querySelectorAll('input[name="range"]');
  function presetQuery(input) { return 'range=' + (input.value === 'all' ? 'all' : +input.value); }
  Array.prototype.forEach.call(radios, function (input) {
    input.addEventListener('change', function () { if (input.checked) { customMsg('', null); load(presetQuery(input)); } });
  });

  /* ---------- a custom range: two dates, checked here and again on the server ---------- */
  function customMsg(text, box) {
    customNote.textContent = text; customNote.hidden = !text;
    fromBox.removeAttribute('aria-invalid'); toBox.removeAttribute('aria-invalid');
    if (text && box) { box.setAttribute('aria-invalid', 'true'); box.focus(); }
  }
  function isDay(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v) && iso(date(v)) === v; }
  custom.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = fromBox.value, b = toBox.value, today = (latest && latest.range.today) || '';
    if (!isDay(a)) return customMsg('Choose the first date.', fromBox);
    if (!isDay(b)) return customMsg('Choose the last date.', toBox);
    if (a > b) return customMsg('The first date must not be after the last.', fromBox);
    if (today && b > today) return customMsg('The last date cannot be in the future.', toBox);
    if ((date(b) - date(a)) / 864e5 + 1 > 1100) return customMsg('Choose a range of up to 1,100 days.', fromBox);
    customMsg('', null);
    Array.prototype.forEach.call(radios, function (r) { r.checked = false; });
    load('from=' + a + '&to=' + b);
  });

  var checked = $('input[name="range"]:checked');
  load(checked ? presetQuery(checked) : 'range=30');

  /* the chart is drawn to the width it has, so it is drawn again when that changes */
  var lastW = 0, timer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { var w = $('#st-chart').clientWidth; if (latest && w !== lastW) { lastW = w; chart(latest); } }, 150);
  });
})();
