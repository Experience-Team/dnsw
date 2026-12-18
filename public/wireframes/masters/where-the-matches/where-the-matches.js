/* Where the matches are: the map and the match list (1 Dec 2026, from Phase 1's v2/v2-phase1.js of 30 Nov to 1 Dec 2026).
   One master, in masters/where-the-matches/, which no page loads. Each prototype has its own copy, made with
     npm run component:copy -- where-the-matches <prototype>
   which replaces the tokens below from masters/prototypes.json; npm run component:check reports where copies differ.
   Change the master, then copy it into every prototype that has it. Never change a copy by hand.
   Tokens: __P__ the prototype's class and id prefix (v2-), __G__ its global prefix (v2), __PICKER__ the picker's global
   (v2Picker), __H__ the section heading's level (h2), __FLOW__ the page's data-flow (in the stylesheet).

   What it draws, into its one placeholder on the page, <section class="tp-home-sec" id="__P__wm"></section>: the heading and a
   line that follows the team, a drawn map of the three NSW stadiums with a pin each (the count of matches in the list), filters
   (all or the team's; Sydney and Newcastle on the full screen map) and the NSW matches as a row of cards that scrolls sideways (date, teams,
   venue and city, kick-off in Sydney time, a quiet Tickets link), with a dot per card underneath (2 Dec 2026). A stadium pin opens the stadium's details in a sheet: its matches in NSW (3 Dec 2026,
   asked for; until then a pin narrowed the list to its stadium). The sheet is the layers add-on's, which every prototype has. The map fits the pins on
   show; labels sit on the side with room and stay inside; the base map's own names show only where the zoom and room allow.
   The map opens full screen from the icon in its corner (2 Dec 2026): it grows from where
   it sits to fill the screen, and shrinks back into its place when closed with the cross, Escape or the icon again.
   Pinch to zoom (3 Dec 2026, asked for): see "Pinch and drag" below.
   - The team is the picker's own (the first picked that is a team). A change of team redraws it, animated; with no team or a
     team with no NSW match it shows every NSW match and says why.
   - Needs from the page: window.__PICKER__ (state.picked, teams, esc, flag, say), the fixtures (window.cnFixtures,
     window.cnVenueCity), window.cnGeo.venues, and the base map (window.__G__BaseMap, the nsw-basemap package).
   - Add-ons (where-the-matches-layers.js) load before this file and queue themselves on window.__G__MatchesAddons; see the hooks below.
   - window.__G__Matches: render(animate) redraws for the team now picked, fit() refits the map, team() is the team shown. */
