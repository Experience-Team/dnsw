/* Version 1, Phase 2 (29 Nov 2026): Home is the same single page that rewrites itself around the team the person picks as Version 2's Phase 1
   (v2/v2-phase1.js, of which this is Version 1's own copy), with the planner kept: the Plan tab and its questions are unchanged, and a
   followed team leads into them with Plan around your matches. Order: hero, Read before you go, Pick a team, the map and match list, Drop goal,
   Make more of match day, Go beyond the match, FAQs, Share, updates. This file draws and runs Pick a team, the map (Version 1's drawn base
   map, v1/v1-basemap.js) and match list, the venue precincts, the regions and the Share card.
   - The team followed is the first of the picker's picks (window.tpPicker.state.picked). Picking on Home changes that one and leaves any other
     teams picked in the planner where they are; Version 1's planner takes several.
   - No team: every section still works and shows everything (all 17 NSW matches, every precinct, every region).
   - A saved pick, or a shared link with ?team=France, lands already personalised.
   - Picking or changing a team animates the change; with reduced motion it switches at once.
   Data: the NSW matches are Version 1's own fixtures (v1/concepts-fixtures.js). */
(function () {
  'use strict';
  var tp = window.tpPicker, phone = document.getElementById('tp-phone');
  if (!tp || !phone) return;
  var FX = window.cnFixtures || [], GEO = window.cnGeo, VC = window.cnVenueCity || {}, HL = window.cnHostHighlights || {}, TRIPS = window.cnTrips || [];
  var DEST = window.cnDestinations || [];
  var esc = tp.esc, state = tp.state, reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(id) { return document.getElementById(id); }
  var TICKETS = 'https://rwc2027.rugbyworldcup.com/';
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';

  /* ---------- Data ---------- */
  var NSW = FX.filter(function (f) { return !f.a; });
  function cityOf(f) { return f.a || VC[f.v] || ''; }
  function isPool(f) { return /^Pool /.test(f.s); }
  function sidesOf(f) { return f.t && isPool(f) ? f.t.split(' v ') : []; }
  var NAMES = Object.keys(tp.teams).sort();
  function current() { var p = (state.picked || []).filter(function (n) { return tp.teams[n]; }); return p[0] || null; }
  function matchesOf(n) { return FX.filter(function (f) { return sidesOf(f).indexOf(n) > -1; }); }
  function nswOf(n) { return matchesOf(n).filter(function (f) { return !f.a; }); }
  function interOf(n) { return matchesOf(n).filter(function (f) { return f.a; }); }
  function kick(f) { return f.k ? f.k + ' Sydney time' : 'Kick-off to be confirmed'; }
  /* Home follows one team: the first pick. Changing it unpicks the one followed and picks the new one first; teams the planner holds are kept */
  function setTeam(n) {
    var cur = current();
    if (cur && cur !== n) tp.pickTeam(cur);
    if (n && state.picked.indexOf(n) < 0) tp.pickTeam(n);
    if (n) { var i = state.picked.indexOf(n); if (i > 0) { state.picked.splice(i, 1); state.picked.unshift(n); tp.save(); } }
  }
  function flag(n) { return tp.flag ? tp.flag(n) : ''; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  /* ---------- Motion helpers ---------- */
  function fade(el, opts) {
    if (!el || reduce.matches || !el.animate) return;
    opts = opts || {};
    el.animate([{ opacity: 0, transform: 'translateY(' + (opts.y == null ? 10 : opts.y) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: opts.ms || 380, delay: opts.delay || 0, easing: EASE, fill: 'backwards' });
  }
  function stagger(list, step, cap) {
    list.forEach(function (el, i) { fade(el, { y: 8, ms: 320, delay: Math.min(i * step, cap) }); });
  }

  /* ---------- Hero: the match count ---------- */
  (function () {
    var el = $('v1-p-nsw'); if (!el) return;
    var cities = {}; NSW.forEach(function (f) { cities[cityOf(f)] = (cities[cityOf(f)] || 0) + 1; });
    el.textContent = plural(NSW.length, 'match', 'matches') + ' in NSW, in Sydney and Newcastle';
  })();

  /* ---------- 3. Pick a team ---------- */
  var pick = $('v1-p-pick'), teamTitle = $('v1-p-team-title'), teamIntro = $('v1-p-team-intro');
  var changing = false, shown = undefined;   // shown: the team the sections were last drawn for (null: none)
  function matchRow(f, withCity) {
    var later = !isPool(f);
    var teams = later ? 'Teams to be decided' : f.t;
    return '<li class="v1-m"><span class="v1-m-d">' + esc(f.d) + '</span>' +
      '<span class="v1-m-t">' + esc(teams) + (later ? '<span class="v1-m-s">' + esc(f.s) + '</span>' : '') + '</span>' +
      '<span class="v1-m-w">' + esc(f.v) + ', ' + esc(cityOf(f)) + '</span>' +
      '<span class="v1-m-k provenance-gap">' + esc(kick(f)) + '</span></li>';
  }
  function plainRow(f) {
    var teams = isPool(f) ? f.t : 'Teams to be decided';
    var where = f.a ? f.v + ', ' + f.a : f.v + ', ' + cityOf(f);
    return '<li class="v1-p-pm"><span class="v1-p-pm-d">' + esc(f.d) + '</span> <span class="v1-p-pm-t">' + esc(teams) + '</span> <span class="v1-p-pm-w">' + esc(where) + ', ' + esc(kick(f)) + '</span></li>';
  }
  function gridHTML(cur) {
    return '<ul class="v1-p-grid" aria-label="Teams">' + NAMES.map(function (n) {
      var t = tp.teams[n], nsw = t.nsw > 0, on = n === cur;
      return '<li><button type="button" class="v1-p-t' + (on ? ' is-on' : '') + '" data-v1-team="' + esc(n) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="v1-p-t-f" aria-hidden="true">' + flag(n) + '</span>' +
        '<span class="v1-p-t-n">' + esc(n) + '</span>' +
        (nsw ? '<span class="v1-p-t-nsw" aria-hidden="true">NSW</span><span class="visually-hidden">, plays in NSW</span>' : '') +
        '</button></li>';
    }).join('') + '</ul>';
  }
  function followHTML(n) {
    var nsw = nswOf(n), inter = interOf(n), h = '';
    h += '<div class="v1-p-follow"><p class="v1-p-who"><span class="v1-p-who-f" aria-hidden="true">' + flag(n) + '</span><span class="v1-p-who-n">' + esc(n) + '</span>' +
      '<button type="button" class="tp-link v1-p-change" id="v1-p-change" aria-describedby="v1-p-team-title">Change</button></p>';
    if (nsw.length) {
      h += '<h4 class="v1-p-h3">In NSW</h4><ol class="v1-p-pms">' + nsw.map(plainRow).join('') + '</ol>';
      if (inter.length) h += '<h4 class="v1-p-h3">Interstate</h4><ol class="v1-p-pms">' + inter.map(plainRow).join('') + '</ol>';
    } else {
      h += '<p class="v1-p-inter"><strong>' + esc(n) + ' play interstate.</strong> Watch with other fans in NSW.</p>' +
        '<ol class="v1-p-pms">' + inter.map(plainRow).join('') + '</ol>' +
        '<p class="v1-p-faqlink"><a class="tp-link" href="#tp-home-faq-title" data-v1-p-faq="fan">See the fan festivals FAQ</a></p>';
    }
    // The planner is kept (Phase 2): a followed team leads into its questions, which the label says
    h += '<p class="v1-p-plan"><button type="button" class="tp-home-cta" data-v1-plan="1">Plan around your matches<svg class="tp-home-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button></p>';
    return h + '</div>';
  }
  function renderTeam(animate) {
    var cur = current();
    if (cur && !changing) {
      teamTitle.textContent = 'You’re following ' + cur;
      teamIntro.hidden = true;
      pick.innerHTML = followHTML(cur);
    } else {
      teamTitle.textContent = 'Pick a team';
      teamIntro.hidden = false;
      var extra = cur ? '<p class="v1-p-changing"><button type="button" class="tp-link" data-v1-keep="1">Keep following ' + esc(cur) + '</button><span aria-hidden="true"> · </span><button type="button" class="tp-link" data-v1-clear="1">Follow no team</button></p>' : '';
      pick.innerHTML = gridHTML(cur) + extra;
    }
    if (animate) fade(pick, { y: 12, ms: 420 });
  }
  pick.addEventListener('click', function (e) {
    var t = e.target.closest('[data-v1-team]');
    if (t) {
      var n = t.getAttribute('data-v1-team'), was = current();
      changing = false;
      if (n === was) { renderTeam(true); focusTitle(); return; }
      setTeam(n);                       // the picker's state event redraws every section
      return;
    }
    if (e.target.closest('#v1-p-change')) { changing = true; renderTeam(true); var on = pick.querySelector('.v1-p-t.is-on') || pick.querySelector('.v1-p-t'); if (on) on.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-v1-keep]')) { changing = false; renderTeam(true); var ch = $('v1-p-change'); if (ch) ch.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-v1-clear]')) { changing = false; setTeam(null); if (current() === null && shown === null) renderAll(true); return; }
    if (e.target.closest('[data-v1-plan]')) { var go = $('tp-home-go'); if (go) go.click(); return; }
    var fq = e.target.closest('[data-v1-p-faq]');
    if (fq) { e.preventDefault(); openFaq('fan'); }
  });
  function focusTitle() { teamTitle.focus({ preventScroll: true }); }
  /* The fan festivals FAQ opens where it is, and the page goes to it (the link says it will) */
  function openFaq(which) {
    var faq = $('tp-faq'), item = null;
    if (faq) [].slice.call(faq.querySelectorAll('details, .tp-faq-i, [data-faq]')).forEach(function (d) { if (!item && /fan festival/i.test(d.textContent.slice(0, 140))) item = d; });
    if (item && item.tagName === 'DETAILS') item.open = true;
    else if (item) { var b = item.querySelector('button'); if (b && b.getAttribute('aria-expanded') === 'false') b.click(); }
    var sec = $('tp-home-faq'); if (tp.goTo) tp.goTo(sec); else sec.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
    var t = $('tp-home-faq-title'); if (t) t.focus({ preventScroll: true });
  }

  /* ---------- 4. The map and the match list ---------- */
  var mapEl = $('v1-p-map'), filtersEl = $('v1-p-filters'), listEl = $('v1-p-list'), countEl = $('v1-p-count'), matchesIntro = $('v1-p-matches-intro');
  var filter = 'all', venueFilter = null, lastS = 1;
  var SHORT = { 'Stadium Australia': 'Olympic Park', 'Sydney Football Stadium': 'Moore Park', 'Newcastle Stadium': 'Newcastle' };
  var VENUES = ['Sydney Football Stadium', 'Stadium Australia', 'Newcastle Stadium'];
  var BM = window.v1BaseMap || { land: '', lakes: '', names: [] };
  BM.bounds = BM.bounds || { lon0: 149.041, lon1: 154.495, lat0: -34.507, lat1: -32.196 };   // the map's own 2000 x 1000 space
  var IW = 2000, IH = 1000;   // the base map's own space (v1/v1-basemap.js, Version 1's drawn map)
  var mapImg = null, namesEl = null, pinEls = {}, lastView = null, nameTimer = 0;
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
      return '<button type="button" class="v1-p-chip" data-v1-filter="' + c[0] + '" aria-pressed="' + (c[0] === filter ? 'true' : 'false') + '">' + esc(c[1]) + '</button>';
    }).join('') + (venueFilter ? '<button type="button" class="v1-p-chip is-venue" data-v1-filter="venue" aria-label="Show every stadium again">' + esc(SHORT[venueFilter]) + '<span aria-hidden="true"> ×</span></button>' : '');
  }
  function renderList(animate) {
    var vs = visible(), cur = current(), note = '';
    if (cur && !nswOf(cur).length) note = esc(cur) + ' have no matches in NSW, so every NSW match is shown. ';
    countEl.innerHTML = note + 'Showing ' + vs.length + ' of ' + NSW.length + ' matches in NSW.';
    listEl.innerHTML = vs.map(function (f) { return matchRow(f).replace(/<\/li>$/, '<a class="v1-m-tix tp-link" href="' + TICKETS + '" target="_blank" rel="noopener">Tickets on the official site<span class="visually-hidden"> (opens in a new tab)</span></a></li>'); }).join('') ||
      '<li class="v1-m-none">No matches for this filter.</li>';
    if (animate) stagger([].slice.call(listEl.children), 28, 220);
  }
  function renderIntro() {
    var cur = current();
    matchesIntro.textContent = cur && nswOf(cur).length ? esc2(cur) + ' in NSW: ' + plural(nswOf(cur).length, 'match', 'matches') + '. Pins show where.' : 'Two host cities, three stadiums. Pins show where the matches are.';
    function esc2(x) { return x; }
  }
  /* The map: the planner's illustration (assets/images/map), cropped to fit the pins on show. Pins are one per stadium with a count
     of the matches in the list; the labels sit on the side with room, and stay inside the map */
  function buildMap() {
    if (!mapEl || !GEO) return;
    mapEl.innerHTML = '<div class="v1-p-map-in"><svg class="v1-p-map-img" viewBox="0 0 ' + IW + ' ' + IH + '" width="' + IW + '" height="' + IH + '" aria-hidden="true" focusable="false"><path class="v1-p-land" d="' + BM.land + '"/><path class="v1-p-lake" d="' + BM.lakes + '"/></svg></div><div class="v1-p-names" aria-hidden="true"></div><div class="v1-p-pins"></div>';
    mapImg = mapEl.querySelector('.v1-p-map-img'); namesEl = mapEl.querySelector('.v1-p-names');
    var pins = mapEl.querySelector('.v1-p-pins');
    VENUES.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'v1-p-pin'; b.setAttribute('data-v1-venue', v);
      b.innerHTML = '<span class="v1-p-pin-i" aria-hidden="true"></span><span class="v1-p-pin-l"><span class="v1-p-pin-n">' + esc(SHORT[v]) + '</span><span class="v1-p-pin-c"></span></span>';
      pins.appendChild(b); pinEls[v] = b;
    });
    mapEl.addEventListener('click', function (e) {
      var p = e.target.closest('[data-v1-venue]'); if (!p) return;
      var v = p.getAttribute('data-v1-venue'); venueFilter = venueFilter === v ? null : v;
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
    lastS = s;
    VENUES.forEach(function (v) {
      var b = pinEls[v], p = px(GEO.venues[v]), n = counts[v] || 0;
      b.style.left = ((p[0] - x0) / vw * 100).toFixed(2) + '%'; b.style.top = ((p[1] - y0) / vh * 100).toFixed(2) + '%';
      b.classList.toggle('is-off', !n); b.classList.toggle('is-on', venueFilter === v);
      b.setAttribute('aria-pressed', venueFilter === v ? 'true' : 'false');
      b.querySelector('.v1-p-pin-c').textContent = n ? ' ' + n : '';
      b.setAttribute('aria-label', SHORT[v] + ', ' + plural(n, 'match', 'matches') + (venueFilter === v ? '. Showing only this stadium' : '. Show only this stadium'));
      b.tabIndex = n ? 0 : -1;
      if (n) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true');
    });
    placeLabels(on);
    lastView = { x0: x0, y0: y0, vw: vw, vh: vh, s: s };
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
      var l = p.b.querySelector('.v1-p-pin-l').getBoundingClientRect();
      if (l.left < box.left + 2 || l.right > box.right - 2) { p.b.classList.remove('is-l', 'is-r'); p.b.classList.add(p.side === 'l' ? 'is-r' : 'is-l'); }
    });
  }
  /* The base map's own names, quiet and never tappable: only those the zoom allows, dropped wherever a pin, its label or another name already is.
     Placed once the pins have settled (they glide), so what is measured is where things are */
  function placeNames(still) {
    if (!namesEl || !lastView) return;
    clearTimeout(nameTimer);
    namesEl.classList.add('is-out');
    nameTimer = setTimeout(draw, still ? 0 : 860);
    function draw() {
      var v = lastView, s = v.s, W = mapEl.clientWidth, H = mapEl.clientHeight, box = mapEl.getBoundingClientRect(), placed = [];
      [].slice.call(mapEl.querySelectorAll('.v1-p-pin:not(.is-off)')).forEach(function (p) {
        [p.querySelector('.v1-p-pin-i'), p.querySelector('.v1-p-pin-l')].forEach(function (el) { var r = el.getBoundingClientRect(); placed.push([r.left - 6, r.top - 4, r.right + 6, r.bottom + 4]); });
      });
      var said = {}; VENUES.forEach(function (v2) { said[SHORT[v2].toLowerCase()] = 1; });
      var out = '';
      BM.names.slice().sort(function (a, b) { return (a[5] === 'c' ? 0 : 1) - (b[5] === 'c' ? 0 : 1); }).forEach(function (n) {
        if (s < n[3] || s >= n[4] || said[n[0].toLowerCase()]) return;
        var left = (n[1] - v.x0) * s, top = (n[2] - v.y0) * s;
        if (left < 8 || top < 8 || left > W - 8 || top > H - 8) return;
        var el = document.createElement('span'); el.className = 'v1-p-nm is-' + n[5]; el.textContent = n[0]; el.style.left = left + 'px'; el.style.top = top + 'px'; namesEl.appendChild(el);
        var r = el.getBoundingClientRect(), q = [r.left - 3, r.top - 2, r.right + 3, r.bottom + 2];
        var inside = r.left >= box.left + 4 && r.right <= box.right - 4 && r.top >= box.top + 2 && r.bottom <= box.bottom - 2;
        var hit = placed.some(function (o) { return q[0] < o[2] && o[0] < q[2] && q[1] < o[3] && o[1] < q[3]; });
        if (!inside || hit) el.remove(); else placed.push(q);
      });
      namesEl.classList.remove('is-out');
    }
    namesEl.textContent = '';
  }
  filtersEl.addEventListener('click', function (e) {
    var c = e.target.closest('[data-v1-filter]'); if (!c) return;
    var f = c.getAttribute('data-v1-filter');
    if (f === 'venue') venueFilter = null; else filter = f;
    renderFilters(); renderList(true); fitMap(true);
    var again = filtersEl.querySelector('[data-v1-filter="' + (f === 'venue' ? filter : f) + '"]'); if (again) again.focus({ preventScroll: true });
  });

  /* ---------- 6. Make more of match day: the venue precincts ---------- */
  var VEN = [
    { v: 'Sydney Football Stadium', name: 'Moore Park', city: 'Sydney', line: 'The Sydney Football Stadium, with the cricket ground, the parklands and the Entertainment Quarter beside it.', link: null },
    { v: 'Stadium Australia', name: 'Sydney Olympic Park', city: 'Sydney', line: 'Stadium Australia and the Olympic precinct: pools, a surf park and 35 km of paths.', link: ['https://www.sydney.com/destinations/sydney/sydney-west/sydney-olympic-park', 'sydney.com'] },
    { v: 'Newcastle Stadium', name: 'Newcastle', city: 'Newcastle', line: 'Newcastle Stadium at Broadmeadow, a short trip from the harbour, the baths and the beaches.', link: ['https://www.visitnsw.com/destinations/north-coast/newcastle-area', 'visitnsw.com'] }
  ];
  var venuesEl = $('v1-p-venues-list'), venuesIntro = $('v1-p-venues-intro');
  function venueHTML(x, cur) {
    var mine = cur ? nswOf(cur).filter(function (f) { return f.v === x.v; }) : [], hl = (HL[x.v] || []).slice(0, 3);
    return '<li class="v1-p-venue' + (mine.length ? ' is-yours' : '') + '" data-v1-ven="' + esc(x.v) + '">' +
      '<h4 class="v1-p-venue-t">' + esc(x.name) + '</h4><p class="v1-p-venue-s">' + esc(x.v) + ', ' + esc(x.city) + '</p>' +
      (mine.length ? '<p class="v1-p-venue-y"><strong>' + esc(cur) + ' play here:</strong> ' + mine.map(function (f) { return esc(f.d); }).join(', ') + '</p>' : '') +
      '<p class="v1-p-venue-l">' + esc(x.line) + '</p>' +
      (hl.length ? '<ul class="v1-p-venue-h">' + hl.map(function (h) { return '<li>' + esc(h.title) + '</li>'; }).join('') + '</ul>' : '') +
      (x.link ? '<a class="tp-link tp-out" href="' + x.link[0] + '" target="_blank" rel="noopener">More about ' + esc(x.name) + ' on ' + x.link[1] + '<span class="visually-hidden"> (opens in a new tab)</span></a>'
        : '<p class="tp-home-ph">[Sample: the link to the Moore Park page is to come]</p>') + '</li>';
  }
  function renderVenues(animate) {
    var cur = current(), first = {};
    if (cur) nswOf(cur).forEach(function (f) { if (first[f.v] == null) first[f.v] = FX.indexOf(f); });
    var order = VEN.slice().sort(function (a, b) {
      var ia = first[a.v] == null ? 1e6 : first[a.v], ib = first[b.v] == null ? 1e6 : first[b.v];
      return ia - ib || VEN.indexOf(a) - VEN.indexOf(b);
    });
    var before = {};
    [].slice.call(venuesEl.children).forEach(function (li) { before[li.getAttribute('data-v1-ven')] = li.getBoundingClientRect(); });
    venuesEl.innerHTML = order.map(function (x) { return venueHTML(x, cur); }).join('');
    venuesIntro.textContent = cur && nswOf(cur).length ? 'Where ' + cur + ' play comes first. Each precinct has more to do than the game.' : 'Three precincts host the matches. Each has more to do than the game.';
    if (animate && !reduce.matches) {
      [].slice.call(venuesEl.children).forEach(function (li, i) {
        var b = before[li.getAttribute('data-v1-ven')]; if (!b || !li.animate) { fade(li, { delay: i * 40 }); return; }
        var a = li.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
        if (dx || dy) li.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 520, easing: EASE });
        else fade(li, { y: 6, ms: 320, delay: i * 40 });
      });
    }
  }

  /* ---------- 7. Go beyond the match: regions ---------- */
  var REGIONS = [
    { n: 'Blue Mountains', url: 'https://www.visitnsw.com/destinations/blue-mountains', host: 'visitnsw.com', dest: 'syd-katoomba' },
    { n: 'Hunter Valley', url: 'https://www.visitnsw.com/destinations/hunter/hunter-valley', host: 'visitnsw.com', trip: 'trip-hunter' },
    { n: 'Central Coast', url: 'https://www.visitnsw.com/destinations/central-coast', host: 'visitnsw.com', dest: 'syd-terrigal' },
    { n: 'Port Stephens', url: 'https://www.visitnsw.com/destinations/north-coast/port-stephens-area/nelson-bay', host: 'visitnsw.com', dest: 'ncl-nelson-bay' },
    { n: 'South Coast', url: 'https://www.visitnsw.com/destinations/south-coast/kiama-area/kiama', host: 'visitnsw.com', dest: 'syd-kiama' },
    { n: 'Lake Macquarie', url: 'https://www.visitnsw.com/destinations/north-coast/lake-macquarie-area/warners-bay', host: 'visitnsw.com', dest: 'ncl-warners-bay' },
    // From the FAQ answer on getting to matches (supplied copy): not a gap field
    { n: 'Road trips in NSW', url: 'https://www.visitnsw.com/things-to-do/drives-and-road-trips', host: 'visitnsw.com', real: true, line: 'Turn the journey between Sydney and Newcastle into a road trip, with the Central Coast, Hunter Valley and more to discover along the way.' }
  ];
  /* Each region's line is the first sentence of its destination page's answer (concepts-destinations.js, read 22 Nov: contract section 19, gap
     fields, so marked in pink with Annotations on); the Hunter Valley has no page of its own in that data, so its line is the prototype's own */
  function firstSentence(t) { var m = /^.*?[.!?](\s|$)/.exec(t || ''); return m ? m[0].trim() : (t || ''); }
  (function () {
    var el = $('v1-p-regions'); if (!el) return;
    el.innerHTML = REGIONS.map(function (r) {
      var d = DEST.filter(function (x) { return x.id === r.dest; })[0], t = TRIPS.filter(function (x) { return x.id === r.trip; })[0];
      var line = r.line || (d ? firstSentence(d.summary) : t ? t.summary : '');
      return '<li class="v1-p-region"><h4 class="v1-p-region-t">' + esc(r.n) + '</h4><p class="v1-p-region-l' + (r.real ? '' : ' provenance-gap') + '">' + esc(line) + '</p>' +
        '<a class="tp-link tp-out" href="' + r.url + '" target="_blank" rel="noopener">' + (r.real ? esc(r.n) : esc(r.n) + ' on ' + r.host) + '<span class="visually-hidden"> (opens in a new tab)</span></a></li>';
    }).join('');
  })();

  /* ---------- 9. Share: the team, their next NSW match and the last place Drop goal landed on ---------- */
  var cardEl = $('v1-p-sharecard');
  function last() { try { var r = JSON.parse(localStorage.getItem('dg-last') || 'null'); return r && r.name ? r : null; } catch (e) { return null; } }
  function nextLine(cur) {
    if (!cur) return '';
    var n = nswOf(cur)[0];
    if (n) return 'Next NSW match: ' + n.d + ', ' + n.t + ', ' + n.v + ' (' + kick(n) + ')';
    return cur + ' play interstate. Watch with other fans in NSW.';
  }
  function renderShare() {
    if (!cardEl) return;
    var cur = current(), l = last(), rows = [];
    if (cur) rows.push('<p class="v1-p-sc-t"><span aria-hidden="true">' + flag(cur) + '</span> Following ' + esc(cur) + '</p>', '<p class="v1-p-sc-r">' + esc(nextLine(cur)) + '</p>');
    else rows.push('<p class="v1-p-sc-t">Rugby World Cup 2027 in NSW</p>', '<p class="v1-p-sc-r">' + plural(NSW.length, 'match', 'matches') + ' in Sydney and Newcastle.</p>');
    if (l) rows.push('<p class="v1-p-sc-r">Last place Drop goal landed on: ' + esc(l.name) + '</p>');
    cardEl.innerHTML = rows.join('');
  }
  function shareUrl() {
    var u = new URL(location.href); u.hash = ''; ['team', 'view', 'reset', 'a'].forEach(function (k) { u.searchParams.delete(k); });
    var cur = current(); if (cur) u.searchParams.set('team', cur);
    return u.toString().replace(/=(?=&|$)/g, '');
  }
  function shareText() {
    var cur = current(), l = last(), bits = [cur ? 'I’m following ' + cur + ' at Rugby World Cup 2027 in NSW.' : 'Rugby World Cup 2027 in NSW.'];
    if (cur) bits.push(nextLine(cur) + '.');
    if (l) bits.push('My last Drop goal landed on ' + l.name + '.');
    return bits.join(' ');
  }
  window.v1P = { shareUrl: shareUrl, shareText: shareText, team: current, setTeam: setTeam };
  window.addEventListener('storage', function (e) { if (!e.key || /dg-last/.test(e.key)) renderShare(); });

  /* Drop goal's how-to-play picture is its own small page; a new kit means loading it again. That waits while the game is open over the page
     (the game opens, and closes, without anything else moving) and happens as it closes */
  var demoWant = null;
  function demoFor(team) {
    demoWant = team;
    var layer = $('sb-play');
    if (layer && !layer.hidden) return;
    var demo = $('sb-demo-frame'); if (!demo || !demoWant) return;
    try { var du = new URL(demo.src, location.href); if (du.searchParams.get('team') !== demoWant) { du.searchParams.set('team', demoWant); demo.src = du.toString(); } } catch (e) {}
    demoWant = null;
  }
  (function () {
    var layer = $('sb-play'); if (!layer || !window.MutationObserver) return;
    new MutationObserver(function () { if (layer.hidden && demoWant) demoFor(demoWant); }).observe(layer, { attributes: true, attributeFilter: ['hidden'] });
  })();

  /* ---------- One pass: every section for the team now picked ---------- */
  function renderAll(animate) {
    var cur = current(), was = shown, changed = was !== cur;
    shown = cur;
    if (changed) { filter = cur && nswOf(cur).length ? 'team' : 'all'; venueFilter = null; if (!cur) changing = false; }
    renderTeam(animate && changed);
    renderIntro(); renderFilters(); renderList(animate && changed);
    renderVenues(animate && changed);
    renderShare();
    // Drop goal's how-to-play picture wears the team now picked (Australia, the host, before anyone has)
    if (changed) demoFor(cur || 'Australia');
    // The map fits after the list has taken its place: the pins that stay lit are the ones in it
    fitMap(animate && changed);
    if (animate && changed) { fade($('v1-p-quiet'), { y: 4, ms: 300 }); }
    if (window.v1Notes) window.v1Notes();
  }
  phone.addEventListener('tp:state', function () { var cur = current(); if (cur !== shown) renderAll(true); else renderShare(); });
  buildMap();

  /* A shared link with ?team=France lands already personalised (a saved pick too: the picker restored it before this ran) */
  (function () {
    var m = /[?&]team=([^&#]+)/.exec(location.search);
    if (m) {
      var n = decodeURIComponent(m[1].replace(/\+/g, ' ')).split(',')[0];
      var hit = NAMES.filter(function (x) { return x.toLowerCase() === n.toLowerCase(); })[0];
      if (hit && current() !== hit) setTeam(hit);
    }
  })();
  renderAll(false);
  // Measured only once the page is showing (hidden, every width reads as zero)
  phone.addEventListener('tp:view', function () { requestAnimationFrame(function () { fitMap(false); }); });
  window.addEventListener('resize', function () { fitMap(false); });
  requestAnimationFrame(function () { fitMap(false); });
})();
