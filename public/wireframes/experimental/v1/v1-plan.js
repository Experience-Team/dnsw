/* THE YOUR PLAN SHEET, redesigned (28 Nov 2026, sandbox only). It is the last step: a summary of the trip that reads at a
   glance, with the zoom as a playful way to explore it. Top to bottom:
   - the trip's two opening sentences (the shared component in v1-trip-lines.js: the dates, matches and stay are the
     controls) and one quiet line of counts;
   - a ribbon of days at three levels: the whole tournament (the trip a block on the October to November axis, later rounds
     in NSW named), your trip (one cell a day, what is on, free days dotted), one day (the chosen day widens into a card,
     its neighbours shrink to slivers). Pinch it, or use the quiet wedge and its minus and plus under it;
   - what the level adds (later rounds in NSW; or the chosen day's details);
   - one row for every day of the trip, always: the date, what is on, the time, how far from where they stay, and for an
     added thing Change day and Remove; a free day says so, with Suggest ideas.
   The ribbon and the list stay in step: a row zooms the ribbon to its day, and zooming the ribbon to a day brings its row
   into view. The old timeline (a strip of 44 columns, a hint line and the day's card under it) is gone.
   Nothing here invents data. Distances are straight lines from the places they say they stay, and travel and fan zone
   details are the prototype's examples, so each is marked Sample. */