(function () {
  'use strict';
  var tp = window.__PICKER__, phone = document.getElementById('tp-phone'), root = document.getElementById('__P__wm');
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
  /* Several teams (3 Dec 2026, asked for; WMMULTI): every team picked, not only the first. Off in Phase 1, which follows one */
  var MULTI = __WMMULTI__;
  function picks() { var p = (state.picked || []).filter(function (n) { return tp.teams[n]; }); return MULTI ? p : p.slice(0, 1); }
  function key() { return picks().join('|') || null; }
  function plays(f, ts) { var s = sidesOf(f); return ts.some(function (n) { return s.indexOf(n) > -1; }); }
  function nswAll(ts) { return NSW.filter(function (f) { return plays(f, ts); }); }
  function names(ts) { return ts.length < 2 ? ts.join('') : ts.slice(0, -1).join(', ') + ' and ' + ts[ts.length - 1]; }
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

  /* The row of match cards under the map (WMLIST). Off in Phase 2 (18 Dec 2026, Mopo): a stadium's sheet (its pin or Find out more)
     and You're following already list the matches, so the row was removed there; Phase 1 keeps it. Without it the whose-matches
     choice still sets the pins' counts */
  var LIST = __WMLIST__;

  /* ---------- The markup, drawn into the placeholder ---------- */
  root.classList.add('__P__wm');
  root.setAttribute('aria-labelledby', '__P__wm-title');
  root.innerHTML = '<__H__ class="tp-sec-title" id="__P__wm-title">Where the matches are</__H__>' +
    '<p class="tp-home-intro" id="__P__wm-intro">Two host cities, three stadiums.</p>' +
    '<div class="__P__wm-map" id="__P__wm-map" role="group" aria-label="Map of the matches in NSW"></div>' +
    '<ul class="__P__wm-cities" id="__P__wm-cities" aria-label="The host cities"></ul>' +
    '<div class="__P__wm-filters" id="__P__wm-filters" role="group" aria-label="Filter the matches"></div>' +
    (!LIST ? '' : '<div class="__P__wm-list-wrap">' +
      '<p class="__P__wm-count" id="__P__wm-count" role="status"></p>' +
      '<div class="__P__wm-car">' +
        '<ol class="__P__wm-list" id="__P__wm-list" aria-label="Matches"></ol>' +
        '<div class="__P__wm-nav" id="__P__wm-nav">' +
          '<button type="button" class="__P__wm-step" data-__P__wm-step="-1" aria-label="Previous matches"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10 3.5L5.5 8 10 12.5"/></svg></button>' +
          '<span class="__P__wm-pager" id="__P__wm-pager" aria-hidden="true"></span>' +
          '<button type="button" class="__P__wm-step" data-__P__wm-step="1" aria-label="Next matches"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5"/></svg></button>' +
        '</div>' +
      '</div>' +
      '<p class="tp-home-ph __P__wm-sample" id="__P__wm-sample">[Sample: kick-off times and venues are checked against the official schedule before release]</p>' +
    '</div>') +
    /* Plan your 3rd half, the section's foot (17 Dec 2026, Figma 414:493 and 633:8173): a blue bar edge to edge that goes to the
       planner, as the bar's own tab does (the page's data-view handler). Figma says "Plan your third half"; the site's wording is kept */
    '<button type="button" class="__P__wm-plan" data-view="plan">Plan your 3rd half<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5"/></svg></button>';

  /* ---------- A match card: both teams' flags, and the team's own matches marked ----------
     Each side of a pool match carries its flag, team picked or not (2 Dec 2026); later rounds have no flags, as their teams
     are not known yet. A match of the team picked is marked with a heavier line */
  function teamsHtml(f) {
    return sidesOf(f).map(function (n) {
      var fl = flag(n);
      return '<span class="__P__wm-m-tm">' + (fl ? '<span class="__P__wm-m-fl" aria-hidden="true">' + fl + '</span>' : '') + esc(n) + '</span>';
    }).join(' v ');
  }
  /* A tap on the card opens the match's sheet, where it can be added to the plan (14 Dec 2026, asked for after round 2 of
     testing: the cards could not be added; WMOPEN, Phase 2 only). The button covers the card and the page's data-open opens
     the match-sheet master; the key is the page's match key (date|teams, or date|round for a later round). The Tickets link
     sits above it */
  var OPEN = __WMOPEN__;
  function opener(f) {
    if (!OPEN) return '';
    var nm = isPool(f) ? sidesOf(f).join(' v ') : f.s;
    return '<button type="button" class="__P__wm-m-open" data-open="match:' + esc(f.d + '|' + (f.t || f.s)) + '" aria-haspopup="dialog"><span class="visually-hidden">' + esc(nm) + ', ' + esc(f.d) + ': details and Add to your plan</span>' +
      '<svg class="__P__wm-m-chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5"/></svg></button>';
  }
  function card(f) { return matchRow(f).replace(/<\/li>$/, opener(f) + '<a class="__P__wm-m-tix tp-link" href="' + TICKETS + '" target="_blank" rel="noopener">Tickets on the official site<span class="visually-hidden"> (opens in a new tab)</span></a></li>'); }
  function matchRow(f) {
    var later = !isPool(f), yours = plays(f, picks());
    return '<li class="__P__wm-m' + (yours ? ' is-yours' : '') + '"><span class="__P__wm-m-d">' + esc(f.d) + '</span>' +
      '<span class="__P__wm-m-t">' + (later ? 'Teams to be decided<span class="__P__wm-m-s">' + esc(f.s) + '</span>' : teamsHtml(f)) + '</span>' +
      '<span class="__P__wm-m-w">' + esc(NAME(f.v)) + ', ' + esc(cityOf(f)) + '</span>' +
      '<span class="__P__wm-m-k provenance-gap">' + esc(kick(f)) + '</span></li>';
  }

  /* ---------- The map and the match list ---------- */
  var mapEl = $('__P__wm-map'), filtersEl = $('__P__wm-filters'), listEl = $('__P__wm-list'), countEl = $('__P__wm-count'), matchesIntro = $('__P__wm-intro');
  /* The filters split by what they mean (3 Dec 2026, asked for after testing: "All (17) / Uruguay (1) / Sydney / Newcastle /
     Later rounds" mixed a team, places and a stage in one row):
     - whose matches: "[Team]'s matches" or "All matches", shown only when the team picked has matches in NSW;
     - Sydney and Newcastle: buttons on the full screen map only (14 Dec 2026, asked for after round 2 of testing), which move
       the map to that city's stadiums; pressed again, the map goes back to fitting the matches showing. They move the map
       only; the list and its count stay as they are, and closing the full screen map goes back to the view that fits.
     The later rounds are always listed, after the group matches (14 Dec 2026, asked for after round 2 of testing: the Later
     rounds switch is gone). They are by date, so they follow on.
     The stadium pins are rectangles and the idea pins pills from the same date, so a stadium is never read as a picked idea
     (the root's is-split class; the layers add-on's key follows). New labels are placeholders for the copywriter. */
  var whose = 'all', city = '';
  /* Whose matches sits above the map, under the intro (3 Dec 2026, asked for), so the match cards follow
     straight on from the map and its key: the choice reads as setting what the map and the cards both show */
  root.insertBefore(filtersEl, mapEl);
  root.classList.add('is-split');
  function teamsOf(n) { return n.indexOf(' and ') > -1 ? 'Your teams\u2019 matches' : n + (/s$/.test(n) ? '\u2019' : '\u2019s') + ' matches'; }
  /* One name per venue (3 Dec 2026, asked for): the page's venue-name lookup (window.cnVenue, concepts-fixtures.js), so a pin
     and a card use the venue's one name */
  function NAME(v) { return window.cnVenue(v); }
  var VENUES = ['Sydney Football Stadium', 'Stadium Australia', 'Newcastle Stadium'];
  var BM = window.__G__BaseMap || { bounds: { lon0: 149.041, lon1: 154.495, lat0: -34.507, lat1: -32.196 }, land: '', lakes: '', names: [] };
  var IW = 2000, IH = 1000;   // the base map's own space (the nsw-basemap package)
  var mapImg = null, namesEl = null, pinEls = {}, lastView = null, nameTimer = 0;
  /* ---------- Add-ons ----------
     Each is an object with any of: build(api) once the pins are drawn, click(e) returning true for a tap it handled, fit(view)
     after the map has moved, fade(out, still) as the base map's names fade out and back, place(placed, box) to take room on the
     settled map (placed: screen boxes already used), state() after any change to the picker's state */
  var addons = (window.__G__MatchesAddons || []).slice();
  var api = { map: null, pinsBox: null, px: function (ll) { return px(ll); }, view: function () { return lastView; }, placeNames: function (still) { placeNames(still); }, refit: function () { own = null; fitMap(true); },
    current: current, nswOf: nswOf, venues: function () { return VENUES.slice(); }, name: NAME, cityOf: cityOf,
    // a stadium's NSW matches by date, as the list draws them (with Tickets): the layers add-on's stadium sheet shows them
    atVenue: function (v) { return NSW.filter(function (f) { return f.v === v; }); }, card: function (f) { return card(f); }, geo: GEO, tp: tp, esc: esc, reduce: reduce, phone: phone };
  /* ---------- The host cities (17 Dec 2026, Figma's listing rows, 414:493 and 633:8173) ----------
     One row per stadium, under the map: the city, the precinct in capitals, the stadium and its count of NSW matches, and
     Find out more, which opens the stadium's sheet, as its pin on the map does (check 10: the same thing opens the same content).
     Only the fixtures' own data: the city (cnVenueCity), the precinct (a fixture's p) and the count. Drawn once; the
     stadium's sheet marks the team picked's matches, so the rows don't change with the team */
  function renderCities() {
    var el = $('__P__wm-cities'), SH = window.__G__MatchesSheet;
    el.innerHTML = VENUES.map(function (v) {
      var ms = NSW.filter(function (f) { return f.v === v; }), f0 = ms[0] || {}, c = VC[v] || cityOf(f0);
      if (!ms.length) return '';
      return '<li class="__P__wm-city"><p class="__P__wm-city-n">' + esc(c) + (f0.p && f0.p !== c ? '<span class="__P__wm-city-p">' + esc(f0.p) + '</span>' : '') + '</p>' +
        '<p class="__P__wm-city-s"><span>' + esc(NAME(v)) + '</span><span class="__P__wm-city-dot" aria-hidden="true"></span><span>' + plural(ms.length, 'match', 'matches') + '</span></p>' +
        (SH ? '<button type="button" class="__P__wm-city-more" data-__P__wm-city="' + esc(v) + '" aria-haspopup="dialog">Find out more<span class="visually-hidden"> about ' + esc(NAME(v)) + '</span>' +
          '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5"/></svg></button>' : '') + '</li>';
    }).join('');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-__P__wm-city]'); if (!b || !SH) return;
      SH.open('venue:' + b.getAttribute('data-__P__wm-city'), b);
    });
  }
  renderCities();
  function visible() {
    var ts = picks();
    return NSW.filter(function (f) {
      if (!isPool(f)) return true;
      return whose === 'team' && ts.length ? plays(f, ts) : true;
    });
  }
  function renderFilters() {
    var cur = names(picks()), mine = nswAll(picks()).length > 0;
    if (!mine) whose = 'all';
    filtersEl.setAttribute('aria-label', 'Choose the matches');
    filtersEl.innerHTML = (mine ? '<div class="__P__wm-seg" role="group" aria-label="Whose matches">' + [['team', teamsOf(cur)], ['all', 'All matches']].map(function (c) {
      return '<button type="button" class="__P__wm-chip" data-__P__wm-whose="' + c[0] + '" aria-pressed="' + (c[0] === whose) + '">' + esc(c[1]) + '</button>';
    }).join('') + '</div>' : '');
    filtersEl.hidden = !mine;
  }
  function renderList(animate) {
    if (!LIST) return;
    var vs = visible(), ts = picks(), note = '';
    if (ts.length && !nswAll(ts).length) note = esc(names(ts)) + ' have no matches in NSW, so every NSW match is shown. ';
    countEl.innerHTML = note + vs.length + ' of ' + NSW.length + ' matches in NSW';
    listEl.innerHTML = vs.map(card).join('') ||
      '<li class="__P__wm-m-none">No matches for this filter.</li>';
    if (animate) stagger([].slice.call(listEl.children), 28, 220);
    carousel();
  }

  /* ---------- The match cards: a row that scrolls sideways, with a dot per card ----------
     The row runs to the screen's edge on a phone (the window's on desktop) past the margins, and the first card lines up with
     them while the next one peeks (CLAUDE.md check 6). The
     dot for the card at the row's start is marked as it scrolls (the last once the row is at its end). The dots only show
     where you are; on desktop, where a mouse can't swipe, Previous and Next beside them move the row a card at a time */
  var navEl = $('__P__wm-nav'), dotsEl = $('__P__wm-pager'), wrapEl = root.querySelector('.__P__wm-list-wrap');
  var stepEls = navEl ? [].slice.call(navEl.querySelectorAll('[data-__P__wm-step]')) : [], dotAt = -1, dotRaf = 0;
  function cards() { return [].slice.call(listEl.querySelectorAll('.__P__wm-m')); }
  function bleed() {
    var sc = root.closest('.tp-body') || phone; if (!LIST || !wrapEl.offsetParent) return;
    var s = sc.getBoundingClientRect(), w = wrapEl.getBoundingClientRect();
    var right = Math.max(0, s.left + sc.clientLeft + sc.clientWidth - w.right), left = Math.max(0, w.left - s.left - sc.clientLeft);
    listEl.style.setProperty('--__P__wm-bl', left.toFixed(2) + 'px'); listEl.style.setProperty('--__P__wm-br', right.toFixed(2) + 'px');
  }
  function step() { var c = cards(); return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : (c[0] ? c[0].offsetWidth : 1); }
  function markDot() {
    dotRaf = 0; if (!LIST) return;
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
    dotsEl.innerHTML = new Array(n + 1).join('<span class="__P__wm-pg"></span>');
    navEl.hidden = n < 2;
    markDot();
  }
  if (LIST) {
    listEl.addEventListener('scroll', function () { if (!dotRaf) dotRaf = requestAnimationFrame(markDot); }, { passive: true });
    navEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-__P__wm-step]'); if (!b || b.disabled) return;
      listEl.scrollBy({ left: +b.getAttribute('data-__P__wm-step') * step(), behavior: reduce.matches ? 'auto' : 'smooth' });
    });
    if (window.ResizeObserver) new ResizeObserver(function () { bleed(); markDot(); }).observe(wrapEl);
  }
  function renderIntro() {
    var ts = picks(), n = nswAll(ts).length;
    matchesIntro.textContent = n ? names(ts.filter(function (t) { return nswOf(t).length; })) + ' in NSW: ' + plural(n, 'match', 'matches') + '. Pins show where.' : 'Two host cities, three stadiums. Pins show where the matches are.';
  }
  /* The map: the planner's illustration (assets/images/map), cropped to fit the pins on show. Pins are one per stadium with a count
     of the matches in the list; the labels sit on the side with room, and stay inside the map */
  var jumpEl = null;
  function drawJump() {
    if (!jumpEl) return;
    jumpEl.hidden = !full;   // on the full screen map only
    jumpEl.innerHTML = [['Sydney', 'Sydney'], ['Newcastle', 'Newcastle']].map(function (c) {
      return '<button type="button" class="__P__wm-jb" data-__P__wm-city="' + c[0] + '" aria-pressed="' + (c[0] === city) + '">' + c[1] + '</button>';
    }).join('');
  }
  function buildMap() {
    if (!mapEl || !GEO) return;
    mapEl.innerHTML = '<div class="__P__wm-map-in"><svg class="__P__wm-map-img" viewBox="0 0 ' + IW + ' ' + IH + '" width="' + IW + '" height="' + IH + '" aria-hidden="true" focusable="false"><path class="__P__wm-land" d="' + BM.land + '"/><path class="__P__wm-lake" d="' + BM.lakes + '"/></svg></div><div class="__P__wm-names" aria-hidden="true"></div><div class="__P__wm-pins"></div>';
    mapImg = mapEl.querySelector('.__P__wm-map-img'); namesEl = mapEl.querySelector('.__P__wm-names');
    api.map = mapEl; api.pinsBox = mapEl.querySelector('.__P__wm-pins');
    var pins = mapEl.querySelector('.__P__wm-pins');
    VENUES.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.className = '__P__wm-pin'; b.setAttribute('data-__P__wm-venue', v);
      b.innerHTML = '<span class="__P__wm-pin-i" aria-hidden="true"></span><span class="__P__wm-pin-l"><span class="__P__wm-pin-n">' + esc(NAME(v)) + '</span><span class="__P__wm-pin-c"></span></span>';
      pins.appendChild(b); pinEls[v] = b;
    });
    // Add-ons (the layers) draw over the map here; they get the map, the pins' box and the core's helpers
    addons.forEach(function (x) { if (x.build) x.build(api); });
    jumpEl = document.createElement('div'); jumpEl.className = '__P__wm-jump'; jumpEl.setAttribute('role', 'group'); jumpEl.setAttribute('aria-label', 'Move the map to');
    mapEl.appendChild(jumpEl); drawJump();
    mapEl.addEventListener('click', function (e) {
      var j = e.target.closest('[data-__P__wm-city]');
      if (j) {
        var c = j.getAttribute('data-__P__wm-city'); city = city === c ? '' : c; drawJump(); own = null; fitMap(true);
        var again = jumpEl.querySelector('[data-__P__wm-city="' + c + '"]'); if (again) again.focus({ preventScroll: true });
        if (tp.say) tp.say(city ? 'Map moved to ' + city + '.' : 'Map shows the matches again.');
        return;
      }
      // The add-ons take the taps: the layers add-on's switches and pins, and a stadium pin, which opens its details sheet
      addons.some(function (x) { return x.click && x.click(e); });
    });
    if (window.ResizeObserver) new ResizeObserver(function () { if (mapEl.clientWidth) fitMap(false); }).observe(mapEl);
    buildFull();
    buildPinch();
  }

  /* ---------- Full screen ----------
     The icon in the map's top right corner opens it full screen: the map leaves the page for a layer over the whole screen and grows
     from where it sat, its view and pins carried with it so nothing jumps, then refits to the bigger size. The cross in the same
     corner (16px in), Escape or the icon close it, shrinking back into its place, and focus goes back to the icon. While it is open
     the page behind can't be reached; a sheet opened from a pin stacks over it (check 10). Reduced motion swaps in place */
  var I_EXP = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M9.5 2.5h4v4M13.5 2.5L9 7M6.5 13.5h-4v-4M2.5 13.5L7 9"/></svg>';
  var I_X = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';
  var full = false, moving = false, queued = null, fullBtn = null, holder = null, behind = [], GROW = 420;
  function buildFull() {
    fullBtn = document.createElement('button'); fullBtn.type = 'button'; fullBtn.className = '__P__wm-full';
    fullBtn.setAttribute('aria-label', 'Show the map full screen'); fullBtn.innerHTML = I_EXP;
    mapEl.appendChild(fullBtn);
    fullBtn.addEventListener('click', function (e) { e.stopPropagation(); setFull(!full); });
    document.addEventListener('keydown', function (e) {
      if (!full || e.key !== 'Escape' || e.defaultPrevented) return;
      if (phone.querySelector('.__P__wm-sheet:not([hidden])')) return;   // a sheet over it takes Escape first
      e.preventDefault(); setFull(false);
    });
  }
  // The view of the small map, moved to sit where the small map is inside a box at (dx, dy) on screen, W wide
  function carried(v, dx, dy, W, H) { return { x0: v.x0 - dx / v.s, y0: v.y0 - dy / v.s, vw: W / v.s, vh: H / v.s, s: v.s }; }
  function inset(r, pr) { return [r.top - pr.top, pr.right - r.right, pr.bottom - r.bottom, r.left - pr.left].map(function (n) { return Math.max(0, n).toFixed(1) + 'px'; }).join(' '); }
  function setFull(on) {
    if (moving) { queued = on; return; }   // pressed again while it moves: done once the move ends
    if (on === full || !lastView) return;
    endGesture(); own = null;   // it opens and closes on the view that fits, as it did before any pinch
    var pr = phone.getBoundingClientRect(), calm = reduce.matches || !mapEl.animate;
    if (on) {
      var r0 = mapEl.getBoundingClientRect(), small = lastView;
      holder = document.createElement('div'); holder.className = '__P__wm-map-hold'; holder.style.height = r0.height + 'px';
      mapEl.parentNode.insertBefore(holder, mapEl);
      behind = [].filter.call(phone.children, function (el) { return el !== mapEl && !/__P__wm-(sheet|scrim)/.test(el.className); }).map(function (el) { var was = el.inert; el.inert = true; return [el, was]; });
      full = true; drawJump(); phone.appendChild(mapEl); mapEl.classList.add('is-full'); mapEl.setAttribute('aria-label', 'Map of the matches in NSW, full screen');
      fullBtn.innerHTML = I_X; fullBtn.setAttribute('aria-label', 'Close the full screen map');
      var W = mapEl.clientWidth, H = mapEl.clientHeight, from = inset(r0, pr);
      if (calm) { fitMap(false); done(); return; }
      mapEl.style.clipPath = 'inset(' + from + ')';   // cut to its old place from the first frame, before the grow starts
      // Start as it was, in the same place, then grow the window and refit the view together
      moving = true; mapEl.classList.add('is-grow');
      showView(carried(small, r0.left - pr.left, r0.top - pr.top, W, H), false);
      requestAnimationFrame(function () {
        showView(viewFor(W, H), true);
        mapEl.animate([{ clipPath: 'inset(' + from + ')' }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: GROW, easing: 'cubic-bezier(.4, 0, .2, 1)' }).onfinish = done;
      });
    } else {
      city = ''; full = false; drawJump(); full = true;   // the city buttons go with the full screen, and the map fits the matches again
      var hr = holder.getBoundingClientRect(), W2 = hr.width, H2 = hr.height, Wf = mapEl.clientWidth, Hf = mapEl.clientHeight;
      if (calm) { back(); return; }
      moving = true; mapEl.classList.add('is-grow');
      // Shrink the window to the map's place while the view moves to how the small map will show it there
      showView(carried(viewFor(W2, H2), hr.left - pr.left, hr.top - pr.top, Wf, Hf), true);
      var a = mapEl.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: 'inset(' + inset(hr, pr) + ')' }], { duration: GROW, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
      a.onfinish = function () { back(); a.cancel(); };
    }
    function done() { moving = false; mapEl.style.clipPath = ''; mapEl.classList.remove('is-grow'); fitMap(false); fullBtn.focus({ preventScroll: true }); if (tp.say) tp.say('Map full screen.'); next(); }
    function next() { var q = queued; queued = null; if (q !== null && q !== full) setFull(q); }
    function back() {
      moving = false; full = false; mapEl.classList.remove('is-full', 'is-grow'); mapEl.setAttribute('aria-label', 'Map of the matches in NSW');
      holder.parentNode.insertBefore(mapEl, holder); holder.remove(); holder = null;
      behind.forEach(function (x) { x[0].inert = x[1]; }); behind = [];
      fullBtn.innerHTML = I_EXP; fullBtn.setAttribute('aria-label', 'Show the map full screen');
      fitMap(false); fullBtn.focus({ preventScroll: true }); if (tp.say) tp.say('Map closed.'); next();
    }
  }
  function px(ll) { var B = BM.bounds; return [(ll[1] - B.lon0) / (B.lon1 - B.lon0) * IW, (B.lat1 - ll[0]) / (B.lat1 - B.lat0) * IH]; }
  function counted() { var counts = {}; visible().forEach(function (f) { counts[f.v] = (counts[f.v] || 0) + 1; }); return counts; }
  // The view that fits the pins on show into a map W by H: x0 and y0 its top left in the base map's space, vw and vh its size, s its scale
  var REACH_PAD = 0.07;
  function viewFor(W, H) {
    var counts = counted(), on = VENUES.filter(function (v) { return counts[v]; });
    if (!on.length) on = VENUES.slice();
    // A city picked on the map: its stadiums with matches showing, or all its stadiums when none has
    if (city) { var inC = VENUES.filter(function (v) { return VC[v] === city; }); on = inC.filter(function (v) { return counts[v]; }); if (!on.length) on = inC; }
    var pts = on.map(function (v) { return px(GEO.venues[v]); });
    var minx = Math.min.apply(null, pts.map(function (p) { return p[0]; })), maxx = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
    var miny = Math.min.apply(null, pts.map(function (p) { return p[1]; })), maxy = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
    var A = W / H, bw = maxx - minx, bh = maxy - miny;
    var vw = Math.max(260, bw * 1.75, bh * 1.55 * A);
    vw = Math.min(vw, IW, IH * A);
    var vh = vw / A, cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    var x0 = Math.max(0, Math.min(IW - vw, cx - vw / 2)), y0 = Math.max(0, Math.min(IH - vh, cy - vh / 2));
    /* Add-ons can widen the view to take in places of their own (the layers: the ideas around the host cities on show, 3 Dec 2026).
       The view grows, keeping its shape, until each sits inside it with a margin; a place off the base map counts at its edge */
    var more = []; addons.forEach(function (x) { if (x.reach) more = more.concat(x.reach(on)); });
    if (more.length) {
      var ex = more.map(function (ll) { var q = px(ll); return [Math.max(0, Math.min(IW, q[0])), Math.max(0, Math.min(IH, q[1]))]; });
      var L = Math.min(x0, Math.min.apply(null, ex.map(function (q) { return q[0]; })) - vw * REACH_PAD), R = Math.max(x0 + vw, Math.max.apply(null, ex.map(function (q) { return q[0]; })) + vw * REACH_PAD);
      var T = Math.min(y0, Math.min.apply(null, ex.map(function (q) { return q[1]; })) - vh * REACH_PAD), Bm = Math.max(y0 + vh, Math.max.apply(null, ex.map(function (q) { return q[1]; })) + vh * REACH_PAD);
      vw = Math.min(Math.max(R - L, (Bm - T) * A), IW, IH * A); vh = vw / A;
      x0 = Math.max(0, Math.min(IW - vw, (L + R) / 2 - vw / 2)); y0 = Math.max(0, Math.min(IH - vh, (T + Bm) / 2 - vh / 2));
    }
    return { x0: x0, y0: y0, vw: vw, vh: vh, s: W / vw };
  }
  function fitMap(animate) {
    if (!mapEl || !mapImg || moving || gest) return;
    var W = mapEl.clientWidth, H = mapEl.clientHeight; if (!W || !H) return;
    // A view someone pinched to stays while the map keeps its size (a redraw, the page shown again); a new size fits it afresh
    if (own) { if (own.W === W && own.H === H) { showView(own, false); return; } own = null; }
    mapEl.classList.remove('is-zoomed');
    showView(viewFor(W, H), animate);
  }
  function showView(v, animate) {
    var x0 = v.x0, y0 = v.y0, vw = v.vw, vh = v.vh, s = v.s, counts = counted();
    var still = !animate || reduce.matches || !lastView;
    mapEl.classList.toggle('is-still', still);
    mapImg.style.transform = 'translate(' + (-x0 * s).toFixed(1) + 'px, ' + (-y0 * s).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    mapImg.style.setProperty('--sw', (1.2 / s).toFixed(3));   // the coast stays a hairline at every zoom
    VENUES.forEach(function (v) {
      var b = pinEls[v], p = px(GEO.venues[v]), n = counts[v] || 0;
      b.style.left = ((p[0] - x0) / vw * 100).toFixed(2) + '%'; b.style.top = ((p[1] - y0) / vh * 100).toFixed(2) + '%';
      b.classList.toggle('is-off', !n);
      b.querySelector('.__P__wm-pin-c').textContent = n ? ' ' + n : '';
      b.setAttribute('aria-label', NAME(v) + ', ' + plural(n, 'match', 'matches') + '. Details');
      b.tabIndex = n ? 0 : -1;
      if (n) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true');
    });
    placeLabels();
    lastView = { x0: x0, y0: y0, vw: vw, vh: vh, s: s };
    addons.forEach(function (x) { if (x.fit) x.fit(lastView); });
    placeNames(still);
  }
  /* Labels: the west pin of a close pair puts its label left and the east pin right; a lone pin puts it where there is room. Then each
     label is measured against the map and flipped if it would leave it, so nothing is cut off or sits over another label */
  function placeLabels() {
    var ps = VENUES.filter(function (v) { return !pinEls[v].classList.contains('is-off'); }).map(function (v) { return { v: v, b: pinEls[v], x: parseFloat(pinEls[v].style.left), y: parseFloat(pinEls[v].style.top) }; }).sort(function (a, b) { return a.x - b.x; });
    ps.forEach(function (p, i) {
      var side = p.x > 50 ? 'l' : 'r';
      ps.forEach(function (q, j) { if (j !== i && Math.abs(q.x - p.x) < 34 && Math.abs(q.y - p.y) < 22) side = p.x <= q.x ? 'l' : 'r'; });
      p.side = side; p.b.classList.remove('is-l', 'is-r'); p.b.classList.add('is-' + side);
    });
    var box = mapEl.getBoundingClientRect();
    ps.forEach(function (p) {
      var l = p.b.querySelector('.__P__wm-pin-l').getBoundingClientRect();
      if (l.left < box.left + 2 || l.right > box.right - 2) { p.b.classList.remove('is-l', 'is-r'); p.b.classList.add(p.side === 'l' ? 'is-r' : 'is-l'); }
    });
    /* The venue's full name (3 Dec 2026) can be too long for either side: zoomed in on Sydney, Sydney Football
       Stadium's label left the map on the right and would cover Stadium Australia on the left. Such a label sits under its pin
       instead, nudged sideways to stay inside */
    // Worked out from where each pin is heading (the pins glide, so a measure now would see them on the way)
    var lab = function (p) { return p.b.querySelector('.__P__wm-pin-l'); }, done = [];
    ps.forEach(function (p) { p.b.classList.remove('is-d'); lab(p).style.removeProperty('--lx'); });
    ps.forEach(function (p) {
      var el = lab(p), w = el.offsetWidth, h = el.offsetHeight, px = box.width * p.x / 100, py = box.height * p.y / 100;
      var at = function (side) { var x = side === 'r' ? px + 14 : side === 'l' ? px - 14 - w : px - w / 2, y = py + (side === 'd' ? 14 : -13); return { side: side, l: x, r: x + w, t: y, b: y + h }; };
      var fits = function (c) { return c.l >= 2 && c.r <= box.width - 2 && !done.some(function (o) { return c.l < o.r && o.l < c.r && c.t < o.b && o.t < c.b; }); };
      var c = [at(p.side), at(p.side === 'l' ? 'r' : 'l')].filter(fits)[0];
      if (!c) {
        c = at('d'); var dx = c.l < 4 ? 4 - c.l : c.r > box.width - 4 ? box.width - 4 - c.r : 0;
        if (dx) { el.style.setProperty('--lx', dx.toFixed(1) + 'px'); c.l += dx; c.r += dx; }
      }
      p.b.classList.remove('is-l', 'is-r'); p.b.classList.add('is-' + c.side);
      done.push(c);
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
      [].slice.call(mapEl.querySelectorAll('.__P__wm-pin:not(.is-off)')).forEach(function (p) {
        [p.querySelector('.__P__wm-pin-i'), p.querySelector('.__P__wm-pin-l')].forEach(function (el) { var r = el.getBoundingClientRect(); placed.push([r.left - 6, r.top - 4, r.right + 6, r.bottom + 4]); });
        var t = p.getBoundingClientRect(); placed.push([t.left, t.top, t.right, t.bottom]);   // its whole tap area, so no idea sits where a tap would reach the stadium
      });
      addons.forEach(function (x) { if (x.place) x.place(placed, box); });
      var said = {}; VENUES.forEach(function (x) { said[NAME(x).toLowerCase()] = 1; });
      var out = '';
      BM.names.slice().sort(function (a, b) { return (a[5] === 'c' ? 0 : 1) - (b[5] === 'c' ? 0 : 1); }).forEach(function (n) {
        if (s < n[3] || s >= n[4] || said[n[0].toLowerCase()]) return;
        var left = (n[1] - v.x0) * s, top = (n[2] - v.y0) * s;
        if (left < 8 || top < 8 || left > W - 8 || top > H - 8) return;
        var el = document.createElement('span'); el.className = '__P__wm-nm is-' + n[5]; el.textContent = n[0]; el.style.left = left + 'px'; el.style.top = top + 'px'; namesEl.appendChild(el);
        var r = el.getBoundingClientRect(), q = [r.left - 3, r.top - 2, r.right + 3, r.bottom + 2];
        var inside = r.left >= box.left + 4 && r.right <= box.right - 4 && r.top >= box.top + 2 && r.bottom <= box.bottom - 2;
        var hit = placed.some(function (o) { return q[0] < o[2] && o[0] < q[2] && q[1] < o[3] && o[1] < q[3]; });
        if (!inside || hit) el.remove(); else placed.push(q);
      });
      namesEl.classList.remove('is-out'); addons.forEach(function (x) { if (x.fade) x.fade(false); });
    }
    namesEl.textContent = '';
  }
  /* ---------- Pinch and drag (3 Dec 2026, asked for: "the ability to zoom into the map has dropped off") ----------
     - Two fingers pinch the map in and out about the point between them, on the page and full screen; on a desktop, a trackpad
       pinch (the wheel with Ctrl) does the same about the pointer, and full screen a plain wheel zooms too, as there is no page
       under it. A plain wheel on the page scrolls the page.
     - Zoomed in, one finger (or the mouse) drags the map. At the overview one finger scrolls the page, so the map never traps it.
       Full screen, a drag always moves the map.
     - It zooms out no further than the view that fits the matches, and a pinch that ends at about that view settles on it.
       It zooms in until the suburbs' names show (the base map's names appear as the zoom allows). The view stays on the base map.
     - The pinched view stays until something moves the map on purpose: a filter, a team, Sydney or Newcastle, the Ideas switch,
       opening or closing full screen. A press that became a drag or a pinch is not a tap on the pin it ended on.
     - The pins and the base map follow the fingers frame by frame; the names and labels are placed again once the fingers lift. */
  var own = null, gest = false, ptrs = {}, drag = null, pin2 = null, swallow = false, wheelT = 0, S_MAX = 9;
  function fitNow() { var W = mapEl.clientWidth, H = mapEl.clientHeight; return viewFor(W, H); }
  // A view of scale s whose point (wx, wy) on the base map sits at (mx, my) in the map, kept on the base map
  function viewAt(s, wx, wy, mx, my) {
    var W = mapEl.clientWidth, H = mapEl.clientHeight, lo = fitNow().s;
    s = Math.max(lo, Math.min(S_MAX, s));
    var vw = W / s, vh = H / s, x0 = wx - mx / s, y0 = wy - my / s;
    x0 = vw >= IW ? (IW - vw) / 2 : Math.max(0, Math.min(IW - vw, x0)); y0 = vh >= IH ? (IH - vh) / 2 : Math.max(0, Math.min(IH - vh, y0));
    return { x0: x0, y0: y0, vw: vw, vh: vh, s: s, W: W, H: H };
  }
  // The view moved by the fingers: the base map and every pin follow at once; names and labels wait for the end
  function paint(v) {
    mapEl.classList.add('is-still', 'is-zoomed');
    mapImg.style.transform = 'translate(' + (-v.x0 * v.s).toFixed(1) + 'px, ' + (-v.y0 * v.s).toFixed(1) + 'px) scale(' + v.s.toFixed(4) + ')';
    mapImg.style.setProperty('--sw', (1.2 / v.s).toFixed(3));
    VENUES.forEach(function (n) { var b = pinEls[n], p = px(GEO.venues[n]); b.style.left = ((p[0] - v.x0) / v.vw * 100).toFixed(2) + '%'; b.style.top = ((p[1] - v.y0) / v.vh * 100).toFixed(2) + '%'; });
    namesEl.classList.add('is-out');
    lastView = v; own = v;
    addons.forEach(function (x) { if (x.fit) x.fit(lastView); });
  }
  function endGesture() {
    if (!gest) return;
    gest = false; ptrs = {}; drag = null; pin2 = null; mapEl.classList.remove('is-drag'); clearTimeout(wheelT);
    if (!own) return;
    var fit = fitNow();
    // Back at about the overview: it settles there, and the page scrolls under one finger again
    if (own.s <= fit.s * 1.04) { own = null; mapEl.classList.remove('is-zoomed'); showView(fit, true); return; }
    showView(own, false);
  }
  function local(e) { var r = mapEl.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function canDrag() { return full || !!own; }
  function buildPinch() {
    mapEl.classList.add('is-pinch');
    var CTL = '.__P__wm-full, .__P__wm-jump, .__P__wm-sw, .__P__wm-key';
    mapEl.addEventListener('pointerdown', function (e) {
      if (moving || e.target.closest(CTL) || (e.pointerType === 'mouse' && e.button !== 0)) return;
      ptrs[e.pointerId] = local(e);
      var ids = Object.keys(ptrs), v = lastView;
      if (ids.length === 1) drag = { id: e.pointerId, at: ptrs[e.pointerId], v: v, moved: false };
      else if (ids.length === 2 && v) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        pin2 = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: v.s, wx: v.x0 + mid[0] / v.s, wy: v.y0 + mid[1] / v.s };
        if (drag) drag.moved = true;
        gest = true; clearTimeout(nameTimer);
      }
    });
    window.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = local(e);
      var ids = Object.keys(ptrs);
      if (ids.length >= 2 && pin2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
        paint(viewAt(pin2.s * d / pin2.d, pin2.wx, pin2.wy, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
      } else if (drag && drag.id === e.pointerId && canDrag()) {
        var p = ptrs[e.pointerId], dx = p[0] - drag.at[0], dy = p[1] - drag.at[1];
        if (!drag.moved && Math.hypot(dx, dy) < 8) return;
        if (!drag.moved) { drag.moved = true; drag.v = lastView; gest = true; clearTimeout(nameTimer); mapEl.classList.add('is-drag'); try { mapEl.setPointerCapture(e.pointerId); } catch (err) {} }
        var v = drag.v; paint(viewAt(v.s, v.x0 + (drag.at[0] - dx) / v.s, v.y0 + (drag.at[1] - dy) / v.s, drag.at[0], drag.at[1]));
      }
    });
    function up(e) {
      if (!ptrs[e.pointerId]) return;
      delete ptrs[e.pointerId];
      var ids = Object.keys(ptrs);
      if (ids.length < 2) pin2 = null;
      // One finger left after a pinch carries on as a drag from where it is
      if (ids.length === 1 && gest) { drag = { id: +ids[0], at: ptrs[ids[0]], v: lastView, moved: true }; return; }
      if (!ids.length) {
        if (gest) { swallow = true; setTimeout(function () { swallow = false; }, 80); }
        drag = null; endGesture();
      }
    }
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    // A press that became a drag or a pinch is not a tap on whatever it ended on
    mapEl.addEventListener('click', function (e) { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
    // Safari's own page zoom stays out of the map
    ['gesturestart', 'gesturechange'].forEach(function (t) { mapEl.addEventListener(t, function (e) { e.preventDefault(); }); });
    mapEl.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || full) || moving || !lastView) return;
      e.preventDefault();
      var m = local(e), v = lastView;
      gest = true; clearTimeout(nameTimer);
      var dy = Math.max(-50, Math.min(50, e.deltaY));   // a mouse notch is about 100, a trackpad pinch a few at a time
      paint(viewAt(v.s * Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0025)), v.x0 + m[0] / v.s, v.y0 + m[1] / v.s, m[0], m[1]));
      clearTimeout(wheelT); wheelT = setTimeout(endGesture, 220);
    }, { passive: false });
  }
  filtersEl.addEventListener('click', function (e) {
    var w = e.target.closest('[data-__P__wm-whose]'), sel;
    if (!w) return;
    whose = w.getAttribute('data-__P__wm-whose'); sel = '[data-__P__wm-whose="' + whose + '"]';
    renderFilters(); renderList(true); own = null; fitMap(true);
    var b = filtersEl.querySelector(sel); if (b) b.focus({ preventScroll: true });
  });

  /* ---------- Redraw for the team picked ---------- */
  var shown;   // the team the list was last drawn for (null: none; undefined: not drawn yet)
  function render(animate) {
    var cur = key(), changed = shown !== cur;
    // A new team starts on its own matches when it has some in NSW
    if (changed) whose = nswAll(picks()).length ? 'team' : 'all';
    shown = cur;
    renderIntro(); renderFilters(); renderList(animate && changed);
    // The map fits after the list has taken its place: the pins that stay lit are the ones in it
    if (changed) own = null;
    fitMap(animate && changed);
  }
  buildMap();
  render(false);
  phone.addEventListener('tp:state', function () {
    if (key() !== shown) render(true);
    addons.forEach(function (x) { if (x.state) x.state(); });
  });
  // Measured only once the page is showing (hidden, every width reads as zero)
  phone.addEventListener('tp:view', function () { requestAnimationFrame(function () { fitMap(false); bleed(); markDot(); }); });
  window.addEventListener('resize', function () { fitMap(false); bleed(); });
  requestAnimationFrame(function () { fitMap(false); });
  window.__G__Matches = { render: render, fit: function () { fitMap(false); }, team: function () { return shown; }, full: function (on) { if (on === undefined) return full; setFull(!!on); } };
})();
