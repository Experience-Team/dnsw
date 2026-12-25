/* THE YOUR PLAN SHEET (28 Nov 2026; the calendar replaced the ribbon of days on 9 Dec 2026, asked for after testing: the
   ribbon's zoom jumped between ten days and the whole tournament, and nobody could see their trip at once). Top to bottom:
   - Calendar, List or Map, one at a time (9 Dec 2026, asked for: the sheet is about the calendar and sharing; Map 13 Dec 2026);
   - the calendar of the trip's days, the same one Choose a day uses for an idea (v1-third-half.js, pmPick): the days in weeks,
     each with small pictures of what is on it (a match's flags, a planned thing's photo). Tap a day and its sheet opens over the plan (The day's sheet, below);
   - or the list: one row for every day of the trip: the date, what is on, the time, how far from where they stay, and for an
     added thing Change day and Remove; each open morning, afternoon or whole day has Show more ideas.
   The trip's opening sentences (v1-trip-lines.js) sit above the calendar in a quiet 16px, with the same controls as on the page.
   Nothing here invents data. Distances are straight lines from the places they say they stay, and travel and fan zone
   details are the prototype's examples, so each is marked in pink with Annotations on. */
(function () {
  // One name per venue (3 Dec 2026): the name shown is cnVenueName in concepts-fixtures.js; the fixture's own name stays the key.
  function VN(v) { return window.cnVenue ? window.cnVenue(v) : v; }
  var TBC = (window.TP_WORDS || {}).timeTbc || 'Time to be confirmed';
  var root = document.getElementById('tp-dc'), tp = window.tpPicker, K = tp && tp.narKit, L = window.tpTripLines;
  if (!root || !tp || !K || !L) return;
  var state = tp.state, esc = tp.esc, GAP = K.gap, G = window.cnGeo;
  var panel = document.getElementById('tp-tl-panel'), foot = document.getElementById('tp-tl-foot');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = { 8: 'Sep', 9: 'Oct', 10: 'Nov' }, MONTH = { 8: 'September', 9: 'October', 10: 'November' }, WDN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  var NDAYS = 44;
  var flashIds = [];
  function dateOf(d) { return new Date(Date.UTC(2027, 9, 1 + d)); }
  function dayLabel(d) { var x = dateOf(d); return WD[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth()]; }
  // A match's name: the teams, or for a later round the round's own name, whoever could play in it (9 Dec 2026, from testing: a
  // picked "Round of 16 (match 1)" showed here as "2nd Pool C v 2nd Pool F", which read as a different game)
  function mName(f) { return K.matchName(f); }
  function koSub(f) { return K.isKo(f) ? K.koLine(f) : ''; }
  function flags(f) { var t = f.t ? f.t.split(' v ') : []; return t.length === 2 ? [tp.flag(t[0]), tp.flag(t[1])] : []; }
  var PD = window.exPlanDay;   // one day of the plan, drawn from data: a copy of masters/plan-day (10 Dec 2026)
  // A day they travel interstate for a match they picked on the Your matches question (9 Dec 2026): that match, else null
  function goneTo(day) { return day.ms.filter(function (m) { return m.f.a && K.hasTicket && K.hasTicket(m); })[0] || null; }
  function awayCities(day) {
    if (!day.ms.length || day.ms.some(function (m) { return !m.f.a; }) || goneTo(day)) return null; // at the match interstate: nothing to watch in NSW
    var c = []; day.ms.forEach(function (m) { if (c.indexOf(m.f.a) < 0) c.push(m.f.a); });
    return c;
  }
  function itemDay(it) { try { return it.day ? tp.dayOf(it.day) : null; } catch (e) { return null; } }
  /* Days they are away (9 Dec 2026, asked for): a day with nothing on it can be marked away, quietly, in its sheet. It then
     takes no ideas (v1-third-half.js, stayGrid) and says Away. Left unmarked, an empty day is only not planned yet. Kept on
     this device with the plan. */
  try { if (/[?&]reset\b/.test(location.search)) localStorage.removeItem('tp-away-v1'); } catch (e) {} // ?reset clears them with the plan
  var away = (function () { try { var a = JSON.parse(localStorage.getItem('tp-away-v1') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'number'; }) : []; } catch (e) { return []; } })();
  document.addEventListener('tp:resetplan', function () {
    away = [];
    try { localStorage.removeItem('tp-away-v1'); } catch (e) {}
  }, true);
  function isAway(d) { return away.indexOf(d) > -1; }
  function setAway(days, on) {
    away = away.filter(function (d) { return days.indexOf(d) < 0; }); if (on) away = away.concat(days);
    try { localStorage.setItem('tp-away-v1', JSON.stringify(away)); } catch (e) {}
  }
  tp.awayDay = isAway;

  /* ---------- The days and what is on them ---------- */
  function model() {
    var trip = state.trip, range = trip && trip.from && trip.to ? { a: tp.isoDay(trip.from), z: tp.isoDay(trip.to) } : null;
    var own = tp.own(), ms = own ? tp.followedMatches() : []; // a followed team's matches stay, ticked or not (check 14)
    var extra = own ? tp.allMatches().filter(function (m) { return m.vis && !m.on; }) : [];
    var items = state.added.filter(function (it) { return tp.inTrip(it) && it.kind !== 'match' && !it.unplaced && itemDay(it) !== null; });
    var set = {};
    if (range) for (var d = range.a; d <= range.z; d++) set[d] = true;
    else ms.forEach(function (m) { set[m.day] = true; });
    items.forEach(function (it) { set[itemDay(it)] = true; }); // anything added outside your days still gets its day
    var days = Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
    var free = {}; (tp.freeDays ? tp.freeDays() : []).forEach(function (x) { free[x.d] = x; });
    var koAll = range && tp.koOnDays ? tp.koOnDays() : [];
    var out = days.map(function (d) {
      var dm = ms.filter(function (m) { return m.day === d; }), dx = range ? extra.filter(function (m) { return m.day === d; }) : [];
      var its = items.filter(function (it) { return itemDay(it) === d; });
      var nights = items.filter(function (it) { var s = itemDay(it); return it.kind === 'trip' && it.nights > 0 && d > s && d <= s + it.nights; }).map(function (it) { return { it: it, n: d - itemDay(it) + 1 }; });
      var kos = koAll.filter(function (m) { return m.day === d; });
      // A two-day idea's second day (14 Dec 2026, round 2 testing: it showed on its first day only): drawn there too
      var also = items.filter(function (it) { return it.kind !== 'trip' && itemDay(it) !== d && (it.slots || []).some(function (q) { return q.d === d; }); });
      var kinds = [];
      if (range && range.a !== range.z && d === range.a) kinds.push('Arrival day');
      if (dm.length) kinds.push(dm.some(function (m) { return !m.f.a && tp.goingTo(m); }) ? 'Match day' : dm.some(function (m) { return K.hasTicket && K.hasTicket(m); }) ? 'Away day' : 'Watch day'); // interstate only: a free day in NSW, the match to watch (30 Nov 2026)
      if (range && range.a !== range.z && d === range.z) kinds.push('Last day');
      if (kos.length && !dm.length) kinds.push('Later round');
      // A day with nothing on it has no kind: its blocks say Nothing planned yet (9 Dec 2026, from testing: FREE DAY read as
      // costs nothing, and still headed days that held a trip)
      var has = !!(dm.length || its.length || nights.length || dx.length || kos.length || also.length);
      if (!has && isAway(d)) kinds.push('Away');
      return { d: d, ms: dm, kos: kos, extra: dx, its: its, nights: nights, also: also, kinds: kinds, has: has, away: !has && isAway(d), inTrip: !range || (d >= range.a && d <= range.z) };
    });
    var nsw = 0, planned = 0, spare = 0;
    out.forEach(function (x) { if (!x.inTrip) return; nsw += x.ms.filter(function (m) { return !m.f.a && tp.goingTo(m); }).length; planned += x.its.length; if (!x.has) spare++; });
    return { range: range, own: own, days: out, n: days.length, byD: out.reduce(function (o, x) { o[x.d] = x; return o; }, {}), count: { matches: nsw, planned: planned, free: spare } };
  }

  /* ---------- What a day holds, for a cell, a row and the day's card ---------- */
  function thingsOf(day) {
    var out = [];
    /* On a day with a match they are going to and one of their team's they are not (10 Dec 2026, asked for: the two read as
       equals, a clash nobody had made): the one they are at comes first under You're going, the other after it, quieter,
       under Not going. A day with only one kind needs no labels. */
    var go = day.ms.filter(function (m) { return tp.goingTo(m); }), mix = go.length > 0 && go.length < day.ms.length;
    go.concat(day.ms.filter(function (m) { return go.indexOf(m) < 0; })).forEach(function (m) {
      out.push({ k: m.f.a ? (K.hasTicket && K.hasTicket(m) ? 'gone' : 'away') : go.indexOf(m) > -1 ? 'nsw' : 'watch', f: m.f, name: mName(m.f), time: m.f.k || '', go: mix ? (go.indexOf(m) > -1 ? 'yes' : 'no') : '', g: go.indexOf(m) > -1 });
    });
    (day.kos || []).forEach(function (m) { out.push({ k: 'tbd', f: m.f, name: K.koName(m.f), time: m.f.k || '' }); });
    day.extra.forEach(function (m) { out.push({ k: 'watch', f: m.f, name: mName(m.f), time: m.f.k || '', go: go.length && tp.matchTaken && tp.matchTaken(m.key) ? 'no' : '' }); });
    // A match of theirs in NSW they took off, on a day they are at another: still on the day, as Not going (10 Dec 2026). On a
    // day away interstate it is not theirs to watch in NSW either, so it is only named
    if (go.length && tp.matchTaken) {
      var far = go.some(function (m) { return !!m.f.a; });
      out.forEach(function (x) { if (x.go === 'no') x.far = far; });
      tp.allMatches().forEach(function (m) {
        if (m.day !== day.d || !m.f.t || !tp.matchTaken(m.key) || day.ms.indexOf(m) > -1 || day.extra.indexOf(m) > -1) return;
        if (tp.stepMatches().indexOf(m) < 0) return;
        out.push({ k: 'watch', f: m.f, key: m.key, name: mName(m.f), time: m.f.k || '', go: 'no', far: far });
      });
    }
    if (out.some(function (x) { return x.go === 'no'; })) out.forEach(function (x) { if (x.g) x.go = 'yes'; });
    day.its.forEach(function (it) { out.push({ k: 'item', it: it, name: it.title, time: '' }); });
    day.nights.forEach(function (x) { out.push({ k: 'night', it: x.it, name: x.it.title + ', night ' + x.n, time: '' }); });
    return out;
  }
  /* Said once (9 Dec 2026, asked for: a planned idea showed as a row and again in its All day block, its travel time three
     times). Anything the day's morning, afternoon or All day blocks already hold is left out of the list above them. */
  function notInBlocks(ids) { return function (x) { return !(x.it && (x.it.slots || ids.indexOf(x.it.id) > -1)); }; }
  /* How far from where they stay: a straight line from the place nearer to it (the prototype's coordinates), marked in pink */
  function distData(ll, d) {
    if (!ll || !G || !K.placesOf().length) return null;
    var s = K.ttStay(ll, d); if (!s || !s.label) return null;
    return { gap: s.label, from: s.stay };
  }
  function itemTime(it, day) {
    var time = '';
    if (it.kind === 'product') time = tp.itemHours ? tp.itemHours(it) : '';
    if (it.kind === 'screening') {
      var sm = day.ms.concat(day.extra).filter(function (m) { return it.matchName && it.matchName.indexOf(m.f.t || m.f.s) > -1; })[0];
      if (sm && sm.f.k) time = 'Shows the ' + sm.f.k + ' kick-off';
    }
    if (it.kind === 'trip' && it.nights > 0) time = it.nights + (it.nights === 1 ? ' night' : ' nights') + ', to ' + dayLabel(itemDay(it) + it.nights);
    return time;
  }
  /* One thing on a day, as data for the day component (masters/plan-day): its name opens its details, drilling down in the
     day's sheet and as a sheet over the plan in the list */
  function thingData(x, day, sheet) {
    if (x.k === 'night') return { k: 'night', name: x.name, img: tp.imgSlug(x.it.title), sub: x.it.kindLabel || 'Longer trip' };
    if (x.it) {
      var it = x.it, cl = tp.tlClash ? tp.tlClash(it.id) : null, clash = '';
      if (cl) {
        var who = cl.filter(function (c) { return !c.closed; }), shut = cl.some(function (c) { return c.closed; });
        clash = (who.length ? 'Clashes with ' + tp.list(who.map(function (c) { return c.name + ', ' + c.day; })) + '. ' : '') + (shut ? 'It is closed that day (opening hours). ' : '') + 'Nothing has been moved.';
      }
      return { k: 'item', id: it.id, name: it.title, img: tp.imgSlug(it.title), open: sheet ? ['data-open', 'item:' + it.id] : ['data-dc-open', it.id],
        sub: (it.kindLabel || 'Added') + (tp.itemPlace(it) ? ' · ' + tp.itemPlace(it) : ''), time: itemTime(it, day),
        dist: it.slots || it.idea ? null : distData(tp.itemLL ? tp.itemLL(it) : null, day.d),   // an idea's place line already gives its travel time
        clash: clash, flash: flashIds.indexOf(it.id) > -1,
        move: { can: it.kind !== 'screening' && !(tp.evFixed && tp.evFixed(it)) }, card: !!sheet };   // Change day opens the move:<id> calendar (v1-third-half.js, 11 Dec 2026), not for an event on one day only (18 Dec 2026); in the sheet, a card with the ideas' menu
    }
    var f = x.f, when = f.k ? tp.kickAt(f) : TBC;
    // A later round they have not picked: its name, who could be in it, when and where. No Add here: going is changed in one
    // place, Your matches, and the row offers where to watch it (9 Dec 2026, from testing)
    var km = /^(\d+):(\d+)(am|pm)$/.exec(f.k || ''), kmin = km ? ((+km[1] % 12) + (km[3] === 'pm' ? 12 : 0)) * 60 + +km[2] : null;
    var part = kmin === null ? '' : kmin >= 1080 ? 'Night' : kmin >= 720 ? 'Daytime' : 'Morning';   // the part of the day it kicks off in
    if (x.k === 'tbd') return { k: 'tbd', name: x.name, ko: koSub(f), when: when, where: VN(f.v) + ', ' + f.p, dist: distData(tp.venueLL(f.v), day.d), part: part };
    var mt = (day.ms.concat(day.extra)).filter(function (q) { return q.f === f; })[0], key = mt ? mt.key : x.key || '', op = sheet ? ['data-open', 'match:' + key] : ['data-dc-match', key];
    if (x.go === 'no') return { k: 'not', name: x.name, open: op, when: when, place: f.a || f.p, far: !!x.far, part: part, flags: flags(f) };   // part: it sits in its own time (11 Dec 2026)
    return { k: 'match', name: x.name, open: op, ko: koSub(f), when: when, watch: x.k === 'watch', part: part, away: !!f.a, go: x.go === 'yes' ? 'yes' : '', flags: flags(f),
      where: f.a ? 'Played in ' + f.a : VN(f.v) + ', ' + f.p, dist: f.a ? null : distData(tp.venueLL(f.v), day.d), instead: f.a && x.k === 'gone' && key ? key : '' };
  }

  /* ---------- The calendar ----------
     The trip's days in weeks, a month at a time, under a weekday row. Each day is a button with its date and two marks, the
     morning and the afternoon, in the states the blocks have everywhere (tp.stayGrid: nothing planned, planned, a match, not
     available). One component with Choose a day, so its classes and styles are that calendar's (v1-ideas-list.css, v1-pc-). */
  var M0 = null, sel = null, calEl, listEl, outEl, viewEl, mapEl, view = 'cal';
  function vIco(d) { return '<svg class="rb-view-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  var VIEW_ICO = {
    cal: vIco('M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3'),
    list: vIco('M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01'),
    map: vIco('M8 14s4.5-4.2 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.8 8 14 8 14zM8 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z')
  };
  function build() {
    /* Round 2 testing (14 Dec 2026): the trip's opening sentences are no longer repeated here (the plan page says them, and they
       pushed the tabs down 73px), and the tabs are the sheet's clearest control: three equal thirds, 36px, each with a line icon at
       text weight before its word, on a 1px rule */
    root.innerHTML = '<div class="rb-out" id="rb-out"></div><div class="rb-view" id="rb-view" role="group" aria-label="Show your days as">' +
      '<button type="button" class="rb-view-b" data-rb-view="cal">' + VIEW_ICO.cal + 'Calendar</button><button type="button" class="rb-view-b" data-rb-view="list">' + VIEW_ICO.list + 'List</button><button type="button" class="rb-view-b" data-rb-view="map">' + VIEW_ICO.map + 'Map</button></div>' +
      '<section class="pc" id="pc" aria-label="Your days, as a calendar"></section><ol class="rb-list" id="rb-list" aria-label="Your days, one by one"></ol>' +
      '<section class="rb-map" id="rb-map" aria-label="Your days on a map" hidden><div class="rb-map-box"></div><div class="rb-map-sum"></div></section>';
    calEl = root.querySelector('#pc'); listEl = root.querySelector('#rb-list'); outEl = root.querySelector('#rb-out'); viewEl = root.querySelector('#rb-view'); mapEl = root.querySelector('#rb-map');
  }
  /* What is on a day shows as small pictures under its date (9 Dec 2026, asked for; they replaced the morning and afternoon
     marks): a match as its two flags (a knockout round as a diamond, see below), anything planned as its
     photo. Two fit; more are counted. A picture for something just planned pops in once the calendar is back in view:
     seenUsed is what was planned at the last draw, newUsed what has been planned since and not yet shown arriving. */
  var seenUsed = null, newUsed = {}, calDrawn = '';
  /* On desktop each picture has its name beside it (12 Dec 2026, asked for: the cells are wide enough there): the match's
     teams or round, the planned thing's title, on one line, cut short with an ellipsis. On a phone the names are not shown */
  function thumbs(day, used) {
    if (!day) return '';
    var out = [];
    // A day belongs to the match they are going to (10 Dec 2026, asked for): only its flags show. A day with none keeps the match it is about
    var gm = day.ms.filter(function (m) { return tp.goingTo(m); });
    /* A knockout round is a diamond, the mark the dates calendar gives the later rounds (10 Dec 2026, asked for): on its own
       when it is on in their days and they are not going, inside a ticket when they are. One mark a day, the ticket first. */
    var kms = day.ms.filter(function (m) { return K.isKo && K.isKo(m.f); }), kgo = kms.filter(function (m) { return tp.goingTo(m); });
    if (kms.length || day.kos.length) { var kf = (kgo[0] || kms[0] || day.kos[0]).f; out.push({ h: kgo.length ? KO_TICKET : KO_MARK, n: kf ? (kgo.length || kms.length ? mName(kf) : K.koName(kf)) : 'Later round' }); }
    (gm.length ? gm : day.ms).forEach(function (m) {
      if (K.isKo && K.isKo(m.f)) return;
      var t = m.f.t ? m.f.t.split(' v ') : [], fl = t.length === 2 && tp.flag(t[0]) && tp.flag(t[1]);
      // A match they are going to sits in a ticket outline, as a knockout round they are going to does (14 Dec 2026, round 2 testing)
      if (fl) out.push({ h: '<span class="pc-th pc-th--m' + (tp.goingTo(m) ? ' is-go' : '') + '">' + tp.flag(t[0]) + tp.flag(t[1]) + '</span>', n: mName(m.f) });
    });
    day.its.concat(day.nights.map(function (x) { return x.it; }), day.also || []).forEach(function (it) {
      var k = day.d + ':' + it.id; used[k] = true;
      out.push({ h: '<span class="ph-img pc-th pc-th--p"' + tp.imgKey(it.title) + ' data-k="' + esc(k) + '"></span>', n: it.title });
    });
    return out.slice(0, 2).map(function (o) { return '<span class="pc-it">' + o.h + '<span class="pc-nm">' + esc(o.n) + '</span></span>'; }).join('') +
      (out.length > 2 ? '<span class="pc-more">+' + (out.length - 2) + '<span class="pc-nm"> more</span></span>' : '');
  }
  function covered() { return !root.offsetParent || !!root.closest('[inert]'); }
  function playNew() {
    if (!calEl || covered()) return;
    Object.keys(newUsed).forEach(function (k) { var i = calEl.querySelector('.pc-th[data-k="' + CSS.escape(k) + '"]'); if (i) i.classList.add('is-new'); });
    newUsed = {};
  }
  var KO_MARK = '<svg class="pc-th pc-ko" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M6 1l5 5-5 5-5-5z" fill="currentColor"/></svg>';
  var KO_TICKET = '<svg class="pc-th pc-ko pc-ko--go" viewBox="0 0 30 18" aria-hidden="true" focusable="false"><path d="M3 1.75h24A1.25 1.25 0 0 1 28.25 3v3.2a2.8 2.8 0 0 0 0 5.6V15A1.25 1.25 0 0 1 27 16.25H3A1.25 1.25 0 0 1 1.75 15v-3.2a2.8 2.8 0 0 0 0-5.6V3A1.25 1.25 0 0 1 3 1.75z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15 4.5L19.5 9 15 13.500 10.5 9z" fill="currentColor"/></svg>';
  function calHtml(M) {
    var g = M.range && tp.stayGrid ? tp.stayGrid() : null; if (!g) return '';
    var used = {}, h = '';
    var wdRow = '<div class="v1-pc-wd" aria-hidden="true">' + WDN.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>';
    var months = [], mm = null, tab = sel !== null && sel >= g.a && sel <= g.z ? sel : g.a;
    g.rows.forEach(function (r) { var x = dateOf(r.d), mo = x.getUTCMonth(); if (!mm || mm.mo !== mo) { mm = { mo: mo, rows: [] }; months.push(mm); } mm.rows.push({ r: r, x: x }); });
    months.forEach(function (m) {
      h += '<p class="v1-pc-m">' + MONTH[m.mo] + '</p>' + wdRow + '<div class="v1-pc-g" role="group" aria-label="' + MONTH[m.mo] + '">';
      for (var k = 0; k < (m.rows[0].x.getUTCDay() + 6) % 7; k++) h += '<span></span>';
      m.rows.forEach(function (q) {
        var r = q.r, day = M.byD[r.d], th = day ? thingsOf(day) : [], on = inSel(r.d);
        /* Free days that run on together open as one sheet, and screen readers hear the run. No line or count on the
           calendar since 15 Dec 2026 (round 2 of testing, F-034: the runs skipped travel days and some weeks, and an empty
           day already reads as empty) */
        var fr = freeRun(r.d), run = !!(fr && fr[1] > fr[0]);
        var say = dayLabel(r.d) + (day && day.kinds.length ? ', ' + day.kinds.join(', ') : '') + (th.length ? ': ' + th.map(function (t) { return t.name + (t.time ? ' at ' + t.time : '') + (t.go === 'no' ? ', not going' : ''); }).join('; ') : r.am.travel || r.pm.travel ? ': travel' : day && (day.away || (day.also || []).length) ? '' : ': nothing planned yet');
        /* How a day's cell looks (11 Dec 2026, the gestalt review; it had an outline, a dashed outline, a fill and a plus
           by state): no frame, so what is on the day is the figure. Nothing on it, a quieter date; a clash, the warning
           colour; away, the word. The whole cell is the button, so there is no plus. */
        var mc = tp.matchClash ? tp.matchClash(r.d) : null;
        var clash = !!mc || !!(day && tp.tlClash && day.its.some(function (it) { return tp.tlClash(it.id); }));
        // Away (10 Dec 2026, asked for): a day marked away, or one whose match they are going to is interstate. The word sits at the cell's foot
        var gms = day ? day.ms.filter(function (m) { return tp.goingTo(m); }) : [], awayDay = !!day && !clash && (day.away || (gms.length > 0 && gms.every(function (m) { return !!m.f.a; })));
        var al = day && day.also || [];
        if (al.length) say += (th.length ? '; ' : ': ') + al.map(function (it) { return it.title + ', second day'; }).join('; ');
        var look = awayDay ? ' is-away' : (!th.length && !al.length && !clash ? ' is-empty' : '') + (clash ? ' is-clash' : '');
        if (clash) say += '. Clash';
        if (run) say += '. ' + numWord(fr[1] - fr[0] + 1) + ' free days in a row, ' + spanLabel(fr[0], fr[1]);
        h += '<button type="button" class="v1-pc-d is-free' + (on ? ' is-sel' : '') + look + '" aria-haspopup="dialog" data-z="' + r.d + '" tabindex="' + (r.d === tab ? 0 : -1) + '" aria-pressed="' + on + '" aria-label="' + esc(say) + '"><span class="v1-pc-n">' + q.x.getUTCDate() + '</span><span class="pc-ths" aria-hidden="true">' + thumbs(day, used) + '</span>' + (clash ? WARN.replace('rb-cl-i', 'rb-cl-i pc-warn') : awayDay ? '<span class="pc-away" aria-hidden="true">Away</span>' : '')   /* a clash: the panel's own mark at the cell's foot, so the cell and the open day read as one (10 Dec 2026, asked for) */ + '</button>';
      });
      h += '</div>';
    });
    if (seenUsed) Object.keys(used).forEach(function (k) { if (!seenUsed[k]) newUsed[k] = true; });
    Object.keys(newUsed).forEach(function (k) { if (!used[k]) delete newUsed[k]; });
    seenUsed = used;
    return h;
  }

  /* ---------- The list: one row a day, always ---------- */
  /* What a day holds, in order: what kind of day it is, the match and where to watch it, what is planned, then each open
     morning or afternoon. The list's rows and the day's sheet draw the same thing; in the sheet a name drills down. */
  /* A real clash: two matches they picked and cannot both be at. It is settled where it shows (10 Dec 2026, asked for: the
     line and its link were easy to miss, and led away to Your matches): a panel in the warning colour holds the matches
     as cards, the Your matches card, of which one is chosen; Done saves it and the others become Not going. Nothing
     changes until Done, and the choice is kept if the day is redrawn first (check 10). The same panel shows on the plan
     page's match day (11 Dec 2026, approved), so sfx keeps its heading id apart: s the sheet, l the list, p the page.
     Placeholder copy */
  function clashData(d, sfx) {
    var mc = tp.matchClash ? tp.matchClash(d) : null; if (!mc) return null;
    var pick = clashSel[d];
    return { id: 'rb-cl-h-' + d + sfx, d: d, chosen: !!pick, title: 'You can\u2019t be at both',
      text: (mc.kind === 'time' ? 'These matches kick off at the same time.' : 'These matches are in ' + mc.ms.map(function (m) { return m.f.a || (window.cnVenueCity || {})[m.f.v] || m.f.p; }).filter(function (c, i, a2) { return a2.indexOf(c) === i; }).join(' and ') + ' on the same day.') + ' Choose the one you\u2019re going to.',
      cards: mc.ms.map(function (m) {
        var f = m.f, t = f.t ? f.t.split(' v ') : [];
        return { key: m.key, time: f.k ? f.k + ' Sydney time' : TBC, name: mName(f), on: pick === m.key, where: f.a ? 'Played in ' + f.a : VN(f.v) + (f.p ? ', ' + f.p : ''),
          teams: t.length === 2 ? t.map(function (n) { return { name: n, flag: tp.flag ? tp.flag(n) : '' }; }) : [] };
      }) };
  }
  tp.clashPanel = function (d) { var c = clashData(d, 'p'); return c ? PD.clash(c) : ''; };
  function dayData(day, sheet) {
    var d = day.d, x = dateOf(d), aw = awayCities(day), W = window.TP_WORDS || {}, ths = thingsOf(day);
    var bd = day.inTrip && tp.dayBlockData ? tp.dayBlockData(d, sheet) : null;
    var v = { d: d, date: { n: x.getUTCDate(), wd: WD[x.getUTCDay()], label: dayLabel(d) }, has: day.has, sel: sel === d, sheet: !!sheet, kinds: day.kinds,
      blocks: bd ? bd.blocks : null, stay: bd ? bd.stay : null, clash: null, things: [], watch: null,
      room: day.inTrip && tp.dayRoom ? tp.dayRoom(d) : null };   // how full the day is (17 Dec 2026: replaces Morning, Daytime and Night)
    if (!day.has) return v;
    var mc = tp.matchClash ? tp.matchClash(d) : null;
    v.clash = clashData(d, sheet ? 's' : 'l');
    var inClash = mc ? mc.ms.map(function (m) { return m.f; }) : [];
    // The match first, then where to watch it (3 Dec 2026, Experimental: the watch line used to come before the match it is for)
    var inBlocks = (v.blocks || []).filter(function (b) { return b.idea; }).map(function (b) { return b.idea.id; });
    v.things = ths.filter(notInBlocks(inBlocks)).filter(function (q) { return !(q.f && inClash.indexOf(q.f) > -1); })   // the clash's matches are its cards
      .map(function (q) { return thingData(q, day, sheet); });
    // A match they are not at, interstate or a later round they have not picked: the fan zone to watch it at, with Add
    if (aw) v.watch = { line: W.awayLine ? W.awayLine(aw) : 'Played in ' + tp.list(aw) + '. Watch it in NSW.', offers: tp.fanOfferData && day.inTrip ? tp.fanOfferData(d) : [] };
    else if (day.kos.length && tp.fanOfferData && day.inTrip) v.watch = { line: '', offers: tp.fanOfferData(d) };
    return v;
  }
  function bodyHtml(day, sheet) { return PD.body(dayData(day, sheet)); }
  var clashSel = {};
  var WARN = PD.WARN;   // the clash panel's mark, which the calendar's clash cell wears too
  // A card in the clash panel is chosen, or Done saves the choice. redraw(focusSel) draws where the click was: the day's sheet or the list
  function clashClick(b, redraw) {
    var ds = b.dataset;
    if (ds.clPick) {
      clashSel[+ds.clDay] = ds.clPick; redraw('[data-cl-pick="' + CSS.escape(ds.clPick) + '"]');
      var pm = tp.match(ds.clPick); tp.say(pm ? mName(pm.f) + ', chosen. Done saves it.' : '');
      return true;
    }
    if (ds.clDone) {
      var d = +ds.clDone, key = clashSel[d], mc = tp.matchClash(d); if (!key || !mc) return true;
      var keep = mc.ms.filter(function (m) { return m.key === key; })[0], drop = mc.ms.filter(function (m) { return m.key !== key; }); if (!keep) return true;
      delete clashSel[d];
      drop.forEach(function (m) { tp.setGoing(m, false); });
      render(); redraw('[data-open="match:' + CSS.escape(key) + '"], [data-dc-match="' + CSS.escape(key) + '"]');
      tp.say('You\u2019re going to ' + mName(keep.f) + '. Not going to ' + tp.list(drop.map(function (m) { return mName(m.f); })) + '.');
      return true;
    }
    return false;
  }
  tp.clashClick = clashClick;
  /* The compact List view (13 Dec 2026, asked for): a quick overview, one line a day, opened a day and a thing at a time.
     What is open is kept while the plan is open (openDays, openIts) and starts closed each time it opens */
  var openDays = {}, openIts = {};
  /* Days a two-day idea (or a longer trip) takes are one row (13 Dec 2026, asked for: merge them), under the run's dates.
     listUnit(d) is the row a day is in: [first, last] */
  function listed(x) { return x.inTrip || x.has; }
  function listUnit(d) {
    var l = longSpan(d); if (!l) return [d, d];
    var a = Math.max(l[0], d), z = Math.min(l[1], d);
    while (a > l[0] && M0.byD[a - 1] && listed(M0.byD[a - 1])) a--;
    while (z < l[1] && M0.byD[z + 1] && listed(M0.byD[z + 1])) z++;
    return [a, z];
  }
  function cv(day) { return Object.assign(dayData(day, false), { compact: { open: !!openDays[day.d], its: openIts } }); }
  function rowHtml(day) {
    var u = listUnit(day.d); if (u[1] === u[0]) return PD.cRow(cv(day));
    var ds = []; for (var d = u[0]; d <= u[1]; d++) ds.push(cv(M0.byD[d]));
    return PD.cRow(Object.assign({}, ds[0], { z: u[1], date: { label: spanLabel(u[0], u[1]) }, days: ds, has: ds.some(function (x) { return x.has; }), clash: ds.map(function (x) { return x.clash; }).filter(Boolean)[0] || null }));
  }
  function listHtml() { var out = [], to = -1; M0.days.filter(listed).forEach(function (x) { if (x.d <= to) return; to = listUnit(x.d)[1]; out.push(rowHtml(x)); }); return out.join(''); }
  function rowOf(d) { return listEl && M0 ? listEl.querySelector('.rb-row[data-d="' + listUnit(d)[0] + '"]') : null; }
  function headOf(d) { return M0 ? document.getElementById('rb-r-' + listUnit(d)[0]) : null; }


  /* ---------- The day's sheet (9 Dec 2026, asked for) ----------
     A day on the calendar opens its sheet over the plan (v1-third-half.js draws it as 'day:<d>' in the one sheet frame):
     everything on that day, in the order the list has. Previous and next sit above the date and name where they go; a swipe
     sideways does the same (check 10, sideways between equals). Something that runs over several days (a longer trip's
     nights) is one sheet for all of them.
     Free days that run on together open as one sheet, whichever of them is tapped (11 Dec 2026, asked for: the stepper that
     set how many days the sheet was for did not work as a pattern). Its title is the run ("Tue 5 to Thu 7 Oct") over how
     many free days it is; a quiet link marks them away; the ideas that fit are split into those for a day and those that
     take overnight or longer, each with Add, and an idea that takes several days fills them. The sheet stays on the run as
     things are added, each day under its date, so what was added is seen landing. Left alone, the days stay "not planned
     yet": the prototype does not guess which. Placeholder copy. */
  var cur = null, span = null;
  function pmBody() { return document.getElementById('tp-pm-body'); }
  function pdEl() { var b = pmBody(); return b ? b.querySelector('.pd') : null; }
  function tripDays() { return M0 ? M0.days.filter(function (x) { return x.inTrip || x.has; }).map(function (x) { return x.d; }) : []; }
  function longSpan(d) {
    var hit = null;
    state.added.forEach(function (it) {
      var s = itemDay(it), z = s;
      if (it.kind === 'trip' && it.nights > 0 && s !== null) z = s + it.nights;
      else if (it.slots && it.slots.length) { var sd = it.slots.map(function (q) { return q.d; }); s = Math.min.apply(null, sd); z = Math.max.apply(null, sd); }
      if (s === null || z === s || d < s || d > z) return;
      hit = hit ? [Math.min(hit[0], s), Math.max(hit[1], z)] : [s, z];
    });
    return hit;
  }
  function isOpenDay(d) { var x = M0 && M0.byD[d]; return !!x && x.inTrip && !x.has && !x.away && !longSpan(d); }   // a later day of a two-day idea is taken
  // The free days running on together around d, or null: the one sheet any of them opens
  function freeRun(d) { if (!isOpenDay(d)) return null; var a = d, z = d; while (isOpenDay(a - 1)) a--; while (isOpenDay(z + 1)) z++; return [a, z]; }
  // What a tap on day t opens: a longer trip or an away run as one, or the free run it is in
  function openAt(t) { var l = runOf(t); if (l) { cur = l[0]; span = null; return; } span = freeRun(t); cur = span ? span[0] : t; }
  // Days marked away together stay together: one sheet for the run, so the mark comes off the way it went on
  function awayRun(d) { var x = M0 && M0.byD[d]; if (!x || !x.away) return null; var a = d, z = d; while (M0.byD[a - 1] && M0.byD[a - 1].away) a--; while (M0.byD[z + 1] && M0.byD[z + 1].away) z++; return [a, z]; }
  function runOf(d) { return longSpan(d) || awayRun(d); }
  function unitOf(d) { var l = runOf(d); if (d === cur && span) return l ? [Math.min(l[0], span[0]), Math.max(l[1], span[1])] : span; return l || [d, d]; }
  function spanLabel(a, z) {
    if (a === z) return dayLabel(a);
    var x = dateOf(a), y = dateOf(z);
    return WD[x.getUTCDay()] + ' ' + x.getUTCDate() + (x.getUTCMonth() === y.getUTCMonth() ? '' : ' ' + MON[x.getUTCMonth()]) + ' to ' + dayLabel(z);
  }
  function neighbour(dir) {
    var ds = tripDays(), u = unitOf(cur), t = null;
    if (dir > 0) t = ds.filter(function (d) { return d > u[1]; })[0];
    else { var before = ds.filter(function (d) { return d < u[0]; }); t = before[before.length - 1]; }
    if (t === undefined || t === null) return null;
    var l = runOf(t) || freeRun(t); return l ? l[0] : t;
  }
  var CHEV_L = '<svg class="tp-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV_R = '<svg class="tp-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // The days the sheet shows, for the ideas' drag and Move to (v1-third-half.js bdTargets), while it draws
  function dayHtml() { var u = unitOf(cur); tp.bdSpan = [u[0], u[1]]; try { return dayHtml0(); } finally { tp.bdSpan = null; } }
  function dayHtml0() {
    var u = unitOf(cur), a = u[0], z = u[1], day = M0.byD[a], many = z > a, prev = neighbour(-1), next = neighbour(1);
    function navLabel(t) { var l = runOf(t) || freeRun(t); return l ? spanLabel(l[0], l[1]) : dayLabel(t); }
    var h = '<div class="pd" data-pd="' + a + '"><div class="pd-nav">' +
      (prev !== null ? '<button type="button" class="pd-go" data-pd-go="-1">' + CHEV_L + '<span class="visually-hidden">Previous: </span><span>' + esc(navLabel(prev)) + '</span></button>' : '<span></span>') +
      (next !== null ? '<button type="button" class="pd-go" data-pd-go="1"><span class="visually-hidden">Next: </span><span>' + esc(navLabel(next)) + '</span>' + CHEV_R + '</button>' : '') + '</div>';
    // The date shows in the sheet's header (12 Dec 2026, asked for), so here it is for screen readers only: it still names the
    // sheet and takes focus when a day opens
    h += '<h2 class="cn-pp-title pd-t visually-hidden" id="tp-pm-title" tabindex="-1">' + esc(spanLabel(a, z)) + '</h2>';
    var empty = true; for (var e0 = a; e0 <= z; e0++) if (longSpan(e0) || (M0.byD[e0] && M0.byD[e0].has)) empty = false;
    if (!empty) {
      for (var d = a; d <= z; d++) {
        var x = M0.byD[d]; if (!x) continue;
        var k = x.kinds.filter(function (q) { return q !== 'Away'; });
        /* In a run, each date is a region of its own, its date a heading clearly stronger than the parts' labels, with the kind
           of day quiet beside it (12 Dec 2026, asked for, a gestalt review) */
        if (many) h += '<h3 class="pd-k pd-k--day"><span class="pd-k-d">' + esc(dayLabel(d)) + '</span>' + (k.length ? '<span class="pd-k-k"> · ' + esc(k.join(' · ')) + '</span>' : '') + '</h3>';
        else if (k.length) h += '<p class="pd-k">' + esc(k.join(' · ')) + '</p>';
        h += '<div class="pd-day">' + bodyHtml(x, true) + '</div>';
      }
      // What else could go on it stays in view once something is planned (10 Dec 2026, asked for). Placeholder copy
      var ds = []; for (var e = a; e <= z; e++) if (M0.byD[e] && M0.byD[e].inTrip) ds.push(e);
      var mo = ds.length && tp.dayMore ? tp.dayMore(ds, 6) : null;
      if (mo && mo.fit) h += '<h3 class="pd-h" id="pd-ideas-h">You still have time for</h3><ul class="v1-ir-list pd-ideas" aria-labelledby="pd-ideas-h">' + mo.fit + '</ul>';
      if (mo && mo.other) h += '<h3 class="pd-h pd-h--o" id="pd-other-h">For another day</h3><ul class="v1-ir-list pd-ideas pd-other" aria-labelledby="pd-other-h">' + mo.other + '</ul>';
      return h + '</div>';
    }
    // Nothing on it: how many free days, away or not, and what could go there
    var days = [], aw = day.away, n = z - a + 1;
    for (var q = a; q <= z; q++) days.push(q);
    var kinds = day.kinds.filter(function (q2) { return q2 !== 'Away'; });
    // A run that starts on the arrival day counts that day once: "Arrival day and two free days", not "Arrival day · Three free
    // days", which read as four days (19 Dec 2026, Mopo)
    var kl = aw ? kinds.concat(['Away']).join(' · ') : kinds.length && n > 1 ? kinds.join(' · ') + ' and ' + (n === 2 ? 'a free day' : numWord(n - 1).toLowerCase() + ' free days') :
      kinds.concat([n === 1 ? 'A free day' : numWord(n) + ' free days']).join(' · ');
    h += '<p class="pd-k">' + esc(kl) + '</p>';
    // Away is the exception, so it is a quiet link, not a switch (11 Dec 2026, asked for)
    h += '<p class="pd-set"><button type="button" class="rb-act pd-away" data-pd-away aria-pressed="' + !!aw + '">' + (aw ? 'Not away after all?' : 'I’m away ' + (n === 1 ? 'this day' : 'these days')) + '</button></p>';
    if (aw) return h + '<p class="pd-note">Nothing is suggested for ' + (n === 1 ? 'a day' : 'days') + ' you’re away.</p></div>';
    var gr = tp.dayIdeaGroups ? tp.dayIdeaGroups(days, 6) : { day: '', long: '' };
    if (gr.day) h += '<h3 class="pd-h" id="pd-ideas-h">For a day</h3><ul class="v1-ir-list pd-ideas" aria-labelledby="pd-ideas-h">' + gr.day + '</ul>';
    if (gr.long) h += '<h3 class="pd-h" id="pd-long-h">Overnight or longer</h3><ul class="v1-ir-list pd-ideas" aria-labelledby="pd-long-h">' + gr.long + '</ul>';
    if (!gr.day && !gr.long) h += '<p class="pd-note">No ideas fit ' + (n === 1 ? 'this day' : 'these days') + ' yet.</p>';
    return h + '</div>';
  }
  function numWord(n) { return n > 1 && n < 11 ? ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n - 2] : String(n); }
  // Draws the open day again in place: after a change, or moving to the day before or after (dir: the side it comes from)
  function drawDay(dir, focusSel) {
    var el = pdEl(); if (!el || cur === null || !M0) return;
    if (!M0.byD[cur]) { var ds = tripDays(); if (!ds.length) return; openAt(ds[0]); }
    var a = document.activeElement, keep = focusSel || (a && el.contains(a) ? snapSel(a) : null), hadFocus = a && el.contains(a);
    var box = document.createElement('div'); box.innerHTML = dayHtml(); var nu = box.firstChild;
    el.replaceWith(nu);
    // The sheet's header is the date (12 Dec 2026, asked for), so it follows the day shown
    var kind = document.getElementById('tp-pm-kind'), u = unitOf(cur);
    var pb = pmBody(); if (kind && pb && pb.contains(nu)) kind.textContent = spanLabel(u[0], u[1]);
    if (dir && !reduce.matches && nu.animate) nu.animate([{ transform: 'translateX(' + (dir > 0 ? 100 : -100) + '%)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3, .2, .25, 1)' });
    var f = keep && nu.querySelector(keep);
    if (f && !f.disabled) f.focus({ preventScroll: true }); else if (hadFocus || focusSel) nu.querySelector('.pd-t').focus({ preventScroll: true });
  }
  function snapSel(a) {
    var attrs = ['pdGo', 'pdAway', 'clPick', 'clDone', 'dcRemove', 'bdIt', 'bdFill', 'bdStayOpen', 'item', 'open'];
    for (var i = 0; i < attrs.length; i++) if (a.dataset[attrs[i]] !== undefined) return '[data-' + attrs[i].replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '="' + CSS.escape(a.dataset[attrs[i]]) + '"]';
    return null;
  }
  function goDay(dir) {
    var t = neighbour(dir); if (t === null) return false;
    openAt(t); sel = cur; syncSel();
    if (tp.sheetSwap) tp.sheetSwap('day:' + cur);
    var cell = calEl && calEl.querySelector('[data-z="' + cur + '"]'); if (cell && tp.stackSetOpener) tp.stackSetOpener(cell);
    var b = pmBody(); if (b) b.scrollTop = 0;
    drawDay(dir, neighbour(dir) !== null ? '[data-pd-go="' + dir + '"]' : '[data-pd-go="' + (-dir) + '"]');
    var ds = tripDays(), u = unitOf(cur);
    tp.say(spanLabel(u[0], u[1]) + ', day ' + (ds.indexOf(cur) + 1) + ' of ' + ds.length + '.');
    return true;
  }
  /* See the day, from the toast after a move (11 Dec 2026, asked for): with the day's sheet up it turns to that day, as next and
     previous do; from the plan, the day's sheet opens from its calendar cell; in the list or the full width view the
     day's row comes into view. dayShown says whether the open sheet already shows the day, so the toast needs no link */
  function daySheetUp() { var el = pdEl(); return !!(el && el.getClientRects().length && cur !== null); }
  function dayShown(d) { if (!daySheetUp()) return false; var u = unitOf(cur); return d >= u[0] && d <= u[1]; }
  function showDay(d) {
    if (!M0) render(); if (!M0 || !M0.byD[d]) return;
    if (daySheetUp()) { swapDay(d, '.pd-t'); return; }
    if (view === 'cal' && !building()) { openDay(d, calEl && calEl.querySelector('[data-z="' + d + '"]')); return; }
    var ud = listUnit(d)[0]; if (!openDays[ud]) { openDays[ud] = true; render(); }   // the compact list: the day comes open
    goTo(d, false);
    var head = headOf(d); if (head) head.focus({ preventScroll: true });
    tp.say(dayLabel(d) + '.');
  }
  // The open day's sheet turns to another day, as next and previous do
  function swapDay(d, focusSel) {
    var was = cur; openAt(d); sel = cur; syncSel();
    if (tp.sheetSwap) tp.sheetSwap('day:' + cur);
    var cell = calEl && calEl.querySelector('[data-z="' + cur + '"]'); if (cell && tp.stackSetOpener) tp.stackSetOpener(cell);
    var b = pmBody(); if (b) b.scrollTop = 0;
    drawDay(cur === was ? 0 : cur > was ? 1 : -1, focusSel);
    var u = unitOf(cur); tp.say(spanLabel(u[0], u[1]) + '.');
  }
  /* A day's sheet opens over the plan on a phone; on desktop beside the calendar, as a sidebar (12 Dec 2026, asked for: the
     plan is almost the window's width there, so a second sheet over it is not needed). tp.stackSide asks the stack for it */
  var sideMq = matchMedia('(min-width: 1024px)');
  function sideOk() { return sideMq.matches && document.documentElement.classList.contains('pv-device'); }
  function sideUp() { var p = document.getElementById('tp-pm'); return daySheetUp() && !!p && p.classList.contains('is-side'); }
  function openDay(d, opener) {
    openAt(d); sel = cur; syncSel();
    if (sideOk() && tp.stackSide) tp.stackSide();
    tp.openSheet('day:' + cur, opener);
  }
  phoneEl().addEventListener('click', function (e) {
    var el = pdEl(); if (!el || !el.contains(e.target)) return;
    var b = e.target.closest('button'); if (!b) return; var ds = b.dataset;
    if (ds.pdGo) { goDay(+ds.pdGo); return; }
    if ((ds.clPick || ds.clDone) && clashClick(b, function (fs) { drawDay(0, fs); })) return;
    if (ds.pdAway !== undefined) {
      var on = b.getAttribute('aria-pressed') !== 'true', u = unitOf(cur), days = [];
      for (var d = u[0]; d <= u[1]; d++) days.push(d);
      setAway(days, on); span = null; render();
      if (!on) { span = freeRun(u[0]); if (span) cur = span[0]; }   // the free run again, read once the days are free
      sel = cur; syncSel(); drawDay(0, '[data-pd-away]');
      tp.say(spanLabel(u[0], u[1]) + (on ? ': marked as away.' : ': no longer marked as away.'));
      return;
    }
    acts(b, el);
  });
  /* A swipe sideways on the day's sheet goes to the day before or after. Judged when the finger lifts: mostly sideways,
     and far enough that a tap or a scroll is not taken for one. */
  (function () {
    var x0 = null, y0 = 0;
    phoneEl().addEventListener('pointerdown', function (e) { var el = pdEl(); x0 = el && pmBody().contains(e.target) && !e.target.closest('.v1-stp, [data-bd-hdl]') ? e.clientX : null; y0 = e.clientY; });
    phoneEl().addEventListener('pointerup', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 2) return;
      if (goDay(dx < 0 ? 1 : -1)) { var s = window.getSelection && window.getSelection(); if (s && s.removeAllRanges) s.removeAllRanges(); }
    });
    phoneEl().addEventListener('pointercancel', function () { x0 = null; });
  })();
  /* Dragging an idea to another time or date (12 Dec 2026, asked for). It is held by the handle on its card's left, which
     takes the pointer straight away (touch-action: none), so the sheet's scroll and day swipe never start from it, and they
     still work everywhere else. A copy of the idea follows the pointer; the places it can go (data-bd-tgt) show a faint
     outline, and the one under the pointer a firm one: a part of a day, or for an idea that takes whole days, the days it
     would take. Letting go there moves it (tp.bdMoveTo, tp.bdMoveDay); anywhere else it goes back. Move to does the same
     without a drag */
  (function () {
    var st = null;
    function keyFor(part) {
      // The move a part of a day stands for, for the idea being dragged: that part, or its date
      var m = /^(\d+)(am|pm|ev)$/.exec(part || ''); if (!m) return null;
      if (st.tgt.indexOf(part) > -1) return part;
      var dk = m[1] + 'd' + st.day; return st.tgt.indexOf(dk) > -1 ? dk : null;
    }
    function zoneAt(x, y) { var t = document.elementFromPoint(x, y), b = t && t.closest('.v1-bd-b[data-bd-part]'); return b && b.classList.contains('is-ok') ? b : null; }
    // What it would take: the one part, or the dates' Morning and Daytime
    function covers(k) {
      var m = /^(\d+)d(\d+)$/.exec(k); if (!m) return [].slice.call(pdEl().querySelectorAll('.v1-bd-b[data-bd-part="' + k + '"]'));
      var start = +m[1] - st.k, o = [];
      for (var q = 0; q < st.n; q++) ['am', 'pm'].forEach(function (b) { var e = pdEl().querySelector('.v1-bd-b[data-bd-part="' + (start + q) + b + '"]'); if (e) o.push(e); });
      return o;
    }
    function start() {
      st.on = true;
      var el = pdEl(); el.classList.add('is-dragging');
      [].forEach.call(el.querySelectorAll('.v1-bd-b[data-bd-part]'), function (b) { if (keyFor(b.dataset.bdPart)) b.classList.add('is-ok'); });
      st.rows = [].slice.call(el.querySelectorAll('.v1-bd-b[data-bd-drag="' + CSS.escape(st.id) + '"]'));
      st.rows.forEach(function (r) { r.classList.add('is-moving'); });
      var img = st.row.querySelector('.v1-bd-img'), nm = st.row.querySelector('.rb-nm');
      var gh = document.createElement('div'); gh.className = 'v1-bd-ghost'; gh.setAttribute('aria-hidden', 'true');
      gh.innerHTML = (img ? '<span class="v1-bd-ghost-i"></span>' : '') + '<span>' + esc(nm ? nm.textContent : '') + '</span>';
      if (img) { var cs = getComputedStyle(img), pi = gh.firstChild; pi.style.backgroundImage = cs.backgroundImage; pi.style.backgroundSize = 'cover'; pi.style.backgroundPosition = cs.backgroundPosition; }   // the photo as it shows, not a placeholder
      document.body.appendChild(gh); st.gh = gh; move(st.x, st.y);
      if (navigator.vibrate && st.touch) navigator.vibrate(10);
    }
    function lit(on) { (st.lit || []).forEach(function (e) { e.classList.remove('is-over'); }); st.lit = on || []; st.lit.forEach(function (e) { e.classList.add('is-over'); }); }
    function move(x, y) {
      st.gh.style.left = Math.max(8, Math.min(x - 28, innerWidth - st.gh.offsetWidth - 8)) + 'px'; st.gh.style.top = (y - 28) + 'px';   // kept inside the window
      var z = zoneAt(x, y), k = z ? keyFor(z.dataset.bdPart) : null;
      if (k !== st.key) { st.key = k; lit(k ? covers(k) : null); }
      // Near the sheet's top or bottom edge, the sheet scrolls, so a date out of view can be reached
      var pb = pmBody(), r = pb && pb.getBoundingClientRect();
      st.vy = r ? (y < r.top + 48 ? -1 : y > r.bottom - 48 ? 1 : 0) : 0;
      if (st.vy && !st.raf) st.raf = requestAnimationFrame(function tick() { if (!st || !st.vy) { if (st) st.raf = 0; return; } pb.scrollTop += st.vy * 8; move(st.x, st.y); st.raf = requestAnimationFrame(tick); });
    }
    function end(drop) {
      if (!st) return; var s0 = st; st = null;
      if (!s0.on) return;
      if (s0.raf) cancelAnimationFrame(s0.raf);
      if (s0.gh) s0.gh.remove();
      var el = pdEl(); if (el) { el.classList.remove('is-dragging'); [].forEach.call(el.querySelectorAll('.is-ok, .is-over, .is-moving'), function (e) { e.classList.remove('is-ok', 'is-over', 'is-moving'); }); }
      var k = drop ? s0.key : null, a = k && /^(\d+)(am|pm|ev)$/.exec(k), b = k && /^(\d+)d(\d+)$/.exec(k);
      if (a && tp.bdMoveTo) tp.bdMoveTo(s0.id, +a[1], a[2]);
      else if (b && tp.bdMoveDay) tp.bdMoveDay(s0.id, +b[2], +b[1]);
      else tp.say('Not moved.');
      // The click a drag ends with is not a tap: swallow it, if one comes straight after
      function eat(ev) { ev.stopPropagation(); ev.preventDefault(); }
      window.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(function () { window.removeEventListener('click', eat, { capture: true }); }, 0);
    }
    phoneEl().addEventListener('pointerdown', function (e) {
      var h = e.target.closest('[data-bd-hdl]'), row = h && h.closest('.v1-bd-b[data-bd-drag]');
      if (!row || !pdEl() || !pdEl().contains(row) || e.button > 0) return;
      e.preventDefault();   // no text selection or long-press menu from the handle
      var day = +(/(\d+)(am|pm|ev)$/.exec(row.dataset.bdPart || '') || [0, -1])[1];
      var tgt = (row.dataset.bdTgt || '').split(' ').filter(Boolean);
      var it = (state.added || []).filter(function (x) { return x.id === row.dataset.bdDrag; })[0], sd = it && it.slots ? it.slots.map(function (q) { return q.d; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (x, y) { return x - y; }) : [day];
      st = { row: row, id: row.dataset.bdDrag, day: day, tgt: tgt, n: sd.length, k: Math.max(0, sd.indexOf(day)), x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse', on: false, key: null };
      try { h.setPointerCapture(e.pointerId); } catch (er) { /* not every pointer can be captured */ }
    });
    phoneEl().addEventListener('pointermove', function (e) {
      if (!st) return; st.x = e.clientX; st.y = e.clientY;
      if (!st.on) { if (Math.abs(e.clientX - st.x0) + Math.abs(e.clientY - st.y0) > 3) start(); else return; }
      move(e.clientX, e.clientY);
    });
    phoneEl().addEventListener('pointerup', function () { end(true); });
    phoneEl().addEventListener('pointercancel', function () { end(false); });
    document.addEventListener('keydown', function (e) { if (st && st.on && e.key === 'Escape') { e.stopPropagation(); end(false); } }, true);
  })();
  /* An idea's menu in the day's sheet (12 Dec 2026, asked for, a gestalt review): its one quiet button opens a small menu of
     Move to, Change day and Remove. It opens where the button is, focus goes to its first item, the arrow keys move through
     it, Escape or a tap outside closes it and returns focus to the button. Its items do what they always did (their own
     data attributes), so choosing one closes it */
  (function () {
    var openBtn = null;
    function items(m) { return [].slice.call(m.querySelectorAll('[role="menuitem"]')); }
    function close(back) {
      if (!openBtn) return; var b = openBtn, m = document.getElementById(b.getAttribute('aria-controls')); openBtn = null;
      b.setAttribute('aria-expanded', 'false'); if (m) m.hidden = true;
      if (back && b.isConnected) b.focus({ preventScroll: true });
    }
    function open(b) {
      close(false);
      var m = document.getElementById(b.getAttribute('aria-controls')); if (!m) return;
      openBtn = b; b.setAttribute('aria-expanded', 'true'); m.hidden = false;
      // Opens below the button, or above it when there is no room below in the sheet
      m.style.top = ''; m.style.bottom = '';
      var pb = (b.closest('#tp-pm-body') ? pmBody() : panel), r = m.getBoundingClientRect(), pr = pb && pb.getBoundingClientRect();
      if (pr && r.bottom > pr.bottom - 8 && r.height + 48 < b.getBoundingClientRect().top - pr.top) { m.style.top = 'auto'; m.style.bottom = 'calc(100% - ' + (b.offsetTop - 2) + 'px)'; }
      var f = items(m)[0]; if (f) f.focus({ preventScroll: true });
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bd-more]');
      if (b) { e.stopPropagation(); if (openBtn === b) close(true); else open(b); return; }
      if (!openBtn) return;
      var m = document.getElementById(openBtn.getAttribute('aria-controls'));
      if (m && m.contains(e.target)) { close(false); return; }   // an item: it does its own work
      close(false);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (!openBtn) return;
      var m = document.getElementById(openBtn.getAttribute('aria-controls')); if (!m) return;
      var its = items(m), i = its.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = its[(i + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length]; if (n) n.focus(); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); its[e.key === 'Home' ? 0 : its.length - 1].focus(); }
      else if (e.key === 'Tab') close(false);
    }, true);
    document.addEventListener('tp:stackclose', function () { close(false); });
  })();
  // The sheet has closed: the calendar lets go of the day
  document.addEventListener('tp:stackclose', function (e) { if (e.target && e.target.id === 'tp-pm') tp.planLift = null; if (e.target && e.target.id === 'tp-pm' && cur !== null) { cur = null; span = null; sel = null; syncSel(); } });

  /* ---------- Drawing ---------- */
  function snapshot() {
    var a = document.activeElement; if (!a || !root.contains(a)) return null;
    var attrs = ['dcOpen', 'dcMatch', 'dcRemove', 'open', 'item', 'z'];
    for (var i = 0; i < attrs.length; i++) if (a.dataset[attrs[i]] !== undefined) return '[data-' + attrs[i].replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '="' + CSS.escape(a.dataset[attrs[i]]) + '"]';
    return a.id ? '#' + CSS.escape(a.id) : null;
  }
  function restore(s) { var f = s && root.querySelector(s); if (f) f.focus({ preventScroll: true }); }
  function render() {
    var M = model(); M0 = M;
    var bld = building();
    root.hidden = !M.n && !bld;
    if (!M.n && !bld) { root.innerHTML = ''; calEl = null; calDrawn = ''; return; }
    var snap = snapshot();
    if (!calEl || !root.contains(calEl)) { build(); calDrawn = ''; }
    if (sel !== null && !M.byD[sel]) sel = null;
    var c = calHtml(M); if (calDrawn !== c) { calEl.innerHTML = c; calDrawn = c; }
    requestAnimationFrame(playNew);
    // Calendar or List, one at a time. Both while the questions are asked, and the list alone when there are no days for a
    // calendar. The view not showing is not drawn, so nothing in it can take focus
    var both = bld, list = both || !c || view === 'list', isMap = !both && !!c && view === 'map';
    viewEl.hidden = both || !c;
    viewEl.querySelectorAll('[data-rb-view]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.rbView === view ? 'true' : 'false'); });
    calEl.hidden = !c || (!both && view !== 'cal');
    listEl.hidden = !list;
    listEl.innerHTML = list ? listHtml() : '';
    mapEl.hidden = !isMap;
    if (isMap) drawMap(M); else mapGive();
    L.refresh();
    restore(snap);
    flashIds = [];
    drawDay(0);
  }
  /* ---------- Map (13 Dec 2026, asked for) ----------
     The third view: does the plan work on the ground? Day chips along the top show one day at a time on the trip map, lent
     here from the page while the view shows (v1-narrative.js, tp.tripMapDay, which says what it draws). Under the map, the
     day's stops in the order it joins them, each opening what its pin opens; a day with nothing planned says so and opens
     the day's sheet, where its ideas are. Calendar shows when things happen and List what each day holds; Map is where. */
  /* Free days fold (13 Dec 2026, asked for: the planned days should read in order without empty days breaking them up, and
     the empty days still show, with no other tab or toggle). Each run of days with nothing on it is one slim dashed chip
     where those days fall, "2 free" (or "1 free"). Tapped, the map shows only where they stay, and a small card lists those
     days, each with Find ideas for this day. Previous and next under the map, and a swipe across the day's stops, go from
     one planned day straight to the next. */
  /* Whole trip first (round 2 testing, 14 Dec 2026, asked for: a tester wanted the whole trip on one map). The view opens on
     All days, the page's own trip map lent as it is, and the day chips after it filter it to one day; under it, each planned
     day in a line, tapping one shows it. The chips take the calendar's date style, so the sheet has one look for a date. */
  /* Days and map as one (19 Dec 2026, asked for, carrying on from the Codex pass): the day chips and the list under the map
     were two lists of the same days, so they are one itinerary beside the map on desktop and under it on a phone. All days
     first, then each planned day as a row with its date, and each run of free days as one row. Tapping a row shows it on the
     map and opens it in place to show its stops; tapping it again goes back to All days.
     Free days, grouped (19 Dec 2026, the UX designer: nesting the free run's dates as indented rows under it was "still
     confusing", as they read as more days in the list). Opened, the run's row becomes a box holding a small calendar of only
     its own dates, in weekday columns: a different shape from the list rows, inside the run's box, so they read as parts of
     the run rather than days beside it. A dot under a date means it has ideas to show. Picking a date fills it, shows its
     ideas on the map as idea pins (the ones the page's planner suggests for that date, no route: nothing is planned) and
     lists them under the calendar; tapping it again goes back to the whole run. A caption on the map always names what it
     shows, so which day's ideas are on the map never has to be worked out from the list. The dashed outline, the dot and the
     caption are provisional cues for the visual designer. */
  var ALL = 'all';
  var mapD = null, mapFree = false, mapPick = null, mapDrawn = '';
  function tlUp() { var t = document.getElementById('tp-tl'); return !!t && t.classList.contains('is-open'); }
  function mapGive() { if (tp.tripMapDay) tp.tripMapDay.hide(); }
  function dayHas(d) { var g = tp.stayGrid && tp.stayGrid(), r = g && g.rows.filter(function (x) { return x.d === d; })[0]; return !!r && ['am', 'pm', 'ev'].some(function (b) { return r[b] && (r[b].s === 'used' || r[b].s === 'match' || r[b].away || r[b].travel); }) || (tp.tripMapDay && tp.tripMapDay.dayStops(d).stops.length > 0); }
  // The trip's days as rows: a planned day each, and each run of free days as one
  function mapUnits(M) {
    var out = [], a = M.range.a, z = M.range.z;
    for (var d = a; d <= z; d++) {
      if (dayHas(d)) { out.push({ a: d, z: d, free: false }); continue; }
      var last = out[out.length - 1]; if (last && last.free && last.z === d - 1) last.z = d; else out.push({ a: d, z: d, free: true });
    }
    return out;
  }
  function unitAt(U, d) { return U.filter(function (u) { return d >= u.a && d <= u.z; })[0] || U[0]; }
  function spanText(u) { return u.a === u.z ? dayLabel(u.a) : u.a + 1 === u.z ? dayLabel(u.a).replace(/ \w+$/, '') + ' and ' + dayLabel(u.z) : dayLabel(u.a).replace(dayLabel(u.z).slice(-4), '') + ' to ' + dayLabel(u.z); }
  function freeCount(u) { var n = u.z - u.a + 1; return n === 1 ? '1 free day' : n + ' free days'; }
  function freeLabel(u) { return spanText(u) + ', ' + freeCount(u); }
  // What the page's planner suggests for a free date, with a place on the map (the same ideas as the trip map's idea pins)
  function sugOf(d) {
    var st = tp.mapStops ? tp.mapStops().filter(function (s) { return s.day === d && s.kind === 'free'; })[0] : null;
    return st ? st.items.filter(function (i) { return i.ll && !/^w:/.test(i.key); }) : [];
  }
  function tileHtml(d, cls) { var p = dayLabel(d).split(' '); return '<span class="rb-it-tile' + (cls || '') + '" aria-hidden="true"><span class="rb-it-w">' + p[0] + '</span><span class="rb-it-n">' + p[1] + '</span></span>'; }
  var mapU = [];
  function drawMap(M) {
    if (!M.range) { mapGive(); return; }
    var U = mapU = mapUnits(M);
    if (mapD === null || (mapD !== ALL && (mapD < M.range.a || mapD > M.range.z))) mapD = ALL;
    var cu = mapD === ALL ? null : unitAt(U, mapD); if (cu) { mapD = cu.a; mapFree = cu.free; } else mapFree = false;
    if (!cu || !cu.free || mapPick === null || mapPick < cu.a || mapPick > cu.z) mapPick = null;
    var h = itHtml();
    if (h !== mapDrawn) { mapEl.querySelector('.rb-map-sum').innerHTML = h; mapDrawn = h; }
    if (!tlUp() || !tp.tripMapDay) return;
    tp.tripMapDay.show(mapEl.querySelector('.rb-map-box'), mapD, mapFree);
    showOnMap();
  }
  // What the map shows now: its caption, and the free date's ideas when one is picked
  function shown() {
    var cu = mapD === ALL ? null : unitAt(mapU, mapD);
    if (!cu) return { cap: 'Your whole trip', say: 'Your whole trip' };
    if (!cu.free) return { cap: dayLabel(cu.a), say: dayLabel(cu.a) };
    if (mapPick === null) return { cap: spanText(cu) + ' \u00b7 ' + freeCount(cu), say: freeLabel(cu) };
    var n = sugOf(mapPick).length;
    return { cap: dayLabel(mapPick) + ' \u00b7 ' + (n ? n + (n === 1 ? ' idea' : ' ideas') : 'no ideas yet'), say: dayLabel(mapPick) + ', ' + (n ? n + (n === 1 ? ' idea' : ' ideas') + ' on the map' : 'no ideas on the map yet') };
  }
  function showOnMap() {
    var s = shown(), box = mapEl.querySelector('.rb-map-box'), cap = box.querySelector('.rb-map-cap');
    if (!cap) { cap = document.createElement('p'); cap.className = 'rb-map-cap'; cap.setAttribute('aria-hidden', 'true'); box.appendChild(cap); }
    cap.innerHTML = '<span class="rb-map-cap-k">On the map</span> ' + esc(s.cap);
    tp.tripMapDay.day(mapD, mapFree, s.say, mapPick !== null ? sugOf(mapPick).map(function (i) { return { key: i.key, title: i.title, ll: i.ll, open: i.open }; }) : null);
  }
  function itHtml() {
    var cu = mapD === ALL ? null : unitAt(mapU, mapD);
    var h = '<ul class="rb-it" aria-label="Your days">';
    h += '<li class="rb-it-li' + (!cu ? ' is-on' : '') + '"><button type="button" class="rb-it-row" data-rb-mday="all" aria-pressed="' + !cu + '"><span class="rb-it-tile is-all" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></span><span class="rb-it-b"><span class="rb-it-t">All days</span><span class="rb-it-k">' + esc(spanText({ a: M0.range.a, z: M0.range.z })) + '</span></span></button></li>';
    mapU.forEach(function (u) { h += u.free ? freeHtml(u, u === cu) : itDayHtml(u, u === cu); });
    return h + '</ul>';
  }
  function itDayHtml(u, on) {
    var DS = tp.tripMapDay.dayStops(u.a), what = DS.stops.map(function (o) { return o.label; }).concat(DS.far.filter(function (f) { return f.city; }).map(function (f) { return f.label; }));
    var h = '<li class="rb-it-li' + (on ? ' is-on' : '') + '"><button type="button" class="rb-it-row" data-rb-mday="' + u.a + '" aria-pressed="' + on + '" aria-expanded="' + on + '" aria-label="' + esc(dayLabel(u.a)) + (what.length ? ', ' + esc(what.join(', ')) : '') + '">' + tileHtml(u.a) +
      '<span class="rb-it-b"><span class="rb-it-t">' + esc(what[0] || 'Planned') + '</span>' + (what.length > 1 ? '<span class="rb-it-k">' + esc(what.length - 1 === 1 ? 'and 1 more' : 'and ' + (what.length - 1) + ' more') + '</span>' : '') + '</span></button>';
    if (on) {
      h += '<div class="rb-it-more">';
      if (DS.stops.length) h += '<ol class="rb-map-ol">' + DS.stops.map(function (o) {
        return '<li><span class="rb-map-n" aria-hidden="true">' + o.n + '</span><span class="rb-map-b"><button type="button" class="rb-map-t" data-open="' + esc(o.open) + '" aria-haspopup="dialog">' + esc(o.label) + '</button>' +
          (o.sub || o.parts.length ? '<span class="rb-map-k">' + esc([o.sub || '', o.parts.join(' and ').replace(/ and (.)/g, function (m, c) { return ' and ' + c.toLowerCase(); })].filter(Boolean).join(' \u00b7 ')) + '</span>' : '') + '</span></li>';
      }).join('') + '</ol>';
      DS.far.filter(function (f) { return f.city; }).forEach(function (f) { h += '<p class="rb-map-far">' + esc(f.label) + ': <span class="provenance-gap">' + esc(tp.tripMapDay.farTime(f.ll, u.a)) + '</span> from ' + esc(tp.dayStays(u.a)[0] || 'where you\u2019re staying') + '.</p>'; });
      h += '</div>';
    }
    return h + '</li>';
  }
  var WK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  function freeHtml(u, on) {
    var n = u.z - u.a + 1, gid = 'rb-it-g' + u.a;
    var h = '<li class="rb-it-li rb-it-free' + (on ? ' is-on' : '') + '"><button type="button" class="rb-it-row" data-rb-mday="' + u.a + '" aria-pressed="' + (on && mapPick === null) + '" aria-expanded="' + on + '"' + (on && n > 1 ? ' aria-controls="' + gid + '"' : '') + ' aria-label="' + esc(freeLabel(u)) + '">' +
      '<span class="rb-it-tile is-free" aria-hidden="true"><span class="rb-it-n">' + n + '</span><span class="rb-it-w">free</span></span>' +
      '<span class="rb-it-b"><span class="rb-it-t">' + esc(spanText(u)) + '</span><span class="rb-it-k">' + esc(freeCount(u)) + ', nothing planned yet</span></span></button>';
    if (!on) return h + '</li>';
    h += '<div class="rb-it-more">';
    if (n > 1) {
      // Only the run's own dates, in weekday columns from Monday; the days either side of the run stay empty
      var lead = (dateOf(u.a).getUTCDay() + 6) % 7, cells = '';
      for (var e = 0; e < lead; e++) cells += '<span class="rb-fd-x" aria-hidden="true"></span>';
      for (var d = u.a; d <= u.z; d++) {
        var s = sugOf(d).length, pk = mapPick === d;
        cells += '<button type="button" class="rb-fd' + (s ? ' has-ideas' : '') + '" data-rb-mpick="' + d + '" aria-pressed="' + pk + '" aria-label="' + esc(dayLabel(d)) + (s ? ', ' + s + (s === 1 ? ' idea' : ' ideas') : ', no ideas yet') + '"><span class="rb-fd-n">' + dateOf(d).getUTCDate() + '</span><span class="rb-fd-dot" aria-hidden="true"></span></button>';
      }
      h += '<div class="rb-fd-cal" id="' + gid + '" role="group" aria-label="Pick one of these ' + n + ' days to see its ideas on the map">' +
        '<p class="rb-fd-hint" aria-hidden="true">' + (mapPick === null ? 'Pick a day to see its ideas on the map' : 'Tap ' + esc(dayLabel(mapPick).replace(/ \w+$/, '')) + ' again for all ' + n + ' days') + '</p>' +
        '<div class="rb-fd-grid">' + WK.map(function (w) { return '<span class="rb-fd-w" aria-hidden="true">' + w + '</span>'; }).join('') + cells + '</div></div>';
    }
    var d1 = n === 1 ? u.a : mapPick;
    if (d1 !== null) {
      var S = sugOf(d1);
      h += '<div class="rb-fd-day">' + (n > 1 ? '<h3 class="rb-map-h">' + esc(dayLabel(d1)) + '</h3>' : '') +
        (S.length ? '<p class="rb-map-none">Ideas for this day, shown on the map:</p><ul class="rb-fd-ideas">' + S.map(function (i) { return '<li><span class="rb-fd-ring" aria-hidden="true"></span><button type="button" class="rb-map-t" data-open="' + esc(i.open) + '" aria-haspopup="dialog">' + esc(i.title) + '</button></li>'; }).join('') + '</ul>'
          : '<p class="rb-map-none">No ideas on the map for this day yet.</p>') +
        '<button type="button" class="rb-act rb-fd-find" data-rb-mideas="' + d1 + '" aria-haspopup="dialog">Find ideas for this day<span class="visually-hidden">, ' + esc(dayLabel(d1)) + '</span></button></div>';
    }
    return h + '</div></li>';
  }
  // A row: shows it, or back to All days if it is already showing. A date in a free run: shows its ideas, or the whole run again
  function mapGo(d, pick) {
    var U = mapU, cu = mapD === ALL ? null : unitAt(U, mapD), nu = d === ALL ? null : unitAt(U, d), focus;
    if (pick !== undefined) {
      if (!cu || !cu.free) return;
      mapPick = mapPick === pick ? null : pick; focus = '[data-rb-mpick="' + pick + '"]';
    } else if (nu && cu === nu && (!nu.free || mapPick === null)) { mapD = ALL; mapFree = false; mapPick = null; focus = '[data-rb-mday="' + nu.a + '"]'; }
    else if (nu && cu === nu) { mapPick = null; focus = '[data-rb-mday="' + nu.a + '"]'; }   // a date picked: the run's row goes back to the whole run
    else { mapD = nu ? nu.a : ALL; mapFree = !!(nu && nu.free); mapPick = null; focus = '[data-rb-mday="' + (nu ? nu.a : ALL) + '"]'; }
    var sum = mapEl.querySelector('.rb-map-sum'), h = itHtml(); sum.innerHTML = h; mapDrawn = h;
    var f = sum.querySelector(focus); if (f) f.focus({ preventScroll: true });
    showOnMap();
    var open = sum.querySelector('.rb-it-li.is-on .rb-it-more');
    if (open && !reduce.matches && open.animate && pick === undefined) open.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2, 0, 0, 1)' });
    tp.say(shown().say + '.');
  }
  document.getElementById('tp-phone').addEventListener('tp:tlclose', mapGive);
  function building() { return !!(window.tpFlowC && window.tpFlowC.step()); }
  // A sheet over the plan has closed (focus is back in the plan, or the stack says so): what was planned in it arrives
  document.addEventListener('tp:stackclose', function () { setTimeout(playNew, 0); });
  root.addEventListener('focusin', playNew);
  // The questions' answers reach the sheet as they are given
  phoneEl().addEventListener('tp:state', function () { if (building()) render(); });
  function phoneEl() { return document.getElementById('tp-phone'); }

  /* ---------- Choosing a day ---------- */
  function inSel(d) { if (sel === null) return false; var u = sel === cur ? unitOf(cur) : [sel, sel]; return d >= u[0] && d <= u[1]; }
  function syncSel() {
    if (!calEl) return;
    var tabD = sel !== null ? sel : M0 && M0.range ? M0.range.a : null;
    var u = sel !== null && sel === cur ? unitOf(cur) : [sel, sel];   // a run open in its sheet: all its days
    calEl.querySelectorAll('.v1-pc-d').forEach(function (b) { var z = +b.dataset.z, on = sel !== null && z >= u[0] && z <= u[1]; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.tabIndex = +b.dataset.z === tabD ? 0 : -1; });
    listEl.querySelectorAll('.rb-row').forEach(function (r) { var on = sel !== null && sel >= +r.dataset.d && sel <= +(r.dataset.dz || r.dataset.d); r.classList.toggle('is-sel', on); if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
  }
  // The day's row comes to the top of the sheet, inside it only
  function scroller() { return panel; }
  function keepRow(row, instant) {
    var sc = scroller(); if (!sc) return;
    var top = sc.scrollTop + row.getBoundingClientRect().top - sc.getBoundingClientRect().top - 12;
    sc.scrollTo({ top: Math.max(0, top), behavior: instant || reduce.matches ? 'auto' : 'smooth' });
  }
  function goTo(d, focus, instant) {
    if (!calEl) return;
    d = Math.max(0, Math.min(NDAYS - 1, d)); sel = d; syncSel();
    var row = rowOf(d); if (row) keepRow(row, instant);
    if (focus) { var b = calEl.querySelector('[data-z="' + d + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  // Opens at the top, on the calendar; asked for a day (See your match day), on that day's row
  var outNote = '';
  function openOn(at) {
    outNote = at && at.note || ''; openDays = {}; openIts = {};
    if (at && at.day != null) { M0 = M0 || model(); openDays[listUnit(Math.max(0, Math.min(NDAYS - 1, at.day)))[0]] = true; }   // See your match day: that day comes open
    sel = at && at.day != null ? Math.max(0, Math.min(NDAYS - 1, at.day)) : null;
    mapD = at && at.day != null ? sel : ALL; mapPick = null;   // the Map view opens on the whole trip, or on the day asked for
    render(); if (view === 'map') requestAnimationFrame(render);   // the map is lent once the sheet is up
    if (!M0 || !M0.n) return;
    outEl.innerHTML = outNote ? '<p class="tp-dc-out">' + esc(outNote) + '</p>' : '';
    syncSel();
    if (sel !== null) requestAnimationFrame(function () { var row = rowOf(sel); if (row) keepRow(row, true); }); // the sheet's height is known once it is up
  }
  // Arrow keys move through the calendar's days: left and right a day, up and down a week
  root.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.v1-pc-d'); if (!b || !calEl.contains(b)) return;
    var step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (!step) return;
    var nb = calEl.querySelector('[data-z="' + (+b.dataset.z + step) + '"]'); if (!nb) return;
    e.preventDefault(); b.tabIndex = -1; nb.tabIndex = 0; nb.focus({ preventScroll: true });
  });

  /* ---------- What people do ---------- */
  function item(id) { return state.added.filter(function (x) { return x.id === id; })[0]; }
  // Remove on an added thing (Move opens its calendar, move:<id>), in the list (scope: the plan) or in the day's sheet (scope: the sheet's day)
  function acts(b, scope) {
    var ds = b.dataset, inSheet = scope !== root;
    function back(d) { var f = inSheet ? scope.isConnected ? scope.querySelector('.pd-t') : pdEl() && pdEl().querySelector('.pd-t') : headOf(d); if (f) f.focus({ preventScroll: true }); }
    function q(s) { return (inSheet ? pdEl() : root).querySelector(s); }
    if (ds.dcRemove) {
      var gone = item(ds.dcRemove); if (!gone) return true;
      var li = b.closest('.rb-it'), next = li && (li.nextElementSibling || li.previousElementSibling), nextId = next && next.dataset.id, gd = itemDay(gone);
      tp.removeItem(gone.id); tp.say(gone.title + ' removed from your plan. ' + state.added.length + ' added.'); render();
      var f = nextId && q('[data-dc-open="' + CSS.escape(nextId) + '"], [data-open="item:' + CSS.escape(nextId) + '"]');
      if (f) f.focus({ preventScroll: true }); else back(gd);
      return true;
    }
    return false;
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    var ds = b.dataset;
    if (ds.rbView) { if (view !== ds.rbView) { view = ds.rbView; sel = null; render(); root.querySelector('[data-rb-view="' + view + '"]').focus({ preventScroll: true }); tp.say(view === 'list' ? 'Your days as a list.' : view === 'map' ? 'Your days on a map, ' + (mapD === ALL ? 'your whole trip' : dayLabel(mapD)) + '.' : 'Your days as a calendar.'); } return; }
    // Map: a day chip shows that day; a day with nothing planned opens its sheet, where its ideas are
    if (ds.rbMday !== undefined) { mapGo(ds.rbMday === ALL ? ALL : +ds.rbMday); return; }
    if (ds.rbMpick !== undefined) { mapGo(null, +ds.rbMpick); return; }
    if (ds.rbMideas !== undefined) { openDay(+ds.rbMideas, b); return; }
    // A day on the calendar opens its sheet over the plan, or on desktop its sidebar beside it. With the sidebar up,
    // another day turns it to that day, and the day it shows closes it
    if (ds.z !== undefined && calEl.contains(b)) {
      var zd = +ds.z;
      if (sideUp()) { var su = unitOf(cur); if (zd >= su[0] && zd <= su[1]) tp.stackClose(); else swapDay(zd, null); return; }
      if (!building()) { openDay(zd, b); return; }
      if (sel === zd) { sel = null; syncSel(); return; }
      goTo(zd, false);
      var head = headOf(zd); if (head) head.focus({ preventScroll: true });
      tp.say(dayLabel(zd) + '.'); return;
    }
    // The compact list: a day or a thing opens and closes where it is. Only that row is drawn again, so nothing else moves
    if (ds.rbcDay !== undefined || ds.rbcIt !== undefined) {
      var cd = +b.closest('.rb-row').dataset.d;
      if (ds.rbcDay !== undefined) { if (openDays[cd]) delete openDays[cd]; else openDays[cd] = true; }
      else { if (openIts[ds.rbcIt]) delete openIts[ds.rbcIt]; else openIts[ds.rbcIt] = true; }
      redrawRow(cd, ds.rbcDay !== undefined ? '[data-rbc-day="' + cd + '"]' : '[data-rbc-it="' + CSS.escape(ds.rbcIt) + '"]');
      return;
    }
    if (ds.dcOpen) { tp.openSheet('item:' + ds.dcOpen, b); return; }
    if (ds.dcMatch) { tp.openSheet('match:' + ds.dcMatch, b); return; }
    if ((ds.clPick || ds.clDone) && clashClick(b, function (fs) { render(); var f = fs && root.querySelector(fs); if (f) f.focus({ preventScroll: true }); })) return;
    acts(b, root);
  });

  function redrawRow(d, focusSel) {
    var r = rowOf(d), day = M0 && M0.byD[d]; if (!r || !day) return;
    var t = document.createElement('ul'); t.innerHTML = rowHtml(day); var n = t.firstElementChild; r.replaceWith(n);
    var f = n.querySelector(focusSel); if (f) f.focus({ preventScroll: true });
    syncSel(); L.refresh();
  }
  function measureFoot() { if (!panel) return; var fh = foot && foot.offsetParent ? foot.offsetHeight : 0; panel.style.scrollPaddingBottom = (fh + 8) + 'px'; panel.style.scrollPaddingTop = '12px'; }
  if (window.ResizeObserver && panel) new ResizeObserver(measureFoot).observe(panel);
  if (window.ResizeObserver && foot) new ResizeObserver(measureFoot).observe(foot);

  window.tpPlan = {
    render: function () { render(); },
    goTo: goTo,
    openOn: openOn,
    showDay: showDay,
    dayShown: dayShown,
    // The day's sheet, for the sheet frame to draw (v1-third-half.js, openPm 'day:<d>')
    dayView: function (d) { if (!M0) render(); if (!M0 || !M0.byD[d]) return null; if (cur !== d) openAt(d); var u = unitOf(cur); return { html: dayHtml(), title: spanLabel(u[0], u[1]) }; },
    focusCurrent: function () { var b = sel !== null && calEl ? calEl.querySelector('[data-z="' + sel + '"]') : null; if (b) b.focus({ preventScroll: true }); },
    same: function (el) {
      var ds = el.dataset || {}, k = ['dcOpen', 'dcMatch', 'open', 'z'].filter(function (x) { return ds[x] !== undefined; })[0];
      var hit = k ? root.querySelector('[data-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '="' + CSS.escape(ds[k]) + '"]') : null;
      return hit;
    },
    addButton: function (d) { return root.querySelector('[data-bd-fill="' + d + 'all"], [data-bd-fill="' + d + 'am"], [data-bd-fill="' + d + 'pm"]'); }, // the day's first Show more ideas
    flash: function (ids) { flashIds = ids.slice(); render(); setTimeout(function () { root.querySelectorAll('.rb-it.is-flash').forEach(function (el) { el.classList.remove('is-flash'); }); }, 1600); }
  };
  render();
})();
