/* THE YOUR PLAN SHEET (28 Nov 2026; the calendar replaced the ribbon of days on 9 Dec 2026, asked for after testing: the
   ribbon's zoom jumped between ten days and the whole tournament, and nobody could see their trip at once). Top to bottom:
   - a calendar of the trip's days, the same one Choose a day uses for an idea (v1-third-half.js, pmPick): the days in weeks,
     each with its morning and afternoon as two marks, so what is planned, open or a match reads at a glance. Tap a day to
     go to it in the list;
   - one row for every day of the trip, always: the date, what is on, the time, how far from where they stay, and for an
     added thing Change day and Remove; each open morning, afternoon or whole day has Show more ideas.
   The trip's opening sentences are on the plan page (v1-trip-lines.js), not repeated here.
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
      return { d: d, ms: dm, kos: kos, extra: dx, its: its, nights: nights, kinds: kinds, has: has, inTrip: !range || (d >= range.a && d <= range.z) };
    });
    var nsw = 0, planned = 0, spare = 0;
    out.forEach(function (x) { if (!x.inTrip) return; nsw += x.ms.filter(function (m) { return !m.f.a; }).length; planned += x.its.length; if (!x.has) spare++; });
    return { range: range, own: own, days: out, n: days.length, byD: out.reduce(function (o, x) { o[x.d] = x; return o; }, {}), count: { matches: nsw, planned: planned, free: spare } };
  }

  /* ---------- What a day holds, for a cell, a row and the day's card ---------- */
  function thingsOf(day) {
    var out = [];
    day.ms.forEach(function (m) { out.push({ k: m.f.a ? (K.hasTicket && K.hasTicket(m) ? 'gone' : 'away') : 'nsw', f: m.f, name: mName(m.f), time: m.f.k || '' }); });
    (day.kos || []).forEach(function (m) { out.push({ k: 'tbd', f: m.f, name: K.koName(m.f), time: m.f.k || '' }); });
    day.extra.forEach(function (m) { out.push({ k: 'watch', f: m.f, name: mName(m.f), time: m.f.k || '' }); });
    day.its.forEach(function (it) { out.push({ k: 'item', it: it, name: it.title, time: '' }); });
    day.nights.forEach(function (x) { out.push({ k: 'night', it: x.it, name: x.it.title + ', night ' + x.n, time: '' }); });
    return out;
  }
  /* Said once (9 Dec 2026, asked for: a planned idea showed as a row and again in its All day block, its travel time three
     times). Anything the day's morning, afternoon or All day blocks already hold is left out of the list above them. */
  function notInBlocks(blk) { return function (x) { return !(x.it && (x.it.slots || (blk && blk.indexOf('data-bd-open="' + esc(x.it.id) + '@') > -1))); }; }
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
    var mt = (day.ms.concat(day.extra)).filter(function (q) { return q.f === f; })[0], key = mt ? mt.key : '', where = f.a ? VN(f.v) + ', ' + f.a + ' (interstate)' : VN(f.v) + ', ' + f.p;
    return '<li class="rb-it rb-it--m' + (f.a ? ' is-away' : '') + '">' + flags(f) + '<div class="rb-it-b"><button type="button" class="rb-nm rb-nm--b" data-dc-match="' + esc(key) + '" aria-haspopup="dialog">' + esc(x.name) + '</button>' + koSub(f) +
      '<span class="rb-m2">' + (f.k ? esc(f.k) + ' Sydney time' : TBC) + (x.k === 'watch' ? ' · to watch in NSW' : '') + '</span><span class="rb-m2">' + esc(where) + '</span>' + (f.a ? '' : distHtml(tp.venueLL(f.v))) + '</div></li>';
  }

  /* ---------- The calendar ----------
     The trip's days in weeks, a month at a time, under a weekday row. Each day is a button with its date and two marks, the
     morning and the afternoon, in the states the blocks have everywhere (tp.stayGrid: nothing planned, planned, a match, not
     available). One component with Choose a day, so its classes and styles are that calendar's (v1-ideas-list.css, v1-pc-). */
  var M0 = null, sel = null, calEl, listEl, outEl, wideOn = false;
  function build() {
    root.innerHTML = '<div class="rb-out" id="rb-out"></div><section class="pc" id="pc" aria-label="Your days, as a calendar"></section><ol class="rb-list" id="rb-list" aria-label="Your days, one by one"></ol>';
    calEl = root.querySelector('#pc'); listEl = root.querySelector('#rb-list'); outEl = root.querySelector('#rb-out');
  }
  /* A day's two marks, morning and afternoon, show only what is on: a match, or something planned. An empty half draws
     nothing but keeps its place, so an afternoon mark stays on the right (9 Dec 2026). A mark for something just planned
     pops in once the calendar is back in view: seenUsed is what was planned at the last draw, newUsed what has been
     planned since and not yet shown arriving. */
  var seenUsed = null, newUsed = {}, calDrawn = '';
  function mark(r, b) { var s = r[b].s; return '<i class="is-' + (s === 'match' || s === 'used' ? s : 'none') + '" data-k="' + r.d + b + '"></i>'; }
  function covered() { return !root.offsetParent || !!root.closest('[inert]'); }
  function playNew() {
    if (!calEl || covered()) return;
    Object.keys(newUsed).forEach(function (k) { var i = calEl.querySelector('.v1-pc-b i[data-k="' + k + '"]'); if (i) i.classList.add('is-new'); });
    newUsed = {};
  }
  function calHtml(M) {
    var g = M.range && tp.stayGrid ? tp.stayGrid() : null; if (!g) return '';
    var used = {}; g.rows.forEach(function (r) { ['am', 'pm'].forEach(function (b) { if (r[b].s === 'used') used[r.d + b] = true; }); });
    if (seenUsed) Object.keys(used).forEach(function (k) { if (!seenUsed[k]) newUsed[k] = true; });
    Object.keys(newUsed).forEach(function (k) { if (!used[k]) delete newUsed[k]; });
    seenUsed = used;
    var h = '<ul class="v1-pc-key" aria-hidden="true"><li><i class="v1-pc-sw is-used"></i>Planned</li><li><i class="v1-pc-sw is-match"></i>Match</li></ul>';
    var wdRow = '<div class="v1-pc-wd" aria-hidden="true">' + WDN.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>';
    var months = [], mm = null, tab = sel !== null && sel >= g.a && sel <= g.z ? sel : g.a;
    g.rows.forEach(function (r) { var x = dateOf(r.d), mo = x.getUTCMonth(); if (!mm || mm.mo !== mo) { mm = { mo: mo, rows: [] }; months.push(mm); } mm.rows.push({ r: r, x: x }); });
    months.forEach(function (m) {
      h += '<p class="v1-pc-m">' + MONTH[m.mo] + '</p>' + wdRow + '<div class="v1-pc-g" role="group" aria-label="' + MONTH[m.mo] + '">';
      for (var k = 0; k < (m.rows[0].x.getUTCDay() + 6) % 7; k++) h += '<span></span>';
      m.rows.forEach(function (q) {
        var r = q.r, day = M.byD[r.d], th = day ? thingsOf(day) : [], on = sel === r.d;
        var say = dayLabel(r.d) + (day && day.kinds.length ? ', ' + day.kinds.join(', ') : '') + (th.length ? ': ' + th.map(function (t) { return t.name + (t.time ? ' at ' + t.time : ''); }).join('; ') : r.am.travel || r.pm.travel ? ': travel' : ': nothing planned yet');
        h += '<button type="button" class="v1-pc-d is-free' + (on ? ' is-sel' : '') + '" data-z="' + r.d + '" tabindex="' + (r.d === tab ? 0 : -1) + '" aria-pressed="' + on + '" aria-label="' + esc(say) + '"><span class="v1-pc-n">' + q.x.getUTCDate() + '</span><span class="v1-pc-b" aria-hidden="true">' + mark(r, 'am') + mark(r, 'pm') + '</span></button>';
      });
      h += '</div>';
    });
    return h;
  }

  /* ---------- The list: one row a day, always ---------- */
  function rowHtml(day) {
    var d = day.d, x = dateOf(d), on = sel === d, aw = awayCities(day), W = window.TP_WORDS || {}, ths = thingsOf(day);
    var h = '<li class="rb-row' + (on ? ' is-sel' : '') + (day.has ? '' : ' is-free') + '" data-d="' + d + '"' + (on ? ' aria-current="true"' : '') + '>' +
      '<span class="rb-r-date" id="rb-r-' + d + '" tabindex="-1"><b>' + x.getUTCDate() + '</b><small>' + WD[x.getUTCDay()] + '</small><span class="visually-hidden">' + esc(dayLabel(d)) + '</span></span><div class="rb-r-b">';
    var blk = day.inTrip && tp.dayBlocks ? tp.dayBlocks(d) : '';
    if (day.kinds.length) h += '<p class="rb-r-k">' + esc(day.kinds.join(' · ')) + '</p>';
    if (!day.has) {
      h += blk || '<p class="rb-r-free">Nothing planned yet</p>';
    } else {
      var mc = tp.matchClash ? tp.matchClash(d) : null;
      if (mc && !(aw && !mc.ring)) h += '<p class="rb-m2' + (mc.ring ? ' rb-warn' : '') + '">' + esc(mc.line) + '</p>';
      // The match first, then where to watch it (3 Dec 2026, Experimental: the watch line used to come before the match it is for)
      var plain = ths.filter(notInBlocks(blk));
      if (plain.length) h += '<ul class="rb-things">' + plain.map(function (q) { return thingHtml(q, day, true); }).join('') + '</ul>';
      // A match they are not at, interstate or a later round they have not picked: the fan zone to watch it at, with Add
      if (aw) h += '<div class="rb-watch"><p class="rb-m2">' + esc(W.awayLine ? W.awayLine(aw) : 'Played in ' + tp.list(aw) + '. Watch it in NSW.') + '</p>' + (tp.fanOffers && day.inTrip ? tp.fanOffers(d) : '') + '</div>';
      else if (day.kos.length && tp.fanOffers && day.inTrip) h += '<div class="rb-watch">' + tp.fanOffers(d) + '</div>';
      h += blk;
    }
    return h + '</div></li>';
  }
  function listHtml() { return M0.days.filter(function (x) { return x.inTrip || x.has; }).map(rowHtml).join(''); }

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
    calEl.hidden = !c;
    listEl.innerHTML = listHtml();
    L.refresh();
    restore(snap);
    flashIds = [];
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
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    var ds = b.dataset;
    // A day on the calendar: its row comes into view, with focus, and is marked; the same day again lets go of it
    if (ds.z !== undefined && calEl.contains(b)) {
      var zd = +ds.z;
      if (sel === zd) { sel = null; syncSel(); return; }
      goTo(zd, false);
      var head = document.getElementById('rb-r-' + zd); if (head) head.focus({ preventScroll: true });
      tp.say(dayLabel(zd) + '.'); return;
    }
    if (ds.dcOpen) { tp.openSheet('item:' + ds.dcOpen, b); return; }
    if (ds.dcMatch) { tp.openSheet('match:' + ds.dcMatch, b); return; }
    if (ds.dcMove) {
      moving = moving === ds.dcMove ? null : ds.dcMove; render();
      var chip = moving && root.querySelector('[data-dc-to][data-dc-id="' + CSS.escape(moving) + '"]');
      (chip || root.querySelector('[data-dc-move="' + CSS.escape(ds.dcMove) + '"]')).focus({ preventScroll: true }); return;
    }
    if (ds.dcTo) {
      var it = item(ds.dcId); if (!it) return;
      var from = itemDay(it); moving = null;
      tp.moveItem(ds.dcId, +ds.dcTo); // says "Manly ferry moved to Fri 15 Oct."
      render();
      var row = document.getElementById('rb-r-' + from); if (row) row.focus({ preventScroll: true }); return;
    }
    if (ds.dcRemove) {
      var gone = item(ds.dcRemove); if (!gone) return;
      var li = b.closest('.rb-it'), next = li && (li.nextElementSibling || li.previousElementSibling), nextId = next && next.dataset.id, gd = itemDay(gone);
      if (moving === gone.id) moving = null;
      tp.removeItem(gone.id); tp.say(gone.title + ' removed from your plan. ' + state.added.length + ' added.'); render();
      var f = nextId && root.querySelector('[data-dc-open="' + CSS.escape(nextId) + '"]'); if (!f) f = document.getElementById('rb-r-' + gd);
      if (f) f.focus({ preventScroll: true });
    }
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
    wm.hidden = false; wideOn = true;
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
    wm.hidden = true; wideOn = false;
    was.forEach(function (q) { if (q[0]) q[0].inert = q[1]; });
    if (wmHome) wmHome.insertBefore(root, wmNext && wmNext.parentNode === wmHome ? wmNext : null);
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
