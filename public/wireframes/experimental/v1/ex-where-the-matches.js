/* COPY of masters/where-the-matches/where-the-matches.js for Experimental (ex-), made 2026-12-02 by npm run component:copy. Don't edit: change the master and copy again. master:5a7a83986d63 copy:71099040b29c */
/* Where the matches are: the map and the match list (1 Dec 2026, from Phase 1's v2/v2-phase1.js of 30 Nov to 1 Dec 2026).
   One master, in masters/where-the-matches/, which no page loads. Each prototype has its own copy, made with
     npm run component:copy -- where-the-matches <prototype>
   which replaces the tokens below from masters/prototypes.json; npm run component:check reports where copies differ.
   Change the master, then copy it into every prototype that has it. Never change a copy by hand.
   Tokens: ex- the prototype's class and id prefix (v2-), ex its global prefix (v2), tpPicker the picker's global
   (v2Picker), h3 the section heading's level (h2), c the page's data-flow (in the stylesheet).

   What it draws, into its one placeholder on the page, <section class="tp-home-sec" id="ex-wm"></section>: the heading and a
   line that follows the team, a drawn map of the three NSW stadiums with a pin each (the count of matches in the list), filters
   (all, the team's, Sydney, Newcastle, later rounds) and the NSW matches as a row of cards that scrolls sideways (date, teams,
   venue and city, kick-off in Sydney time, a quiet Tickets link), with a dot per card underneath (2 Dec 2026). A pin narrows the list to its stadium and its chip takes that off. The map fits the pins on
   show; labels sit on the side with room and stay inside; the base map's own names show only where the zoom and room allow.
   - The team is the picker's own (the first picked that is a team). A change of team redraws it, animated; with no team or a
     team with no NSW match it shows every NSW match and says why.
   - Needs from the page: window.tpPicker (state.picked, teams, esc, flag, say), the fixtures (window.cnFixtures,
     window.cnVenueCity), window.cnGeo.venues, and the base map (window.exBaseMap, the nsw-basemap package).
   - Add-ons (where-the-matches-layers.js) load before this file and queue themselves on window.exMatchesAddons; see the hooks below.
   - window.exMatches: render(animate) redraws for the team now picked, fit() refits the map, team() is the team shown. */
