/* THE YOUR PLAN SHEET (28 Nov 2026; the calendar replaced the ribbon of days on 9 Dec 2026, asked for after testing: the
   ribbon's zoom jumped between ten days and the whole tournament, and nobody could see their trip at once). Top to bottom:
   - Calendar or List, one at a time (9 Dec 2026, asked for: the sheet is about the calendar and sharing);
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
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Oct', 'Nov'], MONTH = { 9: 'October', 10: 'November' }, WDN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  var NDAYS = 44;
  var moving = null, flashIds = [];
  function dateOf(d) { return new Date(Date.UTC(2027, 9, 1 + d)); }
  function dayLabel(d) { var x = dateOf(d); return WD[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth() - 9]; }
  // A match's name: the teams, or for a later round the round's own name, whoever could play in it (9 Dec 2026, from testing: a
  // picked "Round of 16 (match 1)" showed here as "2nd Pool C v 2nd Pool F", which read as a different game)
  function mName(f) { return K.matchName(f); }
  function koSub(f) { return K.isKo(f) ? '<span class="rb-m2">' + esc(K.koLine(f)) + '</span>' : ''; }
  function flags(f) { var t = f.t ? f.t.split(' v ') : []; return t.length === 2 && tp.flag(t[0]) && tp.flag(t[1]) ? '<span class="tp-dc-flags" aria-hidden="true">' + tp.flag(t[0]) + tp.flag(t[1]) + '</span>' : ''; }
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
  function isAway(d) { return away.indexOf(d) > -1; }
  function setAway(days, on) {
    away = away.filter(function (d) { return days.indexOf(d) < 0; }); if (on) away = away.concat(days);
    try { localStorage.setItem('tp-away-v1', JSON.stringify(away)); } catch (e) {}
  }
  tp.awayDay = isAway;

  /* ---------- The days and what is on them ---------- */
  function model() {
    var trip = state.trip, range = trip && trip.from && trip.to ? { a: tp.isoDay(trip.from), z: tp.isoDay(trip.to) } : null;
    var own = tp.own(), ms = own ? tp.userMatches() : [];
    var extra = own ? tp.allMatches().filter(function (m) { return m.vis && !m.on; }) : [];
    var items = state.added.filter(function (it) { return it.kind !== 'match' && !it.unplaced && itemDay(it) !== null; });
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
      var kinds = [];
      if (range && range.a !== range.z && d === range.a) kinds.push('Arrival day');
      if (dm.length) kinds.push(!dm.every(function (m) { return m.f.a; }) ? 'Match day' : dm.some(function (m) { return K.hasTicket && K.hasTicket(m); }) ? 'Away day' : 'Watch day'); // interstate only: a free day in NSW, the match to watch (30 Nov 2026)
      if (range && range.a !== range.z && d === range.z) kinds.push('Last day');
      if (kos.length && !dm.length) kinds.push('Later round');
      // A day with nothing on it has no kind: its blocks say Nothing planned yet (9 Dec 2026, from testing: FREE DAY read as
      // costs nothing, and still headed days that held a trip)
      var has = !!(dm.length || its.length || nights.length || dx.length || kos.length);
      if (!has && isAway(d)) kinds.push('Away');
      return { d: d, ms: dm, kos: kos, extra: dx, its: its, nights: nights, kinds: kinds, has: has, away: !has && isAway(d), inTrip: !range || (d >= range.a && d <= range.z) };
    });
    var nsw = 0, planned = 0, spare = 0;
    out.forEach(function (x) { if (!x.inTrip) return; nsw += x.ms.filter(function (m) { return !m.f.a; }).length; planned += x.its.length; if (!x.has) spare++; });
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
      out.push({ k: m.f.a ? (K.hasTicket && K.hasTicket(m) ? 'gone' : 'away') : 'nsw', f: m.f, name: mName(m.f), time: m.f.k || '', go: mix ? (go.indexOf(m) > -1 ? 'yes' : 'no') : '', g: go.indexOf(m) > -1 });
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
  function notInBlocks(blk) { return function (x) { return !(x.it && (x.it.slots || (blk && blk.indexOf('data-bd-it="' + esc(x.it.id) + '@') > -1))); }; }
  /* How far from where they stay: a straight line from the place nearer to it (the prototype's coordinates), marked in pink */
  function distHtml(ll) {
    if (!ll || !G || !K.placesOf().length) return '';
    var s = K.ttStay(ll); if (!s || !s.label) return '';
    return '<span class="rb-m2">' + GAP(s.label) + ' from ' + esc(s.stay) + '</span>';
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
  /* One thing on a day. acts: the Change day and Remove buttons (the rows have them, the day's card does not) */
  function thingHtml(x, day, acts, sheet) {
    if (x.k === 'night') {
      return '<li class="rb-it"><span class="ph-img rb-img" ' + tp.imgKey(x.it.title).replace(/^\s+/, '') + ' aria-hidden="true"></span><div class="rb-it-b"><span class="rb-nm">' + esc(x.name) + '</span><span class="rb-m2">' + esc(x.it.kindLabel || 'Longer trip') + '</span></div></li>';
    }
    if (x.it) {
      var it = x.it, time = itemTime(it, day), open = moving === it.id, mv = open ? tp.itemMoves(it) : [], cl = tp.tlClash ? tp.tlClash(it.id) : null, clash = '';
      if (cl) {
        var who = cl.filter(function (c) { return !c.closed; }), shut = cl.some(function (c) { return c.closed; });
        clash = '<span class="rb-m2 rb-clash">' + (who.length ? 'Clashes with ' + esc(tp.list(who.map(function (c) { return c.name + ', ' + c.day; }))) + '. ' : '') + (shut ? 'It is closed that day (opening hours). ' : '') + 'Nothing has been moved.</span>';
      }
      var h = '<li class="rb-it' + (flashIds.indexOf(it.id) > -1 ? ' is-flash' : '') + '" data-id="' + esc(it.id) + '"><span class="ph-img rb-img"' + tp.imgKey(it.title) + ' aria-hidden="true"></span><div class="rb-it-b">' +
        '<button type="button" class="rb-nm rb-nm--b" ' + (sheet ? 'data-open="item:' : 'data-dc-open="') + esc(it.id) + '" aria-haspopup="dialog">' + esc(it.title) + '</button>' +
        '<span class="rb-m2">' + esc(it.kindLabel || 'Added') + (tp.itemPlace(it) ? ' · ' + esc(tp.itemPlace(it)) : '') + '</span>' + (time ? '<span class="rb-m2">' + esc(time) + '</span>' : '') + (it.slots || it.idea ? '' : distHtml(tp.itemLL ? tp.itemLL(it) : null))   /* an idea's place line already gives its travel time */ + clash;
      if (acts) {
        h += '<div class="rb-acts">' + (it.kind !== 'screening' ? '<button type="button" class="rb-act" data-dc-move="' + esc(it.id) + '" aria-expanded="' + open + '"><svg class="tp-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg><span>Change day</span><span class="visually-hidden">: ' + esc(it.title) + '</span></button>' : '') +
          '<button type="button" class="rb-act" data-dc-remove="' + esc(it.id) + '">' + window.tpIcons.remove + '<span>Remove</span><span class="visually-hidden">: ' + esc(it.title) + '</span></button></div>';
        if (open) {
          h += mv.length ? '<div class="rb-move" role="group" aria-label="Move ' + esc(it.title) + ' to"><p class="rb-move-h">Move it to</p>' + mv.map(function (m) { return '<button type="button" class="tp-chip" data-dc-to="' + m.day + '" data-dc-id="' + esc(it.id) + '">' + esc(m.label) + '</button>'; }).join('') + '</div>'
            : '<p class="rb-move-none">No other days fit it now. Remove it, or change your days.</p>';
        }
      }
      return h + '</div></li>';
    }
    var f = x.f;
    // A later round they have not picked: its name, who could be in it, when and where. No Add here: going is changed in one
    // place, Your matches, and the row offers where to watch it (9 Dec 2026, from testing)
    if (x.k === 'tbd') {
      return '<li class="rb-it rb-it--ko"><div class="rb-it-b"><span class="rb-nm">' + esc(x.name) + '</span>' + koSub(f) + '<span class="rb-m2">' + (f.k ? esc(f.k) + ' Sydney time' : TBC) + ' · ' + esc(VN(f.v) + ', ' + f.p) + '</span>' + distHtml(tp.venueLL(f.v)) + '</div></li>';
    }
    var mt = (day.ms.concat(day.extra)).filter(function (q) { return q.f === f; })[0], key = mt ? mt.key : x.key || '', where = f.a ? VN(f.v) + ', ' + f.a + ' (interstate)' : VN(f.v) + ', ' + f.p;
    if (x.go === 'no') {
      return '<li class="rb-it rb-it--m rb-it--not"><div class="rb-it-b"><span class="rb-go">Not going</span><button type="button" class="rb-nm rb-nm--b" ' + (sheet ? 'data-open="match:' : 'data-dc-match="') + esc(key) + '" aria-haspopup="dialog">' + esc(x.name) + '</button>' +
        '<span class="rb-m2">' + (f.k ? esc(f.k) + ' Sydney time' : TBC) + ' \u00b7 ' + esc(f.a || f.p) + (x.far ? '' : ' \u00b7 to watch in NSW') + '</span></div></li>';
    }
    return '<li class="rb-it rb-it--m' + (f.a ? ' is-away' : '') + '">' + (x.go === 'yes' ? '<span class="rb-go">You\u2019re going</span>' : '') + flags(f) + '<div class="rb-it-b"><button type="button" class="rb-nm rb-nm--b" ' + (sheet ? 'data-open="match:' : 'data-dc-match="') + esc(key) + '" aria-haspopup="dialog">' + esc(x.name) + '</button>' + koSub(f) +
      '<span class="rb-m2">' + (f.k ? esc(f.k) + ' Sydney time' : TBC) + (x.k === 'watch' ? ' · to watch in NSW' : '') + '</span><span class="rb-m2">' + esc(where) + '</span>' + (f.a ? '' : distHtml(tp.venueLL(f.v))) + '</div></li>';
  }

  /* ---------- The calendar ----------
     The trip's days in weeks, a month at a time, under a weekday row. Each day is a button with its date and two marks, the
     morning and the afternoon, in the states the blocks have everywhere (tp.stayGrid: nothing planned, planned, a match, not
     available). One component with Choose a day, so its classes and styles are that calendar's (v1-ideas-list.css, v1-pc-). */
  var M0 = null, sel = null, calEl, listEl, outEl, viewEl, wideOn = false, view = 'cal';
  function build() {
    root.innerHTML = '<div class="rb-out" id="rb-out"></div><div class="rb-nar"><p id="rb-nar-1"></p><p id="rb-nar-2"></p></div><div class="rb-view" id="rb-view" role="group" aria-label="Show your days as">' +
      '<button type="button" class="rb-view-b" data-rb-view="cal">Calendar</button><button type="button" class="rb-view-b" data-rb-view="list">List</button></div>' +
      '<section class="pc" id="pc" aria-label="Your days, as a calendar"></section><ol class="rb-list" id="rb-list" aria-label="Your days, one by one"></ol>';
    calEl = root.querySelector('#pc'); listEl = root.querySelector('#rb-list'); outEl = root.querySelector('#rb-out'); viewEl = root.querySelector('#rb-view');
    // The trip's opening sentences, quietly, above the calendar (9 Dec 2026, asked for): the same words and controls as the plan page's
    L.register(root.querySelector('#rb-nar-1'), root.querySelector('#rb-nar-2'), 'rb-nar-');
  }
  /* What is on a day shows as small pictures under its date (9 Dec 2026, asked for; they replaced the morning and afternoon
     marks): a match as its two flags (a knockout round as a diamond, see below), anything planned as its
     photo. Two fit; more are counted. A picture for something just planned pops in once the calendar is back in view:
     seenUsed is what was planned at the last draw, newUsed what has been planned since and not yet shown arriving. */
  var seenUsed = null, newUsed = {}, calDrawn = '';
  function thumbs(day, used) {
    if (!day) return '';
    var out = [];
    // A day belongs to the match they are going to (10 Dec 2026, asked for): only its flags show. A day with none keeps the match it is about
    var gm = day.ms.filter(function (m) { return tp.goingTo(m); });
    /* A knockout round is a diamond, the mark the dates calendar gives the later rounds (10 Dec 2026, asked for): on its own
       when it is on in their days and they are not going, inside a ticket when they are. One mark a day, the ticket first. */
    var kms = day.ms.filter(function (m) { return K.isKo && K.isKo(m.f); }), kgo = kms.some(function (m) { return tp.goingTo(m); });
    if (kms.length || day.kos.length) out.push(kgo ? KO_TICKET : KO_MARK);
    (gm.length ? gm : day.ms).forEach(function (m) {
      if (K.isKo && K.isKo(m.f)) return;
      var t = m.f.t ? m.f.t.split(' v ') : [], fl = t.length === 2 && tp.flag(t[0]) && tp.flag(t[1]);
      if (fl) out.push('<span class="pc-th pc-th--m">' + tp.flag(t[0]) + tp.flag(t[1]) + '</span>');
    });
    day.its.concat(day.nights.map(function (x) { return x.it; })).forEach(function (it) {
      var k = day.d + ':' + it.id; used[k] = true;
      out.push('<span class="ph-img pc-th pc-th--p"' + tp.imgKey(it.title) + ' data-k="' + esc(k) + '"></span>');
    });
    return out.slice(0, 2).join('') + (out.length > 2 ? '<span class="pc-more">+' + (out.length - 2) + '</span>' : '');
  }
  function covered() { return !root.offsetParent || !!root.closest('[inert]'); }
  function playNew() {
    if (!calEl || covered()) return;
    Object.keys(newUsed).forEach(function (k) { var i = calEl.querySelector('.pc-th[data-k="' + CSS.escape(k) + '"]'); if (i) i.classList.add('is-new'); });
    newUsed = {};
  }
  var KO_MARK = '<svg class="pc-th pc-ko" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M6 1l5 5-5 5-5-5z" fill="currentColor"/></svg>';
  var KO_TICKET = '<svg class="pc-th pc-ko pc-ko--go" viewBox="0 0 30 18" aria-hidden="true" focusable="false"><path d="M3 1.75h24A1.25 1.25 0 0 1 28.25 3v3.2a2.8 2.8 0 0 0 0 5.6V15A1.25 1.25 0 0 1 27 16.25H3A1.25 1.25 0 0 1 1.75 15v-3.2a2.8 2.8 0 0 0 0-5.6V3A1.25 1.25 0 0 1 3 1.75z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15 4.5L19.5 9 15 13.500 10.5 9z" fill="currentColor"/></svg>';
  var PLUS = '<svg class="pc-plus" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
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
        var r = q.r, day = M.byD[r.d], th = day ? thingsOf(day) : [], on = sel === r.d;
        var say = dayLabel(r.d) + (day && day.kinds.length ? ', ' + day.kinds.join(', ') : '') + (th.length ? ': ' + th.map(function (t) { return t.name + (t.time ? ' at ' + t.time : '') + (t.go === 'no' ? ', not going' : ''); }).join('; ') : r.am.travel || r.pm.travel ? ': travel' : day && day.away ? '' : ': nothing planned yet');
        /* How a day's cell looks (9 Dec 2026, asked for): nothing on it, a grey dashed outline; room left, a plus at its
           foot; full (no free morning or afternoon), a soft fill and no plus; a clash, the warning colour; away, grey. */
        var room = r.am.s === 'free' || r.pm.s === 'free', mc = tp.matchClash ? tp.matchClash(r.d) : null;
        var clash = !!mc || !!(day && tp.tlClash && day.its.some(function (it) { return tp.tlClash(it.id); }));
        // Away (10 Dec 2026, asked for): a day marked away, or one whose match they are going to is interstate. The word sits where the plus would
        var gms = day ? day.ms.filter(function (m) { return tp.goingTo(m); }) : [], awayDay = !!day && !clash && (day.away || (gms.length > 0 && gms.every(function (m) { return !!m.f.a; })));
        var look = awayDay ? ' is-away' : (day && !day.has && room ? ' is-empty' : '') + (!room ? ' is-full' : '') + (clash ? ' is-clash' : '');
        if (clash) say += '. Clash';
        h += '<button type="button" class="v1-pc-d is-free' + (on ? ' is-sel' : '') + look + '" aria-haspopup="dialog" data-z="' + r.d + '" tabindex="' + (r.d === tab ? 0 : -1) + '" aria-pressed="' + on + '" aria-label="' + esc(say) + '"><span class="v1-pc-n">' + q.x.getUTCDate() + '</span><span class="pc-ths" aria-hidden="true">' + thumbs(day, used) + '</span>' + (clash ? WARN.replace('rb-cl-i', 'rb-cl-i pc-warn') : awayDay ? '<span class="pc-away" aria-hidden="true">Away</span>' : room ? PLUS : '')   /* a clash: the panel's own mark where the plus sits, so the cell and the open day read as one (10 Dec 2026, asked for) */ + '</button>';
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
  function bodyHtml(day, sheet) {
    var d = day.d, aw = awayCities(day), W = window.TP_WORDS || {}, ths = thingsOf(day), h = '';
    var blk = day.inTrip && tp.dayBlocks ? tp.dayBlocks(d, sheet) : '';
    if (day.kinds.length && !sheet) h += '<p class="rb-r-k">' + esc(day.kinds.join(' · ')) + '</p>';
    if (!day.has) return h + (blk || '<p class="rb-r-free">Nothing planned yet</p>');
    var mc = tp.matchClash ? tp.matchClash(d) : null;
    /* A real clash: two matches they picked and cannot both be at. It is settled where it shows (10 Dec 2026, asked for: the
       line and its link were easy to miss, and led away to Your matches): a panel in the warning colour holds the matches
       as cards, the Your matches card, of which one is chosen; Done saves it and the others become Not going. Nothing
       changes until Done, and the choice is kept if the day is redrawn first (check 10). Placeholder copy */
    var inClash = [];
    if (mc) {
      inClash = mc.ms.map(function (m) { return m.f; });
      var pick = clashSel[d], hid = 'rb-cl-h-' + d + (sheet ? 's' : 'l');
      h += '<div class="rb-cl" role="group" aria-labelledby="' + hid + '"><p class="rb-cl-h" id="' + hid + '">' + WARN + '<span>You can\u2019t be at both</span></p>' +
        '<p class="rb-cl-p">' + esc(mc.kind === 'time' ? 'These matches kick off at the same time.' : 'These matches are in ' + mc.ms.map(function (m) { return m.f.a || (window.cnVenueCity || {})[m.f.v] || m.f.p; }).filter(function (c, i, a2) { return a2.indexOf(c) === i; }).join(' and ') + ' on the same day.') + ' Choose the one you\u2019re going to.</p><ul class="tp-ms-l rb-cl-l">' +
        mc.ms.map(function (m) {
          var f = m.f, t = f.t ? f.t.split(' v ') : [], where = f.a ? 'Played in ' + f.a : VN(f.v) + (f.p ? ', ' + f.p : ''), on = pick === m.key;
          function fl(n) { var g = tp.flag ? tp.flag(n) : ''; return g ? '<span class="tp-ms-flag" aria-hidden="true">' + g + '</span>' : ''; }
          return '<li><button type="button" class="tp-ms-c" data-cl-pick="' + esc(m.key) + '" data-cl-day="' + d + '" aria-pressed="' + on + '">' +
            '<span class="tp-ms-top"><span class="tp-ms-d">' + (f.k ? esc(f.k) + ' Sydney time' : TBC) + '</span><span class="tp-ms-tick" aria-hidden="true">' + TICK + '</span></span>' +
            '<span class="tp-ms-n">' + (t.length === 2 ? fl(t[0]) + esc(t[0]) + ' <span class="tp-ms-v">v</span> ' + fl(t[1]) + esc(t[1]) : esc(mName(f))) + '</span>' +
            '<span class="tp-ms-w">' + esc(where) + '</span></button></li>';
        }).join('') + '</ul><button type="button" class="tp-pill rb-cl-done" data-cl-done="' + d + '"' + (pick ? '' : ' disabled') + '>Done</button></div>';
    }
    // The match first, then where to watch it (3 Dec 2026, Experimental: the watch line used to come before the match it is for)
    var plain = ths.filter(notInBlocks(blk)).filter(function (q) { return !(q.f && inClash.indexOf(q.f) > -1); });   // the clash's matches are its cards
    if (plain.length) h += '<ul class="rb-things">' + plain.map(function (q) { return thingHtml(q, day, true, sheet); }).join('') + '</ul>';
    // A match they are not at, interstate or a later round they have not picked: the fan zone to watch it at, with Add
    if (aw) h += '<div class="rb-watch"><p class="rb-m2">' + esc(W.awayLine ? W.awayLine(aw) : 'Played in ' + tp.list(aw) + '. Watch it in NSW.') + '</p>' + (tp.fanOffers && day.inTrip ? tp.fanOffers(d) : '') + '</div>';
    else if (day.kos.length && tp.fanOffers && day.inTrip) h += '<div class="rb-watch">' + tp.fanOffers(d) + '</div>';
    return h + blk;
  }
  var clashSel = {};
  var WARN = '<svg class="rb-cl-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.2l6.3 11H1.7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6.5v3.2M8 11.6v.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var TICK = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
  function rowHtml(day) {
    var d = day.d, x = dateOf(d), on = sel === d;
    return '<li class="rb-row' + (on ? ' is-sel' : '') + (day.has ? '' : ' is-free') + '" data-d="' + d + '"' + (on ? ' aria-current="true"' : '') + '>' +
      '<span class="rb-r-date" id="rb-r-' + d + '" tabindex="-1"><b>' + x.getUTCDate() + '</b><small>' + WD[x.getUTCDay()] + '</small><span class="visually-hidden">' + esc(dayLabel(d)) + '</span></span><div class="rb-r-b">' + bodyHtml(day, false) + '</div></li>';
  }
  function listHtml() { return M0.days.filter(function (x) { return x.inTrip || x.has; }).map(rowHtml).join(''); }


  /* ---------- The day's sheet (9 Dec 2026, asked for) ----------
     A day on the calendar opens its sheet over the plan (v1-third-half.js draws it as 'day:<d>' in the one sheet frame):
     everything on that day, in the order the list has. Previous and next sit above the date and name where they go; a swipe
     sideways does the same (check 10, sideways between equals). Something that runs over several days (a longer trip's
     nights) is one sheet for all of them.
     A day with nothing on it: a stepper says how many days the sheet is for (it takes in the empty days that follow, so
     one answer covers them), a quiet switch marks them away, and the ideas that fit are listed with Add. Left alone, the
     days stay "not planned yet": the prototype does not guess which. Placeholder copy. */
  var cur = null, spanN = 1;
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
  function isOpenDay(d) { var x = M0 && M0.byD[d]; return !!x && x.inTrip && !x.has && !x.away; }
  function roomFrom(d) { var n = 0; while (isOpenDay(d + n)) n++; return n; }
  // Days marked away together stay together: one sheet for the run, so the mark comes off the way it went on
  function awayRun(d) { var x = M0 && M0.byD[d]; if (!x || !x.away) return null; var a = d, z = d; while (M0.byD[a - 1] && M0.byD[a - 1].away) a--; while (M0.byD[z + 1] && M0.byD[z + 1].away) z++; return [a, z]; }
  function runOf(d) { return longSpan(d) || awayRun(d); }
  function unitOf(d) { var l = runOf(d); if (l) return l; return d === cur && spanN > 1 ? [d, d + spanN - 1] : [d, d]; }
  function spanLabel(a, z) {
    if (a === z) return dayLabel(a);
    var x = dateOf(a), y = dateOf(z);
    return WD[x.getUTCDay()] + ' ' + x.getUTCDate() + (x.getUTCMonth() === y.getUTCMonth() ? '' : ' ' + MON[x.getUTCMonth() - 9]) + ' to ' + dayLabel(z);
  }
  function neighbour(dir) {
    var ds = tripDays(), u = unitOf(cur), t = null;
    if (dir > 0) t = ds.filter(function (d) { return d > u[1]; })[0];
    else { var before = ds.filter(function (d) { return d < u[0]; }); t = before[before.length - 1]; }
    if (t === undefined || t === null) return null;
    var l = runOf(t); return l ? l[0] : t;
  }
  var CHEV_L = '<svg class="tp-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV_R = '<svg class="tp-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function dayHtml() {
    var u = unitOf(cur), a = u[0], z = u[1], day = M0.byD[a], many = z > a, prev = neighbour(-1), next = neighbour(1);
    function navLabel(t) { var l = runOf(t); return l ? spanLabel(l[0], l[1]) : dayLabel(t); }
    var h = '<div class="pd" data-pd="' + a + '"><div class="pd-nav">' +
      (prev !== null ? '<button type="button" class="pd-go" data-pd-go="-1">' + CHEV_L + '<span class="visually-hidden">Previous: </span><span>' + esc(navLabel(prev)) + '</span></button>' : '<span></span>') +
      (next !== null ? '<button type="button" class="pd-go" data-pd-go="1"><span class="visually-hidden">Next: </span><span>' + esc(navLabel(next)) + '</span>' + CHEV_R + '</button>' : '') + '</div>';
    h += '<h2 class="cn-pp-title pd-t" id="tp-pm-title" tabindex="-1">' + esc(spanLabel(a, z)) + '</h2>';
    var empty = !longSpan(a) && !day.has;
    if (!empty) {
      for (var d = a; d <= z; d++) {
        var x = M0.byD[d]; if (!x) continue;
        var k = (many ? [dayLabel(d)] : []).concat(x.kinds.filter(function (q) { return q !== 'Away'; }));
        if (k.length) h += '<p class="rb-r-k pd-k' + (many ? ' pd-k--day' : '') + '">' + esc(k.join(' · ')) + '</p>';
        h += '<div class="pd-day">' + bodyHtml(x, true) + '</div>';
      }
      // What else could go on it stays in view once something is planned (10 Dec 2026, asked for). Placeholder copy
      var ds = []; for (var e = a; e <= z; e++) if (M0.byD[e] && M0.byD[e].inTrip) ds.push(e);
      var mo = ds.length && tp.dayMore ? tp.dayMore(ds, 6) : null;
      if (mo && mo.fit) h += '<h3 class="pd-h" id="pd-ideas-h">You still have time for</h3><ul class="v1-ir-list pd-ideas" aria-labelledby="pd-ideas-h">' + mo.fit + '</ul>';
      if (mo && mo.other) h += '<h3 class="pd-h pd-h--o" id="pd-other-h">For another day</h3><ul class="v1-ir-list pd-ideas pd-other" aria-labelledby="pd-other-h">' + mo.other + '</ul>';
      return h + '</div>';
    }
    // Nothing on it: how many days, away or not, and what could go there
    var days = [], aw = day.away, room = aw ? 1 : roomFrom(a), n = aw ? z - a + 1 : Math.max(1, Math.min(spanN, room));
    for (var q = a; q < a + n; q++) days.push(q);
    var kinds = day.kinds.filter(function (q2) { return q2 !== 'Away'; });
    h += '<p class="rb-r-k pd-k">' + esc(kinds.concat([aw ? 'Away' : 'Nothing planned yet']).join(' · ')) + '</p>';
    h += '<div class="pd-set">';
    if (room > 1) h += '<div class="v1-stp pd-stp" role="group" aria-label="How many days"><button type="button" class="v1-stp-b" data-pd-step="-1" aria-label="One day fewer"' + (n > 1 ? '' : ' disabled') + '>' + window.tpIcons.remove + '</button>' +
      '<output class="v1-stp-v" aria-live="polite">' + n + (n === 1 ? ' day' : ' days') + '</output>' +
      '<button type="button" class="v1-stp-b" data-pd-step="1" aria-label="One more day"' + (n < room ? '' : ' disabled') + '>' + window.tpIcons.add + '</button></div>';
    h += '<button type="button" class="pd-away" data-pd-away aria-pressed="' + !!aw + '"><span class="pd-away-box" aria-hidden="true"></span>I’m away ' + (n === 1 ? 'this day' : 'these ' + n + ' days') + '</button></div>';
    if (aw) return h + '<p class="pd-note">Nothing is suggested for ' + (n === 1 ? 'a day' : 'days') + ' you’re away.</p></div>';
    var rows = tp.dayIdeaRows ? tp.dayIdeaRows(days, 6) : '';
    h += rows ? '<h3 class="pd-h" id="pd-ideas-h">Ideas that fit</h3><ul class="v1-ir-list pd-ideas" aria-labelledby="pd-ideas-h">' + rows + '</ul>' : '<p class="pd-note">No ideas fit ' + (n === 1 ? 'this day' : 'these days') + ' yet.</p>';
    return h + '</div>';
  }
  // Draws the open day again in place: after a change, or moving to the day before or after (dir: the side it comes from)
  function drawDay(dir, focusSel) {
    var el = pdEl(); if (!el || cur === null || !M0) return;
    if (!M0.byD[cur]) { var ds = tripDays(); if (!ds.length) return; cur = ds[0]; spanN = 1; }
    var a = document.activeElement, keep = focusSel || (a && el.contains(a) ? snapSel(a) : null), hadFocus = a && el.contains(a);
    var box = document.createElement('div'); box.innerHTML = dayHtml(); var nu = box.firstChild;
    el.replaceWith(nu);
    if (dir && !reduce.matches && nu.animate) nu.animate([{ transform: 'translateX(' + (dir > 0 ? 100 : -100) + '%)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3, .2, .25, 1)' });
    var f = keep && nu.querySelector(keep);
    if (f && !f.disabled) f.focus({ preventScroll: true }); else if (hadFocus || focusSel) nu.querySelector('.pd-t').focus({ preventScroll: true });
  }
  function snapSel(a) {
    var attrs = ['pdGo', 'pdStep', 'pdAway', 'clPick', 'clDone', 'dcMove', 'dcRemove', 'dcTo', 'bdIt', 'bdFill', 'bdMove', 'open'];
    for (var i = 0; i < attrs.length; i++) if (a.dataset[attrs[i]] !== undefined) return '[data-' + attrs[i].replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '="' + CSS.escape(a.dataset[attrs[i]]) + '"]';
    return null;
  }
  function goDay(dir) {
    var t = neighbour(dir); if (t === null) return false;
    cur = t; spanN = 1; sel = cur; syncSel();
    if (tp.sheetSwap) tp.sheetSwap('day:' + cur);
    var cell = calEl && calEl.querySelector('[data-z="' + cur + '"]'); if (cell && tp.stackSetOpener) tp.stackSetOpener(cell);
    var b = pmBody(); if (b) b.scrollTop = 0;
    drawDay(dir, neighbour(dir) !== null ? '[data-pd-go="' + dir + '"]' : '[data-pd-go="' + (-dir) + '"]');
    var ds = tripDays(), u = unitOf(cur);
    tp.say(spanLabel(u[0], u[1]) + ', day ' + (ds.indexOf(cur) + 1) + ' of ' + ds.length + '.');
    return true;
  }
  phoneEl().addEventListener('click', function (e) {
    var el = pdEl(); if (!el || !el.contains(e.target)) return;
    var b = e.target.closest('button'); if (!b) return; var ds = b.dataset;
    if (ds.pdGo) { goDay(+ds.pdGo); return; }
    if ((ds.clPick || ds.clDone) && clashClick(b, function (fs) { drawDay(0, fs); })) return;
    if (ds.pdStep) {
      spanN = Math.max(1, Math.min(roomFrom(cur), spanN + +ds.pdStep)); sel = cur;
      drawDay(0, '[data-pd-step="' + ds.pdStep + '"]');
      var nb = pdEl().querySelector('[data-pd-step="' + ds.pdStep + '"]'); if (nb && nb.disabled) pdEl().querySelector('[data-pd-step="' + (-ds.pdStep) + '"]').focus({ preventScroll: true });
      return;
    }
    if (ds.pdAway !== undefined) {
      var on = b.getAttribute('aria-pressed') !== 'true', u = unitOf(cur), days = [];
      for (var d = u[0]; d <= u[1]; d++) days.push(d);
      setAway(days, on); spanN = on ? 1 : days.length;
      render(); drawDay(0, '[data-pd-away]');
      tp.say(spanLabel(u[0], u[1]) + (on ? ': marked as away.' : ': no longer marked as away.'));
      return;
    }
    acts(b, el);
  });
  /* A swipe sideways on the day's sheet goes to the day before or after. Judged when the finger lifts: mostly sideways,
     and far enough that a tap or a scroll is not taken for one. */
  (function () {
    var x0 = null, y0 = 0;
    phoneEl().addEventListener('pointerdown', function (e) { var el = pdEl(); x0 = el && pmBody().contains(e.target) && !e.target.closest('.v1-stp') ? e.clientX : null; y0 = e.clientY; });
    phoneEl().addEventListener('pointerup', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 2) return;
      if (goDay(dx < 0 ? 1 : -1)) { var s = window.getSelection && window.getSelection(); if (s && s.removeAllRanges) s.removeAllRanges(); }
    });
    phoneEl().addEventListener('pointercancel', function () { x0 = null; });
  })();
  // The sheet has closed: the calendar lets go of the day
  document.addEventListener('tp:stackclose', function (e) { if (e.target && e.target.id === 'tp-pm' && cur !== null) { cur = null; spanN = 1; sel = null; syncSel(); } });

  /* ---------- Drawing ---------- */
  function snapshot() {
    var a = document.activeElement; if (!a || !root.contains(a)) return null;
    var attrs = ['dcOpen', 'dcMatch', 'dcMove', 'dcRemove', 'dcTo', 'item', 'z'];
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
    // Calendar or List, one at a time. Both while the questions are asked and in the full width view, and the list alone
    // when there are no days for a calendar. The view not showing is not drawn, so nothing in it can take focus
    var both = bld || wideOn, list = both || !c || view === 'list';
    viewEl.hidden = both || !c;
    viewEl.querySelectorAll('[data-rb-view]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.rbView === view ? 'true' : 'false'); });
    calEl.hidden = !c || (!both && view === 'list');
    listEl.hidden = !list;
    listEl.innerHTML = list ? listHtml() : '';
    L.refresh();
    restore(snap);
    flashIds = [];
    drawDay(0);
  }
  function building() { return !!(window.tpFlowC && window.tpFlowC.step()); }
  // A sheet over the plan has closed (focus is back in the plan, or the stack says so): what was planned in it arrives
  document.addEventListener('tp:stackclose', function () { setTimeout(playNew, 0); });
  root.addEventListener('focusin', playNew);
  // The questions' answers reach the sheet as they are given
  phoneEl().addEventListener('tp:state', function () { if (building()) render(); });
  function phoneEl() { return document.getElementById('tp-phone'); }

  /* ---------- Choosing a day ---------- */
  function syncSel() {
    if (!calEl) return;
    var tabD = sel !== null ? sel : M0 && M0.range ? M0.range.a : null;
    calEl.querySelectorAll('.v1-pc-d').forEach(function (b) { var on = +b.dataset.z === sel; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.tabIndex = +b.dataset.z === tabD ? 0 : -1; });
    listEl.querySelectorAll('.rb-row').forEach(function (r) { var on = +r.dataset.d === sel; r.classList.toggle('is-sel', on); if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
  }
  // The day's row comes to the top of the sheet (or of the full width view's list), inside it only
  function scroller() { return wideOn && wm ? wm.querySelector('.rb-wide-body') : panel; }
  function keepRow(row, instant) {
    var sc = scroller(); if (!sc) return;
    var top = sc.scrollTop + row.getBoundingClientRect().top - sc.getBoundingClientRect().top - 12;
    sc.scrollTo({ top: Math.max(0, top), behavior: instant || reduce.matches ? 'auto' : 'smooth' });
  }
  function goTo(d, focus, instant) {
    if (!calEl) return;
    d = Math.max(0, Math.min(NDAYS - 1, d)); sel = d; syncSel();
    var row = listEl.querySelector('.rb-row[data-d="' + d + '"]'); if (row) keepRow(row, instant);
    if (focus) { var b = calEl.querySelector('[data-z="' + d + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  // Opens at the top, on the calendar; asked for a day (See your match day), on that day's row
  var outNote = '';
  function openOn(at) {
    outNote = at && at.note || ''; moving = null;
    sel = at && at.day != null ? Math.max(0, Math.min(NDAYS - 1, at.day)) : null;
    render(); if (!M0 || !M0.n) return;
    outEl.innerHTML = outNote ? '<p class="tp-dc-out">' + esc(outNote) + '</p>' : '';
    syncSel();
    if (sel !== null) requestAnimationFrame(function () { var row = listEl.querySelector('.rb-row[data-d="' + sel + '"]'); if (row) keepRow(row, true); }); // the sheet's height is known once it is up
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
  // Change day and Remove on an added thing, in the list (scope: the plan) or in the day's sheet (scope: the sheet's day)
  function acts(b, scope) {
    var ds = b.dataset, inSheet = scope !== root;
    function back(d) { var f = inSheet ? scope.isConnected ? scope.querySelector('.pd-t') : pdEl() && pdEl().querySelector('.pd-t') : document.getElementById('rb-r-' + d); if (f) f.focus({ preventScroll: true }); }
    function q(s) { return (inSheet ? pdEl() : root).querySelector(s); }
    if (ds.dcMove) {
      moving = moving === ds.dcMove ? null : ds.dcMove; render();
      var chip = moving && q('[data-dc-to][data-dc-id="' + CSS.escape(moving) + '"]');
      (chip || q('[data-dc-move="' + CSS.escape(ds.dcMove) + '"]')).focus({ preventScroll: true }); return true;
    }
    if (ds.dcTo) {
      var it = item(ds.dcId); if (!it) return true;
      var from = itemDay(it); moving = null;
      tp.moveItem(ds.dcId, +ds.dcTo); // says "Manly ferry moved to Fri 15 Oct."
      render(); back(from); return true;
    }
    if (ds.dcRemove) {
      var gone = item(ds.dcRemove); if (!gone) return true;
      var li = b.closest('.rb-it'), next = li && (li.nextElementSibling || li.previousElementSibling), nextId = next && next.dataset.id, gd = itemDay(gone);
      if (moving === gone.id) moving = null;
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
    if (ds.rbView) { if (view !== ds.rbView) { view = ds.rbView; sel = null; render(); root.querySelector('[data-rb-view="' + view + '"]').focus({ preventScroll: true }); tp.say(view === 'list' ? 'Your days as a list.' : 'Your days as a calendar.'); } return; }
    // A day on the calendar opens its sheet over the plan. In the full width view the days are beside the calendar, so
    // the day's row comes into view instead; the same day again lets go of it
    if (ds.z !== undefined && calEl.contains(b)) {
      var zd = +ds.z;
      if (!wideOn && !building()) { var l = runOf(zd); cur = l ? l[0] : zd; spanN = 1; sel = cur; syncSel(); tp.openSheet('day:' + cur, b); return; }
      if (sel === zd) { sel = null; syncSel(); return; }
      goTo(zd, false);
      var head = document.getElementById('rb-r-' + zd); if (head) head.focus({ preventScroll: true });
      tp.say(dayLabel(zd) + '.'); return;
    }
    if (ds.dcOpen) { tp.openSheet('item:' + ds.dcOpen, b); return; }
    if (ds.dcMatch) { tp.openSheet('match:' + ds.dcMatch, b); return; }
    if ((ds.clPick || ds.clDone) && clashClick(b, function (fs) { render(); var f = fs && root.querySelector(fs); if (f) f.focus({ preventScroll: true }); })) return;
    acts(b, root);
  });

  /* ---------- Your plan at full width (desktop, brought back 28 Nov 2026) ----------
     A button in the rail's header lends the whole panel (the calendar and the days) to a modal across the window: the
     calendar stays in view on the left while the days scroll beside it. A cross top right, Escape, or a tap on the dark area closes it and focus goes back to the
     button. A sheet opened from it (a spare day's ideas, the dates) stacks over it. */
  var wideMq = matchMedia('(min-width: 1024px)'), wm = null, wmHome = null, wmNext = null, wmOpener = null;
  var expBtn = document.getElementById('tp-tl-expand'); if (expBtn) expBtn.addEventListener('click', function () { openWide(expBtn); });
  function wideOk() { return wideMq.matches && document.documentElement.classList.contains('pv-device'); }
  function buildWide() {
    wm = document.createElement('div');
    wm.className = 'rb-wide'; wm.id = 'rb-wide'; wm.hidden = true;
    wm.innerHTML = '<div class="rb-wide-scrim" data-wide-close></div>' +
      '<div class="rb-wide-box" role="dialog" aria-modal="true" aria-labelledby="rb-wide-h"><div class="rb-wide-head"><h3 id="rb-wide-h" tabindex="-1">Your plan</h3>' +
      '<button type="button" class="cn-close rb-wide-x" data-wide-close aria-label="Close the full width plan"><svg class="cn-x" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>' +
      '<div class="rb-wide-body"></div>' +
      // Share and export at the view's foot (3 Dec 2026, Experimental): the rail's own button is behind the view, out of reach
      '<div class="rb-wide-foot"><button type="button" class="tp-tl-share rb-wide-share" aria-haspopup="dialog" aria-controls="tp-ss">Share and export options</button></div></div>';
    phoneEl().appendChild(wm);
    wm.addEventListener('click', function (e) {
      if (e.target.closest('[data-wide-close]')) closeWide(true);
      var sh = e.target.closest('.rb-wide-share'); if (sh && tp.openShare) tp.openShare(sh);
    });
  }
  function openWide(opener) {
    if (!wideOk() || !M0 || !M0.n || building()) return;
    if (!wm) buildWide();
    if (!wm.hidden) return;
    wmOpener = opener || null; wmHome = root.parentNode; wmNext = root.nextSibling;
    wm.querySelector('.rb-wide-body').appendChild(root);
    wm.hidden = false; wideOn = true; render();
    var rs = document.getElementById('tp-tl-share'); wm.querySelector('.rb-wide-foot').hidden = !rs || rs.hidden; // only when there is something to share
    var ph = phoneEl(), bd = ph.querySelector('.cn-body'), tl = document.getElementById('tp-tl');
    wm._was = [[bd, bd && bd.inert], [tl, tl && tl.inert]]; wm._was.forEach(function (q) { if (q[0]) q[0].inert = true; });
    if (!reduce.matches && wm.animate) { wm.querySelector('.rb-wide-box').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2, .8, .2, 1)' }); wm.querySelector('.rb-wide-scrim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); }
    wm.querySelector('#rb-wide-h').focus({ preventScroll: true });
    tp.say('Your plan, full width, opened.');
  }
  function closeWide(focusBack) {
    if (!wm || wm.hidden) return;
    var back = wmOpener, was = wm._was || [];
    wm.hidden = true; wideOn = false; sel = null;
    was.forEach(function (q) { if (q[0]) q[0].inert = q[1]; });
    if (wmHome) wmHome.insertBefore(root, wmNext && wmNext.parentNode === wmHome ? wmNext : null);
    render();
    if (focusBack !== false && back && back.isConnected) back.focus({ preventScroll: true });
    if (focusBack !== false) tp.say('Back to Your plan.');
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !wm || wm.hidden) return;
    if (phoneEl().querySelector('.cn-pp.tp-pm:not([hidden]), .tp-stack.is-open')) return; // a sheet over it goes back first
    e.preventDefault(); e.stopImmediatePropagation(); // the plan rail behind it stays open
    closeWide(true);
  }, true);
  wideMq.addEventListener('change', function () { if (!wideOk()) closeWide(false); });

  function measureFoot() { if (!panel) return; var fh = foot && foot.offsetParent ? foot.offsetHeight : 0; panel.style.scrollPaddingBottom = (fh + 8) + 'px'; panel.style.scrollPaddingTop = '12px'; }
  if (window.ResizeObserver && panel) new ResizeObserver(measureFoot).observe(panel);
  if (window.ResizeObserver && foot) new ResizeObserver(measureFoot).observe(foot);

  window.tpPlan = {
    render: function () { render(); },
    goTo: goTo,
    openOn: openOn,
    // The day's sheet, for the sheet frame to draw (v1-third-half.js, openPm 'day:<d>')
    dayView: function (d) { if (!M0) render(); if (!M0 || !M0.byD[d]) return null; if (cur !== d) { cur = d; spanN = 1; } var u = unitOf(cur); return { html: dayHtml(), title: spanLabel(u[0], u[1]) }; },
    focusCurrent: function () { var b = sel !== null && calEl ? calEl.querySelector('[data-z="' + sel + '"]') : null; if (b) b.focus({ preventScroll: true }); },
    same: function (el) {
      var ds = el.dataset || {}, k = ['dcOpen', 'dcMatch', 'dcMove', 'z'].filter(function (x) { return ds[x] !== undefined; })[0];
      var hit = k ? root.querySelector('[data-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '="' + CSS.escape(ds[k]) + '"]') : null;
      return hit;
    },
    addButton: function (d) { return root.querySelector('[data-bd-fill="' + d + 'all"], [data-bd-fill="' + d + 'am"], [data-bd-fill="' + d + 'pm"]'); }, // the day's first Show more ideas
    flash: function (ids) { flashIds = ids.slice(); render(); setTimeout(function () { root.querySelectorAll('.rb-it.is-flash').forEach(function (el) { el.classList.remove('is-flash'); }); }, 1600); }
  };
  render();
})();