(function () {
  // One name per venue (3 Dec 2026): the name shown is cnVenueName in concepts-fixtures.js; the fixture's own name stays the key.
  function VN(v) { return window.cnVenue ? window.cnVenue(v) : v; }
  var TBC = (window.TP_WORDS || {}).timeTbc || 'Time to be confirmed';
  var root = document.getElementById('tp-dc'), tp = window.tpPicker, K = tp && tp.narKit, L = window.tpTripLines;
  if (!root || !tp || !K || !L) return;
  var state = tp.state, esc = tp.esc, SAMPLE = K.sampleTag, G = window.cnGeo;
  var panel = document.getElementById('tp-tl-panel'), foot = document.getElementById('tp-tl-foot');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Oct', 'Nov'];
  var NDAYS = 44, PAD = 16, SLIVER = 20, OUT_W = 12, KO_TOP = 92, KO_ROW = 20, koRows = 1;
  var moving = null, flashIds = [], ideasOpen = {}, ideasMore = {};
  function dateOf(d) { return new Date(Date.UTC(2027, 9, 1 + d)); }
  function dayLabel(d) { var x = dateOf(d); return WD[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth() - 9]; }
  function spanLabel(a, z) {
    var x = dateOf(a), y = dateOf(z);
    return x.getUTCMonth() === y.getUTCMonth() ? WD[x.getUTCDay()] + ' ' + x.getUTCDate() + ' to ' + dayLabel(z) : dayLabel(a) + ' to ' + dayLabel(z);
  }
  function mName(f) { return f.t || f.s + ', teams to be decided'; }
  function flags(f) { var t = f.t ? f.t.split(' v ') : []; return t.length === 2 && tp.flag(t[0]) && tp.flag(t[1]) ? '<span class="tp-dc-flags" aria-hidden="true">' + tp.flag(t[0]) + tp.flag(t[1]) + '</span>' : ''; }
  function awayCities(day) {
    if (!day.ms.length || day.ms.some(function (m) { return !m.f.a; })) return null;
    var c = []; day.ms.forEach(function (m) { if (c.indexOf(m.f.a) < 0) c.push(m.f.a); });
    return c;
  }
  function itemDay(it) { try { return it.day ? tp.dayOf(it.day) : null; } catch (e) { return null; } }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function cityName(v) { return K.cityOf(v) === 'newcastle' ? 'Newcastle' : 'Sydney'; }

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
      if (dm.length) kinds.push(dm.every(function (m) { return m.f.a; }) ? 'Watch day' : 'Match day'); // interstate only: a free day in NSW, the match to watch (30 Nov 2026)
      if (range && range.a !== range.z && d === range.z) kinds.push('Last day');
      if (kos.length && !dm.length) kinds.push('Later round');
      if (!kinds.length) kinds.push('Free day');
      var has = !!(dm.length || its.length || nights.length || dx.length || kos.length);
      return { d: d, ms: dm, kos: kos, extra: dx, its: its, nights: nights, kinds: kinds, has: has, inTrip: !range || (d >= range.a && d <= range.z) };
    });
    var nsw = 0, planned = 0, spare = 0;
    out.forEach(function (x) { if (!x.inTrip) return; nsw += x.ms.filter(function (m) { return !m.f.a; }).length; planned += x.its.length; if (!x.has) spare++; });
    return { range: range, own: own, days: out, n: days.length, byD: out.reduce(function (o, x) { o[x.d] = x; return o; }, {}), count: { matches: nsw, planned: planned, free: spare } };
  }

  /* ---------- What a day holds, for a cell, a row and the day's card ---------- */
  function thingsOf(day) {
    var out = [];
    day.ms.forEach(function (m) { out.push({ k: m.f.a ? 'away' : 'nsw', f: m.f, name: mName(m.f), time: m.f.k || '' }); });
    (day.kos || []).forEach(function (m) { out.push({ k: 'tbd', f: m.f, name: K.koName(m.f), time: m.f.k || '' }); });
    day.extra.forEach(function (m) { out.push({ k: 'watch', f: m.f, name: mName(m.f), time: m.f.k || '' }); });
    day.its.forEach(function (it) { out.push({ k: 'item', it: it, name: it.title, time: '' }); });
    day.nights.forEach(function (x) { out.push({ k: 'night', it: x.it, name: x.it.title + ', night ' + x.n, time: '' }); });
    return out;
  }
  // The short kind of what is on, for a cell too narrow for the names ("Match", "1 place"), most important first
  function tokensOf(day) {
    var t = [], n = { nsw: 0, away: 0, tbd: 0, watch: 0, place: 0, screen: 0, trip: 0 };
    thingsOf(day).forEach(function (x) {
      if (x.k === 'nsw') n.nsw++; else if (x.k === 'away') n.away++; else if (x.k === 'tbd') n.tbd++; else if (x.k === 'watch') n.watch++;
      else if (x.k === 'night' || (x.it && x.it.kind === 'trip')) n.trip++; else if (x.it && x.it.kind === 'screening') n.screen++; else n.place++;
    });
    if (n.nsw) t.push('Match'); if (n.away || n.watch) t.push('Watch'); if (n.tbd) t.push('TBD'); // an interstate match is watched in NSW, not travelled to (30 Nov 2026)
    if (n.place) t.push(n.place === 1 ? ['1 place', 'Place'] : [n.place + ' places', 'Places']); if (n.screen) t.push('Screening'); if (n.trip) t.push('Trip');
    if (!t.length) t.push(day.inTrip ? 'Free' : '');
    return t.filter(Boolean);
  }
  // A knockout (teams still to be decided) is a quiet dashed mark with a tiny k, so it reads as not yet on: inactive
  var KO_MARK = '<i class="rb-m rb-m--ko" title="Knockout round"><b>k</b></i>';
  function markHtml(t) { return t.k === 'tbd' ? KO_MARK : '<i class="rb-m rb-m--' + t.k + '"></i>'; }
  // Every knockout match in NSW, by day, wherever the trip is: the ribbon shows them all, yours or not
  var KOD = {};
  function koDays() {
    KOD = {};
    tp.allMatches().filter(function (m) { return !m.f.a && K.isKo(m.f); }).forEach(function (m) { (KOD[m.day] = KOD[m.day] || []).push(m); });
  }

  /* How far from where they stay: a straight line from the place nearer to it (the prototype's coordinates), marked Sample */
  function distHtml(ll) {
    if (!ll || !G || !K.placesOf().length) return '';
    var s = K.ttStay(ll); if (!s || !s.label) return '';
    return '<span class="rb-m2">' + s.label + ' from ' + esc(s.stay) + ' ' + SAMPLE + '</span>';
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
  function thingHtml(x, day, acts) {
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
        '<button type="button" class="rb-nm rb-nm--b" data-dc-open="' + esc(it.id) + '" aria-haspopup="dialog">' + esc(it.title) + '</button>' +
        '<span class="rb-m2">' + esc(it.kindLabel || 'Added') + (tp.itemPlace(it) ? ' · ' + esc(tp.itemPlace(it)) : '') + '</span>' + (time ? '<span class="rb-m2">' + esc(time) + '</span>' : '') + (it.slots ? '' : distHtml(tp.itemLL ? tp.itemLL(it) : null)) + clash;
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
    var f = x.f, m = tp.match ? null : null;
    if (x.k === 'tbd') {
      var mm = day.kos.filter(function (q) { return q.f === f; })[0];
      return '<li class="rb-it rb-it--ko"><div class="rb-it-b"><span class="rb-nm">' + esc(x.name) + ' is on · teams to be decided</span><span class="rb-m2">' + (f.k ? esc(f.k) + ' Sydney time' : TBC) + ' · ' + esc(VN(f.v) + ', ' + f.p) + '</span>' + distHtml(tp.venueLL(f.v)) +
        (acts && mm ? '<div class="rb-acts">' + tp.koAddHtml(mm) + '</div>' : '') + '</div></li>';
    }
    var mt = (day.ms.concat(day.extra)).filter(function (q) { return q.f === f; })[0], key = mt ? mt.key : '', where = f.a ? VN(f.v) + ', ' + f.a + ' (interstate)' : VN(f.v) + ', ' + f.p;
    return '<li class="rb-it rb-it--m' + (f.a ? ' is-away' : '') + '">' + flags(f) + '<div class="rb-it-b"><button type="button" class="rb-nm rb-nm--b" data-dc-match="' + esc(key) + '" aria-haspopup="dialog">' + esc(x.name) + '</button>' +
      '<span class="rb-m2">' + (f.k ? esc(f.k) + ' Sydney time' : TBC) + (x.k === 'watch' ? ' · to watch in NSW' : '') + '</span><span class="rb-m2">' + esc(where) + '</span>' + (f.a ? '' : distHtml(tp.venueLL(f.v))) + '</div></li>';
  }

  /* ---------- Ideas: the free time, opened in place ---------- */
  function ideasHtml(day) {
    var info = tp.ideasInline ? tp.ideasInline(day.d) : null;
    if (!info || !info.count) return ''; // nothing fits: the button is not drawn either (30 Nov 2026)
    var shown = info.cards.slice(0, 3), rest = info.cards.slice(3), open = !!ideasMore[day.d];
    return '<div class="v1p-ideas rb-ideas" id="rb-ideas-' + day.d + '"><div class="tp-pcs">' + shown.join('') + (open ? rest.join('') : '') + '</div>' +
      (rest.length ? '<button type="button" class="tp-link v1p-showmore" data-v1p-more="' + day.d + '" aria-expanded="' + open + '">' + (open ? 'Show fewer' : 'Show more') + '</button>' : '') + '</div>';
  }
  // Suggest ideas only where something can come back (30 Nov 2026): a day with a free block that an idea fits
  function hasIdeas(day) { return !!(day.inTrip && tp.ideasForDay && tp.ideasForDay(day.d).length); }
  function ideasBtn(day) {
    if (!hasIdeas(day)) return '';
    var open = !!ideasOpen[day.d];
    return '<button type="button" class="rb-suggest" data-v1p-ideas="' + day.d + '" aria-expanded="' + open + '" aria-controls="rb-ideas-' + day.d + '">' + (open ? 'Hide ideas' : 'Suggest ideas') + '<span class="visually-hidden"> for ' + esc(dayLabel(day.d)) + '</span></button>';
  }

  /* ---------- The ribbon ---------- */
  var M0 = null, sel = null, autoSel = false, level = 1, tNow = 1, anim = null, raf = 0, gest = null;
  var shell, head, ribbon, view, track, rangeEl, zoomEl, detailEl, listEl, outEl, countEl, selTag, bandEl, koEl, monEl;
  var CAN = document.createElement('canvas').getContext('2d'), fontFam = '';
  var LEVELS = ['Whole tournament', 'Your trip', 'One day'];
  var I_PLUS = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var I_MINUS = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  function build() {
    root.innerHTML = '<div class="rb-top"><p class="rb-s" id="rb-s1"></p><p class="rb-s" id="rb-s2"></p></div>' +
      '<div class="rb-out" id="rb-out"></div>' +
      '<section class="rb" id="rb" aria-label="Your days, as a ribbon">' +
      '<div class="rb-view" id="rb-view"><div class="rb-track" id="rb-track" role="group" aria-label="Your days, 1 October to 13 November. Left and right arrows move between days."></div></div>' +
      '<div class="rb-zoomrow"><button type="button" class="rb-zb" data-rb-step="-1" aria-label="Zoom out">' + I_MINUS + '</button>' +
      '<div class="rb-zoom"><span class="rb-wedge" aria-hidden="true"></span><input type="range" class="rb-range" id="rb-range" min="0" max="100" step="1" value="50" aria-label="Zoom the ribbon" aria-valuetext="' + LEVELS[1] + '"></div>' +
      '<button type="button" class="rb-zb" data-rb-step="1" aria-label="Zoom in">' + I_PLUS + '</button>' + '</div></section>' +
      '<div class="rb-detail" id="rb-detail"></div><ol class="rb-list" id="rb-list" aria-label="Your days, one by one"></ol>';
    shell = root.querySelector('.rb'); view = root.querySelector('#rb-view'); track = root.querySelector('#rb-track'); rangeEl = root.querySelector('#rb-range'); zoomEl = root.querySelector('.rb-zoom');
    detailEl = root.querySelector('#rb-detail'); listEl = root.querySelector('#rb-list'); outEl = root.querySelector('#rb-out');
    L.register(root.querySelector('#rb-s1'), root.querySelector('#rb-s2'), 'rb-', true);
    view.addEventListener('scroll', edges, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(function () { if (!anim && !gest) { layout(tNow, null, true); fitCard(); } }).observe(view);
    rangeEl.addEventListener('input', function () { gestStart(true); gestMove(+rangeEl.value / 50); });
    rangeEl.addEventListener('change', function () { gestEnd(); });
    rangeEl.addEventListener('keydown', function (e) {
      var k = e.key, s = k === 'ArrowRight' || k === 'ArrowUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' ? -1 : k === 'Home' ? -9 : k === 'End' ? 9 : 0;
      if (!s) return; e.preventDefault(); step(s);
    });
    bindGestures();
    fontFam = getComputedStyle(track).fontFamily;
  }
  function edges() {
    if (!view) return; var max = view.scrollWidth - view.clientWidth;
    shell.classList.toggle('can-l', view.scrollLeft > 2); shell.classList.toggle('can-r', view.scrollLeft < max - 2);
  }
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(p) { return p * p * (3 - 2 * p); }
  function tripSpan() { var R = M0 && M0.range; return R ? { a: R.a, z: R.z, n: R.z - R.a + 1 } : { a: 0, z: NDAYS - 1, n: NDAYS }; } // no days yet: the whole tournament
  function selDay() {
    if (sel !== null) return sel;
    var R = M0 && M0.range; if (!R) return 0;
    var firstMatch = M0.days.filter(function (x) { return x.inTrip && x.ms.length; })[0];
    return firstMatch ? firstMatch.d : R.a;
  }
  /* Each day's width at zoom t: 0 the whole tournament, 1 your trip (your days fill the width), 2 one day (the chosen day
     widens, the rest are slivers). Between them it is a blend, so a pinch or a drag of the wedge can stop anywhere. */
  function widthsFor(t) {
    var vw = view.clientWidth, avail = vw - 2 * PAD, tr = tripSpan(), sd = selDay();
    // The full-width timeline on desktop (30 Nov 2026): your trip fills the width (days were held to 150px, leaving half the
    // box empty), and at one day the chosen day is a readable card while the rest of your days keep their names beside it,
    // rather than one card 1,300px wide
    var wide = avail > 700, w0 = avail / NDAYS, w1 = wide ? Math.max(36, avail / tr.n) : Math.min(150, Math.max(36, avail / tr.n));
    var wSel = wide ? Math.min(560, avail * .45) : Math.max(120, avail - 2 * SLIVER), wRest = SLIVER, ws = [];
    if (wide) { var nOut = NDAYS - tr.n; wRest = Math.max(SLIVER, Math.min(150, (avail - wSel - nOut * OUT_W) / Math.max(1, tr.n - 1))); }
    for (var d = 0; d < NDAYS; d++) {
      var inT = d >= tr.a && d <= tr.z, w;
      if (t <= 1) w = w0 + (w1 - w0) * t;
      else {
        var u = clamp01(t - 1), tgt = d === sd ? wSel : inT ? wRest : OUT_W;
        w = w1 + (tgt - w1) * u;
      }
      ws.push(w);
    }
    return ws;
  }
  function xOf(ws, d) { var x = PAD; for (var i = 0; i < d; i++) x += ws[i]; return x; }
  function scrollFor(t, ws) {
    var vw = view.clientWidth, tr = tripSpan(), total = ws.reduce(function (a, b) { return a + b; }, 0) + 2 * PAD, max = Math.max(0, total - vw);
    var tripAt = xOf(ws, tr.a) - PAD, s;
    if (t <= 1) s = ease(clamp01(t)) * tripAt;
    else {
      var sd = selDay(), c = xOf(ws, sd) + ws[sd] / 2 - vw / 2;
      s = tripAt + (c - tripAt) * ease(clamp01(t - 1));
    }
    return Math.max(0, Math.min(max, s));
  }
  function measure(text, w, font) {
    CAN.font = font; var words = String(text).split(/\s+/).filter(Boolean), lines = 1, cur = 0, sp = CAN.measureText(' ').width;
    for (var i = 0; i < words.length; i++) {
      var ww = CAN.measureText(words[i]).width;
      if (ww > w) return { ok: false, lines: 9 };
      if (cur && cur + sp + ww > w) { lines++; cur = ww; } else cur = cur ? cur + sp + ww : ww;
    }
    return { ok: true, lines: lines };
  }
  /* Writes the widths, and decides in each cell what it can say: the names if every word fits, else the kind ("Match",
     "1 place") if it fits, else only the mark. Text is never cut off mid-word. */
  function layout(t, scroll, keepCentre) {
    if (!view || !view.clientWidth) return;
    var ws = widthsFor(t), centreDay = null, centreFrac = 0;
    if (keepCentre && scroll === null) { var vc = view.scrollLeft + view.clientWidth / 2; } // the view's own place is kept below
    var x = PAD, cells = track.children, font = '600 12px ' + fontFam, lineCap = 4;
    tNow = t;
    var vw = view.clientWidth, sd = selDay();
    for (var d = 0; d < NDAYS; d++) {
      var c = track.querySelector('.rb-d[data-z="' + d + '"]'); if (!c) continue;
      var w = ws[d], th = c._th || [], tk = c._tk || [];
      c.style.width = w.toFixed(2) + 'px';
      c.style.setProperty('--w', w.toFixed(1));
      var inner = w - 8, nameOk = false, kindShown = 0;
      if (th.length && w >= 60) {
        var n = 0, ok = true, cap = w >= 200 ? 6 : lineCap, take = w >= 200 ? th.length : 2;
        th.slice(0, take).forEach(function (q) { var r = measure(q.name, inner, font); if (!r.ok) ok = false; n += r.lines + (q.time ? 1 : 0); });
        nameOk = ok && n <= cap;
      }
      if (!th.length && w >= 200) nameOk = true; // a free day, or a day outside your days, says so rather than showing an empty card
      var kinds = c.querySelectorAll('.rb-kind i');
      kinds.forEach(function (k) {
        var alts = k.dataset.alt.split('|'), pick = null;
        for (var ai = 0; ai < alts.length && !pick; ai++) { var r = measure(alts[ai], inner, font); if (r.ok && r.lines === 1 && w >= 36) pick = alts[ai]; }
        k.hidden = !pick; if (pick) { if (k.textContent !== pick) k.textContent = pick; kindShown++; }
      });
      // At rest a cell says one thing (names, or the kind), never a blend; the blend is only for the moment it is widening
      var crisp = !anim && !gest, oName = nameOk ? (crisp ? (w >= 60 ? 1 : 0) : clamp01((w - 52) / 14)) : 0, oKind = kindShown ? (crisp ? 1 - oName : clamp01((w - 36) / 8) * (1 - oName)) : 0;
      c.style.setProperty('--o-name', oName.toFixed(2)); c.style.setProperty('--o-kind', oKind.toFixed(2));
      c.style.setProperty('--o-lbl', clamp01((w - 28) / 8).toFixed(2)); // under 28px a day is a sliver: no number or letter, which only showed as broken text ("4 T")
      c.classList.toggle('is-card', w >= 200);
      c.classList.toggle('is-sliver', w < 40);
      c.classList.toggle('is-wide', w >= 44);
      c.classList.toggle('is-tiny', w < 16);
      c.style.setProperty('--mky', (10 * (1 - clamp01((w - 10) / 16))).toFixed(1) + 'px');
      c.style.setProperty('--mk', Math.max(4, Math.min(10, w - 3)).toFixed(1) + 'px');
      c.dataset.nm = nameOk ? '1' : '0';
      if (d === sd) c._w = w;
    }
    track.style.width = (ws.reduce(function (a, b) { return a + b; }, 0) + 2 * PAD) + 'px';
    var wi = view.clientWidth;
    if (scroll !== null && scroll !== undefined) view.scrollLeft = scroll;
    else if (keepCentre) view.scrollLeft = Math.max(0, Math.min(view.scrollWidth - wi, scrollFor(tNow, ws)));
    shell.style.setProperty('--t0', clamp01(1 - t).toFixed(3)); // the tournament layer's opacity
    shell.style.setProperty('--t2', clamp01(t - 1).toFixed(3));
    shell.dataset.lv = t < .5 ? '0' : t < 1.5 ? '1' : '2';
    placeOverlays(ws);
    edges();
  }
  // The month rule, the trip block and the later rounds (tournament level), and the chosen day's tag
  function placeOverlays(ws) {
    var tr = tripSpan(), f0 = clamp01(1 - tNow / 0.9);
    var x = {}; var acc = PAD; for (var d = 0; d <= NDAYS; d++) { x[d] = acc; acc += ws[d] || 0; }
    var mo = track.querySelector('.rb-mo');
    mo.innerHTML = '<span class="rb-mon" style="left:' + x[0] + 'px;width:' + (x[31] - x[0]) + 'px"><b>October</b></span><span class="rb-mon" style="left:' + x[31] + 'px;width:' + (x[44] - x[31]) + 'px"><b>November</b></span>';
    var band = track.querySelector('.rb-band');
    band.style.left = x[tr.a] + 'px'; band.style.width = (x[tr.z + 1] - x[tr.a]) + 'px';
    band.querySelector('b').textContent = M0 && M0.range ? 'Your trip' : ''; band.style.display = M0 && M0.range ? '' : 'none';
    // Later rounds in NSW, named, on rows so no two names touch
    // Under the axis, in rows that share the lane with the "Your trip" name, so no name sits on a day's date or touches
    // another name (30 Nov 2026: above the axis they covered the dates when the days were wide enough to show them)
    var ko = track.querySelector('.rb-ko'), rows = [], vw = view.clientWidth, h = '';
    // Stages on neighbouring days share one name ("Bronze Final and Final", 12 and 13 Nov), so two names never crowd one spot
    var stg = [];
    laterStages().forEach(function (s) { var p = stg[stg.length - 1]; if (p && s.a - p.z <= 1) { p.stage += ' and ' + s.stage; p.z = s.z; } else stg.push({ stage: s.stage, a: s.a, z: s.z }); });
    if (M0 && M0.range) { var tw0 = measure('Your trip', 999, '600 12px ' + fontFam).ok ? CAN.measureText('Your trip').width : 60; rows[0] = [[x[tr.a], x[tr.a] + tw0 + 6]]; }
    stg.forEach(function (s) {
      var cx = (x[s.a] + x[s.z + 1]) / 2, name = s.stage, wd = measure(name, 999, '600 12px ' + fontFam).ok ? (CAN.measureText(name).width + 10) : 70;
      var left = Math.max(PAD, Math.min(x[44] - wd, cx - wd / 2)), r = 0; // inside the 16px margins, so no name is cut at the screen's edge
      while (rows[r] && rows[r].some(function (q) { return left < q[1] + 4 && left + wd > q[0]; })) r++;
      (rows[r] = rows[r] || []).push([left, left + wd]);
      h += '<span class="rb-kn" style="left:' + left.toFixed(1) + 'px;top:' + (r * KO_ROW) + 'px;width:' + wd.toFixed(0) + 'px"><span>' + esc(name) + '</span><i style="left:' + (cx - left).toFixed(1) + 'px;height:' + (KO_TOP - 74 + r * KO_ROW) + 'px"></i></span>';
    });
    ko.innerHTML = h; koRows = Math.max(1, rows.length);
    // The chosen day's label stays visible at every level: on the cell when it is wide enough, else this tag over it
    var sd = sel, tag = track.querySelector('.rb-selTag');
    if (sd === null) { tag.hidden = true; }
    else {
      var w = ws[sd], cx2 = x[sd] + w / 2, lbl = dayLabel(sd);
      tag.textContent = lbl; tag.hidden = false;
      var tw = CAN.measureText ? (CAN.font = '600 12px ' + fontFam, CAN.measureText(lbl).width + 14) : 70;
      tag.style.left = Math.max(PAD, Math.min(x[44] - tw, cx2 - tw / 2)).toFixed(1) + 'px';
      tag.style.opacity = (1 - clamp01((w - 20) / 10)).toFixed(2);
      tag.style.pointerEvents = 'none';
    }
  }
  // Later rounds in NSW grouped by stage ("Quarter-finals", on 30 and 31 Oct)
  var STAGE_ORDER = ['Round of 16', 'Quarter-final', 'Semi-final', 'Bronze Final', 'Final'];
  function stageOf(f) { return String(f.s || '').replace(/ \(\d\)$/, '').replace(/ \d$/, ''); }
  function stagePlural(s, n) { return n > 1 && /final$/.test(s) && s !== 'Bronze Final' && s !== 'Final' ? s + 's' : s; }
  var STG = null;
  function laterStages() {
    if (STG) return STG;
    var by = {};
    tp.allMatches().filter(function (m) { return !m.f.a && K.isKo(m.f); }).forEach(function (m) {
      var s = stageOf(m.f); (by[s] = by[s] || { s: s, ms: [] }).ms.push(m);
    });
    STG = STAGE_ORDER.filter(function (s) { return by[s]; }).map(function (s) {
      var g = by[s], ds = g.ms.map(function (m) { return m.day; }).sort(function (a, b) { return a - b; });
      return { stage: stagePlural(s, g.ms.length), a: ds[0], z: ds[ds.length - 1], days: ds.filter(function (d, i) { return ds.indexOf(d) === i; }), venues: g.ms.map(function (m) { return m.f.v; }).filter(function (v, i, a) { return a.indexOf(v) === i; }), city: cityName(g.ms[0].f.v) };
    });
    return STG;
  }

  function cellHtml(d, day, R) {
    var ins = R ? d >= R.a && d <= R.z : !!day, th = day ? thingsOf(day) : [], tk = day ? tokensOf(day) : [], x = dateOf(d), isSel = sel === d;
    var cls = 'rb-d' + (ins ? ' is-in' : ' is-out') + (th.length ? ' is-has' : ins ? ' is-free' : '') + (isSel ? ' is-sel' : '');
    var label = dayLabel(d) + (ins ? '' : ', outside your days') + (day && ins ? ', ' + day.kinds.join(', ') : '') + (th.length ? ': ' + th.map(function (t) { return t.name + (t.time ? ' at ' + t.time : ''); }).join('; ') : ins ? ': free' : '');
    var tab = sel !== null ? d === sel : R ? d === R.a : d === 0;
    var koHere = KOD[d] && !th.some(function (q) { return q.k === 'tbd'; });
    var marks = th.length ? th.slice(0, 4).map(markHtml).join('') + (th.length > 4 ? '<i class="rb-m rb-m--more"></i>' : '') : ins ? '<i class="rb-m rb-m--empty"></i>' : koHere ? '' : '<i class="rb-m rb-m--out"></i>';
    if (koHere) marks += KO_MARK;
    var names = th.map(function (q) {
      var f = q.f, fl = f ? flags(f) : '';
      return '<span class="rb-t rb-t--' + q.k + '">' + (fl || '') + '<span class="rb-t-n">' + esc(q.name) + '</span>' + (q.time ? '<span class="rb-t-m">' + esc(q.time) + '</span>' : '') + (f && !f.a ? '<span class="rb-t-w">' + esc(VN(f.v) + ', ' + f.p) + '</span>' : '') + '</span>';
    }).join('');
    var b = '<button type="button" class="' + cls + '" data-z="' + d + '" tabindex="' + (tab ? 0 : -1) + '" aria-pressed="' + isSel + '" aria-label="' + esc(label) + '">' +
      '<span class="rb-lbl" aria-hidden="true"><b>' + x.getUTCDate() + '</b><small><span class="rb-wd1">' + 'SMTWTFS'.charAt(x.getUTCDay()) + '</span><span class="rb-wd3">' + WD[x.getUTCDay()] + '</span></small></span>' +
      '<span class="rb-body" aria-hidden="true"><span class="rb-mks">' + marks + '</span>' +
      '<span class="rb-kind">' + (ins || th.length ? tk.map(function (t) { var a = [].concat(t); return '<i data-alt="' + esc(a.join('|')) + '">' + esc(a[0]) + '</i>'; }).join('') : '') + '</span>' +
      '<span class="rb-names">' + (th.length ? names : ins ? '<span class="rb-t rb-t--free"><span class="rb-t-n">Free</span></span>'
        : '<span class="rb-t rb-t--out"><span class="rb-t-n">' + (KOD[d] ? esc(tp.list(KOD[d].map(function (m) { return K.koName(m.f); }))) + ', teams to be decided' : 'Outside your days') + '</span></span>') + '</span></span></button>';
    return { html: b, th: th.map(function (q) { return { name: q.name, time: q.time }; }), tk: tk };
  }
  function cellsHtml(M) {
    var R = M.range, h = '<span class="rb-mo" aria-hidden="true"></span><span class="rb-band" aria-hidden="true"><b></b></span><span class="rb-ko" aria-hidden="true"></span><span class="rb-selTag" aria-hidden="true" hidden></span><span class="rb-axis" aria-hidden="true"></span>', metas = [];
    for (var d = 0; d < NDAYS; d++) { var c = cellHtml(d, M.byD[d], R); h += c.html; metas.push(c); }
    return { html: h, metas: metas };
  }

  /* ---------- The details under the ribbon, by level ---------- */
  function laterHtml() {
    var R = M0 && M0.range, stg = laterStages(); if (!stg.length) return '';
    var after = null;
    if (R) stg.forEach(function (s) { s.days.forEach(function (d) { if (d > R.z && (!after || d < after.d)) after = { d: d, s: s }; }); });
    var h = '<div class="rb-det rb-det--0"><h4 class="rb-h" id="rb-det-h" tabindex="-1">Later rounds in NSW</h4>';
    if (after) { var n = after.d - R.z; h += '<p class="rb-after">' + esc(after.s.stage === 'Quarter-finals' ? 'Quarter-finals' : after.s.stage) + ' in ' + esc(after.s.city) + ', ' + plural(n, 'day', 'days') + ' after you leave.</p>'; }
    else if (R) h += '<p class="rb-after">None of the later rounds in NSW is after your trip.</p>';
    h += '<ul class="rb-later">' + stg.map(function (s) {
      var dates = s.days.map(dayLabel), mine = R && s.days.some(function (d) { return d >= R.a && d <= R.z; });
      return '<li><b>' + esc(s.stage) + '</b><span>' + esc(L.list(dates)) + ' · ' + esc(s.venues.map(VN).join(' and ')) + (mine ? ' · <em>in your trip</em>' : '') + '</span></li>';
    }).join('') + '</ul><p class="rb-note">Teams are decided as the tournament goes on.</p></div>';
    return h;
  }
  function pageLink(d) { return '<button type="button" class="tp-link rb-page" data-z-page="' + d + '">Go to this day on the plan page</button>'; }
  function dayDetail(d) {
    var day = M0.byD[d], R = M0.range, tr = M0.range;
    if (!day) return '<div class="rb-det"><h4 class="rb-h" id="rb-det-h" tabindex="-1">' + esc(dayLabel(d)) + ' · Outside your days</h4><p class="rb-p">' + (R ? 'Your days are ' + esc(spanLabel(R.a, R.z)) + '.' : 'Your days are not set yet.') + '</p></div>';
    var h = '<div class="rb-det"><h4 class="rb-h" id="rb-det-h" tabindex="-1">' + esc(dayLabel(d) + ' · ' + day.kinds.join(' · ')) + '</h4>', ths = thingsOf(day);
    var nm = day.ms.filter(function (m) { return !m.f.a; }), mc = tp.matchClash ? tp.matchClash(d) : null, aw = awayCities(day), W = window.TP_WORDS || {};
    if (mc && !(aw && !mc.ring)) h += '<p class="rb-p' + (mc.ring ? ' rb-warn' : '') + '">' + esc(mc.line) + '</p>';
    if (aw) h += '<p class="rb-p">' + esc(W.awayLine ? W.awayLine(aw) : 'Played in ' + tp.list(aw) + '. Watch it in NSW.') + '</p>' + (tp.fanOffers && day.inTrip ? tp.fanOffers(d) : ''); // the nearest fan zone, with Add (30 Nov 2026)
    if (!day.has) {
      h += '<p class="rb-p">' + esc(dayLabel(d)) + ' is free.</p>' + (day.inTrip ? '<p class="rb-acts-row">' + ideasBtn(day) + '</p>' + (ideasOpen[d] ? ideasHtml(day) : '') : '');
      return h + '<p class="rb-acts-row">' + pageLink(d) + '</p></div>';
    }
    var plainD = ths.filter(function (x) { return !(x.it && x.it.slots); });
    if (plainD.length) h += '<ul class="rb-things">' + plainD.map(function (x) { return thingHtml(x, day, false); }).join('') + '</ul>';
    if (day.inTrip && tp.dayBlocks) h += tp.dayBlocks(d);
    if (aw && day.inTrip) h += '<p class="rb-acts-row">' + ideasBtn(day) + '</p>' + (ideasOpen[d] ? ideasHtml(day) : ''); // a watch day is free in NSW (30 Nov 2026)
    if (nm.length) {
      var m = nm[0], f = m.f, kick = f.k, r = K.goRoute(f), vv = G && G.venues[f.v];
      if (hasIdeas(day)) h += '<p class="rb-p">' + (kick ? 'Free time before the ' + esc(kick) + ' kick-off.' : 'Free time before the match.') + '</p><p class="rb-acts-row">' + ideasBtn(day) + '</p>' + (ideasOpen[d] ? ideasHtml(day) : ''); // only when the match leaves a block free
      if (r && r.mins) {
        tp.goOne(m); // registers the Getting there and back sheet
        // One travel time on a match day (30 Nov 2026): the match row's "30 to 45 min away" stays; this second one is gone
        h += '<p class="rb-acts-row"><button type="button" class="tp-link" data-open="go:' + esc(m.key) + '" aria-haspopup="dialog">Getting there and back<span class="visually-hidden">, ' + esc(mName(f)) + '</span></button></p>';
      }
      var sp = vv && K.nearestFan(vv);
      if (sp) {
        var fid = 'fz:' + sp.id + ':' + f.d, fkm = K.kmBetween(sp.ll, vv), ftt = K.ttBetween(sp.ll, vv), walk = Math.max(3, Math.round(fkm * 13)), near = walk <= 20;
        K.registerItem(fid, { id: fid, kind: 'place', title: sp.name, kindLabel: sp.kind === 'fan_village' ? 'Fan village' : 'Fan zone', place: sp.suburb, note: sp.opens, day: f.d, matchName: K.matchName(f) });
        h += '<div class="rb-fz"><p class="rb-p"><b>' + esc(sp.name) + '</b><br><span class="rb-m2">' + (near ? 'Before and after the match · ' + ftt + ' from ' + esc(VN(f.v)) : 'Nearest fan zone, ' + ftt + ' from ' + esc(VN(f.v))) + ' ' + SAMPLE + '</span></p>' + K.addBtn(fid, sp.name + ' on ' + f.d) + '</div>';
      }
      h += '<p class="rb-acts-row">' + pageLink(d) + '<button type="button" class="rb-act" data-dc-mrm="' + esc(m.key) + '">' + window.tpIcons.remove + '<span>Remove match</span><span class="visually-hidden">: ' + esc(mName(f)) + ', ' + esc(f.d) + '</span></button></p>';
    } else {
      h += (day.inTrip && !aw ? '<p class="rb-acts-row">' + ideasBtn(day) + '</p>' + (ideasOpen[d] ? ideasHtml(day) : '') : '') + '<p class="rb-acts-row">' + pageLink(d) + '</p>';
    }
    return h + '</div>';
  }
  function detailHtml() {
    if (level === 0) return laterHtml();
    if (level === 2) return dayDetail(selDay());
    return '';
  }

  /* ---------- The list: one row a day, always ---------- */
  function rowHtml(day) {
    var d = day.d, x = dateOf(d), on = sel === d && level === 2, aw = awayCities(day), W = window.TP_WORDS || {}, ths = thingsOf(day);
    var h = '<li class="rb-row' + (on ? ' is-sel' : '') + (day.has ? '' : ' is-free') + '" data-d="' + d + '"' + (on ? ' aria-current="true"' : '') + '>' +
      '<button type="button" class="rb-r-date" data-rb-row="' + d + '" aria-label="' + esc(dayLabel(d)) + ', show on the ribbon"><b>' + x.getUTCDate() + '</b><small>' + WD[x.getUTCDay()] + '</small></button><div class="rb-r-b">';
    var blk = day.inTrip && tp.dayBlocks ? tp.dayBlocks(d) : '';
    if (!day.has) {
      h += (blk ? '<p class="rb-r-k">Free day</p>' + blk : '<p class="rb-r-free">' + esc(dayLabel(d)) + ' is free</p>') + ideasBtn(day);
      if (ideasOpen[d] && !(on)) h += ideasHtml(day);
    } else {
      h += '<p class="rb-r-k">' + esc(day.kinds.join(' · ')) + '</p>';
      var mc = tp.matchClash ? tp.matchClash(d) : null;
      if (mc && !(aw && !mc.ring)) h += '<p class="rb-m2' + (mc.ring ? ' rb-warn' : '') + '">' + esc(mc.line) + '</p>';
      if (aw) h += '<p class="rb-m2">' + esc(W.awayLine ? W.awayLine(aw) : 'Played in ' + tp.list(aw) + '. Watch it in NSW.') + '</p>' + (tp.fanOffers && day.inTrip ? tp.fanOffers(d) : '');
      var plain = ths.filter(function (q) { return !(q.it && q.it.slots); });
      if (plain.length) h += '<ul class="rb-things">' + plain.map(function (q) { return thingHtml(q, day, true); }).join('') + '</ul>';
      h += blk;
      if (aw && day.inTrip) { h += ideasBtn(day); if (ideasOpen[d] && !on) h += ideasHtml(day); } // a watch day is free in NSW (30 Nov 2026)
      if (day.inTrip && !day.ms.length && ideasOpen[d] && !on) h += ideasHtml(day);
    }
    return h + '</div></li>';
  }
  function listHtml() { return M0.days.filter(function (x) { return x.inTrip || x.has; }).map(rowHtml).join(''); }

  /* ---------- Drawing ---------- */
  function countsLine(M) {
    var one = tp.freeLine && tp.freeLine(); if (one) return one; // the same line as the collapsed bar (30 Nov 2026)
    var c = M.count; return plural(c.matches, 'match', 'matches') + ' · ' + plural(c.planned, 'thing', 'things') + ' planned · ' + plural(c.free, 'day', 'days') + ' free';
  }
  function snapshot() {
    var a = document.activeElement; if (!a || !root.contains(a)) return null;
    var attrs = ['dcOpen', 'dcMatch', 'dcMove', 'dcRemove', 'dcTo', 'dcMrm', 'v1pIdeas', 'v1pMore', 'rbRow', 'zPage', 'item', 'z'];
    for (var i = 0; i < attrs.length; i++) if (a.dataset[attrs[i]] !== undefined) return '[data-' + attrs[i].replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '="' + CSS.escape(a.dataset[attrs[i]]) + '"]' + (a.closest('.rb-detail') ? '|d' : a.closest('.rb-list') ? '|l' : '');
    return a.id ? '#' + CSS.escape(a.id) + '|' : null;
  }
  function restore(s) {
    if (!s) return; var p = s.split('|'), scope = p[1] === 'd' ? detailEl : p[1] === 'l' ? listEl : root, f = scope.querySelector(p[0]) || root.querySelector(p[0]);
    if (f) f.focus({ preventScroll: true });
  }
  function render() {
    var M = model(); M0 = M;
    var bld = building();
    root.hidden = !M.n && !bld;
    if (!M.n && !bld) { root.innerHTML = ''; shell = null; return; }
    koDays();
    var snap = snapshot();
    if (!shell || !root.contains(shell)) { build(); }
    STG = null;
    koDays();
    var c = cellsHtml(M); track.innerHTML = c.html;
    track.querySelectorAll('.rb-d').forEach(function (b, i) { b._th = c.metas[i].th; b._tk = c.metas[i].tk; });
    var vw = view.clientWidth; if (vw && !anim && !gest) { layout(tNow, null, false); fitCard(); }
    detailEl.innerHTML = detailHtml(); listEl.innerHTML = listHtml();
    syncRange(); syncSel();
    L.refresh();
    restore(snap);
    flashIds = [];
    // While the questions are asked (desktop rail): the ribbon starts on the whole tournament and comes in to the trip as
    // soon as the days are answered; once they are, it stays where the person puts it
    var rk = M.range ? M.range.a + '-' + M.range.z : '';
    if (bld && rk !== rangeKey) { var first = rangeKey === null; rangeKey = rk; sel = null; autoSel = false; goLevel(M.range ? 1 : 0, null, first); }
    else if (!bld) rangeKey = null;
  }
  var rangeKey = null;
  function building() { return !!(window.tpFlowC && window.tpFlowC.step()); }
  // The questions' answers reach the sheet as they are given
  phoneEl().addEventListener('tp:state', function () { if (building()) render(); });
  function phoneEl() { return document.getElementById('tp-phone'); }
  function syncRange() {
    if (!rangeEl) return;
    var v = Math.round(tNow * 50); if (+rangeEl.value !== v) rangeEl.value = v;
    rangeEl.setAttribute('aria-valuetext', LEVELS[level]);
    zoomEl.style.setProperty('--zp', (tNow * 50) + '%');
    shell.querySelector('[data-rb-step="-1"]').disabled = level === 0; shell.querySelector('[data-rb-step="1"]').disabled = level === 2;
  }
  function syncSel() {
    if (!track) return;
    track.querySelectorAll('.rb-d').forEach(function (b) {
      var on = +b.dataset.z === sel; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var tabD = sel !== null ? sel : M0 && M0.range ? M0.range.a : 0, tb = track.querySelector('[data-z="' + tabD + '"]');
    if (tb) { track.querySelectorAll('.rb-d').forEach(function (b) { b.tabIndex = -1; }); tb.tabIndex = 0; }
    listEl.querySelectorAll('.rb-row').forEach(function (r) { var on = +r.dataset.d === sel && level === 2; r.classList.toggle('is-sel', on); if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
  }

  /* ---------- Zooming: the wedge, minus and plus, a pinch ---------- */
  // A day is chosen by a tap; reaching one day with the zoom picks one only for as long as that level shows (30 Nov 2026:
  // zooming used to outline a day nobody had picked, at every level after)
  function setLevelState(l) {
    level = l;
    if (l === 2 && sel === null) { sel = selDay(); autoSel = true; }
    else if (l < 2 && autoSel) { sel = null; autoSel = false; }
  }
  // Animates to a level (0, 1 or 2): cells grow, their words fade in as they widen. Reduced motion swaps in place.
  function goLevel(l, day, instant) {
    if (!shell || !view.clientWidth) { level = l; tNow = l; return; }
    if (day !== undefined && day !== null && day !== sel) { sel = day; autoSel = false; }
    setLevelState(l);
    var tEnd = l, from = tNow, s0 = view.scrollLeft, wsEnd = widthsFor(tEnd), sEnd = scrollFor(tEnd, wsEnd);
    detailEl.innerHTML = detailHtml(); syncSel(); syncRange();
    if (instant || reduce.matches || Math.abs(tEnd - from) < .001) { cancelAnimationFrame(raf); anim = null; layout(tEnd, sEnd, false); settle(); return; }
    anim = { from: from, to: tEnd, s0: s0, s1: sEnd, t0: performance.now(), dur: 180 + Math.abs(tEnd - from) * 240 };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    var a = anim; if (!a) return;
    var p = clamp01((now - a.t0) / a.dur), e = ease(p), t = a.from + (a.to - a.from) * e;
    layout(t, a.s0 + (a.s1 - a.s0) * e, false);
    if (p < 1) raf = requestAnimationFrame(frame); else { anim = null; layout(a.to, a.s1, false); settle(); }
  }
  function settle() {
    syncRange(); edges();
    var lbl = LEVELS[level] + (level === 2 ? ', ' + dayLabel(selDay()) : '');
    tp.say('Zoom: ' + lbl + '.');
    fitCard();
  }
  // The ribbon is as tall as what it says, so nothing is cut off and no empty room is left under it
  function fitCard() {
    var h = 100, top = track.getBoundingClientRect().top;
    if (level === 0) h = KO_TOP + koRows * KO_ROW + 6; // the later rounds' names take as many rows as they need under the axis
    else {
      track.querySelectorAll('.rb-d').forEach(function (c) {
        var r = c.getBoundingClientRect(); if (r.right < 0 || r.left > innerWidth) return;
        var el = c.classList.contains('is-card') ? c.querySelector('.rb-body') : c.dataset.nm === '1' ? c.querySelector('.rb-names') : c.querySelector('.rb-kind');
        if (!el || !el.offsetParent || c.classList.contains('is-sliver')) return;
        var b = (c.classList.contains('is-card') ? el.getBoundingClientRect().top + el.scrollHeight : el.getBoundingClientRect().top + el.scrollHeight) - top;
        if (b + 10 > h) h = b + 10;
      });
      h = Math.min(240, Math.ceil(h));
    }
    track.style.setProperty('--rb-h', h + 'px');
  }
  function step(dir) { goLevel(Math.max(0, Math.min(2, level + dir)), null); } // one day opens on the day picked, else the first match (setLevelState)
  // A drag of the wedge's handle or a pinch: follows the finger, then settles on the nearest level
  // held: what stays put while the zoom changes. A pinch or Ctrl and the wheel hold what is under the fingers or pointer
  // (they set gest.x); the wedge and minus/plus hold your trip, or the day, where it is on screen (30 Nov 2026: from the
  // whole tournament the wedge held the tournament's middle, so the view drifted to days outside the trip)
  function gestStart(holdTrip) {
    if (gest) return; var vc = view.scrollLeft + view.clientWidth / 2, frac = fracAt(vc), x = view.clientWidth / 2;
    if (holdTrip && M0 && M0.range) {
      var tr = tripSpan(); frac = tNow < 1 ? (tr.a + tr.z + 1) / 2 : selDay() + .5;
      x = Math.max(0, Math.min(view.clientWidth, posOf(widthsFor(tNow), frac) - view.scrollLeft));
    }
    gest = { frac: frac, x: x }; cancelAnimationFrame(raf); anim = null;
  }
  function fracAt(px) { var ws = widthsFor(tNow), acc = PAD; for (var d = 0; d < NDAYS; d++) { if (px < acc + ws[d]) return d + (px - acc) / ws[d]; acc += ws[d]; } return NDAYS; }
  function posOf(ws, f) { var d = Math.min(NDAYS - 1, Math.floor(f)); return xOf(ws, d) + (f - d) * ws[d]; }
  function gestMove(t) {
    gestStart();
    t = Math.max(0, Math.min(2, t));
    var ws = widthsFor(t), s = posOf(ws, gest.frac) - gest.x, max = Math.max(0, ws.reduce(function (a, b) { return a + b; }, 0) + 2 * PAD - view.clientWidth);
    layout(t, Math.max(0, Math.min(max, s)), false);
    var l = t < .5 ? 0 : t < 1.5 ? 1 : 2; if (l !== level) { level = l; detailEl.innerHTML = detailHtml(); syncSel(); }
    zoomEl.style.setProperty('--zp', (t * 50) + '%'); rangeEl.value = Math.round(t * 50); rangeEl.setAttribute('aria-valuetext', LEVELS[level]);
  }
  function gestEnd() {
    if (!gest) return; gest = null;
    var l = tNow < .5 ? 0 : tNow < 1.5 ? 1 : 2; level = -1; goLevel(l, null);
  }
  function bindGestures() {
    var pts = {}, d0 = 0, t0 = 1;
    function dist() { var k = Object.keys(pts); if (k.length < 2) return 0; var a = pts[k[0]], b = pts[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    view.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length === 2) { d0 = dist(); t0 = tNow; gestStart(); }
    });
    view.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length === 2 && d0) { var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]], r = view.getBoundingClientRect(); gest.x = (a.x + b.x) / 2 - r.left; gestMove(t0 + Math.log(dist() / d0) / Math.log(2.6)); e.preventDefault(); }
    });
    function up(e) { if (!pts[e.pointerId]) return; var two = Object.keys(pts).length === 2; delete pts[e.pointerId]; if (two) { d0 = 0; gestEnd(); } }
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    // A trackpad pinch (or Ctrl and the wheel) zooms too; a plain wheel scrolls the sheet
    var wt = 0;
    view.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault();
      var r = view.getBoundingClientRect(); gestStart(); gest.x = e.clientX - r.left; gestMove(tNow - e.deltaY * .01);
      clearTimeout(wt); wt = setTimeout(gestEnd, 160);
    }, { passive: false });
  }

  /* ---------- Choosing a day ---------- */
  function select(d, zoom, focus) {
    sel = d; autoSel = false;
    if (zoom) goLevel(2, d); else { syncSel(); detailEl.innerHTML = detailHtml(); }
    // The day's details open right under the ribbon, so the list does not scroll to its row: that took the ribbon and the
    // details just opened off the screen (30 Nov 2026)
    if (focus) { var b = track.querySelector('[data-z="' + d + '"]'); if (b) b.focus({ preventScroll: true }); }
    tp.say(dayLabel(d) + ', details opened.');
  }
  // The list scrolls to the day's row, inside the sheet only
  function keepRow(row) {
    if (!panel) return;
    var pr = panel.getBoundingClientRect(), rr = row.getBoundingClientRect(), fh = foot && foot.offsetParent ? foot.offsetHeight : 0, top = pr.top + 8, bottom = pr.bottom - fh - 8;
    if (rr.top >= top && rr.bottom <= bottom) return;
    panel.scrollTo({ top: panel.scrollTop + (rr.top < top ? rr.top - top : rr.bottom - bottom), behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  function keepIn(el) {
    var vr = view.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (r.left >= vr.left + PAD && r.right <= vr.right - PAD) return;
    view.scrollTo({ left: Math.max(0, view.scrollLeft + (r.left + r.width / 2) - (vr.left + vr.width / 2)), behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  function goTo(d, focus, instant) {
    if (!shell) return;
    d = Math.max(0, Math.min(NDAYS - 1, d)); sel = d; autoSel = false; goLevel(2, d, instant);
    var row = listEl.querySelector('.rb-row[data-d="' + d + '"]'); if (row) keepRow(row);
    if (focus) { var b = track.querySelector('[data-z="' + d + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  // Opens on your trip, your days filling the width; asked for a day (See your match day), zoomed in on that day
  var outNote = '';
  function openOn(at) {
    outNote = at && at.note || ''; render(); if (!M0 || !M0.n) return;
    outEl.innerHTML = outNote ? '<p class="tp-dc-out">' + esc(outNote) + '</p>' : '';
    var d = at && at.day != null ? Math.max(0, Math.min(NDAYS - 1, at.day)) : null;
    sel = d; autoSel = false; ideasOpen = {}; ideasMore = {}; moving = null;
    var l = d === null ? 1 : 2; level = l; tNow = l;
    var ws = widthsFor(l); layout(l, scrollFor(l, ws), false); detailEl.innerHTML = detailHtml(); syncSel(); syncRange(); fitCard();
    // The view's width is known once the sheet is up; settle again then
    requestAnimationFrame(function () { if (!anim && !gest) { layout(tNow, scrollFor(tNow, widthsFor(tNow)), false); fitCard(); } });
  }
  function pageDay(d) {
    var third = document.getElementById('tp-third'); if (!third) return;
    var best = null, bn = -1;
    third.querySelectorAll('[data-blk]').forEach(function (el) { var m = /^[a-z]+(\d+)$/.exec(el.getAttribute('data-blk')); if (!m) return; var n = +m[1]; if (n <= d && n > bn) { bn = n; best = el; } });
    if (best) tp.goTo(best);
  }
  root.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.rb-d'); if (!b) return;
    var i = +b.dataset.z, n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? NDAYS - 1 : null;
    if (n === null || n < 0 || n >= NDAYS) return;
    e.preventDefault(); var nb = track.querySelector('[data-z="' + n + '"]'); if (!nb) return;
    b.tabIndex = -1; nb.tabIndex = 0; nb.focus({ preventScroll: true }); keepIn(nb);
    if (level === 2) select(n, true);
  });

  /* ---------- What people do ---------- */
  function item(id) { return state.added.filter(function (x) { return x.id === id; })[0]; }
  function inDetail(el) { return !!el.closest('.rb-detail'); }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    // A tap on a row's blank space is a tap on the row
    if (!b) { var rw = e.target.closest('.rb-row'); if (rw && !e.target.closest('a, ul button')) { select(+rw.dataset.d, true); } return; }
    if (!root.contains(b)) return;
    var ds = b.dataset, dayEl = b.closest('.rb-row');
    if (ds.open && ds.open.indexOf('go:') === 0 && tp.goOne) { var gm = tp.match(ds.open.slice(3)); if (gm) tp.goOne(gm); }
    if (ds.rbStep) { step(+ds.rbStep); return; }
    if (ds.z !== undefined) {
      var zd = +ds.z;
      if (level === 2 && zd === sel) { goLevel(1, null); return; } // the chosen day, tapped again: back out to your trip
      select(zd, true); return;
    }
    if (ds.rbRow) { var rd = +ds.rbRow; if (level === 2 && sel === rd) { select(rd, false); return; } select(rd, true); return; }
    if (ds.zPage !== undefined) { closeWide(false); pageDay(+ds.zPage); return; } // the page is behind the full width timeline: it closes first
    if (ds.v1pIdeas) {
      var di = +ds.v1pIdeas; ideasOpen[di] = !ideasOpen[di]; render();
      var nb = root.querySelector('[data-v1p-ideas="' + di + '"]' + (inDetail(b) ? '' : '')); var again = (inDetail(b) ? detailEl : listEl).querySelector('[data-v1p-ideas="' + di + '"]') || nb; if (again) again.focus({ preventScroll: true });
      tp.say(ideasOpen[di] ? 'Ideas for ' + dayLabel(di) + ' opened.' : 'Ideas closed.'); return;
    }
    if (ds.v1pMore) { var dm = +ds.v1pMore; ideasMore[dm] = !ideasMore[dm]; render(); var mb = root.querySelector('[data-v1p-more="' + dm + '"]'); if (mb) mb.focus({ preventScroll: true }); return; }
    if (ds.dcOpen) { tp.openSheet('item:' + ds.dcOpen, b); return; }
    if (ds.dcMatch) { tp.openSheet('match:' + ds.dcMatch, b); return; }
    if (ds.dcMove) {
      moving = moving === ds.dcMove ? null : ds.dcMove; render();
      var chip = moving && root.querySelector('[data-dc-to][data-dc-id="' + CSS.escape(moving) + '"]');
      (chip || root.querySelector('[data-dc-move="' + CSS.escape(ds.dcMove) + '"]')).focus({ preventScroll: true }); return;
    }
    if (ds.dcTo) {
      var it = item(ds.dcId); if (!it) return;
      var from = itemDay(it); moving = null; sel = +ds.dcTo === from ? sel : sel;
      tp.moveItem(ds.dcId, +ds.dcTo); // says "Manly ferry moved to Fri 15 Oct."
      render();
      var row = listEl.querySelector('.rb-row[data-d="' + from + '"] .rb-r-date'); if (row) row.focus({ preventScroll: true }); return;
    }
    if (ds.dcMrm) {
      var mt = tp.match(ds.dcMrm); if (!mt) return;
      var dd = mt.day; tp.dropMatch(ds.dcMrm); tp.say(mName(mt.f) + ' removed from your plan.'); render();
      var rf = listEl.querySelector('.rb-row[data-d="' + dd + '"] .rb-r-date'); if (rf) rf.focus({ preventScroll: true }); return;
    }
    if (ds.dcRemove) {
      var gone = item(ds.dcRemove); if (!gone) return;
      var li = b.closest('.rb-it'), next = li && (li.nextElementSibling || li.previousElementSibling), nextId = next && next.dataset.id, gd = itemDay(gone);
      if (moving === gone.id) moving = null;
      tp.removeItem(gone.id); tp.say(gone.title + ' removed from your plan. ' + state.added.length + ' added.'); render();
      var f = nextId && root.querySelector('[data-dc-open="' + CSS.escape(nextId) + '"]'); if (!f) f = listEl.querySelector('.rb-row[data-d="' + gd + '"] .rb-r-date');
      if (f) f.focus({ preventScroll: true });
    }
  });

  /* ---------- The card that will be sent, above Share and export options ---------- */
  var cardEl = null;
  function cardHtml(M) {
    var R = M.range, t = (state.picked || []).filter(function (n) { return tp.teams[n]; }), band = t.length && tp.teamBand ? tp.teamBand(t[0]) : null, nsw = [];
    M.days.forEach(function (x) { if (x.inTrip) x.ms.forEach(function (m) { if (!m.f.a) nsw.push({ d: x.d, f: m.f }); }); });
    var c = band || ['var(--c-ink)', '#fff', 'var(--c-ink)'];
    return '<div class="rb-card" aria-label="Preview of the trip card that will be sent" role="group"><span class="rb-card-band" style="background:linear-gradient(90deg,' + c[0] + ' 0 33%,' + c[1] + ' 33% 66%,' + c[2] + ' 66% 100%)" aria-hidden="true"></span>' +
      '<div class="rb-card-b"><p class="rb-card-k">' + (t.length ? t.map(function (n) { return (tp.flag(n) || '') + '<span>' + esc(n) + '</span>'; }).join('') : 'Rugby World Cup 2027') + '</p>' +
      '<p class="rb-card-d">' + (R ? esc(spanLabel(R.a, R.z)) : 'Dates to be set') + '</p>' +
      (nsw.length ? '<ul class="rb-card-m">' + nsw.slice(0, 3).map(function (x) { return '<li>' + esc(mName(x.f)) + ' <span>' + esc(dayLabel(x.d)) + '</span></li>'; }).join('') + (nsw.length > 3 ? '<li>and ' + (nsw.length - 3) + ' more</li>' : '') + '</ul>' : '<p class="rb-card-m rb-card-none">No match in NSW in these days</p>') +
      '<p class="rb-card-c">' + esc(countsLine(M)) + '</p></div></div>';
  }
  function drawCard() {
    if (!cardEl || !root.contains(cardEl)) { cardEl = document.createElement('div'); cardEl.className = 'rb-card-wrap'; cardEl.id = 'rb-card-wrap'; root.appendChild(cardEl); }
    var show = false; /* the trip card preview left the sheet (30 Nov 2026, layout pass): Save & share shows it */ cardEl.hidden = !show; if (show) cardEl.innerHTML = cardHtml(M0);
  }
  /* ---------- The timeline at full width (desktop, brought back 28 Nov 2026) ----------
     A button at the right of the zoom control lends the whole panel (sentences, ribbon, days) to a modal across the window:
     more days at once, with details. A cross top right, Escape, or a tap on the dark area closes it and focus goes back to the
     button. A sheet opened from it (a spare day's ideas, the dates) stacks over it. */
  var wideMq = matchMedia('(min-width: 1024px)'), wm = null, wmHome = null, wmNext = null, wmOpener = null;
  var expBtn = document.getElementById('tp-tl-expand'); if (expBtn) expBtn.addEventListener('click', function () { openWide(expBtn); });
  function wideOk() { return wideMq.matches && document.documentElement.classList.contains('pv-device'); }
  function buildWide() {
    wm = document.createElement('div');
    wm.className = 'rb-wide'; wm.id = 'rb-wide'; wm.hidden = true;
    wm.innerHTML = '<div class="rb-wide-scrim" data-wide-close></div>' +
      '<div class="rb-wide-box" role="dialog" aria-modal="true" aria-labelledby="rb-wide-h"><div class="rb-wide-head"><h3 id="rb-wide-h" tabindex="-1">Your plan</h3>' +
      '<button type="button" class="cn-close rb-wide-x" data-wide-close aria-label="Close the full width timeline"><svg class="cn-x" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>' +
      '<div class="rb-wide-body"></div></div>';
    phoneEl().appendChild(wm);
    wm.addEventListener('click', function (e) { if (e.target.closest('[data-wide-close]')) closeWide(true); });
  }
  function openWide(opener) {
    if (!wideOk() || !M0 || !M0.n || building()) return;
    if (!wm) buildWide();
    if (!wm.hidden) return;
    wmOpener = opener || null; wmHome = root.parentNode; wmNext = root.nextSibling;
    wm.querySelector('.rb-wide-body').appendChild(root);
    wm.hidden = false;
    var ph = phoneEl(), bd = ph.querySelector('.cn-body'), tl = document.getElementById('tp-tl');
    wm._was = [[bd, bd && bd.inert], [tl, tl && tl.inert]]; wm._was.forEach(function (q) { if (q[0]) q[0].inert = true; });
    if (!reduce.matches && wm.animate) { wm.querySelector('.rb-wide-box').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2, .8, .2, 1)' }); wm.querySelector('.rb-wide-scrim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); }
    refit();
    wm.querySelector('#rb-wide-h').focus({ preventScroll: true });
    tp.say('Your plan, full width timeline opened.');
  }
  function closeWide(focusBack) {
    if (!wm || wm.hidden) return;
    var back = wmOpener, was = wm._was || [];
    wm.hidden = true;
    was.forEach(function (q) { if (q[0]) q[0].inert = q[1]; });
    if (wmHome) wmHome.insertBefore(root, wmNext && wmNext.parentNode === wmHome ? wmNext : null);
    refit();
    if (focusBack !== false && back && back.isConnected) back.focus({ preventScroll: true });
    if (focusBack !== false) tp.say('Back to Your plan.');
  }
  // The width changed: the ribbon lays itself out again at the same level
  function refit() { requestAnimationFrame(function () { if (!view || anim || gest) return; layout(tNow, scrollFor(tNow, widthsFor(tNow)), false); fitCard(); }); }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !wm || wm.hidden) return;
    if (phoneEl().querySelector('.cn-pp.tp-pm:not([hidden]), .tp-stack.is-open')) return; // a sheet over it goes back first
    e.preventDefault(); e.stopImmediatePropagation(); // the plan rail behind it stays open
    closeWide(true);
  }, true);
  wideMq.addEventListener('change', function () { if (!wideOk()) closeWide(false); });

  var _render = render;
  render = function () { _render(); drawCard(); };

  function measureFoot() { if (!panel) return; var fh = foot && foot.offsetParent ? foot.offsetHeight : 0; panel.style.scrollPaddingBottom = (fh + 8) + 'px'; panel.style.scrollPaddingTop = '12px'; }
  if (window.ResizeObserver && panel) new ResizeObserver(measureFoot).observe(panel);
  if (window.ResizeObserver && foot) new ResizeObserver(measureFoot).observe(foot);

  window.tpPlan = {
    render: function () { render(); },
    goTo: goTo,
    openOn: openOn,
    focusCurrent: function () { var b = sel !== null && track ? track.querySelector('[data-z="' + sel + '"]') : null; if (b) b.focus({ preventScroll: true }); },
    same: function (el) {
      var ds = el.dataset || {}, k = ['v1pIdeas', 'dcOpen', 'dcMatch', 'dcMove', 'dcMrm', 'z'].filter(function (x) { return ds[x] !== undefined; })[0];
      var hit = k ? root.querySelector('[data-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '="' + CSS.escape(ds[k]) + '"]') : null;
      if (!hit && k === 'v1pIdeas') { var r = listEl && listEl.querySelector('.rb-row[data-d="' + ds.v1pIdeas + '"] .rb-r-date'); hit = r; }
      return hit;
    },
    addButton: function (d) { return root.querySelector('[data-v1p-ideas="' + d + '"]'); },
    flash: function (ids) { flashIds = ids.slice(); render(); setTimeout(function () { root.querySelectorAll('.rb-it.is-flash').forEach(function (el) { el.classList.remove('is-flash'); }); }, 1600); }
  };
  render();
})();