(function () {
  'use strict';
  var tp = window.tpPicker, phone = document.getElementById('tp-phone'), root = document.getElementById('ex-wm');
  if (!tp || !phone || !root) return;
  var FX = window.cnFixtures || [], GEO = window.cnGeo, VC = window.cnVenueCity || {};
  var esc = tp.esc, state = tp.state, reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(id) { return document.getElementById(id); }
  var TICKETS = 'https://rwc2027.rugbyworldcup.com/';
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';

  /* ---------- Data ---------- */
  var NSW = FX.filter(function (f) { return !f.a; });
  function cityOf(f) { return f.a || VC[f.v] || ''; }
  function isPool(f) { return /^Pool /.test(f.s); }
  function sidesOf(f) { return f.t && isPool(f) ? f.t.split(' v ') : []; }
  function current() { var p = (state.picked || []).filter(function (n) { return tp.teams[n]; }); return p[0] || null; }
  function nswOf(n) { return NSW.filter(function (f) { return sidesOf(f).indexOf(n) > -1; }); }
  function kick(f) { return f.k ? f.k + ' Sydney time' : 'Kick-off to be confirmed'; }
  function flag(n) { return tp.flag ? tp.flag(n) : ''; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  /* ---------- Motion ---------- */
  function fade(el, opts) {
    if (!el || reduce.matches || !el.animate) return;
    opts = opts || {};
    el.animate([{ opacity: 0, transform: 'translateY(' + (opts.y == null ? 10 : opts.y) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: opts.ms || 380, delay: opts.delay || 0, easing: EASE, fill: 'backwards' });
  }
  function stagger(list, step, cap) {
    list.forEach(function (el, i) { fade(el, { y: 8, ms: 320, delay: Math.min(i * step, cap) }); });
  }

  /* ---------- The markup, drawn into the placeholder ---------- */
  root.classList.add('ex-wm');
  root.setAttribute('aria-labelledby', 'ex-wm-title');
  root.innerHTML = '<h3 class="tp-sec-title" id="ex-wm-title">Where the matches are</h3>' +
    '<p class="tp-home-intro" id="ex-wm-intro">Two host cities, three stadiums.</p>' +
    '<div class="ex-wm-map" id="ex-wm-map" role="group" aria-label="Map of the matches in NSW"></div>' +
    '<div class="ex-wm-list-wrap">' +
      '<div class="ex-wm-filters" id="ex-wm-filters" role="group" aria-label="Filter the matches"></div>' +
      '<p class="ex-wm-count" id="ex-wm-count" role="status"></p>' +
      '<div class="ex-wm-car">' +
        '<ol class="ex-wm-list" id="ex-wm-list" aria-label="Matches"></ol>' +
        '<div class="ex-wm-nav" id="ex-wm-nav">' +
          '<button type="button" class="ex-wm-step" data-ex-wm-step="-1" aria-label="Previous matches"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10 3.5L5.5 8 10 12.5"/></svg></button>' +
          '<span class="ex-wm-pager" id="ex-wm-pager" aria-hidden="true"></span>' +
          '<button type="button" class="ex-wm-step" data-ex-wm-step="1" aria-label="Next matches"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5"/></svg></button>' +
        '</div>' +
      '</div>' +
      '<p class="tp-home-ph ex-wm-sample" id="ex-wm-sample">[Sample: kick-off times and venues are checked against the official schedule before release]</p>' +
    '</div>';

  /* ---------- A match card: both teams' flags, and the team's own matches marked ----------
     Each side of a pool match carries its flag, team picked or not (2 Dec 2026); later rounds have no flags, as their teams
     are not known yet. A match of the team picked is marked with a heavier line */
  function teamsHtml(f) {
    return sidesOf(f).map(function (n) {
      var fl = flag(n);
      return '<span class="ex-wm-m-tm">' + (fl ? '<span class="ex-wm-m-fl" aria-hidden="true">' + fl + '</span>' : '') + esc(n) + '</span>';
    }).join(' v ');
  }
  function matchRow(f) {
    var later = !isPool(f), cur = current(), yours = !!cur && sidesOf(f).indexOf(cur) > -1;
    return '<li class="ex-wm-m' + (yours ? ' is-yours' : '') + '"><span class="ex-wm-m-d">' + esc(f.d) + '</span>' +
      '<span class="ex-wm-m-t">' + (later ? 'Teams to be decided<span class="ex-wm-m-s">' + esc(f.s) + '</span>' : teamsHtml(f)) + '</span>' +
      '<span class="ex-wm-m-w">' + esc(f.v) + ', ' + esc(cityOf(f)) + '</span>' +
      '<span class="ex-wm-m-k provenance-gap">' + esc(kick(f)) + '</span></li>';
  }

  /* ---------- The map and the match list ---------- */
  var mapEl = $('ex-wm-map'), filtersEl = $('ex-wm-filters'), listEl = $('ex-wm-list'), countEl = $('ex-wm-count'), matchesIntro = $('ex-wm-intro');
  var filter = 'all', venueFilter = null;
  var SHORT = { 'Stadium Australia': 'Olympic Park', 'Sydney Football Stadium': 'Moore Park', 'Newcastle Stadium': 'Newcastle' };
  var VENUES = ['Sydney Football Stadium', 'Stadium Australia', 'Newcastle Stadium'];
  var BM = window.exBaseMap || { bounds: { lon0: 149.041, lon1: 154.495, lat0: -34.507, lat1: -32.196 }, land: '', lakes: '', names: [] };
  var IW = 2000, IH = 1000;   // the base map's own space (the nsw-basemap package)
  var mapImg = null, namesEl = null, pinEls = {}, lastView = null, nameTimer = 0;
  /* ---------- Add-ons ----------
     Each is an object with any of: build(api) once the pins are drawn, click(e) returning true for a tap it handled, fit(view)
     after the map has moved, fade(out, still) as the base map's names fade out and back, place(placed, box) to take room on the
     settled map (placed: screen boxes already used), state() after any change to the picker's state */
  var addons = (window.exMatchesAddons || []).slice();
  var api = { map: null, pinsBox: null, px: function (ll) { return px(ll); }, view: function () { return lastView; }, placeNames: function (still) { placeNames(still); },
    current: current, nswOf: nswOf, venues: function () { return VENUES.slice(); }, geo: GEO, tp: tp, esc: esc, reduce: reduce, phone: phone };
  function chips() {
    var cur = current(), list = [['all', 'All (' + NSW.length + ')']];
    if (cur && nswOf(cur).length) list.push(['team', cur + ' (' + nswOf(cur).length + ')']);
    list.push(['sydney', 'Sydney'], ['newcastle', 'Newcastle'], ['later', 'Later rounds']);
    return list;
  }
  function visible() {
    var cur = current();
    return NSW.filter(function (f) {
      if (venueFilter && f.v !== venueFilter) return false;
      if (filter === 'team') return cur && sidesOf(f).indexOf(cur) > -1;
      if (filter === 'sydney') return cityOf(f) === 'Sydney';
      if (filter === 'newcastle') return cityOf(f) === 'Newcastle';
      if (filter === 'later') return !isPool(f);
      return true;
    });
  }
  function renderFilters() {
    var cs = chips();
    if (!cs.some(function (c) { return c[0] === filter; })) filter = 'all';
    filtersEl.innerHTML = cs.map(function (c) {
      return '<button type="button" class="ex-wm-chip" data-ex-wm-filter="' + c[0] + '" aria-pressed="' + (c[0] === filter ? 'true' : 'false') + '">' + esc(c[1]) + '</button>';
    }).join('') + (venueFilter ? '<button type="button" class="ex-wm-chip is-venue" data-ex-wm-filter="venue" aria-label="Show every stadium again">' + esc(SHORT[venueFilter]) + '<span aria-hidden="true"> ×</span></button>' : '');
    keepChip();
  }
  // On a phone the filters are one row that scrolls sideways: the filter that is on stays in view (the row moves, never the page)
  function keepChip() {
    var on = filtersEl.querySelector('[aria-pressed="true"]');
    if (!on || filtersEl.scrollWidth <= filtersEl.clientWidth + 1) return;
    var r = on.getBoundingClientRect(), b = filtersEl.getBoundingClientRect(), pad = parseFloat(getComputedStyle(filtersEl).paddingLeft) || 0, by = 0;
    if (r.left < b.left + pad) by = r.left - (b.left + pad);
    else if (r.right > b.right - pad) by = r.right - (b.right - pad);
    if (by) filtersEl.scrollTo({ left: filtersEl.scrollLeft + by, behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  function renderList(animate) {
    var vs = visible(), cur = current(), note = '';
    if (cur && !nswOf(cur).length) note = esc(cur) + ' have no matches in NSW, so every NSW match is shown. ';
    countEl.innerHTML = note + 'Showing ' + vs.length + ' of ' + NSW.length + ' matches in NSW.';
    listEl.innerHTML = vs.map(function (f) { return matchRow(f).replace(/<\/li>$/, '<a class="ex-wm-m-tix tp-link" href="' + TICKETS + '" target="_blank" rel="noopener">Tickets on the official site<span class="visually-hidden"> (opens in a new tab)</span></a></li>'); }).join('') ||
      '<li class="ex-wm-m-none">No matches for this filter.</li>';
    if (animate) stagger([].slice.call(listEl.children), 28, 220);
    carousel();
  }

  /* ---------- The match cards: a row that scrolls sideways, with a dot per card ----------
     The row runs to the screen's edge on a phone (the window's on desktop) past the margins, and the first card lines up with
     them while the next one peeks (CLAUDE.md check 6). The
     dot for the card at the row's start is marked as it scrolls (the last once the row is at its end). The dots only show
     where you are; on desktop, where a mouse can't swipe, Previous and Next beside them move the row a card at a time */
  var navEl = $('ex-wm-nav'), dotsEl = $('ex-wm-pager'), wrapEl = root.querySelector('.ex-wm-list-wrap');
  var stepEls = [].slice.call(navEl.querySelectorAll('[data-ex-wm-step]')), dotAt = -1, dotRaf = 0;
  function cards() { return [].slice.call(listEl.querySelectorAll('.ex-wm-m')); }
  function bleed() {
    var sc = root.closest('.tp-body') || phone; if (!wrapEl.offsetParent) return;
    var s = sc.getBoundingClientRect(), w = wrapEl.getBoundingClientRect();
    var right = Math.max(0, s.left + sc.clientLeft + sc.clientWidth - w.right), left = Math.max(0, w.left - s.left - sc.clientLeft);
    listEl.style.setProperty('--ex-wm-bl', left.toFixed(2) + 'px'); listEl.style.setProperty('--ex-wm-br', right.toFixed(2) + 'px');
  }
  function step() { var c = cards(); return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : (c[0] ? c[0].offsetWidth : 1); }
  function markDot() {
    dotRaf = 0;
    var c = cards(), max = listEl.scrollWidth - listEl.clientWidth;
    var i = !c.length ? -1 : listEl.scrollLeft >= max - 2 ? c.length - 1 : Math.max(0, Math.min(c.length - 1, Math.round(listEl.scrollLeft / step())));
    stepEls[0].disabled = listEl.scrollLeft <= 2; stepEls[1].disabled = listEl.scrollLeft >= max - 2;
    if (i === dotAt) return;
    dotAt = i;
    [].forEach.call(dotsEl.children, function (d, j) { d.classList.toggle('is-on', j === i); });
  }
  function carousel() {
    var n = cards().length;
    bleed();
    listEl.scrollLeft = 0; dotAt = -1;
    dotsEl.innerHTML = new Array(n + 1).join('<span class="ex-wm-pg"></span>');
    navEl.hidden = n < 2;
    markDot();
  }
  listEl.addEventListener('scroll', function () { if (!dotRaf) dotRaf = requestAnimationFrame(markDot); }, { passive: true });
  navEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ex-wm-step]'); if (!b || b.disabled) return;
    listEl.scrollBy({ left: +b.getAttribute('data-ex-wm-step') * step(), behavior: reduce.matches ? 'auto' : 'smooth' });
  });
  if (window.ResizeObserver) new ResizeObserver(function () { bleed(); markDot(); }).observe(wrapEl);
  function renderIntro() {
    var cur = current();
    matchesIntro.textContent = cur && nswOf(cur).length ? cur + ' in NSW: ' + plural(nswOf(cur).length, 'match', 'matches') + '. Pins show where.' : 'Two host cities, three stadiums. Pins show where the matches are.';
  }
  /* The map: the planner's illustration (assets/images/map), cropped to fit the pins on show. Pins are one per stadium with a count
     of the matches in the list; the labels sit on the side with room, and stay inside the map */
  function buildMap() {
    if (!mapEl || !GEO) return;
    mapEl.innerHTML = '<div class="ex-wm-map-in"><svg class="ex-wm-map-img" viewBox="0 0 ' + IW + ' ' + IH + '" width="' + IW + '" height="' + IH + '" aria-hidden="true" focusable="false"><path class="ex-wm-land" d="' + BM.land + '"/><path class="ex-wm-lake" d="' + BM.lakes + '"/></svg></div><div class="ex-wm-names" aria-hidden="true"></div><div class="ex-wm-pins"></div>';
    mapImg = mapEl.querySelector('.ex-wm-map-img'); namesEl = mapEl.querySelector('.ex-wm-names');
    api.map = mapEl; api.pinsBox = mapEl.querySelector('.ex-wm-pins');
    var pins = mapEl.querySelector('.ex-wm-pins');
    VENUES.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ex-wm-pin'; b.setAttribute('data-ex-wm-venue', v);
      b.innerHTML = '<span class="ex-wm-pin-i" aria-hidden="true"></span><span class="ex-wm-pin-l"><span class="ex-wm-pin-n">' + esc(SHORT[v]) + '</span><span class="ex-wm-pin-c"></span></span>';
      pins.appendChild(b); pinEls[v] = b;
    });
    // Add-ons (the layers) draw over the map here; they get the map, the pins' box and the core's helpers
    addons.forEach(function (x) { if (x.build) x.build(api); });
    mapEl.addEventListener('click', function (e) {
      // An add-on takes a tap that is its own (a switch, a pin of its own) before the stadium pins see it
      if (addons.some(function (x) { return x.click && x.click(e); })) return;
      var p = e.target.closest('[data-ex-wm-venue]'); if (!p) return;
      var v = p.getAttribute('data-ex-wm-venue'); venueFilter = venueFilter === v ? null : v;
      renderFilters(); renderList(true); fitMap(true);
    });
    if (window.ResizeObserver) new ResizeObserver(function () { if (mapEl.clientWidth) fitMap(false); }).observe(mapEl);
  }
  function px(ll) { var B = BM.bounds; return [(ll[1] - B.lon0) / (B.lon1 - B.lon0) * IW, (B.lat1 - ll[0]) / (B.lat1 - B.lat0) * IH]; }
  function fitMap(animate) {
    if (!mapEl || !mapImg) return;
    var W = mapEl.clientWidth, H = mapEl.clientHeight; if (!W || !H) return;
    var vs = visible(), counts = {};
    vs.forEach(function (f) { counts[f.v] = (counts[f.v] || 0) + 1; });
    var on = VENUES.filter(function (v) { return counts[v]; });
    if (!on.length) on = VENUES.slice();
    var pts = on.map(function (v) { return px(GEO.venues[v]); });
    var minx = Math.min.apply(null, pts.map(function (p) { return p[0]; })), maxx = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
    var miny = Math.min.apply(null, pts.map(function (p) { return p[1]; })), maxy = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
    var A = W / H, bw = maxx - minx, bh = maxy - miny;
    var vw = Math.max(260, bw * 1.75, bh * 1.55 * A);
    vw = Math.min(vw, IW, IH * A);
    var vh = vw / A, cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    var x0 = Math.max(0, Math.min(IW - vw, cx - vw / 2)), y0 = Math.max(0, Math.min(IH - vh, cy - vh / 2));
    var s = W / vw;
    var still = !animate || reduce.matches || !lastView;
    mapEl.classList.toggle('is-still', still);
    mapImg.style.transform = 'translate(' + (-x0 * s).toFixed(1) + 'px, ' + (-y0 * s).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    mapImg.style.setProperty('--sw', (1.2 / s).toFixed(3));   // the coast stays a hairline at every zoom
    VENUES.forEach(function (v) {
      var b = pinEls[v], p = px(GEO.venues[v]), n = counts[v] || 0;
      b.style.left = ((p[0] - x0) / vw * 100).toFixed(2) + '%'; b.style.top = ((p[1] - y0) / vh * 100).toFixed(2) + '%';
      b.classList.toggle('is-off', !n); b.classList.toggle('is-on', venueFilter === v);
      b.setAttribute('aria-pressed', venueFilter === v ? 'true' : 'false');
      b.querySelector('.ex-wm-pin-c').textContent = n ? ' ' + n : '';
      b.setAttribute('aria-label', SHORT[v] + ', ' + plural(n, 'match', 'matches') + (venueFilter === v ? '. Showing only this stadium' : '. Show only this stadium'));
      b.tabIndex = n ? 0 : -1;
      if (n) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true');
    });
    placeLabels(on);
    lastView = { x0: x0, y0: y0, vw: vw, vh: vh, s: s };
    addons.forEach(function (x) { if (x.fit) x.fit(lastView); });
    placeNames(still);
  }
  /* Labels: the west pin of a close pair puts its label left and the east pin right; a lone pin puts it where there is room. Then each
     label is measured against the map and flipped if it would leave it, so nothing is cut off or sits over another label */
  function placeLabels(on) {
    var ps = VENUES.filter(function (v) { return !pinEls[v].classList.contains('is-off'); }).map(function (v) { return { v: v, b: pinEls[v], x: parseFloat(pinEls[v].style.left), y: parseFloat(pinEls[v].style.top) }; }).sort(function (a, b) { return a.x - b.x; });
    ps.forEach(function (p, i) {
      var side = p.x > 50 ? 'l' : 'r';
      ps.forEach(function (q, j) { if (j !== i && Math.abs(q.x - p.x) < 34 && Math.abs(q.y - p.y) < 22) side = p.x <= q.x ? 'l' : 'r'; });
      p.side = side; p.b.classList.remove('is-l', 'is-r'); p.b.classList.add('is-' + side);
    });
    var box = mapEl.getBoundingClientRect();
    ps.forEach(function (p) {
      var l = p.b.querySelector('.ex-wm-pin-l').getBoundingClientRect();
      if (l.left < box.left + 2 || l.right > box.right - 2) { p.b.classList.remove('is-l', 'is-r'); p.b.classList.add(p.side === 'l' ? 'is-r' : 'is-l'); }
    });
  }
  /* The base map's own names, quiet and never tappable: only those the zoom allows, dropped wherever a pin, its label or another name already is.
     Placed once the pins have settled (they glide), so what is measured is where things are */
  function placeNames(still) {
    if (!namesEl || !lastView) return;
    clearTimeout(nameTimer);
    namesEl.classList.add('is-out'); addons.forEach(function (x) { if (x.fade) x.fade(true, still); });
    nameTimer = setTimeout(draw, still ? 0 : 860);
    function draw() {
      var v = lastView, s = v.s, W = mapEl.clientWidth, H = mapEl.clientHeight, box = mapEl.getBoundingClientRect(), placed = [];
      [].slice.call(mapEl.querySelectorAll('.ex-wm-pin:not(.is-off)')).forEach(function (p) {
        [p.querySelector('.ex-wm-pin-i'), p.querySelector('.ex-wm-pin-l')].forEach(function (el) { var r = el.getBoundingClientRect(); placed.push([r.left - 6, r.top - 4, r.right + 6, r.bottom + 4]); });
      });
      addons.forEach(function (x) { if (x.place) x.place(placed, box); });
      var said = {}; VENUES.forEach(function (x) { said[SHORT[x].toLowerCase()] = 1; });
      var out = '';
      BM.names.slice().sort(function (a, b) { return (a[5] === 'c' ? 0 : 1) - (b[5] === 'c' ? 0 : 1); }).forEach(function (n) {
        if (s < n[3] || s >= n[4] || said[n[0].toLowerCase()]) return;
        var left = (n[1] - v.x0) * s, top = (n[2] - v.y0) * s;
        if (left < 8 || top < 8 || left > W - 8 || top > H - 8) return;
        var el = document.createElement('span'); el.className = 'ex-wm-nm is-' + n[5]; el.textContent = n[0]; el.style.left = left + 'px'; el.style.top = top + 'px'; namesEl.appendChild(el);
        var r = el.getBoundingClientRect(), q = [r.left - 3, r.top - 2, r.right + 3, r.bottom + 2];
        var inside = r.left >= box.left + 4 && r.right <= box.right - 4 && r.top >= box.top + 2 && r.bottom <= box.bottom - 2;
        var hit = placed.some(function (o) { return q[0] < o[2] && o[0] < q[2] && q[1] < o[3] && o[1] < q[3]; });
        if (!inside || hit) el.remove(); else placed.push(q);
      });
      namesEl.classList.remove('is-out'); addons.forEach(function (x) { if (x.fade) x.fade(false); });
    }
    namesEl.textContent = '';
  }
  filtersEl.addEventListener('click', function (e) {
    var c = e.target.closest('[data-ex-wm-filter]'); if (!c) return;
    var f = c.getAttribute('data-ex-wm-filter');
    if (f === 'venue') venueFilter = null; else filter = f;
    renderFilters(); renderList(true); fitMap(true);
    var again = filtersEl.querySelector('[data-ex-wm-filter="' + (f === 'venue' ? filter : f) + '"]'); if (again) again.focus({ preventScroll: true });
  });

  /* ---------- Redraw for the team picked ---------- */
  var shown;   // the team the list was last drawn for (null: none; undefined: not drawn yet)
  function render(animate) {
    var cur = current(), changed = shown !== cur;
    // A new team starts on its own matches when it has some in NSW, and every stadium again
    if (changed) { filter = cur && nswOf(cur).length ? 'team' : 'all'; venueFilter = null; }
    shown = cur;
    renderIntro(); renderFilters(); renderList(animate && changed);
    // The map fits after the list has taken its place: the pins that stay lit are the ones in it
    fitMap(animate && changed);
  }
  buildMap();
  render(false);
  phone.addEventListener('tp:state', function () {
    if (current() !== shown) render(true);
    addons.forEach(function (x) { if (x.state) x.state(); });
  });
  // Measured only once the page is showing (hidden, every width reads as zero)
  phone.addEventListener('tp:view', function () { requestAnimationFrame(function () { fitMap(false); bleed(); markDot(); }); });
  window.addEventListener('resize', function () { fitMap(false); bleed(); });
  requestAnimationFrame(function () { fitMap(false); });
  window.exMatches = { render: render, fit: function () { fitMap(false); }, team: function () { return shown; } };
})();
