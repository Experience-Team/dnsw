/* Concepts: Where to watch, Suits your 3rd half and the one question (prototype-pick-your-team.html).
   Experience principles (CLAUDE.md): reward early, then build on it; don't make people do the work.
   - Both result sections show straight away for the person's matches (picked teams, ticket marks, every NSW match for
     Here for the rugby). Nothing waits for dates. With no team picked they are a first look only: the next NSW match
     day (in their days in NSW once they have said so), not every match at once; the empty Your plan so far offers Pick your teams (the team list in a sheet).
   - Your days (optional), on the page under the team picker once there is something to plan around; nothing is
     guessed, with two quick picks. Refine your plan (folded): where they are staying and who is coming, which choose and
     order the ideas (a local: nearest first, no dates needed). Each answer refines the results in
     place, says what changed under the answer, and tints each section that changed as it comes into view. It is saved
     with the picks (tp-pick-v1), shown and editable in the open plan.
   Data: real places, with indicative hours, prices and screenings (not confirmed). Where to watch uses placeholder venues from window.cnWatchVenues (no real business named); products from
   window.cnThirdHalf, shaped like the product data contract (availability, pricing and distance_to_venue are gap, so
   pink). No venue or product is favoured: spots go by type then name, products by distance then name. Links go out
   only; nothing is booked here. State and the plan live in concepts-teams.js (window.tpPicker). */
(function () {
  'use strict';
  // One name per venue (3 Dec 2026): the name shown is cnVenueName in concepts-fixtures.js; the fixture's own name stays the key.
  function VN(v) { return window.cnVenue ? window.cnVenue(v) : v; }
  var TBC = (window.TP_WORDS || {}).timeTbc || 'Time to be confirmed', TBC_L = TBC.charAt(0).toLowerCase() + TBC.slice(1); // A2 (21 Nov): concepts-words.js
  var WHY = (window.TP_WORDS || {}).setDaysWhy || 'Set dates and the ideas below fit around your matches.'; // B2 (21 Nov)
  // Option B (?flow=a, 23 Nov): Your days shows under the hand before any team is picked, worded for no team
  var FLOW_B = document.documentElement.getAttribute('data-flow') === 'a';
  // Option C (?flow=c, 23 Nov): the questions are asked up front, one step at a time (concepts-flow-c.js). While a step
  // shows, Your days and Where you're staying are borrowed into it: fc() says which step, and toasts stay away, as the
  // sections they would point to are hidden until the flow is finished
  function fc() { return window.tpFlowC ? window.tpFlowC.step() : ''; }
  // Finished (24 Nov): Your days and Where you're staying sit open in the Your answers card, slider and all
  function fcCard() { return !!(window.tpFlowC && window.tpFlowC.inCard && window.tpFlowC.inCard()); }
  // The Your answers level in the open plan names each change on its Save bar, so no toast as well (check 11)
  function fcLevel() { return !!(window.tpFlowC && window.tpFlowC.inLevel && window.tpFlowC.inLevel()); }
  var WHY_NONE = (window.TP_WORDS || {}).setDaysWhyNoTeam || 'Set your days to see ideas for your time in NSW.';
  var PLAY = (window.TP_WORDS || {}).dropGoal || 'Drop goal', IMG = (window.TP_WORDS || {}).imageOf || function (x) { return 'Placeholder image of ' + x; }; // A2 follow-up (21 Nov)
  var GM = (window.TP_WORDS || {}).groupMatches || 'pool matches', GM1 = (window.TP_WORDS || {}).groupMatch || 'pool match', LR = (window.TP_WORDS || {}).laterRounds || 'the knockouts', LR_C = LR.charAt(0).toUpperCase() + LR.slice(1); // A2 (21 Nov): visitor-facing stage names
  var tp = window.tpPicker, FIX = window.cnFixtures;
  if (!tp || !Array.isArray(FIX)) return;
  // Where to watch: placeholder venues (clearly marked) until real ones are supplied; see cnWatchVenues in concepts-fixtures.js
  var SPOTS = Array.isArray(window.cnWatchVenues) ? window.cnWatchVenues : [];
  var PRODUCTS = Array.isArray(window.cnThirdHalf) ? window.cnThirdHalf : [];
  var phone = document.getElementById('tp-phone'), body = tp.body, reduce = tp.reduce, esc = tp.esc, side = tp.side;
  var watchList = document.getElementById('tp-watch-list');
  var thirdList = document.getElementById('tp-third-list'), thirdNote = document.getElementById('tp-third-note');
  var watchNote = document.getElementById('tp-watch-note'), watchNoteText = watchNote ? watchNote.textContent : '';
  var ask = document.getElementById('tp-ask'), tripEl = document.getElementById('tp-third-trip');
  if (!watchList || !thirdList || !ask) return;

  // The suburb or venue a watch venue shows under (26 Nov 2026): never a region label such as North Shore. From v1-fanspots.js (sample)
  function spPlace(sp) { var f = window.v1FanByName && window.v1FanByName(sp.name); return f ? f.suburb : sp.place; }
  var SPOT_TYPE = { fan_zone: 'Fan zone', village: 'Village', pub: 'Pub', club: 'Club' }, SPOT_ORDER = { fan_zone: 0, village: 1, pub: 2, club: 3 };
  var PTYPE = { food_and_drink: 'Food and drink', attraction: 'Attraction', tour: 'Tour', event: 'Event', hire: 'Hire', accommodation: 'Accommodation' };
  var WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  var WD_PLURAL = { sun: 'Sundays', mon: 'Mondays', tue: 'Tuesdays', wed: 'Wednesdays', thu: 'Thursdays', fri: 'Fridays', sat: 'Saturdays' };
  var state = tp.state;

  /* ---------- Small helpers ---------- */
  function weekdayOf(day) { return WD[new Date(Date.UTC(2027, 9, 1 + day)).getUTCDay()]; }
  function isoOf(day) { var d = new Date(Date.UTC(2027, 9, 1 + day)); return d.toISOString().slice(0, 10); }
  function hm(s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; }
  function kickMins(k) { var m = /^(\d+):(\d+)(am|pm)$/.exec(k || ''); return m ? ((+m[1] % 12) + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2] : null; }
  function clock(s) {
    if (s === '23:59') return 'midnight';
    var p = s.split(':'), h = +p[0], mm = p[1], ap = h < 12 ? 'am' : 'pm', h12 = h % 12 || 12;
    return h12 + (mm === '00' ? '' : ':' + mm) + ap;
  }
  function hasTicket(m) { return !!m.tkey && state.tickets.indexOf(m.tkey) > -1; }
  // A later-rounds match has no teams yet: it is shown by its stage ("Quarter-final 1"), even where the data holds a
  // placeholder pairing (2nd Pool C v 2nd Pool F). 26 Nov 2026.
  function isKo(f) { return !/^Pool /.test(f.s || ''); }
  function koName(f) { return String(f.s || '').replace(/ \((\d)\)$/, ' (match $1)'); } // no comma inside the name (30 Nov 2026): in a list of matches it read as two items
  function matchName(f) { return isKo(f) ? koName(f) : (f.t || f.s); }
  /* An interstate kick-off in the city's own time, with Sydney's beside it (round 2 testing, 14 Dec 2026: a fan flying to Perth
     needs the local time too). The fixtures give Sydney time; daylight saving starts in NSW, Victoria and South Australia on
     Sun 3 Oct 2027, and not in Queensland or Western Australia. Worked out here, to be checked against the official times */
  var TZ = { Sydney: [10, 11], Melbourne: [10, 11], Adelaide: [9.5, 10.5], Brisbane: [10, 10], Townsville: [10, 10], Perth: [8, 8] };
  function kickAt(f) {
    if (!f || !f.k) return '';
    var z = f.a && TZ[f.a], km = /^(\d+):(\d+)(am|pm)$/.exec(f.k), dm = /(\d+) (Oct|Nov)/.exec(f.d || '');
    if (!z || !km || !dm) return f.k + ' Sydney time';
    var dst = dm[2] === 'Nov' || +dm[1] >= 3, diff = (z[dst ? 1 : 0] - TZ.Sydney[dst ? 1 : 0]) * 60;
    if (!diff) return f.k + ' ' + f.a + ' and Sydney time';
    var m = ((+km[1] % 12) + (km[3] === 'pm' ? 12 : 0)) * 60 + +km[2] + diff, h = Math.floor(m / 60) % 24, mm = m % 60;
    return ((h % 12) || 12) + ':' + (mm < 10 ? '0' : '') + mm + (h < 12 ? 'am' : 'pm') + ' ' + f.a + ' time (' + f.k + ' Sydney time)';
  }
  tp.kickAt = kickAt;
  // Who plays in a later round: the places in the draw where the fixtures give them ("2nd Pool C v 2nd Pool F"), else that the
  // teams are still to be decided. Always a quiet second line under the round's name, never the name itself (9 Dec 2026)
  function koLine(f) { return f.t || 'Teams to be decided'; }
  function trip() { return state.trip; }
  function stay() { var t = trip(); return t && t.from && t.to ? { a: tp.isoDay(t.from), z: tp.isoDay(t.to) } : null; }
  /* Where you are staying (optional, under Refine your plan). Quick answers, then NSW places to search; each place goes
     with the host city it is nearest (null: far enough from both that neither is assumed). Outside NSW is one answer. */
  var PLACES = /* catalogue:places */[
  ["Sydney CBD","sydney"],
  ["Bondi","sydney"],
  ["Newcastle","newcastle"],
  ["Moore Park","sydney"],
  ["Blacktown","sydney"],
  ["Bondi Junction","sydney"],
  ["Campbelltown","sydney"],
  ["Chatswood","sydney"],
  ["Coogee","sydney"],
  ["Cronulla","sydney"],
  ["Darling Harbour","sydney"],
  ["Hornsby","sydney"],
  ["Liverpool","sydney"],
  ["Manly","sydney"],
  ["Newtown","sydney"],
  ["North Sydney","sydney"],
  ["Parramatta","sydney"],
  ["Penrith","sydney"],
  ["Randwick","sydney"],
  ["Surry Hills","sydney"],
  ["Sydney Olympic Park","sydney"],
  ["The Rocks","sydney"],
  ["Katoomba","sydney"],
  ["Leura","sydney"],
  ["Gosford","sydney"],
  ["Terrigal","sydney"],
  ["Wollongong","sydney"],
  ["Kiama","sydney"],
  ["Merewether","newcastle"],
  ["Maitland","newcastle"],
  ["Cessnock","newcastle"],
  ["Pokolbin","newcastle"],
  ["Lake Macquarie","newcastle"],
  ["Nelson Bay","newcastle"],
  ["Port Stephens","newcastle"],
  ["Albury",null],
  ["Bathurst",null],
  ["Byron Bay",null],
  ["Coffs Harbour",null],
  ["Dubbo",null],
  ["Jervis Bay",null],
  ["Orange",null],
  ["Port Macquarie",null],
  ["Tamworth",null],
  ["Wagga Wagga",null]
]/* end catalogue */
    .map(function (x) { return { n: x[0], c: x[1] }; });
  /* Regions can be searched too (9 Dec 2026, from testing: "Hunter Valley" found nothing, though it is in NSW). A region is not
     a place to stay from, so it finds the places in it, each shown with the region's name. Sample grouping until the picker
     has a data source (annotated): it lists places in NSW only. */
  var REGIONS = /* catalogue:REGIONS */{"Hunter Valley":["Pokolbin","Cessnock","Maitland"],"Blue Mountains":["Katoomba","Leura"],"Central Coast":["Gosford","Terrigal"],"South Coast":["Wollongong","Kiama","Jervis Bay"],"North Coast":["Byron Bay","Coffs Harbour","Port Macquarie"]}/* end catalogue */;
  function nameStarts(name, ql) { var n = name.toLowerCase(); return n.indexOf(ql) === 0 || n.split(/\s+/).some(function (w) { return w.indexOf(ql) === 0; }); }
  // The places a search finds: by their own name first, then through a region's name. Each hit: { n, r } (r: the region it was found by)
  function placeHits(ql, not) {
    var out = PLACES.filter(function (x) { return not.indexOf(x.n) < 0 && nameStarts(x.n, ql); }).map(function (x) { return { n: x.n, r: '' }; });
    Object.keys(REGIONS).forEach(function (r) { if (nameStarts(r, ql)) REGIONS[r].forEach(function (n) { if (not.indexOf(n) < 0 && !out.some(function (h) { return h.n === n; })) out.push({ n: n, r: r }); }); });
    return out;
  }
  function hitLabel(h) { return esc(h.n) + (h.r ? ' <span class="tp-place-r">\u00b7 ' + esc(h.r) + '</span>' : ''); }
  function baseOf() { var t = trip(); return t && t.base || null; }
  function basePlace() { var b = baseOf(); return b && b !== 'local' && b !== 'outside' ? b : null; }
  // Where they stay as a point (its fixed centre in cnGeo.places), for directions by coordinates; null when it has none
  function baseLL() { var n = basePlace(), g = window.cnGeo; return n && g && g.places && g.places[n] || null; }
  function cityOfPlace(n) { var p = n && PLACES.filter(function (x) { return x.n === n; })[0]; return p ? p.c : null; }
  function baseCity() { return cityOfPlace(basePlace()); }
  /* More than one place (27 Nov 2026; any number since 9 Dec 2026): no nights asked. A stadium or fan zone measures from
     whichever place is nearest, which is how a place is matched to a match; spare-time ideas and another match measure
     from the first (basePlace). The trip keeps the first place in base and the others in base2, joined with "|", so every
     part that carries base and base2 along carries them all. staysOf reads them back as a list. */
  function staysOf(t) { t = t || {}; return [t.base].concat(t.base2 ? String(t.base2).split('|') : []).filter(function (n, i, a) { return n && n !== 'local' && n !== 'outside' && a.indexOf(n) === i; }); }
  tp.staysOf = staysOf;
  function placesOf() { return staysOf(trip()); }
  tp.canDateStays = function (t) {
    var n = staysOf(t).length;
    return n > 1 && t.from && t.to && tp.isoDay(t.to) - tp.isoDay(t.from) >= n;
  };
  // On a moving day either origin is possible. Without dates keep all stays available.
  function dayStays(d) {
    var t = trip(), names = placesOf();
    if (!t || !t.moves || !Number.isFinite(d)) return names;
    var i = 0;
    while (i < t.moves.length && tp.isoDay(t.moves[i]) < d) i++;
    return names.slice(i, i + (t.moves[i] === isoOf(d) ? 2 : 1));
  }
  tp.dayStays = dayStays;
  function ideaTarget(i) { return i.times ? i : (window.cnGeo && window.cnGeo.ideas[i.id]) || i.ll || (i.ev && i.ev.ll); }
  function travelRows(i, d) {
    var names = dayStays(d);
    if (placesOf().length < 2) return '';
    return names.map(function (name) {
      var time = TT.from(name, ideaTarget(i));
      return '<span class="tp-idea-get provenance-gap">From ' + esc(name) + ' · ' + esc(time || 'Travel time unavailable') + '</span>';
    }).join('');
  }
  function moving(d) { return trip() && trip().moves && dayStays(d).length > 1; }
  // Only rank feasible choices. Prefer uninterrupted days, then a shorter journey.
  function preferredDay(i, choices) {
    if (!trip() || !trip().moves) return null;
    var best = null, score = Infinity;
    choices.forEach(function (c) {
      var travel = ttStay(ideaTarget(i), c.d);
      var transfer = moving(c.d) || (c.slots || []).some(function (x) { return moving(x.d); });
      var cost = (transfer ? 1e6 : 0) + (travel ? travel.mins : 0);
      if (cost < score) { best = c; score = cost; }
    });
    return best;
  }
  function stayWarnings() {
    if (!trip() || !trip().moves) return [];
    var warnings = [];
    state.added.forEach(function (it) {
      if (!it.day || !tp.inTrip(it) || it.unplaced || it.opt) return;
      var d = tp.dayOf(it.day), idea = /^(i|e):/.test(it.id) && ideaOf(it.id.replace(/^i:/, ''));
      var ll = idea ? ideaTarget(idea) : tp.itemLL && tp.itemLL(it);
      if (it.kind === 'match') {
        var match = tp.userMatches().find(function (m) { return m.key === it.key; });
        if (match && window.cnGeo) ll = window.cnGeo.venues[match.f.v];
      }
      var now = ll && ttStay(ll, d), best = ll && ttStay(ll);
      var transfer = [d].concat(slotDays(it)).find(moving);
      if (transfer !== undefined) warnings.push(it.title + ' overlaps a day you move (' + dayLabel(transfer) + ').');
      else if (now && best && now.mins > best.mins) warnings.push(it.title + ' is ' + now.label + ' from ' + now.stay + ' on ' + dayLabel(d) + '.');
    });
    return warnings;
  }
  tp.stayWarnings = stayWarnings;
  function kmBetween(a, b) {
    var r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 12742 * Math.asin(Math.sqrt(x));
  }
  function nearerPlace(ll, d) {
    var g = window.cnGeo, ps = dayStays(d).filter(function (n) { return g && g.places[n]; });
    if (!ps.length) return null; if (!ll || ps.length < 2) return ps[0];
    return ps.sort(function (x, y) { return kmBetween(g.places[x], ll) - kmBetween(g.places[y], ll); })[0];
  }
  // Until a base is given the copy says the city ("in Sydney"); once given, where they are staying
  function whereText(city) { var n = basePlace(); return n ? 'near where you\u2019re staying, ' + n : 'in ' + CITY[city]; }
  /* Honest fit: once they say where they are staying, ideas are ranked by distance from it and each says how far
     ("about 4 km from Bondi"; straight line, from made-up coordinates for now). Nothing is called near unless it is
     within NEAR_KM; otherwise the copy says the ideas are in the city. */
  var NEAR_KM = 6;
  function kmFrom(ll) {
    var n = basePlace(), g = window.cnGeo, b = n && g && g.places[n]; if (!b || !ll) return null;
    var r = Math.PI / 180, dLa = (ll[0] - b[0]) * r, dLo = (ll[1] - b[1]) * r;
    var a = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(b[0] * r) * Math.cos(ll[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 12742 * Math.asin(Math.sqrt(a));
  }
  // A distance and a time in one sentence read "[distance], about [time] by [mode]": the "about" belongs to the time (28 Nov 2026)
  /* Travel times replace every km from a stay (30 Nov 2026, v1-travel.js): "25 min walk" under 40 minutes on foot, otherwise
     a range from the faster to the slower of public transport and car, "40 min \u2013 1.5 hr away". The ideas say which stay
     ("from Surry Hills"): the nearer of the two, by time. km stays inside the code for ordering only. */
  var TT = window.v1Travel || { label: function () { return ''; }, soonest: function () { return null; }, between: function () { return ''; } };
  function ttBetween(a, b) { return a && b ? TT.between(a, b) : ''; }
  function ttStay(to, d) { return TT.soonest(dayStays(d), to); }   // { stay, label } for the nearer of their places, or null
  function ttLine(to, d) { var s = ttStay(to, d); return s && s.label ? s.label + ' from ' + s.stay : ''; }
  function byMode(r) { return !r ? '' : r.mode === 'Walk' ? 'on foot' : r.mode === 'Train' ? 'by train' : 'by train and coach'; }
  function ideaTT(i, d) {
    if (moving(d)) return dayStays(d).map(function (n) { return (TT.from(n, ideaTarget(i)) || 'Travel time unavailable') + ' from ' + n; }).join(' · ');
    return ttLine(ideaTarget(i), d);
  }
  function ideaKm(i) { return kmFrom(window.cnGeo && window.cnGeo.ideas[i.id]); }
  function prodTT(p) { return placesOf().length ? ttLine(window.cnGeo && window.cnGeo.products[p.id]) : ''; }
  function prodKm(p) { return kmFrom(window.cnGeo && window.cnGeo.products[p.id]); }
  function byKm(fn) { return function (x, y) { var a = fn(x), b = fn(y); return (a === null ? 1e9 : a) - (b === null ? 1e9 : b); }; }
  // A half day's places: in their city and open that day, nearest to where they are staying first
  function halfListRaw(b, wd) {
    var list = PRODUCTS.filter(function (p) { return p.distance_to_venue && cityOf(p.distance_to_venue.venue_ref) === b.base && hoursOn(p, wd) && (p.type === 'food_and_drink' || p.type === 'attraction'); })
      .sort(function (x, y) { return partyRank(x) - partyRank(y) || x.distance_to_venue.km - y.distance_to_venue.km || x.title.localeCompare(y.title); });
    if (basePlace()) list.sort(byKm(prodKm));
    return list;
  }
  /* The last day offers places other than the arrival day's three (28 Nov 2026), so the two half days do not read as one template:
     the places the arrival day shows go to the end of the last day's list, still there when little else is open that day */
  function halfList(b, wd) {
    var list = halfListRaw(b, wd), M = !b.first && basePlace() ? model() : null;
    if (!M || !M.range || b.day === M.range.a) return list;
    var seen = halfListRaw({ base: b.base }, weekdayOf(M.range.a)).slice(0, 3).map(function (p) { return p.id; });
    return list.filter(function (p) { return seen.indexOf(p.id) < 0; }).concat(list.filter(function (p) { return seen.indexOf(p.id) > -1; }));
  }
  // The places a half day (arrival or last day) offers, the same wherever they show (Follow day by day, the map's
  // cards): nearest to where they are staying once that is known, otherwise a rotating order so no business is
  // favoured; three of them, or what is in it once the half day is full
  function halfPicks(b) {
    var d = b.day, wd = weekdayOf(d), dl = dayLabel(d), l = halfList(b, wd);
    if (dayFilled(d)) return l.filter(function (p) { return added('p:' + p.id + ':' + dl); });
    return basePlace() ? l.slice(0, 3) : l.sort(function (x, y) { return hash(x.id + ':' + d) - hash(y.id + ':' + d); }).slice(0, 3);
  }
  function halfNear(b) { var l = halfListRaw(b, weekdayOf(b.day)), k = l.length ? prodKm(l[0]) : null; return k !== null && k <= NEAR_KM; }
  function halfWhere(b) { return basePlace() && !halfNear(b) ? 'in ' + CITY[b.base] : whereText(b.base); }
  function halfNote(b) { return basePlace() && !halfNear(b) ? 'Nothing listed close to ' + basePlace() + ' yet, so these are in ' + CITY[b.base] + '.' : 'Something ' + whereText(b.base) + ', nothing far.'; }
  /* Who is coming (optional): the order of ideas, never what is shown. Family: attractions and free things first;
     couple and friends: food and drink first; solo: as it is (nearest first). */
  function partyOf() { var t = trip(); return t && t.party || null; }
  function partyRank(p) {
    var party = partyOf(); if (!party || party === 'solo') return 0;
    if (party === 'family') return (p.type === 'attraction' ? 0 : 2) + (p.pricing && p.pricing.is_free ? 0 : 1);
    return p.type === 'food_and_drink' ? 0 : 1;
  }
  function inStay(day) { var s = stay(); return !s || (day >= s.a && day <= s.z); }
  function added(id) { return state.added.some(function (x) { return x.id === id; }); }
  function notesRefresh() { phone.dispatchEvent(new CustomEvent('tp:state')); }
  // key: what the card's button looks up in ITEMS; the item it adds can have its own id (a trip card is keyed by
  // trip and free stretch, the trip itself is one item in the plan)
  // An add toggle's visible label: a circled plus to add, a circled tick once added (pressing again removes)
  function addLabel(on, text) { return (on ? window.tpIcons.added : window.tpIcons.add) + '<span class="tp-add-t">' + text + '</span>'; }
  // A button that saves to the shortlist shows the bookmark, outline then filled yellow (18 Dec 2026, Mopo); + is for straight onto the plan
  function pileLabel(on, text) { return (on ? window.tpIcons.saved : window.tpIcons.save) + '<span class="tp-add-t">' + text + '</span>'; }
  function addBtn(id, label) {
    var on = added(ITEMS[id] ? ITEMS[id].id : id);
    return '<button type="button" class="tp-add" data-item="' + esc(id) + '" aria-pressed="' + on + '">' +
      '<span aria-hidden="true">' + addLabel(on, on ? 'Added' : 'Add') + '</span><span class="visually-hidden">' + (on ? 'Added: ' : 'Add ') + esc(label) + (on ? '. Press to remove' : ' to your plan') + '</span></button>';
  }
  // Items the add buttons put on the plan, by id, rebuilt on each render; and what each one's page shows
  var ITEMS = {}, MODAL = {};

  /* ---------- First look: no team picked yet ----------
     Without a pick there is nothing to tailor to, so both sections show one day only (the next NSW match day, in the
     person's days in NSW once given) instead of every match at once; Your plan so far, below, is the way on (Pick your teams opens the team list). */
  function teaser() { return !tp.own(); }
  function teaserDay() { var d = nswDays()[0]; return d ? d.m.f.d : null; }
  // (Pick your teams to tailor this is gone: Your plan so far, just below, opens the team list in a sheet; 16 Nov)

  /* ---------- Where to watch ---------- */
  function spotsFor(m) {
    return SPOTS.filter(function (sp) { return Array.isArray(sp.shows) && sp.shows.indexOf(m.key) > -1; })
      .sort(function (a, b) { return (SPOT_ORDER[a.type] - SPOT_ORDER[b.type]) || a.name.localeCompare(b.name); });
  }
  /* Who gets screenings (27 Nov 2026): we assume the person is at their team's NSW matches inside their days, so no pubs or
     clubs are offered for those. Screenings are for the team's matches inside their days that are played interstate, and for
     a match they have removed (they are not going after all). watchMatches() is that list, in day order. */
  function removedMatch(m) { return !!m.f.t && pickedHas(m.f) && tp.matchTaken(m.key); }
  function watchMatches() {
    var a = tp.userMatches().filter(function (m) { return m.f.a && m.f.t && inStay(m.day); });
    var b = tp.allMatches().filter(function (m) { return removedMatch(m) && inStay(m.day); });
    return a.concat(b.filter(function (m) { return a.indexOf(m) < 0; })).sort(function (x, y) { return x.day - y.day || (x.key < y.key ? -1 : 1); });
  }
  tp.watchMatches = watchMatches;
  /* The nearest fan zone to a stadium, for a match the person is at (27 Nov 2026): somewhere to go before and after. The
     fan zones and villages are sample data (v1-fanspots.js), so the line is marked in pink. Nearest by straight line. */
  function fanSpots() { return (window.v1FanSpots || []).filter(function (x) { return x.kind === 'fan_zone' || x.kind === 'fan_village'; }); }
  function nearestFan(ll) {
    var g = fanSpots(); if (!g.length) return null; if (!ll) return g[0];
    return g.slice().sort(function (x, y) { return kmBetween(x.ll, ll) - kmBetween(y.ll, ll); })[0];
  }
  // Sample data is marked by the pink wash alone (9 Dec 2026, asked for; the dashed Sample tag wrapped badly and is gone): wrap the
  // made-up part, which shows pink with Annotations on
  function GAP(h) { return '<span class="provenance-gap">' + h + '</span>'; }
  function fanNearHtml(f) {
    var ll = window.cnGeo && window.cnGeo.venues[f.v], sp = nearestFan(ll); if (!sp || f.a) return '';
    var km = ll ? kmBetween(sp.ll, ll) : null, wk = km !== null ? Math.max(3, Math.round(km * 13)) : null, tt = ttBetween(sp.ll, ll);
    // "Before and after" only within a 20 minute walk of the ground; further, it is the nearest one and how far (28 Nov 2026)
    if (wk !== null && wk <= 20) return '<p class="v1-fan-near"><span class="v1-fan-k">Before and after</span> ' + GAP(esc(sp.name) + ', ' + esc(sp.suburb) + (sp.addr ? ' \u00b7 ' + esc(sp.addr) : '') +
      ' \u00b7 ' + tt + ' from ' + esc(VN(f.v))) + '</p>';
    return '<p class="v1-fan-near"><span class="v1-fan-k">Nearest fan zone:</span> ' + GAP(esc(sp.name) + ', ' + esc(sp.suburb) + (sp.addr ? ' \u00b7 ' + esc(sp.addr) : '') +
      (tt ? ', ' + tt + ' from ' + esc(VN(f.v)) : '')) + '</p>';
  }
  tp.fanNear = fanNearHtml;
  /* Later rounds inside their days (27 Nov 2026): an NSW match with no teams yet is not assumed to be one they go to. The
     day reads "[stage] is on, teams to be decided" with Add; once added it is one of their matches and a match day. */
  function koItem(m) {
    var f = m.f, id = 'm:' + m.key;
    ITEMS[id] = { id: id, kind: 'match', key: m.key, title: matchName(f), kindLabel: 'Match', day: f.d, place: VN(f.v) + ', ' + f.p };
    return id;
  }
  function koOnDays() {
    var r = dRange(); if (!r) return [];
    var mine = {}; tp.userMatches().forEach(function (m) { mine[m.key] = true; });
    return tp.allMatches().filter(function (m) { return !m.f.a && isKo(m.f) && m.day >= r.a && m.day <= r.z && !mine[m.key]; });
  }
  tp.koOnDays = koOnDays; tp.koName = function (f) { return koName(f); }; tp.koLine = koLine;
  /* A team with no NSW match inside their days (27 Nov 2026), on its card in Your matches. Playing interstate inside the days:
     a watch block with the nearest fan zone to where they stay (sample address), the way from their stay (approximate: the
     nearer of their places, a straight-line guess) and each of those matches with Add. No match at all: one line. */
  function fanRouteHtml(sp) {
    var from = nearerPlace(sp.ll), g = window.cnGeo; if (!from || !g || !g.places[from]) return '';
    var tt = ttBetween(g.places[from], sp.ll); if (!tt) return '';
    return 'From ' + esc(from) + ': ' + tt + ' (approximate)';
  }
  tp.noNswBlock = function (team, away) {
    var names = [].concat(team), who = names.length > 1 ? tp.list(names) : names[0]; // one team, or several in one block (the plan page)
    if (!away.length) return '<p class="v1-nonsw-none">' + esc(who) + ' have no match inside your days.</p>';
    var g = window.cnGeo, first = basePlace(), sp = nearestFan((first && g && g.places[first]) || (g && g.places['Sydney CBD'])); if (!sp) return '';
    var route = fanRouteHtml(sp);
    return '<div class="v1-nonsw"><p class="v1-nonsw-h">' + esc(who) + ' play interstate while you\u2019re here. Watch with other fans at <b>' + esc(sp.name) + '</b>.</p>' +
      '<p class="v1-fan-near">' + GAP(esc(sp.suburb) + (sp.addr ? ' \u00b7 ' + esc(sp.addr) : '')) + '</p>' + (route ? '<p class="v1-fan-near">' + GAP(route) + '</p>' : '') +
      '<ul class="v1-nonsw-l">' + away.map(function (m) {
        // One Add, and it adds what the block offers: watching this match at the fan zone named above (9 Dec 2026, from testing:
        // it used to add the match itself, and the fan zone's own Add was only in Your plan)
        var f = m.f, o = fanOfferId(m), nm = matchName(f);
        if (o) ITEMS[o.id] = { id: o.id, kind: 'screening', title: o.sp.name, kindLabel: 'Fan zone', place: o.sp.suburb, note: '', day: f.d, matchName: nm, kick: f.k || '' };
        return '<li><span class="v1-nonsw-m">' + esc(nm) + '<span>' + esc(f.d + ', ' + (f.k ? kickAt(f) : TBC_L) + ' \u00b7 ' + f.a) + '</span></span>' + (o ? addBtn(o.id, 'watching ' + nm + ' at ' + o.sp.name + ' on ' + f.d) : '') + '</li>';
      }).join('') + '</ul></div>';
  };
  function koBody(b) {
    var m = b.ms[0], f = m.f;
    // Not picked on Your matches, so it is one to watch: where it is on, and the fan zone to watch it at. Going after all is
    // changed in one place, Your matches (the match's name in the opening sentence). 9 Dec 2026, from testing: an Add beside a
    // match nobody picked left people unsure whether it was in their plan
    return '<p class="tp-blk-note">On at ' + esc(VN(f.v)) + ', ' + esc(f.p) + ', ' + esc(f.k ? f.k + ' Sydney time' : TBC_L) + '. ' + esc(koLine(f)) + '.</p>' +
      b.ms.map(fanOffer).join('');
  }
  /* A watch day (30 Nov 2026): one of their matches is interstate, so the nearest fan zone to where they stay is offered to watch it,
     "Watch it at [fan zone]" with Add (no time: the match line above has it, 4 Dec 2026). Added, it takes the blocks around kick-off as a match does (stayGrid). Sample
     fan zones (v1-fanspots.js). */
  function fanOfferId(m) { var g = window.cnGeo, first = basePlace(), sp = nearestFan((first && g && g.places[first]) || (g && g.places['Sydney CBD'])); return sp ? { sp: sp, id: 'w:' + sp.id + ':' + m.key } : null; }
  // The offer as the plan's day component draws it (masters/plan-day, 10 Dec 2026): registered so its Add works
  function fanOfferData(m) {
    var o = fanOfferId(m); if (!o) return null;
    var sp = o.sp, f = m.f, name = matchName(f);
    ITEMS[o.id] = { id: o.id, kind: 'screening', title: sp.name, kindLabel: 'Fan zone', place: sp.suburb, note: '', day: f.d, matchName: name, kick: f.k || '' };
    return { id: o.id, name: sp.name, match: name, on: added(o.id), label: sp.name + ' for ' + name + ' on ' + f.d };
  }
  function fanOffer(m) { var o = fanOfferData(m); return o ? window.exPlanDay.offer(o) : ''; }
  // The offers for one day: each interstate match of theirs that day (the sheet's day detail and row, and the plan page's watch block)
  tp.fanOfferData = function (d) { return tp.watchMatches().concat(koOnDays()).filter(function (m) { return m.day === d; }).map(fanOfferData).filter(Boolean); };   // and a later round on that day they have not picked (9 Dec 2026)
  tp.fanOffers = function (d) { return tp.fanOfferData(d).map(window.exPlanDay.offer).join(''); };
  // A screening (or the village) for one match: registered so Add and its page work, wherever it is listed
  function spotItem(sp, m) {
    var id = 'w:' + SPOTS.indexOf(sp) + ':' + m.key;
    var open = sp.open_from && sp.open_to ? 'Open daily, ' + tp.isoRange(sp.open_from, sp.open_to) : '';
    ITEMS[id] = { id: id, kind: sp.type === 'village' ? 'place' : 'screening', title: sp.name, kindLabel: SPOT_TYPE[sp.type] || 'Screening', place: spPlace(sp), note: open, day: m.f.d, matchName: matchName(m.f) };
    MODAL[id] = { type: 'spot', sp: sp, m: m };
    return id;
  }
  /* Going? Each screening card points to the one place a ticket is marked, the match card's I have a ticket (the
     Yes / No pair here was a second way to answer; replaced 15 Nov). Once marked, that match's screenings give way to
     one card for getting there and back. Its match's name opens the match sheet, where I have a ticket undoes it (21 Nov). */
  function notGoing(m) { return (state.notGoing || []).indexOf(m.key) > -1; }
  // One line, not a second way to answer: the ticket is marked in one place, the match card's I have a ticket
  // (agreed 15 Nov). The link goes there; once marked, the card turns into getting there and back.
  // One line per card, not one per match (a card with four matches said it four times in a row): the match is named
  // when there is one; with several it asks once and the link goes to the first one's ticket box
  function goingQ(ms) { return ''; } // 26 Nov 2026: no tickets are asked for, so no Going? line
  /* A match they have a ticket to (19 Nov, from the critique): not a card but one line above the carousel, so it is
     the first thing seen here. Getting there lives in one place, the match day in Around your matches, which See your
     match day opens (check 8: the label names where it goes). An interstate one says where they will be that day and
     links to the plan, where it is a day away (Around your matches covers NSW days only). */
  function atLine(m) {
    // The match's name opens its sheet, where I have a ticket undoes it (21 Nov: Not going after all? removed, as it
    // read as cancelling; the ticket's one control is I have tickets, on the row and in the match sheet)
    var f = m.f, nm = '<button type="button" class="tp-link tp-ws-at-m" data-open="match:' + esc(m.key) + '" aria-haspopup="dialog">' + esc(matchName(f)) + '</button>';
    var what = f.a ? 'You\u2019re in ' + esc(f.a) + ' for ' + nm + ', ' + esc(f.d) : 'You\u2019re at ' + nm + ', ' + esc(f.d);
    return '<li class="tp-ws-at-i" data-key="' + esc(m.key) + '" tabindex="-1">' + window.tpIcons.ticket +
      '<span class="tp-ws-at-t"><span class="tp-ws-at-what">' + what + '</span> ' +
      '<span class="tp-ws-at-acts">' + (f.a ? '<button type="button" class="tp-link" data-at-plan>See it on your plan</button>' : '<button type="button" class="tp-link" data-at-day="' + m.day + '">See your match day</button>') +
      '</span></span></li>';
  }
  // Where a toast's See Where to watch lands: the line for a ticket just marked, or the card for one just removed,
  // scrolled into the carousel, with focus on it
  function watchShow(key) {
    var at = watchList.querySelector('.tp-ws-at-i[data-key="' + CSS.escape(key) + '"]');
    if (at) { at.focus({ preventScroll: true }); return; }
    var car = watchList.querySelector('.tp-wcs'), card = watchList.querySelector('.tp-wm[data-key="' + CSS.escape(key) + '"]');
    if (!card) { var any = [].slice.call(watchList.querySelectorAll('.tp-wm')).filter(function (c) { return c.querySelector('[data-going-mark="' + CSS.escape(key) + '"]'); })[0]; card = any || null; }
    if (!card) return;
    if (car && car.classList.contains('tp-wcs--car')) car.scrollTo({ left: card.offsetLeft - car.offsetLeft - parseFloat(getComputedStyle(car).paddingLeft || 0), behavior: reduce.matches ? 'auto' : 'smooth' });
    var f = card.querySelector('.tp-wv-t, button'); if (f) f.focus({ preventScroll: true });
  }

  /* ---------- Which venues, fairly ----------
     A government site cannot favour one business: for each evening the venues are taken in a rotation that starts at a
     different place for each match, one of each kind first (fan zone, pub, club) and from different areas, and no venue
     is shown for more than two evenings on the page while another would do. With two of their matches on one evening,
     venues showing both come first. Where they are staying (Refine your plan) puts that city's venues first. Worked
     out once per render, in date order, so a match shows the same venues in Where to watch and in Your days. */
  // Team names, never nicknames (Boks, All Blacks ...): not every fan knows them (agreed 16 Nov)
  var FIX = window.cnFixtures || [];
  function fixIndex(m) { for (var i = 0; i < FIX.length; i++) if (FIX[i].d === m.f.d && FIX[i].t === m.f.t) return i; return 0; }
  function shows(sp, m) { return Array.isArray(sp.shows) && sp.shows.indexOf(m.key) > -1; }
  var VEN = {}, VUSED = {};
  function evKey(ms) { return ms.map(function (m) { return m.key; }).join('+'); }
  function venuesFor(ms) {
    var k = evKey(ms); if (VEN[k]) return VEN[k];
    var city = baseCity(), off = fixIndex(ms[0]) % (SPOTS.length || 1);
    var cand = SPOTS.map(function (sp, j) { return { sp: sp, j: j, all: ms.every(function (m) { return shows(sp, m); }), any: ms.some(function (m) { return shows(sp, m); }) }; })
      .filter(function (c) { return c.any; })
      .sort(function (x, y) {
        return (y.all - x.all) || ((city && y.sp.city === city) - (city && x.sp.city === city)) ||
          (((x.j - off + SPOTS.length) % SPOTS.length) - ((y.j - off + SPOTS.length) % SPOTS.length));
      });
    var pick = [], types = {}, areas = {};
    // Pass 1: a different kind and area each, not over-used; pass 2: fill from what is left
    [true, false].forEach(function (strict) {
      cand.forEach(function (c) {
        if (pick.length >= 3 || pick.indexOf(c) > -1) return;
        if (strict && (types[c.sp.type] || areas[c.sp.place] || (VUSED[c.sp.name] || 0) >= 2)) return;
        if (!strict && (VUSED[c.sp.name] || 0) >= 2 && cand.length > pick.length + 1) return;
        pick.push(c); types[c.sp.type] = 1; areas[c.sp.place] = 1;
      });
    });
    // Keep the both-first order within the picks
    pick.sort(function (x, y) { return (y.all - x.all); });
    pick.forEach(function (c) { VUSED[c.sp.name] = (VUSED[c.sp.name] || 0) + 1; });
    return (VEN[k] = pick);
  }
  // The person's untick matches grouped by evening (two picked teams on one evening share one card)
  function evenings(ms) {
    var by = {}, out = [];
    ms.forEach(function (m) { (by[m.day] = by[m.day] || []).push(m); });
    Object.keys(by).map(Number).sort(function (x, y) { return x - y; }).forEach(function (d) { out.push(by[d]); });
    return out;
  }
  function teamOf(m) { var t = (m.f.t || '').split(' v '); return t.filter(function (n) { return tp.isPicked(n); })[0] || t[0]; }
  function kickLine(m) { var n = teamOf(m); return n + (m.f.k ? ' plays at ' + m.f.k.replace(':00', '') : ' plays (' + TBC_L + ')'); } // 8pm, not 8:00pm
  // Several matches on one day: "of your matches" only once they have picked something, and "tonight" only when every
  // kick-off is 5pm or later (a 12:15pm match is not tonight)
  function lateAll(ms) { return ms.every(function (m) { var k = kickMins(m.f.k); return k !== null && k >= 17 * 60; }); }
  function manyLine(ms) { return ms.length + (tp.own() ? ' of your matches ' : ' matches ') + (lateAll(ms) ? 'tonight' : 'that day'); }
  /* One venue row, wherever venues are listed (Where to watch on the page and in its sheet, a match sheet): a thumbnail,
     the name and what it is, all one link to the venue's details (a sheet from the page, a drill-down level inside a
     sheet), then Add */
  function venueRow(id, name, meta, addHtml) {
    return '<li class="tp-wv-i"><button type="button" class="tp-wv-t" data-open="' + esc(id) + '" aria-haspopup="dialog"><span class="ph-img tp-pc-img tp-wv-img"' + imgKey(name) + ' aria-hidden="true"></span>' +
      '<span class="tp-wv-txt"><span class="tp-wv-name provenance-gap">' + esc(name) + '</span><span class="tp-wv-meta">' + meta + '</span></span></button>' + addHtml + '</li>';
  }
  // The venues for one evening: name, kind and area, what it shows (with two matches), Add
  function venueRows(ms, keyBase, skip) {
    var vs = venuesFor(ms).filter(function (c) { return !skip || skip.indexOf(c.sp.name) < 0; }), two = ms.length > 1; // skip: venues already offered above
    if (!vs.length) return '<p class="tp-empty">No screening listed for this match yet.</p>';
    return '<ul class="tp-wv">' + vs.map(function (c) {
      var showing = ms.filter(function (m) { return shows(c.sp, m); }), m0 = showing[0];
      var id = 'w:' + c.j + ':' + keyBase;
      ITEMS[id] = { id: id, kind: 'screening', title: c.sp.name, kindLabel: SPOT_TYPE[c.sp.type] || 'Screening', place: spPlace(c.sp), note: '', day: m0.f.d, matchName: showing.map(function (m) { return matchName(m.f); }).join(' and '), kick: showing.length === 1 ? (m0.f.k || '') : '' }; // one match: it takes the blocks around kick-off
      MODAL[id] = { type: 'spot', sp: c.sp, m: m0 };
      var what = two ? (c.all ? (ms.length > 2 ? 'Shows all ' + ms.length : 'Shows both') : 'Shows ' + matchName(m0.f) + ' only') : '';
      return venueRow(id, c.sp.name, esc(SPOT_TYPE[c.sp.type] || 'Screening') + ' · ' + esc(spPlace(c.sp)) + (what ? ' · <strong>' + esc(what) + '</strong>' : ''),
        addBtn(id, c.sp.name + ', ' + ITEMS[id].matchName + ' on ' + m0.f.d));
    }).join('') + '</ul>';
  }
  function matchLine(m) {
    var f = m.f, who = f.t ? f.t.split(' v ').map(side).join(' <span class="tp-all-v">v</span> ') : esc(f.s);
    var tag = f.a ? '<span class="tp-wc-where">Played in ' + esc(f.a) + '</span>' : '<span class="tp-tag">In NSW</span>';   // plain words: a dashed tag reads as an empty slot (14 Dec 2026)
    return '<div class="tp-wc-m"><p class="tp-wc-when">' + esc(f.d) + ', ' + esc(f.k || TBC_L) + ' ' + tag + '</p><p class="tp-wc-teams">' + who + '</p></div>';
  }
  function renderWatch() {
    VEN = {}; VUSED = {};
    // Every match of every picked team, interstate included, in their days once set; one with a ticket shows getting
    // there and back instead of screenings
    var ms = watchMatches();
    var s = stay(), h = '', first = false;
    // Nothing to list (the person is at all their matches in NSW, or has no team): the section is not shown
    var watchSec = document.getElementById('tp-watch'); if (watchSec) watchSec.hidden = !ms.length;
    if (!ms.length) { watchList.innerHTML = ''; return; }
    var going = ms.filter(hasTicket), left = ms.length - going.length;
    if (watchNote) watchNote.textContent = first && ms.length ? 'A first look: screenings on ' + ms[0].f.d + ', the next NSW match day.'
      : going.length && !left ? 'You have tickets to all your matches. Screenings show here for any you\u2019re not at.'
      : 'Your matches played interstate' + (ms.some(removedMatch) ? ', and any you’re not going to after all, ' : ' ') + 'at fan zones, pubs and clubs in NSW. Venues are examples.';
    var evs = evenings(ms), cards = [];
    evs.forEach(function (ev) {
      var watch = ev.filter(function (m) { return !hasTicket(m); });
      if (!watch.length) return;
      var two = watch.length > 1, k = evKey(watch);
      cards.push('<li class="tp-wm tp-wc' + (two ? ' is-clash' : '') + '" data-key="' + esc(watch[0].key) + '">' +
        (two ? '<p class="tp-wc-clash">' + manyLine(watch) + '</p>' : '') +
        watch.map(matchLine).join('') +
        (two ? '<p class="tp-wc-sub">Venues showing ' + (watch.length > 2 ? 'all of them' : 'both') + ' first</p>' : '') +
        venueRows(watch, k) + goingQ(watch) + '</li>');
    });
    // More than one match day: a carousel, one card at a time with the next peeking in, the same as the team cards
    // (agreed 16 Nov); every card is in it, so there is no Show more
    var car = cards.length > 1, sx = car && watchList.querySelector('.tp-wcs') ? watchList.querySelector('.tp-wcs').scrollLeft : 0;
    if (going.length) h += '<ul class="tp-ws-at" aria-label="Matches you have tickets to">' + going.map(atLine).join('') + '</ul>';
    if (cards.length) h += '<ul class="tp-wcs' + (car ? ' tp-wcs--car' : '') + '" aria-label="Where to watch, by match day' + (car ? ', ' + cards.length + ' cards, scroll sideways' : '') + '">' + cards.join('') + '</ul>' +
      (car ? '<p class="tp-deck-hint tp-wcs-hint">' + cards.length + ' match days. Swipe for the others.</p>' : '');
    watchList.innerHTML = h;
    // The swipe hint only while there is more to the side (on a desktop two match days fit side by side)
    var wCar = watchList.querySelector('.tp-wcs--car'), wHint = watchList.querySelector('.tp-wcs-hint');
    if (wCar && wHint) requestAnimationFrame(function () { wHint.hidden = wCar.scrollWidth <= wCar.clientWidth + 2; });
    if (sx) watchList.querySelector('.tp-wcs').scrollLeft = sx; // a change on one card keeps the carousel where it was
  }

  /* ---------- Suits your 3rd half ---------- */
  // The person's match days in NSW (one chip per day and stadium), in their days in NSW when they have said so
  // fallback: none of the person's matches is in NSW, so offer the NSW match days they could go to instead
  var fallback = false, thirdNoteText = thirdNote ? thirdNote.textContent : '';
  function nswDays() {
    var out = [], seen = {};
    // Every NSW match of a followed team, ticked or not (check 14): somewhere to watch it is the point
    var mine = tp.followedMatches ? tp.followedMatches() : tp.userMatches(), own = mine.filter(function (m) { return !m.f.a; });
    fallback = tp.picked() && !own.length;
    (fallback ? tp.allMatches() : mine).forEach(function (m) {
      if (m.f.a || !inStay(m.day)) return;
      var k = m.f.d + '|' + m.f.v;
      if (seen[k]) { if (hasTicket(m)) seen[k].ticket = true; return; }
      seen[k] = { key: k, m: m, ticket: hasTicket(m) };
      out.push(seen[k]);
    });
    return out;
  }
  function hoursOn(p, wd) {
    var a = p.availability;
    if (!a || a.kind !== 'opening_hours' || !Array.isArray(a.opening_hours)) return null;
    return a.opening_hours.filter(function (o) { return o.day === wd; })[0] || null;
  }
  function openAt(o, t) { return !!o && t >= hm(o.opens) && t <= Math.min(1439, hm(o.closes)); }
  // Walking or transit time to the stadium (fixture-only, not in the contract), preferred over km; km only as a fallback
  function travel(dv, venue) {
    if (!dv) return '';
    var to = venue ? esc(VN(venue)) : (dv.label || 'the stadium');
    if (dv.walking_minutes && dv.walking_minutes <= 20) return dv.walking_minutes + ' min walk to ' + to;
    if (dv.transit_minutes) return dv.transit_minutes + ' min by public transport to ' + to;
    return TT.label({ walk: dv.km * 13, pt: 10 + dv.km * 2.4, car: 5 + dv.km * 1.8 }) + ' from ' + to;
  }
  function reason(p, o, d) {
    var t = trip(), f = d.m.f, wd = weekdayOf(d.m.day);
    var open = t && t.mode === 'visiting' && stay() ? 'Open on ' + f.d + ', ' + clock(o.opens) + ' to ' + clock(o.closes) : 'Open ' + WD_PLURAL[wd] + ' ' + clock(o.opens) + ' to ' + clock(o.closes);
    var price = p.pricing ? (p.pricing.is_free ? 'free' : p.pricing.band) : '';
    var dist = travel(p.distance_to_venue);
    var parts = t && t.mode === 'local' ? [dist, open.charAt(0).toLowerCase() + open.slice(1), price] : [open, price, dist];
    parts = parts.filter(Boolean);
    return parts.join(' · ');
  }
  var openCard = null;
  // Around your matches, or Around the NSW matches before a team is picked (or a match added); the same name in its
  // heading, a product sheet's label and the toasts that name it
  function thirdName() { return tp.own() ? 'Around your matches' : 'Around the NSW matches'; }
  /* ---------- Around your matches: the fan's days in NSW, in order ----------
     Not date pills: blocks with plain headings, in time order. Two kinds, plus the edges:
     - a match day (Before the match, After the final whistle, Near the stadium, as before);
     - a free stretch ("4 free days · Tue 12 to Fri 15 Oct"): one or two free days get day trips; three or more get
       longer trips first, then day trips; an interstate match of theirs that evening is a screening, linked to Where
       to watch;
     - the first and last day of a stay are half days (arrival, departure): only things near the base, never counted
       towards a free stretch; a day away for an interstate match they have a ticket for splits the stretch.
     Where the days come from: the days they set; otherwise match days only, with a nudge to Your days (nothing is
     guessed). I'm a local: no free stretches; each match day gets Make a day of it.
     Only the next block is open; the rest open from their heading. At most three suggestions each, then Show more.
     Nothing is added for them, and a free stretch can stay empty. Trips are curated by the DNSW team (cnTrips,
     fixture-only, pink); trips and stops are sorted by travel time, then name. Links go out only. */
  var TRIPS = Array.isArray(window.cnTrips) ? window.cnTrips : [];
  var WD_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var CITY = { sydney: 'Sydney', newcastle: 'Newcastle' }, MODE = { train: 'by train', car: 'by car', coach: 'by coach' };
  var openSet = null, blkSig = '', moreBlk = {}, moveOpen = null;
  function dayLabel(d) { var x = new Date(Date.UTC(2027, 9, 1 + d)); return WD_SHORT[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MONTHS[x.getUTCMonth()]; }
  function spanLabel(a, z) { return a === z ? dayLabel(a) : WD_SHORT[new Date(Date.UTC(2027, 9, 1 + a)).getUTCDay()] + ' ' + tp.isoRange(isoOf(a), isoOf(z)).replace(' to ', ' to ' + WD_SHORT[new Date(Date.UTC(2027, 9, 1 + z)).getUTCDay()] + ' '); }
  function cityOf(venue) { return /Newcastle/.test(venue || '') ? 'newcastle' : 'sydney'; }
  // Non-breaking spaces, so a duration never splits across lines (2 / hr 15 min)
  function mins(m) { return m < 60 ? m + '\u00a0min' : m % 60 ? Math.floor(m / 60) + '\u00a0hr ' + (m % 60) + '\u00a0min' : (m / 60) + '\u00a0hr'; }
  // Worked out from the stops, not written by hand: the days every stop is open, and the dearest stop's price band
  function tripDays(t) { return WD_ORDER.filter(function (wd) { return t.stops.every(function (s) { return s.days.indexOf(wd) > -1; }); }); }
  function tripBand(t) { return t.stops.reduce(function (b, s) { return s.band.length > b.length ? s.band : b; }, '') || 'free'; }
  function tripFrom(t, base) { return t.travel[base] ? base : Object.keys(t.travel)[0]; }
  function tripMins(t, base) { return t.travel[tripFrom(t, base)].minutes; }
  function getThere(t, base) { var b = tripFrom(t, base), tr = t.travel[b]; return mins(tr.minutes) + ' ' + (MODE[tr.mode] || '') + ' from ' + CITY[b]; }
  function fitsDay(t, d) { return tripDays(t).indexOf(weekdayOf(d)) > -1; }
  // Valid starts in a stretch: a day trip on any free day it runs; a longer trip so it ends with a free day to spare
  function starts(t, b) {
    var out = [];
    if (t.kind === 'day') { for (var d = b.a; d <= b.z; d++) if (fitsDay(t, d)) out.push(d); }
    else for (var s = b.a; s + t.nights <= b.z - 1; s++) out.push(s);
    return out;
  }

  function model() {
    var t = trip(), local = baseOf() === 'local', rugby = tp.rugby(), own = tp.own();
    var ms = own ? tp.userMatches() : [], nsw = ms.filter(function (m) { return !m.f.a; });
    var days = {}; nsw.forEach(function (m) { days[m.day] = true; });
    var nd = Object.keys(days).map(Number).sort(function (x, y) { return x - y; });
    var range = null, how = 'none';
    // Days as set; nothing is guessed (no range until they choose one)
    if (t && t.from && t.to) { range = { a: tp.isoDay(t.from), z: tp.isoDay(t.to) }; how = 'confirmed'; }
    else if (!local && own && !rugby && nd.length === 1) how = 'one';
    return { t: t, local: local, rugby: rugby, own: own, ms: ms, nsw: nsw, range: range, how: how };
  }
  function matchBlocks(list) {
    var by = {}, out = [];
    list.forEach(function (m) { (by[m.day] = by[m.day] || []).push(m); });
    Object.keys(by).map(Number).sort(function (x, y) { return x - y; }).forEach(function (d) { out.push({ kind: 'match', key: 'm' + d, day: d, ms: by[d] }); });
    return out;
  }
  function blocks(M) {
    if (!M.own && !M.range) { var d0 = nswDays()[0]; return d0 ? matchBlocks(tp.allMatches().filter(function (m) { return !m.f.a && m.day === d0.m.day; })).slice(0, 1) : []; }
    if (!M.range) {
      // Match days only: theirs in NSW, or (a team that plays only interstate) the NSW matches they could go to
      return matchBlocks(M.nsw.length ? M.nsw : tp.allMatches().filter(function (m) { return !m.f.a; }));
    }
    var a = M.range.a, z = M.range.z, by = {}, out = [], st = null;
    M.ms.forEach(function (m) { if (m.day >= a && m.day <= z) (by[m.day] = by[m.day] || []).push(m); });
    function close() { if (st) { out.push(st); st = null; } }
    var ko0 = {}; koOnDays().forEach(function (m) { (ko0[m.day] = ko0[m.day] || []).push(m); });
    for (var d = a; d <= z; d++) {
      var dm = by[d] || [], home = dm.filter(function (m) { return !m.f.a; }), away = dm.filter(function (m) { return m.f.a && hasTicket(m); });
      if (home.length) { close(); out.push({ kind: 'match', key: 'm' + d, day: d, ms: home }); continue; }
      if (away.length) { close(); out.push({ kind: 'away', key: 'a' + d, day: d, m: away[0] }); continue; }
      // A free day with one of their matches on (interstate, no ticket): its own card, where to watch it in NSW
      var tv = dm.filter(function (m) { return m.f.a && m.f.t && !hasTicket(m) && M.ms.indexOf(m) > -1; });
      // An NSW match of theirs they are not going to (left on the Your matches question, or removed): watched, like an interstate one (9 Dec 2026)
      if (M.own) watchMatches().forEach(function (m) { if (!m.f.a && m.day === d && tv.indexOf(m) < 0) tv.push(m); });
      if (tv.length) { close(); out.push({ kind: 'watch', key: 'w' + d, day: d, ms: tv }); continue; }
      // A later-round NSW match on the day (teams to be decided): not a free day, and not assumed (27 Nov 2026)
      var ko = ko0[d]; if (ko) { close(); out.push({ kind: 'ko', key: 'k' + d, day: d, ms: ko }); continue; }
      if (a !== z && (d === a || d === z)) { close(); out.push({ kind: 'half', key: 'h' + d, day: d, first: d === a }); continue; }
      if (!st) st = { kind: 'free', key: 'f' + d, a: d, z: d };
      st.z = d;
    }
    close();
    // Base for each stretch and half day: from the matches either side (Sydney or Newcastle)
    out.forEach(function (b, i) {
      if (b.kind !== 'free' && b.kind !== 'half') return;
      var p = null, n = null;
      for (var j = i - 1; j >= 0; j--) if (out[j].kind === 'match') { p = out[j]; break; }
      for (j = i + 1; j < out.length; j++) if (out[j].kind === 'match') { n = out[j]; break; }
      var pc = p && cityOf(p.ms[0].f.v), nc = n && cityOf(n.ms[0].f.v);
      b.base = baseCity() || (b.kind === 'half' ? (b.first ? nc || pc : pc || nc) || 'sydney' : pc || nc || 'sydney'); // where they are staying, once given
      b.between = !!(pc && nc && pc !== nc);
    });
    return out;
  }

  // High fidelity images: each placeholder names its picture, assets/images/<name>.webp or .jpg (the title in lower case, words
  // joined by hyphens). Only the high fidelity theme loads them (pv-device.js); the wireframe keeps the grey block.
  function imgSlug(title) { return String(title || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function imgKey(title) { return ' data-img="' + esc(imgSlug(title)) + '"'; }
  // A shortlisted idea's picture: an event names its picture file as it is
  function pileImg(i) { return i.ev ? ' data-img="' + esc(i.ev.img) + '"' : imgKey(i.img || i.title); }
  // Match day groups, as before: Before the match, After the final whistle, Near the stadium
  function productCard(p, why, id, f, tag) {
    return '<article class="tp-pc" data-id="' + esc(id) + '">' +
      '<button type="button" class="tp-pc-main" data-open="' + esc(id) + '" aria-haspopup="dialog">' +
      '<span class="ph-img tp-pc-img"' + imgKey(p.title) + ' aria-hidden="true"></span><span class="tp-pc-body"><span class="tp-pc-title">' + esc(p.title) + '</span>' +
      '<span class="tp-pc-type provenance-gap">' + esc(tag || PTYPE[p.type] || 'Product') + '</span>' +
      '<span class="tp-pc-why provenance-gap" data-why="' + esc(why) + '">' + esc(why) + '</span></span></button>' +
      addBtn(id, p.title + ' on ' + f.d) + '</article>';
  }
  // The Not going to the match? group (up to three evening places on each match day) was removed on 26 Nov 2026, from Around
  // your matches and the plan's day card. EVE_I and EVE_M stay, empty, for the lines that read them.
  var EVE_I = {}, EVE_M = {};
  /* Getting there and back on a match day (PLACEHOLDER transport details, proposed contract field
     getting_there.event_day, gap). One line at the top of the day, from where they are staying (the venue's default
     start, such as Central, until they say), then a button to a sheet with the schematic route and all the details. */
  var TRAVEL = window.cnMatchTravel || null;
  var TRAIN_ICO = '<svg class="tp-ico tp-go-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="3.5" y="1.5" width="9" height="10" rx="2.5"/><path d="M3.5 7.5h9M6 14.5l1-3M10 14.5l-1-3"/><circle cx="6" cy="9.5" r=".6"/><circle cx="10" cy="9.5" r=".6"/></svg>';
  var LEG = { walk: 'Walk', train: 'Train', event: 'Event shuttle', light: 'Light rail' };
  /* Staying in the stadium's own precinct (Around Olympic Park for Stadium Australia, Around Moore Park for the Sydney
     Football Stadium, 26 Nov 2026) is a walk to the gates, not a train: the placeholder route works out a train for any
     place that is not the default start, so for these two the route is the walk alone */
  var OWN_PRECINCT = { 'Stadium Australia': 'Sydney Olympic Park', 'Sydney Football Stadium': 'Moore Park' };
  tp.nearerPlace = function (venue) { return nearerPlace(window.cnGeo && window.cnGeo.venues[venue]); };
  function goRoute(f) {
    var from = f.a ? null : nearerPlace(window.cnGeo && window.cnGeo.venues[f.v], f.d ? tp.dayOf(f.d) : undefined) || null;
    var r = TRAVEL && !f.a ? TRAVEL.route(f.v, from, cityOfPlace(from) || baseCity()) : null;
    if (r && OWN_PRECINCT[f.v] && OWN_PRECINCT[f.v] === from) {
      var w = TRAVEL.venues[f.v].walk_mins;
      r = Object.assign({}, r, { from: from, fromDefault: false, mode: 'Walk', legs: [{ mode: 'walk', to: f.v, mins: w, gates: true }], mins: w, cross: false, far: false });
    }
    /* One story for the journey (round 2 testing, 14 Dec 2026: the day said a walk, the sheet started at Central for a stay in the
       Sydney CBD and called a light rail trip a train). The route starts at the place they named, and is called by the way most
       of it is travelled */
    if (r && r.fromDefault && from) r = Object.assign({}, r, { from: from });
    if (r && r.mins) r = Object.assign({}, r, { mins: Math.max(5, Math.round(r.mins / 5) * 5) }); // "about 35 min", not "about 34 min"
    if (r && r.mode === 'Train' && !r.legs.some(function (l) { return l.mode === 'train'; }) && r.legs.some(function (l) { return l.mode === 'light'; })) r = Object.assign({}, r, { mode: 'Light rail' });
    return r;
  }
  function ampm(t) { t = ((t % 1440) + 1440) % 1440; var hh = Math.floor(t / 60), mm = t % 60; return ((hh % 12) || 12) + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + (hh < 12 ? 'am' : 'pm'); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function goLine(r) { return r.mode + ' from ' + r.from + ', ' + (r.mins ? 'about ' + mins(r.mins) : TBC_L) + ' · ' + lower(r.event_day.extra_services); }
  // The line above already names the start, so this only offers the change
  function goStay(r) { return r.fromDefault && !baseOf() ? '<p class="tp-go-from"><button type="button" class="tp-link" data-go-stay>Add where you’re staying</button> to see your own route.</p>' : ''; }
  function goBlock(m) {
    var f = m.f, r = goRoute(f); if (!r) return '';
    var id = 'go:' + m.key;
    MODAL[id] = { type: 'route', r: r, m: m };
    // Icon in its own column, everything else (the line, its Placeholder tag, Add where you're staying and the button)
    // on one left edge beside it
    return '<div class="tp-go">' + TRAIN_ICO + '<div class="tp-go-txt"><p class="tp-go-line"><span class="provenance-gap">' + esc(goLine(r)) + '</span> <span class="tp-go-tag">Placeholder</span></p>' + goStay(r) +
      '<button type="button" class="tp-go-btn" data-open="' + esc(id) + '" aria-haspopup="dialog">Getting there and back<span class="visually-hidden">, ' + esc(matchName(f)) + '</span></button></div></div>';
  }
  // Getting there in one line for the day-by-day map's match day (16 Nov): how and how long, then the full details
  function goOne(m) {
    var f = m.f, r = goRoute(f); if (!r) return '';
    var id = 'go:' + m.key;
    MODAL[id] = { type: 'route', r: r, m: m };
    return '<p class="tp-go-one">' + TRAIN_ICO + '<span><span class="provenance-gap">' + esc(r.mode + ' from ' + r.from + ', ' + (r.mins ? 'about ' + mins(r.mins) : TBC_L)) + '</span> \u00b7 ' +
      '<button type="button" class="tp-link" data-open="' + esc(id) + '" aria-haspopup="dialog">Getting there and back<span class="visually-hidden">, ' + esc(matchName(f)) + '</span></button></span></p>';
  }
  // Where a match day starts from when they have not said where they are staying: the city centre the route starts at
  function startOf(f) {
    var r = goRoute(f), c = cityOf(f.v), ll = GEO && GEO.places[c === 'newcastle' ? 'Newcastle' : 'Sydney CBD'];
    return ll ? { ll: ll, name: r ? r.from : (c === 'newcastle' ? 'Newcastle' : 'Sydney CBD') } : null;
  }
  // The schematic route: stops on a line, each leg styled by how you travel it. Not to scale.
  function goMap(r) {
    var h = '<figure class="tp-go-map-f"><ol class="tp-go-map" aria-label="Route from ' + esc(r.from) + ' to ' + esc(VN(r.venue)) + '">';
    h += '<li class="tp-go-stop is-end"><span class="tp-go-dot" aria-hidden="true"></span><span class="tp-go-stop-n">' + esc(r.from) + '</span>' + (r.fromDefault ? '' : '<span class="tp-go-stop-s">Where you’re staying</span>') + '</li>';
    r.legs.forEach(function (l) {
      h += '<li class="tp-go-leg is-' + l.mode + '"><span class="tp-go-seg" aria-hidden="true"></span><span class="tp-go-leg-t provenance-gap">' + esc(l.label ? l.label : l.mode === 'train' && r.far && l.intercity ? 'Regional coach' : l.mode === 'train' && l.intercity ? 'Intercity train' : LEG[l.mode]) + '' + ', ' + (l.mins ? 'about ' + mins(l.mins) : TBC_L) + '</span></li>';
      h += '<li class="tp-go-stop' + (l.gates ? ' is-end is-venue' : '') + '"><span class="tp-go-dot" aria-hidden="true"></span><span class="tp-go-stop-n">' + esc(VN(l.to)) + '</span></li>';
    });
    return h + '</ol><figcaption class="tp-go-cap">Schematic, not to scale</figcaption></figure>';
  }
  function pmRoute(id, x) {
    var r = x.r, f = x.m.f, k = kickMins(f.k), e = r.event_day, h = '';
    // Clock times to the quarter hour: they are estimates, and "4:14pm" reads as exact (round 2 testing)
    var q = function (t, up) { return (up ? Math.ceil : Math.floor)(t / 15) * 15; };
    var leave = k !== null && r.mins ? ampm(q(k - 45 - r.mins)) : null, ft = k !== null ? q(k + 100, true) : null;
    h += '<div class="plan-modal-body tp-pm-go">';
    h += '<p class="tp-pm-type">' + esc(f.d) + '</p>';
    h += '<h2 class="cn-pp-title" id="tp-pm-title">Getting there and back</h2>';
    h += '<p class="cn-pp-venue">' + esc(matchName(f)) + ', ' + esc(f.k || TBC_L) + ', ' + esc(VN(f.v)) + '</p>';
    h += '<p class="tp-go-ph" role="note">The stops are real. The times and event-day services are sample details.</p>' + (r.venue === 'Stadium Australia' && r.legs.length > 1 ? '<p class="tp-go-p">On major event days, direct trains also run from Central to Olympic Park.</p>' : '');
    h += goMap(r);
    h += '<h3 class="cn-pp-h">Getting there</h3><dl class="pl-option-facts cn-pp-facts">' +
      '<div><dt>From</dt><dd>' + esc(r.from) + (r.fromDefault && !baseOf() ? ' · <button type="button" class="tp-link" data-go-stay>Add where you’re staying</button>' : '') + '</dd></div>' +
      '<div><dt>Journey</dt><dd><span class="provenance-gap">' + esc(r.mode) + ', ' + (r.mins ? 'about ' + mins(r.mins) : TBC_L) + '</span></dd></div>' +
      (leave ? '<div><dt>Leave by</dt><dd><span class="provenance-gap">About ' + leave + ', to be at the gates 45 min before kick-off</span></dd></div>' : '') +
      '<div><dt>Your ticket</dt><dd><span class="provenance-gap">Whether match tickets include public transport is to be confirmed</span></dd></div></dl>';
    h += '<h3 class="cn-pp-h">Getting back</h3><dl class="pl-option-facts cn-pp-facts">' +
      (ft !== null ? '<div><dt>Full time</dt><dd><span class="provenance-gap">About ' + ampm(ft) + '</span></dd></div>' : '') +
      '<div><dt>Services</dt><dd><span class="provenance-gap">' + esc(e.extra_services) + '. ' + esc(e.return_note) + '</span></dd></div>' +
      '<div><dt>Last service</dt><dd><span class="provenance-gap">' + esc(e.last_service || TBC) + '</span></dd></div>' +
      (ft !== null && r.mins ? '<div><dt>Back by</dt><dd><span class="provenance-gap">About ' + ampm(q(ft + 30 + r.mins, true)) + ' in ' + esc(r.from) + '</span></dd></div>' : '') + '</dl>';
    // A long way back after an evening match: say so plainly, and that staying closer that night is an option
    if ((r.cross || r.far) && (ft === null || ft + 30 + (r.mins || 0) >= 23 * 60)) h += '<p class="tp-go-p">That\u2019s a late, long trip back. Think about staying in ' + esc(CITY[cityOf(f.v)]) + ' the night of the match.</p>';
    h += '<h3 class="cn-pp-h">Accessibility</h3><p class="tp-go-p provenance-gap">' + esc(e.accessibility) + '</p>';
    // 27 Nov 2026 (sandbox): the Transport NSW trip planner, in a new tab (its front page: no link that fills in the trip is confirmed)
    h += '<p class="tp-pm-links"><a class="tp-link" href="https://transportnsw.info/trip" target="_blank" rel="noopener">Plan this trip on Transport NSW<span class="visually-hidden"> (opens in a new tab)</span></a></p>';
    h += '<div class="tp-pm-acts"><span class="tp-pm-full" role="link" aria-disabled="true">Learn more on Practical info</span><span class="tp-pm-soon">Not linked yet</span></div></div>';
    return h;
  }
  // Add where you're staying: the staying question in a sheet, where they are (it jumped down to Your days)
  function openStaying(opener) {
    openDays(true, opener); // with or without a team: a first look offers it too (it did nothing there)
  }
  function matchBody(b, M) {
    var m = b.ms.filter(hasTicket)[0] || b.ms[0], f = m.f, wd = weekdayOf(m.day), k = kickMins(f.k), d = { m: m };
    var groups = { before: [], after: [], near: [] }, h = goBlock(m) + alsoLine(m.day);
    if (b.ms.length > 1) h += '<p class="tp-blk-note">Also in NSW that day: ' + b.ms.filter(function (x) { return x !== m; }).map(function (x) { return esc(matchName(x.f)) + ', ' + esc(x.f.k || TBC_L) + ', ' + esc(x.f.v); }).join('; ') + '.</p>';
    h += fanNearHtml(f);
    PRODUCTS.filter(function (p) { return p.distance_to_venue && p.distance_to_venue.venue_ref === f.v; }).forEach(function (p) {
      var o = hoursOn(p, wd);
      if (!o) return; // closed that day: not a fit, so not shown
      var g = 'near';
      if (k !== null) {
        var bb = openAt(o, k - 90), aa = openAt(o, Math.min(1439, k + 150));
        g = bb && aa ? 'near' : bb ? 'before' : aa ? 'after' : hm(o.opens) < k ? 'before' : 'after';
      }
      groups[g].push({ p: p, o: o });
    });
    var LABEL = { before: 'Before the match', after: 'After the final whistle', near: 'Near the stadium' }, any = false;
    ['before', 'after', 'near'].forEach(function (g) {
      var list = groups[g].sort(function (x, y) { return partyRank(x.p) - partyRank(y.p) || (x.p.distance_to_venue.km - y.p.distance_to_venue.km) || x.p.title.localeCompare(y.p.title); });
      if (!list.length) return;
      any = true;
      h += '<h5 class="tp-grp">' + LABEL[g] + '</h5><div class="tp-pcs">';
      list.forEach(function (x) {
        var p = x.p, id = 'p:' + p.id + ':' + f.d, why = reason(p, x.o, d);
        ITEMS[id] = { id: id, kind: 'product', title: p.title, kindLabel: PTYPE[p.type] || 'Product', place: p.address && p.address.suburb, day: f.d, matchName: matchName(f) };
        MODAL[id] = { type: 'product', p: p, f: f, o: x.o, why: why };
        h += productCard(p, why, id, f);
      });
      h += '</div>';
    });
    if (!any) h += '<p class="tp-empty">Nothing listed near ' + esc(VN(f.v)) + ' is open on ' + esc(f.d) + ' yet.</p>';
    // A local makes a day of it: the attractions around that stadium, and on a weekend the other weekend day too
    if (M.local) {
      h += '<h5 class="tp-grp">Make a day of it</h5>';
      var base = cityOf(f.v), other = wd === 'sat' ? m.day + 1 : wd === 'sun' ? m.day - 1 : null;
      var near = PRODUCTS.filter(function (p) { return p.type === 'attraction' && p.distance_to_venue && cityOf(p.distance_to_venue.venue_ref) === base && hoursOn(p, wd); })
        .sort(function (x, y) { return x.distance_to_venue.km - y.distance_to_venue.km || x.title.localeCompare(y.title); }).slice(0, 2);
      h += '<div class="tp-pcs">' + near.map(function (p) { var id = 'p:' + p.id + ':' + f.d, o = hoursOn(p, wd), why = reason(p, o, d); ITEMS[id] = { id: id, kind: 'product', title: p.title, kindLabel: PTYPE[p.type] || 'Product', place: p.address.suburb, day: f.d, matchName: matchName(f) }; MODAL[id] = { type: 'product', p: p, f: f, o: o, why: why }; return productCard(p, why, id, f); }).join('') + '</div>';
      // Not when the other weekend day is one of their match days too
      if (other !== null && M.nsw.some(function (x) { return x.day === other; })) other = null;
      if (other !== null) {
        var ts = TRIPS.filter(function (t) { return t.kind === 'day' && t.bases.indexOf(base) > -1 && fitsDay(t, other); }).sort(byTravel(base)).slice(0, 2);
        if (ts.length) h += '<p class="tp-blk-sub">Make a weekend of it: ' + esc(dayLabel(other)) + '</p><div class="tp-pcs">' + ts.map(function (t) { return tripCard(t, { a: other, z: other, base: base, key: b.key }, other); }).join('') + '</div>';
      }
    }
    return h;
  }
  function byTravel(base) { return function (x, y) { return tripMins(x, base) - tripMins(y, base) || x.title.localeCompare(y.title); }; }
  /* One card per trip and free stretch (key), so its Fits line and its Add always mean this stretch; the trip itself is
     one item in the plan (id). Added in this stretch: where it went, and Move. Added elsewhere: where it is, and Move
     here. */
  function tripCard(t, b, at) {
    var id = 't:' + t.id, key = id + '@' + b.key, s = at !== undefined ? at : starts(t, b)[0], n = b.z - b.a + 1;
    var fits = t.kind === 'day' ? 'Fits ' + dayLabel(s) : 'Fits ' + t.nights + (t.nights === 1 ? ' night' : ' nights') + ' of your ' + n;
    var why = [fits, getThere(t, b.base), tripBand(t)].join(' · ');
    ITEMS[key] = { id: id, kind: 'trip', trip: t.kind, tripId: t.id, title: t.region, kindLabel: (t.kind === 'day' ? 'Day trip' : 'Longer trip') + ', curated by Destination NSW', place: getThere(t, b.base),
      day: dayLabel(s), endDay: t.kind === 'long' ? dayLabel(s + t.nights) : null, nights: t.nights || 0, start: s, when: t.kind === 'long' ? spanLabel(s, s + t.nights) : dayLabel(s) };
    MODAL[key] = { type: 'trip', t: t, b: b, why: why };
    var it = state.added.filter(function (x) { return x.id === id; })[0], line = '';
    var here = it && it.start >= b.a && it.start <= b.z, cl = it && tp.clashes()[id];
    if (it && !here) {
      // Already in the plan, in another free stretch: say where, and offer to bring it here
      line = '<p class="tp-trip-added">In your plan on ' + esc(it.nights ? spanLabel(it.start, it.start + it.nights) : it.day) +
        ' \u00b7 <button type="button" class="tp-link" data-move-to="' + s + '" data-move-id="' + esc(id) + '">Move here</button></p>';
    } else if (it) {
      // Says where it went, and offers the other valid starts in this stretch
      var other = starts(t, b).filter(function (x) { return x !== it.start; });
      line = '<p class="tp-trip-added">Added: ' + esc(t.region) + ', ' + esc(it.nights ? spanLabel(it.start, it.start + it.nights) : it.day) +
        (other.length ? ' \u00b7 <button type="button" class="tp-link" data-move="' + esc(key) + '" aria-expanded="' + (moveOpen === key) + '">Move</button>' : '') + '</p>' +
        (cl ? '<p class="tp-trip-clash">' + esc(clashText(cl)) + '</p>' : '') +
        (moveOpen === key ? '<div class="tp-move" role="group" aria-label="Move ' + esc(t.region) + ' to start on">' + other.map(function (x) {
          return '<button type="button" class="tp-chip" data-move-to="' + x + '" data-move-id="' + esc(id) + '">' + esc(t.kind === 'long' ? spanLabel(x, x + t.nights) : dayLabel(x)) + '</button>';
        }).join('') + '</div>' : '');
    }
    return '<article class="tp-pc tp-trip' + (t.kind === 'long' ? ' tp-trip--long' : '') + '" data-id="' + esc(key) + '">' +
      '<button type="button" class="tp-pc-main" data-open="' + esc(key) + '" aria-haspopup="dialog">' +
      '<span class="ph-img tp-pc-img"' + imgKey(t.title) + ' aria-hidden="true"></span><span class="tp-pc-body"><span class="tp-pc-title provenance-gap">' + esc(t.title) + '</span>' +
      '<span class="tp-pc-type provenance-gap">' + (t.kind === 'day' ? 'Day trip' : 'Longer trip') + ' · Curated by Destination NSW</span>' +
      '<span class="tp-pc-why provenance-gap" data-why="' + esc(why) + '">' + esc(why) + '</span></span></button>' +
      addBtn(key, t.region + ', ' + (t.kind === 'day' ? 'day trip' : 'longer trip')) + line + '</article>';
  }
  // "Clashes with Italy v Romania, Mon 11 Oct" (a match), or "with Blue Mountains, Sun 17 Oct" (another trip)
  function clashText(cl) { return 'Clashes with ' + tp.list(cl.map(function (c) { return c.name + ', ' + c.day; })) + '.'; }
  /* Where a trip can go now: every valid start in every free stretch it suits, for Move in the plan's detail (a
     trip whose stretch has split has no card on the page any more) */
  function tripMoves(id, all) {
    var it = state.added.filter(function (x) { return x.id === id; })[0]; if (!it) return [];
    var t = TRIPS.filter(function (x) { return x.id === it.tripId; })[0]; if (!t) return [];
    var out = [];
    blocks(model()).forEach(function (b) {
      if (b.kind !== 'free' || (t.kind === 'long' && (b.z - b.a + 1 < 3 || !(t.bases.indexOf(b.base) > -1 || (b.between && t.on_the_way))))) return;
      if (t.kind === 'day' && t.bases.indexOf(b.base) < 0) return;
      starts(t, b).forEach(function (x) { if (x !== it.start) out.push({ start: x, label: t.kind === 'long' ? spanLabel(x, x + t.nights) : dayLabel(x) }); });
    });
    return all ? out : out.slice(0, 6);
  }
  function moveTrip(id, s) {
    var cur = state.added.filter(function (x) { return x.id === id; })[0]; if (!cur) return;
    var nu = Object.assign({}, cur, { start: s, day: dayLabel(s), endDay: cur.nights ? dayLabel(s + cur.nights) : null, when: cur.nights ? spanLabel(s, s + cur.nights) : dayLabel(s) });
    tp.removeItem(id); tp.addItem(nu); moveOpen = null;
    render(true);
    tp.say(cur.title + ' moved to ' + nu.when + '.');
  }
  tp.tripMoves = tripMoves; tp.moveTrip = moveTrip;
  /* ---------- Free days: three to five ideas a day ----------
     Each free day gets its own short list: half-day ideas in the city and day trips, each tagged with how to get there
     by public transport and how long it takes (car-only trips offer a guided tour instead). Nothing is suggested twice
     on the page, and nothing already in the plan is suggested. A day is filled once it has a day trip, or two half-day
     ideas (or a longer trip covers it): it then shows what is in it, and its ideas move on to the next free day. First-
     time visitors (not a local and not staying in Sydney, or not said) see Sydney's half days first; who is coming puts
     the ideas that suit them first. */
  var IDEAS = Array.isArray(window.cnFreeIdeas) ? window.cnFreeIdeas : [], SUGG = {}, FREE_LEFT = 0, FREEINFO = [], LONGS = {};
  function firstTimer() { var b = baseOf(); return b !== 'local' && baseCity() !== 'sydney'; }
  function ideaAdded(i) { return added('i:' + i.id); }
  function dayItems(d) {
    var dl = dayLabel(d);
    return state.added.filter(function (x) {
      if (x.kind === 'match' || x.kind === 'screening') return false;
      if (x.nights) return x.start <= d && d <= x.start + x.nights;
      return x.day === dl;
    });
  }
  // What they added to a match, half or watch day that its own cards do not show (a place saved from the map and slotted
  // there, for example): one line, so nothing on their plan goes missing from its day
  function alsoItems(d) { return dayItems(d).filter(function (x) { return x.kind !== 'product'; }); }
  /* Every mention of a place opens its details (16 Nov): something on their plan opens its own sheet (Move, Remove);
     a place saved from the map and not yet placed opens the place */
  function placeLink(x) {
    var id = x.unplaced && x.poi ? 'poi:' + x.poi : 'item:' + x.id;
    return '<button type="button" class="tp-link tp-place-link" data-open="' + esc(id) + '" aria-haspopup="dialog">' + esc(x.title) + '</button>';
  }
  function placeLinks(its, sep) { return its.map(placeLink).join(sep || ', '); }
  function alsoLine(d) { var its = alsoItems(d); return its.length ? '<p class="tp-blk-note tp-blk-also">Also on your plan that day: ' + placeLinks(its) + '.</p>' : ''; }
  function dayFilled(d) {
    var its = dayItems(d);
    return its.some(function (x) { return x.idea === 'day' || x.kind === 'trip'; }) || its.length >= 2;
  }
  function partyFirst(list) {
    var p = partyOf(); if (!p || p === 'solo') return list;
    return list.filter(function (i) { return i.party.indexOf(p) > -1; }).concat(list.filter(function (i) { return i.party.indexOf(p) < 0; }));
  }
  function ideasFor(d, city) {
    var free = function (i) { return i.city === city && !SUGG[i.id] && !ideaAdded(i); };
    var near = basePlace() ? function (l) { return l.sort(byKm(ideaKm)); } : function (l) { return l; };
    var halves = partyFirst(near(IDEAS.filter(function (i) { return i.kind === 'half' && free(i); })));
    var trips = partyFirst(near(IDEAS.filter(function (i) { return i.kind === 'day' && free(i); })));
    // First-timers: Sydney half days lead (two, then a day trip); otherwise a day trip leads
    var lead = firstTimer() && city === 'sydney' ? ['h', 'h', 't', 'h', 't'] : ['t', 'h', 'h', 't', 'h'], out = [];
    for (var k = 0; out.length < halves.length + trips.length && k < 40; k++) {
      var want = lead[k % lead.length], src = want === 'h' ? (halves.length ? halves : trips) : (trips.length ? trips : halves);
      if (!src.length) break;
      out.push(src.shift());
    }
    return out;
  }
  // A real destination (§19) says how far it is in the page's own words, or that it is still to be confirmed
  var GET_TBC = (window.TP_WORDS || {}).gettingTbc || 'Getting there to be confirmed';
  function howLine(i) {
    if (i.place) return i.area || '';
    if (i.sample) return ideaTT(i) || i.area;
    if (i.dest) return i.dest.travel || GET_TBC;
    if (i.car) return 'Car only, ' + mins(i.how.mins) + ' from ' + i.how.from + ' (no public transport)';
    return i.how.mode + ' from ' + i.how.from + ' · ' + (i.how.mins ? mins(i.how.mins) + ' by public transport' : TBC_L);
  }
  /* Watch zones among a day's ideas (27 Nov 2026): wherever a day offers ideas to add (free days, the arrival and last day, on the
     page, in the plan and on the map), up to two places near where they stay that show a match played that day between teams
     they are not following. Fan zones, pubs and clubs; never the fan village, as it is open for every match on every day. The
     venues are the page's examples (cnWatchVenues), so its type is marked in pink. */
  var WATCH_KM = 15;
  function watchIdeas(d) {
    var g = window.cnGeo, ps = placesOf().map(function (n) { return { n: n, ll: g && g.places[n] }; }).filter(function (p) { return p.ll; });
    if (!ps.length || !g.watch) return [];
    var ms = tp.allMatches().filter(function (m) { return m.day === d && m.f.t && !pickedHas(m.f); }).sort(function (a, b) { return (kickMins(a.f.k) || 0) - (kickMins(b.f.k) || 0); });
    if (!ms.length) return [];
    var out = [];
    SPOTS.forEach(function (sp, j) {
      var ll = g.watch[j]; if (sp.type === 'village' || !ll || !Array.isArray(sp.shows)) return;
      var near = ps.slice().sort(function (a, b) { return kmBetween(a.ll, ll) - kmBetween(b.ll, ll); })[0], km = kmBetween(near.ll, ll); if (km > WATCH_KM) return;
      var shown = ms.filter(function (m) { return sp.shows.indexOf(m.key) > -1; }); if (!shown.length) return;
      out.push({ id: 'wz:' + j + ':' + d, watch: true, sp: sp, j: j, m: shown[0], more: shown.length - 1, km: km, near: near.n, tt: ttBetween(near.ll, ll), title: sp.name, kind: 'watch' });
    });
    return out.sort(function (a, b) { return a.km - b.km || a.title.localeCompare(b.title); }).slice(0, 2);
  }
  // Two cards in from the first, so they sit among the ideas shown first
  function withWatch(list, d) {
    var w = watchIdeas(d); if (!w.length) return list;
    var out = list.slice(); out.splice(Math.min(2, out.length), 0, w[0]); if (w[1]) out.splice(Math.min(4, out.length), 0, w[1]);
    return out;
  }
  function watchCard(i, d) {
    var wid = spotItem(i.sp, i.m), f = i.m.f, dl = dayLabel(d);
    var why = 'Shows ' + matchName(f) + (f.k ? ', ' + f.k : '') + (f.a ? ' (played in ' + f.a + ')' : '') + (i.more > 0 ? ' and ' + i.more + ' more' : '') + ' · ' + i.tt + ' from ' + i.near;
    return '<article class="tp-pc tp-idea tp-idea--watch" data-id="' + esc(wid) + '"><button type="button" class="tp-pc-main" data-open="' + esc(wid) + '" aria-haspopup="dialog">' +
      '<span class="ph-img tp-pc-img"' + imgKey(i.sp.name) + ' aria-hidden="true"></span><span class="tp-pc-body"><span class="tp-pc-title">' + esc(i.sp.name) + '</span>' +
      '<span class="tp-pc-type">Watch zone \u00b7 ' + GAP(esc(SPOT_TYPE[i.sp.type] || 'Venue')) + '</span>' +
      '<span class="tp-pc-why provenance-gap" data-why="' + esc(why) + '">' + esc(why) + '</span></span></button>' + addBtn(wid, i.sp.name + ' on ' + dl) + '</article>';
  }
  /* One compact row for an idea inside the plan (3 Dec 2026, Experimental): a small square picture, the title (it opens the
     idea's details), one line, and Add on the right. Add an idea in the Your plan sheet and the places near the stadium on the
     plan page use it; the page's Ideas for your free time keeps its full card, for browsing. */
  // note: a second line under it, such as tightNote's (13 Dec 2026)
  function irRow(img, open, title, line, act, note) {
    return '<li class="v1-ir"><span class="ph-img v1-ir-img"' + imgKey(img) + ' aria-hidden="true"></span><span class="v1-ir-b">' +
      (open ? '<button type="button" class="v1-ir-t" data-open="' + esc(open) + '" aria-haspopup="dialog">' + esc(title) + '</button>' : '<span class="v1-ir-t">' + esc(title) + '</span>') +
      (line ? '<span class="v1-ir-k">' + esc(line) + '</span>' : '') + (note ? '<span class="v1-ir-n">' + esc(note) + '</span>' : '') + '</span>' + act + '</li>';
  }
  // An idea as a compact row for a whole free day: what its Add puts on the plan is the engine's placement, as on the cards
  function ideaRow(i, d, c) {
    if (i.watch) {
      var wid = spotItem(i.sp, i.m);
      return irRow(i.sp.name, wid, i.sp.name, 'Watch zone \u00b7 shows ' + matchName(i.m.f) + ' \u00b7 ' + i.tt + ' from ' + i.near, addBtn(wid, i.sp.name + ' on ' + dayLabel(d)));
    }
    var key = 'i:' + i.id + '@' + d, tt = ideaTT(i, d);
    ITEMS[key] = c && c.slots ? ilItemFor(i, c) : { id: 'i:' + i.id, kind: 'place', idea: i.kind, title: i.title, kindLabel: durL(i.dur) || (i.kind === 'half' ? 'Half-day idea' : 'Day trip'), place: howLine(i), day: dayLabel(d) };
    return irRow(i.img || i.title, 'idea:' + key, i.title, [durL(i.dur) || (i.kind === 'half' ? 'Half day' : 'Day trip'), i.area !== 'City' ? i.area : '', tt].filter(Boolean).join(' \u00b7 '), addBtn(key, i.title + ' on ' + dayLabel(d)), tightNote(i, d, c && c.slots ? slotDays(c).length : 0));
  }
  // In the plan's ideas sheet (open) the card's main part is a button that shows the idea's details in the sheet
  function ideaCard(i, d, open, c) {
    if (i.watch) return watchCard(i, d);
    var id = 'i:' + i.id, key = id + '@' + d, dl = dayLabel(d), type = i.sample ? durL(i.dur) + ' · ' + i.area : (i.kind === 'half' ? 'Half-day idea' : 'Day trip') + ' · ' + CITY[i.city];
    var tt = ideaTT(i, d), why = 'Fits ' + (c && c.when ? c.when : dl) + (i.sample ? ' · ' + (tt || durL(i.dur)) : (tt ? ' · ' + tt : '') + ' · ' + howLine(i));
    // In the ideas sheet the day is the heading, so the line leads with how to get there and how long, then distance:
    // 25 min walk from Surry Hills, or 40 min – 1.5 hr away from it (the details give the full wording)
    if (open) why = i.sample ? [durL(i.dur), tt || i.area].join(' · ') : (i.dest ? howLine(i) + (tt ? ' · ' + tt : '') : (i.car ? 'Car only, ' + mins(i.how.mins) + ' from ' + i.how.from : i.how.mode + ' from ' + i.how.from + (i.how.mins ? ', ' + mins(i.how.mins) : ', ' + TBC_L)) + (tt ? ' · ' + tt : ''));
    // With a placement (the one ideas engine, 30 Nov 2026) an Add from this card goes into that day's free block
    ITEMS[key] = c && c.slots ? ilItemFor(i, c) : { id: id, kind: 'place', idea: i.kind, title: i.title, kindLabel: durL(i.dur) || (i.kind === 'half' ? 'Half-day idea' : 'Day trip'), place: howLine(i), day: dl };
    return '<article class="tp-pc tp-idea' + (open ? ' tp-idea--open' : '') + '" data-id="' + esc(key) + '">' + (open ? '<button type="button" class="tp-pc-main" data-idea-open="' + esc(key) + '">' : '<button type="button" class="tp-pc-main" data-open="idea:' + esc(key) + '" aria-haspopup="dialog">') +
      '<span class="ph-img tp-pc-img"' + imgKey(i.img || i.title) + ' aria-hidden="true"></span><span class="tp-pc-body"><span class="tp-pc-title' + (i.placeholder ? ' provenance-gap' : '') + '">' + esc(i.title) + '</span>' +
      '<span class="tp-pc-type">' + esc(type) + '</span>' +
      '<span class="tp-pc-why provenance-gap" data-why="' + esc(why) + '">' + esc(why) + '</span>' +
      (i.car ? '<span class="tp-pc-tour provenance-gap">No car? Ridgeline Tours runs a guided day' + (open ? '' : ' from ' + esc(i.how.from)) + '.</span>' : '') + '</span></button>' +
      addBtn(key, i.title + ' on ' + dl) + '</article>';
  }
  /* An idea's details (its own sheet from the page, or a level of the ideas sheet, back by the arrow): a placeholder image, title and
     type, why it fits that day, how to get there and how long it takes, then opening hours, price and a short
     description. Since 22 Nov 2026 the ideas are real towns (concepts-destinations.js, §19): the description is the
     town page's summary and a town has no hours or price rows. Sydney Opera House, the one idea with no row, keeps
     bracketed placeholders, pink with Annotations on. Add to your plan and View full page (not linked yet). */
  /* pile: opened from the board (17 Dec 2026), where nothing lands on a day: its button puts the idea in the shortlist, as the card's +
     does, and the line under it says how long it takes rather than which day it fits */
  function pileBtn(i) {
    var on = ilLiked.indexOf(i.id) > -1;
    return '<button type="button" class="tp-pill tp-pm-add" data-pm-pile="' + esc(i.id) + '" aria-pressed="' + on + '"><span class="tp-pm-add-l">' + pileLabel(on, on ? 'On your shortlist' : 'Add to your shortlist') + '</span><span class="visually-hidden">: ' + esc(i.title) + '</span></button>';
  }
  function ideaDetail(i, d, noBack, pile) {
    var id = 'i:' + i.id, key = id + '@' + d, dl = dayLabel(d), tt = ideaTT(i);
    pile = pile && !added(id);
    var origin = pile ? basePlace() : dayStays(d)[0];
    var travel = travelRows(i, pile ? undefined : d);
    if (travel) tt = '';
    // An Add from the details keeps the placement its card registered (30 Nov 2026: it used to lose the block)
    // and with none registered it asks the engine where it goes that day, so a two-day idea takes both its days (12 Dec 2026:
    // added from its details in the day sheet it took one day)
    var fit0 = ITEMS[key] && ITEMS[key].slots ? null : ideasForDay(d).filter(function (x) { return x.i === i; })[0];
    if (fit0 && fit0.c && fit0.c.slots) ITEMS[key] = ilItemFor(i, fit0.c);
    else if (!(ITEMS[key] && ITEMS[key].slots)) ITEMS[key] = { id: id, kind: 'place', idea: i.kind, title: i.title, kindLabel: durL(i.dur) || (i.kind === 'half' ? 'Half-day idea' : 'Day trip'), place: howLine(i), day: dl };
    // The sheet's contents are the idea-sheet component's (masters/idea-sheet, 2 Dec 2026): this page gives it the text and its Add
    var title = i.dest && i.dest.place || i.title;
    return IS.body({
      img: i.img || i.title, imgLabel: IMG(i.title), title: i.title, titleGap: !!i.placeholder,
      kind: i.sample ? durL(i.dur) + ' · ' + i.area : (i.kind === 'half' ? 'Half-day idea' : 'Day trip') + ' · ' + CITY[i.city],
      add: pile ? pileBtn(i) : pmAddBtn(key, i.title + ' on ' + dl),
      fit: pile ? capFirst(durL(i.dur) || (i.kind === 'half' ? 'half a day' : 'a whole day')) + (tt ? ', ' + tt : '') + '.' : 'Fits ' + dl + (i.dur ? ': ' + durL(i.dur).toLowerCase() : i.kind === 'half' ? ': it takes about half the day' : ': it takes the whole day') + (tt ? ', ' + tt : '') + '.',
      getting: (travel || '<span class="provenance-gap">' + esc(howLine(i)) + '</span>') + (i.dest && i.dest.getting ? '<span class="provenance-gap tp-idea-get">' + esc(i.dest.getting) + '</span>' : '') + (i.car ? '<br><span class="provenance-gap">No car? Ridgeline Tours runs a guided day from ' + esc(i.how.from) + '.</span>' : ''),
      // A town or suburb has no opening hours or price: the rows are left out (§19 empty state); other ideas keep them
      facts: i.dest ? '' : '<div class="tp-placeholder"><dt>Opening hours</dt><dd><span class="provenance-gap">[Opening hours to come]</span></dd></div>' +
        '<div class="tp-placeholder"><dt>Price</dt><dd><span class="provenance-gap">[Price to come]</span></dd></div>',
      desc: i.dest ? i.dest.summary : '[A short description of ' + i.title + ' to come: what it is and why it is worth the time.]', descTbc: !i.dest,
      acts: pmActions(key, i.title + ' on ' + dl, null, true),
      out: { title: title, where: '', url: i.dest && i.dest.url || REAL_PAGE[title], outside: i.city !== 'sydney' || i.kind === 'day', from: origin, sample: true,
        ll: i.ll || (GEO && GEO.ideas[i.id]), fromLL: GEO && GEO.places[origin] }
    });
  }
  /* ---------- Stage 2 of the narrative plan page (27 Nov 2026): spare days, and other matches folded into their days ----------
     Sample: the road trip, the stops on the way to Newcastle and the journey times are made up for this prototype. */
  var STOPS_SYD_NCL = ['Gosford', 'Lake Macquarie'];
  function stopLL(name) { var P = (window.cnGeo || {}).places || {}; return P[name] || null; }
  /* The other NSW matches inside the days (what Also on in NSW lists), by the day they fall on */
  function otherOn(d) {
    var t = trip() || {};
    if (!tp.own() || !(t.from && t.to)) return [];
    var a = tp.isoDay(t.from), z = tp.isoDay(t.to);
    return tp.allMatches().filter(function (m) { return !m.f.a && m.day === d && d >= a && d <= z && (!pickedHas(m.f) || tp.matchTaken(m.key)); });
  }
  /* ---------- Another NSW match on one of their days: a suggestion, or nothing (30 Nov 2026) ----------
     B  Watch at the fan zone: same day, before their own match. Watch it on the big screen at the fan zone by their own ground,
        only when that fan zone is open at the other kick-off. Fan zone hours unknown: nothing.
     C  Day trip: a free day of theirs (no match of their own, not the first or last day), ground outside Sydney. Offered as a
        full-day outing that takes the whole day, like a full-day idea.
     Anything else is not shown (null). States A (go to both) and D (the plain Also on in NSW line) were removed the same day: a
     match that would have been both is suggested on the big screen (B) instead.
     Never suggests leaving their own match early, and never a same-day trip to Newcastle or anywhere outside Sydney. */
  // A fan zone's hours from its opens line ("Daily 11am to 10pm", "Match days from 10am until ..."): opening and closing minutes,
  // the close null when it is open until after the match; null when the line gives no time
  function clockMins(t) { var m = /^(\d{1,2})(?::(\d{2}))?(am|pm)$/.exec(t || ''); return m ? ((+m[1] % 12) + (m[3] === 'pm' ? 12 : 0)) * 60 + (+m[2] || 0) : null; }
  function fanHours(sp) {
    var t = sp && String(sp.opens || '').match(/\d{1,2}(?::\d{2})?(?:am|pm)/g); if (!t) return null;
    var o = clockMins(t[0]), c = /\bto\b/.test(sp.opens) && t[1] ? clockMins(t[1]) : null;
    return o === null ? null : { open: o, close: c };
  }
  tp.fanHours = fanHours;
  function ownOn(d) { return tp.own() ? tp.userMatches().filter(function (m) { return !m.f.a && m.day === d; }) : []; }
  function freeOn(d) { return blocks(model()).some(function (b) { return b.kind === 'free' && d >= b.a && d <= b.z; }); }
  function secondState(m) {
    var f = m.f, ko = kickMins(f.k), own = ownOn(m.day).filter(function (o) { return o.key !== m.key; }), d = m.day;
    if (!own.length) {
      // A whole free day: both halves free in the stay's blocks, its own day trip aside (so once added it keeps its card, Added).
      // Anything else already on that day (even half of it) leaves no whole day
      var g = stayGrid('mt:' + m.key), row = g && g.rows.filter(function (r) { return r.d === d; })[0], whole = !!row && row.am.s === 'free' && row.pm.s === 'free' && row.ev.s === 'free';
      return freeOn(d) && cityOf(f.v) !== 'sydney' && whole ? { state: 'C', m: m } : null;
    }
    if (ko === null || own.some(function (o) { return kickMins(o.f.k) === null; })) return null;
    var first = own.slice().sort(function (a, b) { return kickMins(a.f.k) - kickMins(b.f.k); })[0];
    if (ko >= kickMins(first.f.k)) return null; // never before or during their own match: they would have to leave theirs
    var sp = nearestFan(window.cnGeo && window.cnGeo.venues[first.f.v]), hrs = fanHours(sp);
    return sp && hrs && ko >= hrs.open && (hrs.close === null || ko < hrs.close) ? { state: 'B', m: m, own: first, fan: sp } : null;
  }
  tp.secondState = secondState;
  // The suggestions on a day (B and C); a match with none is left out
  function secondOn(d) { return otherOn(d).map(secondState).filter(Boolean); }
  tp.secondOn = secondOn;
  // A match in the other city from where they stay: the way there, by train, via two stops (sample)
  function routeInfo(f) {
    var bc = baseCity(), vc = cityOf(f.v), G = window.cnGeo || {}, from = basePlace();
    if (!bc || bc === vc || !from || !G.places || !G.venues || !G.venues[f.v] || !G.places[from]) return null;
    var stops = bc === 'sydney' ? STOPS_SYD_NCL.slice() : STOPS_SYD_NCL.slice().reverse();
    stops = stops.filter(function (n) { return stopLL(n); });
    var km = kmBetween(G.places[from], G.venues[f.v]);
    return { from: from, venue: f.v, stops: stops, mins: Math.max(30, Math.round(km / 65 * 12) * 5) };
  }
  tp.narRoutes = function () {
    var t = trip() || {}, out = {};
    if (!tp.own() || !(t.from && t.to)) return [];
    for (var d = tp.isoDay(t.from); d <= tp.isoDay(t.to); d++) secondOn(d).filter(function (st) { return st.state === 'C'; }).map(function (st) { return st.m; }).forEach(function (m) { var r = routeInfo(m.f); if (r && !out[r.venue]) out[r.venue] = { venue: r.venue, m: m, stops: r.stops.map(function (n) { return { name: n, ll: stopLL(n) }; }) }; });
    return Object.keys(out).map(function (k) { return out[k]; });
  };
  // The other matches on one day, folded in from Also on in NSW: a free day carries its own, other blocks carry their day's
  // The two flags in front of a match in Also on in NSW (28 Nov 2026), when both teams are known (a later round has none yet)
  function aoFlags(f) {
    var t = f.t ? f.t.split(' v ') : [], a = t.length === 2 && tp.flag(t[0]), b = a && tp.flag(t[1]);
    return a && b ? '<span class="v1-ao-fl" aria-hidden="true">' + a + b + '</span>' : '';
  }
  // One row: the match, where and when, and Add. B adds one line of suggestion and has no Add
  function aoRow(st, withDay) {
    var m = st.m, f = m.f, ko = isKo(f), id = 'm:' + m.key, where = (HOSTS[f.v] ? HOSTS[f.v].title.replace(/^Sydney – /, '') : f.v), line = '';
    ITEMS[id] = { id: id, kind: 'match', key: m.key, title: matchName(f), kindLabel: 'Match', day: f.d, place: VN(f.v) + ', ' + f.p };
    if (st.state === 'B') line = '<span class="v1-ao-r">' + GAP('Catch it on the big screen at ' + esc(st.fan.name) + ' before your match.') + '</span>';
    return '<li class="v1-ao-i' + (st.state === 'B' ? ' v1-ao-i--b' : '') + '"><span class="v1-ao-b"><span class="v1-ao-t">' + aoFlags(f) + '<button type="button" class="tp-link v1-ao-n" data-open="match:' + esc(m.key) + '" aria-haspopup="dialog">' + esc(matchName(f)) + '</button></span>' +
      '<span class="v1-ao-w">' + (withDay ? esc(dayLabel(m.day)) + ' · ' : '') + esc(where) + (ko ? ' · teams to be decided' : '') + (f.k ? ' · ' + esc(f.k) : '') + '</span>' + line + '</span>' +
      (st.state === 'B' ? '' : addBtn(id, matchName(f) + ', ' + f.d)) + '</li>';
  }
  /* State C: a match outside Sydney on a free day, offered as a full-day outing like a full-day idea. Add puts the day trip on the
     plan as a full-day idea for that day (so the day is full); the card opens the match, where the match itself can be added */
  function tripItem(st) {
    var m = st.m, f = m.f, d = m.day, city = CITY[cityOf(f.v)] || f.p;
    return { id: 'mt:' + m.key, kind: 'place', idea: 'day', title: 'Day trip to ' + city + ' for ' + matchName(f), kindLabel: 'Full day', dur: 'Full day', need: 'full', place: VN(f.v) + ', ' + f.p, day: dayLabel(d),
      slots: [{ d: d, b: 'am' }, { d: d, b: 'pm' }], when: dayLabel(d), area: cityOf(f.v) };
  }
  tp.tripC = function () {
    var t = trip() || {}, out = []; if (!tp.own() || !(t.from && t.to)) return out;
    for (var d = tp.isoDay(t.from); d <= tp.isoDay(t.to); d++) secondOn(d).forEach(function (st) { if (st.state === 'C') out.push(st); });
    return out;
  };
  function dayTripCard(st) {
    var m = st.m, f = m.f, d = m.day, dl = dayLabel(d), r = routeInfo(f), city = CITY[cityOf(f.v)] || f.p, key = 'mt:' + m.key;
    var title = 'Day trip to ' + city + ' for ' + matchName(f);
    var why = 'Fits ' + dl + ' · ' + (f.k ? 'Kick-off ' + f.k + ' · ' : '') + (r ? 'about ' + mins(r.mins) + ' by train from ' + r.from + ', each way' : 'Takes the whole day');
    ITEMS[key] = tripItem(st);
    return '<article class="tp-pc tp-idea v1-ao-trip" data-id="' + esc(key) + '"><button type="button" class="tp-pc-main" data-open="match:' + esc(m.key) + '" aria-haspopup="dialog">' +
      '<span class="ph-img tp-pc-img"' + imgKey(f.v) + ' aria-hidden="true"></span><span class="tp-pc-body"><span class="tp-pc-title">' + esc(title) + '</span>' +
      '<span class="tp-pc-type">Day trip · ' + esc(city) + '</span><span class="tp-pc-why">' + (r ? GAP(esc(why)) : esc(why)) + '</span></span></button>' +
      addBtn(key, title + ' on ' + dl) + '</article>';
  }
  // only: which states to list here (none under a match day's narrative, which shows B itself)
  function alsoRows(d, skip, only) {
    var sts = secondOn(d).filter(function (st) { return (!skip || skip.indexOf(st.m.key) < 0) && (!only || only.indexOf(st.state) > -1); });
    if (!sts.length) return '';
    var trips = sts.filter(function (st) { return st.state === 'C'; }), rest = sts.filter(function (st) { return st.state !== 'C'; });
    return (trips.length ? '<div class="tp-pcs v1-ao-trips">' + trips.map(dayTripCard).join('') + '</div>' : '') +
      (rest.length ? '<div class="v1-ao"><h6 class="v1-ao-h">' + 'Also on in NSW' + '</h6><ul class="v1-ao-l">' + rest.map(function (st) { return aoRow(st); }).join('') + '</ul></div>' : '');
  }
  function narOn() { return phone.classList.contains('v1-nar-on'); }
  /* The spare-time sentence and its first card are one idea (28 Nov 2026). A night or two away leads with the curated trip, when
     one fits the stretch; otherwise the first card is the first day trip (a stay of two nights or more) or half day idea, and the
     sentence names that card. So the sentence never names a place that has no card, nor a kind of idea its first card is not. */
  /* Longer trips not yet shown in an earlier stretch come first (3 Dec 2026), so a trip with several stretches of free days
     shows more of them, the way free-day ideas are never suggested twice; once every one has been shown they come round again */
  function freshFirst(list) { return list.filter(function (t) { return !LONGS[t.id]; }).concat(list.filter(function (t) { return LONGS[t.id]; })); }
  function spareWant(b, M) {
    if (b.kind !== 'free' || !M || !M.range) return null;
    var n = b.z - b.a + 1, nights = M.range.z - M.range.a;
    var longs = nights >= 3 && n >= 2 && !(nights > 5 && n >= 3) ? TRIPS.filter(function (t) { return t.kind === 'long' && t.nights <= 2 && starts(t, b).length && (t.bases.indexOf(b.base) > -1 || (b.between && t.on_the_way)); }) : [];
    longs = freshFirst(longs);
    if (longs.length) return { trip: longs[0] };
    return { kind: nights >= 2 ? 'day' : 'half' };
  }
  function freeBody(b, M) {
    var h = '', n = b.z - b.a + 1, want = narOn() ? spareWant(b, M) : null, led = false, leadH = '', stretch = [];
    b._lead = null; b._added = '';
    if (want && want.trip) { b._lead = want.trip; leadH = '<div class="tp-pcs v1-sp-lead">' + tripCard(want.trip, b) + '</div>'; led = true; }
    for (var d = b.a; d <= b.z; d++) {
      var dl = dayLabel(d), its = dayItems(d), dk = b.key + ':' + d;
      h += '<div class="tp-fday"><h5 class="tp-grp">' + esc(dl) + '</h5>' + (narOn() ? alsoRows(d) : '');
      if (dayFilled(d)) {
        FREEINFO.push({ d: d, label: dl, filled: true, count: 0, dk: dk, its: its, show: [], more: false, base: b.base });
        h += '<p class="tp-fday-done">Your day: ' + placeLinks(its, ' and ') + '. New ideas move on to your next free day.</p></div>';
        continue;
      }
      if (its.length) h += '<p class="tp-fday-so">So far: ' + placeLinks(its) + '. Room for one more.</p>';
      // Shared out so every free day left gets three to five while there are enough (More ideas shows the rest)
      var list = withWatch(ideasFor(d, b.base), d);
      // The first day's first card is the kind the sentence offers (when there is one of that kind), unless a trip already leads
      if (want && want.kind && !led) { led = true; var wi = list.filter(function (i) { return i.kind === want.kind; })[0]; if (wi) { list = list.filter(function (i) { return i !== wi; }); list.unshift(wi); } }
      var per = Math.max(3, Math.min(5, Math.floor(list.length / Math.max(1, FREE_LEFT)))), show = list.slice(0, moreBlk[dk] ? per + 4 : per);
      FREE_LEFT--;
      show.forEach(function (i) { SUGG[i.id] = true; if (!i.watch) stretch.push(i); });
      FREEINFO.push({ d: d, label: dl, filled: false, count: show.length, dk: dk, its: its, show: show, more: list.length > per, base: b.base });
      if (!show.length) h += '<p class="tp-empty">No new ideas for this day yet: everything has been suggested on another day. Free days can stay free.</p>';
      else h += '<div class="tp-pcs">' + show.map(function (i) { return ideaCard(i, d); }).join('') + '</div>';
      if (list.length > per) h += '<button type="button" class="tp-link tp-blk-more" data-more="' + esc(dk) + '" aria-expanded="' + !!moreBlk[dk] + '">' + (moreBlk[dk] ? 'Show fewer' : 'More ideas') + '</button>';
      h += '</div>';
    }
    // Three or more free days: the curated longer trips, as before
    var longs = n >= 3 ? TRIPS.filter(function (t) { return t.kind === 'long' && t !== b._lead && starts(t, b).length && (t.bases.indexOf(b.base) > -1 || (b.between && t.on_the_way)); }) : [];
    longs = freshFirst(longs).slice(0, 2); if (b._lead) LONGS[b._lead.id] = true; longs.forEach(function (t) { LONGS[t.id] = true; });
    if (longs.length) h += '<h5 class="tp-grp">Or make it a longer trip</h5><div class="tp-pcs">' + longs.map(function (t) { return tripCard(t, b); }).join('') + '</div>';
    if (!narOn()) return h;
    /* The narrative plan page (28 Nov 2026): a stretch of free days is one block, not a list a day. Under the spare-time sentence,
       one list of up to three ideas for the whole stretch (More ideas shows three more, in the block), the other NSW matches
       as compact rows, and a quiet See day by day for the per-day lists. Add puts an idea on the first day with nothing planned. */
    b._added = addedHtml(b);
    if (spDays[b.key]) return leadH + h + '<p class="v1-sp-foot"><button type="button" class="tp-link v1-sp-dbd" data-sp-days="' + esc(b.key) + '" aria-expanded="true">Hide day by day</button></p>';
    var target = spTarget(b), shown = 3 + 3 * (spMore[b.key] || 0), out = leadH;
    if (target === null) out += '<p class="tp-fday-done">Your free days are full. Remove something to see more ideas.</p>';
    else if (stretch.length) {
      var dl0 = dayLabel(target);
      out += '<div class="tp-pcs v1-sp-list">' + stretch.slice(0, shown).map(function (i) { return ideaCard(i, target).split('Fits ' + dl0).join('Fits your free days'); }).join('') + '</div>';
      // More ideas adds three at a time; once they are all showing the same button reads Show fewer and goes back to three (27 Nov 2026)
      if (stretch.length > shown) out += '<button type="button" class="tp-link tp-blk-more v1-sp-more" data-sp-more="' + esc(b.key) + '" aria-expanded="' + (shown > 3) + '">More ideas</button>';
      else if (stretch.length > 3) out += '<button type="button" class="tp-link tp-blk-more v1-sp-more" data-sp-more="' + esc(b.key) + '" data-sp-less aria-expanded="true">Show fewer</button>';
    } else out += '<p class="tp-empty">No new ideas for these days yet. Free days can stay free.</p>';
    return out + compactAlso(b); // no See day by day link (28 Nov 2026): the stretch is one block
  }
  var spMore = {}, spAll = {}, spDays = {}, spChange = {};
  // The first free day in the stretch with nothing planned; else the first that is not full; null when every day is full
  function spTarget(b) {
    var d, firstOpen = null;
    for (d = b.a; d <= b.z; d++) { if (dayFilled(d)) continue; if (!dayItems(d).length) return d; if (firstOpen === null) firstOpen = d; }
    return firstOpen;
  }
  // What is on the plan in this stretch: each with the day it is on and a Change day that lists the other days of the stretch
  function addedHtml(b) {
    var seen = {}, out = [], d;
    for (d = b.a; d <= b.z; d++) dayItems(d).forEach(function (it) { if (!seen[it.id]) { seen[it.id] = 1; out.push(it); } });
    if (!out.length) return '';
    return '<ul class="v1-sp-added">' + out.map(function (it) {
      var trip = !!it.nights, open = !!spChange[it.id];
      var when = trip ? 'Added: ' + esc(spanLabel(it.start, it.start + it.nights)) : 'Added to ' + esc(it.day);
      var chips = '';
      if (open) {
        chips = '<span class="v1-sp-chg" role="group" aria-label="Move ' + esc(it.title) + ' to">';
        for (d = b.a; d <= b.z; d++) chips += '<button type="button" class="v1-sp-to" data-sp-to="' + d + '" data-sp-id="' + esc(it.id) + '" aria-pressed="' + (dayLabel(d) === it.day) + '">' + esc(dayLabel(d)) + '</button>';
        chips += '</span>';
      }
      return '<li class="v1-sp-ad"><span class="ph-img v1-sp-adimg"' + imgKey(it.title) + ' aria-hidden="true"></span><span class="v1-sp-adb"><button type="button" class="tp-link v1-sp-adt" data-open="item:' + esc(it.id) + '" aria-haspopup="dialog">' + esc(it.title) + '</button>' +
        '<span class="v1-sp-adw"><span>' + when + '</span><span class="v1-sp-acts">' + (trip ? '' : '<button type="button" class="tp-link" data-sp-change="' + esc(it.id) + '" aria-expanded="' + open + '">Change day</button> \u00b7 ') +
        '<button type="button" class="tp-link" data-sp-remove="' + esc(it.id) + '">Remove<span class="visually-hidden">: ' + esc(it.title) + '</span></button></span></span>' + chips + '</span></li>';
    }).join('') + '</ul>';
  }
  // The other NSW matches in the stretch, compact: two, then Show all matches
  function compactAlso(b) {
    var sts = [], d;
    for (d = b.a; d <= b.z; d++) secondOn(d).forEach(function (st) { sts.push(st); });
    if (!sts.length) return '';
    var trips = sts.filter(function (st) { return st.state === 'C'; }), ms = sts.filter(function (st) { return st.state !== 'C'; });
    var all = !!spAll[b.key], shown = all ? ms : ms.slice(0, 2);
    return (trips.length ? '<div class="tp-pcs v1-ao-trips">' + trips.map(dayTripCard).join('') + '</div>' : '') + (ms.length ? '<div class="v1-ao v1-ao--c"><h6 class="v1-ao-h">' + 'Also on in NSW' + '</h6><ul class="v1-ao-l">' + shown.map(function (st) { return aoRow(st, true); }).join('') + '</ul>' +
      (ms.length > 2 ? '<button type="button" class="tp-link v1-sp-all" data-sp-all="' + esc(b.key) + '" aria-expanded="' + all + '">' + (all ? 'Show fewer matches' : 'Show all matches (' + ms.length + ')') + '</button>' : '') + '</div>' : '');
  }
  // Change day: an idea keeps its id and moves to another day of the stretch
  function moveSp(id, d) {
    var cur = addedItem(id); if (!cur) return;
    spChange[id] = false;
    if (cur.idea) { var nu = Object.assign({}, cur, { day: dayLabel(d) }); tp.removeItem(id); tp.addItem(nu); render(true, '[data-sp-change="' + CSS.escape(id) + '"]'); tp.say(cur.title + ' moved to ' + nu.day + '.'); }
    else { var nid = moveItem(id, d); var f = thirdList.querySelector('[data-sp-change="' + CSS.escape(nid) + '"]'); if (f) f.focus({ preventScroll: true }); }
  }
  // A free day with one (or two) of their matches on: where to watch in NSW, the same fair venues as Where to watch
  function watchBody(b) {
    return alsoLine(b.day) + '<p class="tp-blk-note">' + (b.ms.length > 1 ? manyLine(b.ms) + ', so venues showing ' + (b.ms.length > 2 ? 'all of them' : 'both') + ' come first. ' : '') + 'Here\u2019s where to watch in NSW.</p>' +
      '<div class="v1-wm-l">' + b.ms.map(matchLine).join('') + '</div>' + b.ms.map(fanOffer).join('') + venueRows(b.ms, evKey(b.ms), b.ms.map(function (m) { var o = fanOfferId(m); return o ? o.sp.name : ''; }));
  }
  function halfBody(b) {
    var wd = weekdayOf(b.day), f = { d: dayLabel(b.day) };
    var list = halfList(b, wd);
    // Half a day holds two things at most, as a free day does: once full it shows what is in it, and no more Add
    var full = dayFilled(b.day);
    if (full) list = list.filter(function (p) { return added('p:' + p.id + ':' + f.d); });
    var show = moreBlk[b.key] || full ? list : list.slice(0, 3);
    var h = alsoLine(b.day) + (full ? '<p class="tp-fday-done">Your half day: ' + placeLinks(dayItems(b.day), ' and ') + '. That’s plenty for ' + (b.first ? 'an arrival day' : 'a last day') + '; remove one to see other ideas.</p>'
      : '<p class="tp-blk-note">' + (b.first ? 'Arrival day' : 'Last day') + ': ' + esc(halfNote(b).charAt(0).toLowerCase() + halfNote(b).slice(1)) + '</p>') + '<div class="tp-pcs">';
    show.forEach(function (p) {
      var o = hoursOn(p, wd), id = 'p:' + p.id + ':' + f.d, why = ['Open ' + f.d + ', ' + clock(o.opens) + ' to ' + clock(o.closes), p.pricing.is_free ? 'free' : p.pricing.band, p.address.suburb, prodTT(p)].filter(Boolean).join(' · ');
      ITEMS[id] = { id: id, kind: 'product', title: p.title, kindLabel: PTYPE[p.type] || 'Product', place: p.address.suburb, day: f.d };
      MODAL[id] = { type: 'product', p: p, f: { d: f.d, v: CITY[b.base] }, o: o, why: why };
      h += productCard(p, why, id, f);
    });
    if (!full) watchIdeas(b.day).forEach(function (i) { h += watchCard(i, b.day); });
    h += '</div>';
    if (list.length > 3 && !full) h += '<button type="button" class="tp-link tp-blk-more" data-more="' + esc(b.key) + '" aria-expanded="' + !!moreBlk[b.key] + '">' + (moreBlk[b.key] ? 'Show fewer' : 'More places') + '</button>';
    return h;
  }
  function heading(b) {
    if (b.kind === 'match') { var m = b.ms.filter(hasTicket)[0] || b.ms[0], f = m.f; return { when: dayLabel(b.day) + ' · Match day', what: matchName(f) + ', ' + (f.k || TBC_L) + ', ' + VN(f.v) + (hasTicket(m) ? ' (your ticket)' : '') }; }
    if (b.kind === 'free') { var n = b.z - b.a + 1; return { when: n + (n === 1 ? ' free day' : ' free days') + ' · ' + spanLabel(b.a, b.z), what: b.between ? 'Between Newcastle and Sydney' : 'From ' + (basePlace() || CITY[b.base]) }; }
    if (b.kind === 'ko') return { when: dayLabel(b.day) + ' · Later round', what: koName(b.ms[0].f) + ' is on · ' + (b.ms[0].f.t || 'teams to be decided') };
    if (b.kind === 'watch') return { when: dayLabel(b.day) + ' \u00b7 Watch day', what: (b.ms.length > 1 ? manyLine(b.ms) : kickLine(b.ms[0])) + '. Here\u2019s where to watch' };
    if (b.kind === 'half') return { when: dayLabel(b.day) + ' · ' + (b.first ? 'Arrival day' : 'Last day'), what: 'Half a day, ' + halfWhere(b) };
    return { when: dayLabel(b.day) + ' · Away', what: matchName(b.m.f) + ' in ' + b.m.f.a };
  }
  /* A free day's ideas, opened from its + on the axis in the sheet stacked over the plan (16 Nov: they used to open
     inline under the axis). The same list the page shows for that day (the same ideas, Fits [day], More ideas and Add
     buttons), so adding here or on the page is one plan. When the day fills, it says so and offers the next free day,
     whose ideas the page has moved on to. Under the list, See all ideas for this day stands for the full page (not
     linked yet). What was added lands on the axis once the sheet closes. */
  var tlIdeas = document.getElementById('tp-tl-ideas'), tlIdeasDay = null, tlIdeasHold = null, tlIdeasHome = tlIdeas && tlIdeas.parentNode, tlIdeasNext = tlIdeas && tlIdeas.nextSibling, tlIdeasAdded = [];
  var tlIdeasOrder = {}; // the order each day's cards were shown in
  function freeInfo(d) { return FREEINFO.filter(function (x) { return x.d === d; })[0]; }
  function renderTlIdeas() {
    if (window.tpFreeApi) window.tpFreeApi.set(FREEINFO.filter(function (x) { return !x.half; }).map(function (x) { return { d: x.d, label: x.label, filled: x.filled, count: x.count }; }));
    if (!tlIdeas) return;
    var fd = tlIdeasDay !== null ? freeInfo(tlIdeasDay) : null;
    if (!fd) { tlIdeas.innerHTML = ''; tlIdeas.style.minHeight = ''; tlIdeasHold = null; return; }
    // While the same day stays open the list never gets shorter (a day that fills shrinks to one line), so the sheet
    // keeps its scroll
    if (tlIdeasHold === fd.d && tlIdeas.offsetHeight) tlIdeas.style.minHeight = Math.max(parseFloat(tlIdeas.style.minHeight) || 0, tlIdeas.offsetHeight) + 'px';
    else tlIdeas.style.minHeight = '';
    tlIdeasHold = fd.d;
    // Ideas added to this day stay in the list, first, marked Added (tap again to take one off); anything else on the
    // day (a place saved from the map, say) is named in one line
    var kept = IDEAS.filter(function (i) { return fd.its.some(function (x) { return x.id === 'i:' + i.id; }); });
    var other = fd.its.filter(function (x) { return !kept.some(function (i) { return x.id === 'i:' + i.id; }); });
    var line = fd.filled ? 'Your day is full' : fd.count + (fd.count === 1 ? ' idea' : ' ideas');
    var h = '<h2 class="cn-pp-title tp-tl-ideas-h" id="tp-pm-title" tabindex="-1">' + esc(fd.label) + '</h2><p class="tp-tl-ideas-sub" id="tp-tl-ideas-h">' + esc(fd.half || 'Free day') + ' · ' + esc(line) + '</p>';
    if (other.length) h += '<p class="tp-fday-so">Also on your plan that day: ' + placeLinks(other) + '.</p>';
    // Cards keep the order they were shown in, so adding one leaves it where it was (Back lands on the same place);
    // new ones go after
    var pool = kept.concat(fd.filled ? [] : fd.show), seenOrd = tlIdeasOrder[fd.d] || [];
    var cards = seenOrd.map(function (id) { return pool.filter(function (i) { return i.id === id; })[0]; }).filter(Boolean)
      .concat(pool.filter(function (i) { return seenOrd.indexOf(i.id) < 0; }));
    tlIdeasOrder[fd.d] = cards.map(function (i) { return i.id; }).concat(seenOrd.filter(function (id) { return !cards.some(function (i) { return i.id === id; }); }));
    if (cards.length) h += '<div class="tp-pcs">' + cards.map(function (i) { return ideaCard(i, fd.d, true); }).join('') + '</div>';
    if (fd.filled) {
      // Full: the list stays, with what is in the day marked Added, then the next free day
      var next = FREEINFO.filter(function (x) { return x.d > fd.d && !x.filled; })[0] || FREEINFO.filter(function (x) { return !x.filled; })[0];
      h += '<p class="tp-fday-done">Your day is full' + (kept.length ? '' : ': ' + esc(fd.its.map(function (x) { return x.title; }).join(' and '))) + '. New ideas move on to your next free day; take one off to see others here.</p>';
      if (next) h += '<button type="button" class="tp-go-btn tp-tl-ideas-next" data-tlideas-go="' + next.d + '">Next free day: ' + esc(next.label) + ' · ' + next.count + (next.count === 1 ? ' idea' : ' ideas') + '</button>';
    } else {
      if (!fd.show.length) h += '<p class="tp-empty">No new ideas for this day yet: everything has been suggested on another day. Free days can stay free.</p>';
      if (fd.more) h += '<button type="button" class="tp-link tp-blk-more" data-tlideas-more="' + esc(fd.dk) + '" aria-expanded="' + !!moreBlk[fd.dk] + '">' + (moreBlk[fd.dk] ? 'Show fewer' : 'More ideas') + '</button>';
    }
    h += '<div class="tp-pm-acts tp-tl-ideas-full"><span class="tp-pm-full" role="link" aria-disabled="true">See all ideas for this day</span><span class="tp-pm-soon">Not linked yet</span></div>';
    tlIdeas.innerHTML = h;
  }
  // The list is one element, lent to the sheet while it is open and put back after
  function tlIdeasReturn() {
    if (!tlIdeas || !tlIdeasHome || tlIdeas.parentNode === tlIdeasHome) return;
    tlIdeasHome.insertBefore(tlIdeas, tlIdeasNext && tlIdeasNext.parentNode === tlIdeasHome ? tlIdeasNext : null);
    tlIdeas.hidden = true; tlIdeas.style.minHeight = ''; tlIdeasHold = null;
  }
  phone.addEventListener('tp:freeideas', function (e) {
    tlIdeasDay = e.detail.day;
    // Next free day: the open sheet swaps to that day, from its top
    if (tlIdeasDay !== null && F.open && F.open.id.indexOf('ideas:') === 0) { F.open.id = 'ideas:' + tlIdeasDay; tlIdeas.style.minHeight = ''; tlIdeasHold = null; pmBody.scrollTop = 0; }
    renderTlIdeas();
  });
  if (tlIdeas) {
    tlIdeas.addEventListener('click', function (e) {
      // An idea's details, and the next free day, are levels of the sheet (drill down, with the back arrow)
      var op = e.target.closest('[data-idea-open]');
      if (op) { pmPush('idea:' + op.dataset.ideaOpen, op); return; }
      var g = e.target.closest('[data-tlideas-go]');
      if (g) { pmPush('ideas:' + g.dataset.tlideasGo, g); return; }
      var m = e.target.closest('[data-tlideas-more]');
      if (m) { var k = m.dataset.tlideasMore; moreBlk[k] = !moreBlk[k]; render(true, '#tp-tl-ideas [data-tlideas-more="' + CSS.escape(k) + '"]'); }
    });
  }
  /* ---------- The map view of Your days, in order (drawn by concepts-map.js) ----------
     The same days, ideas and Add buttons as the list, as steps: one per day once dates are set (a long plan merges runs
     of free days with nothing added). Each step has an anchor (home on free days, the stadium on match days), its pins
     (made-up coordinates, concepts-geo.js) and the card's HTML, built with the list's own card functions so the ITEMS
     behind every Add button are the same ones. Pins are numbered clockwise from north, never by rank, and a day's
     products come in a rotating order, so no business is favoured. */
  var LASTM = null, LASTBS = [], GEO = window.cnGeo || null;
  var AWAY_LL = /* catalogue:AWAY_LL */{"Brisbane":[-27.47,153.02],"Melbourne":[-37.81,144.96],"Adelaide":[-34.93,138.6],"Perth":[-31.95,115.86],"Townsville":[-19.26,146.82]}/* end catalogue */;
  function hash(str) { var n = 7; for (var i = 0; i < str.length; i++) n = (n * 31 + str.charCodeAt(i)) % 100003; return n; }
  function homeLL() { var n = basePlace(); return n && GEO && GEO.places[n] ? { ll: GEO.places[n], name: n, home: true } : null; }
  function stadiumLL(v) { return GEO && GEO.venues[v] ? { ll: GEO.venues[v], name: VN(v) } : null; }
  // Without a base: the stadium of the nearest match in time, in that city
  function nearStadium(d, city) {
    var best = null;
    (LASTM ? LASTM.nsw : []).forEach(function (m) { if (city && cityOf(m.f.v) !== city) return; if (!best || Math.abs(m.day - d) < Math.abs(best.day - d)) best = m; });
    if (best) return stadiumLL(best.f.v);
    return stadiumLL(city === 'newcastle' ? 'Newcastle Stadium' : 'Stadium Australia');
  }
  function stepsOf(bs) {
    var out = [];
    bs.forEach(function (b) {
      if (b.kind === 'free') for (var d = b.a; d <= b.z; d++) out.push({ kind: 'free', day: d, days: [d], b: b });
      else out.push({ kind: b.kind, day: b.day, days: [b.day], b: b });
    });
    // A long plan (more than 12 days): runs of free days with nothing added become one step (each day is a tab on its card)
    if (out.length > 12) {
      var merged = [];
      out.forEach(function (st) {
        var last = merged[merged.length - 1];
        var empty = st.kind === 'free' && !dayItems(st.day).length;
        if (empty && last && last.kind === 'free' && last.empty && last.days[last.days.length - 1] === st.day - 1) { last.days.push(st.day); return; }
        st.empty = empty; merged.push(st);
      });
      out = merged;
    }
    return out;
  }
  // Where something they added sits: an idea, a product, or a place saved from the map (each has its own coordinates)
  function addedLL(x) {
    if (x.ll) return x.ll; // a fan zone or pub saved from the home page map carries its point (3 Dec 2026)
    if (!GEO) return null;
    if (x.kind === 'poi') { var p = poiOf(x); return p ? p.ll : null; }
    if (x.kind === 'product') { var pid = (x.id || '').split(':')[1]; return GEO.products[pid] || null; }
    return GEO.ideas[(x.id || '').replace(/^i:/, '').replace(/@.*$/, '')] || null;
  }
  function pinsOf(list, anchor) {
    // Numbered clockwise from north around the day's anchor: geography decides the order, not a ranking
    var a = anchor && anchor.ll;
    list.forEach(function (p) { p.ang = a ? (Math.atan2(p.ll[1] - a[1], p.ll[0] - a[0]) * 180 / Math.PI + 360) % 360 : 0; });
    list.sort(function (x, y) { return x.ang - y.ang; });
    list.forEach(function (p, i) { p.n = i + 1; });
    return list;
  }
  function nearProducts(venue, wd, d, n) {
    return PRODUCTS.filter(function (p) { return p.distance_to_venue && p.distance_to_venue.venue_ref === venue && hoursOn(p, wd); })
      .sort(function (x, y) { return hash(x.id + ':' + d) - hash(y.id + ':' + d); }).slice(0, n);
  }
  function productPins(ps, f, m) {
    return ps.map(function (p) {
      var o = hoursOn(p, weekdayOf(m.day)), id = 'p:' + p.id + ':' + f.d, why = reason(p, o, { m: m });
      ITEMS[id] = { id: id, kind: 'product', title: p.title, kindLabel: PTYPE[p.type] || 'Product', place: p.address && p.address.suburb, day: f.d, matchName: matchName(f) };
      MODAL[id] = { type: 'product', p: p, f: f, o: o, why: why };
      return { key: id, title: p.title, kindLabel: PTYPE[p.type] || 'Product', ll: GEO && GEO.products[p.id], html: productCard(p, why, id, f) };
    }).filter(function (x) { return x.ll; });
  }
  function mapStep(st, sub) {
    var b = st.b, d = sub !== undefined ? sub : st.day, dl = dayLabel(d), home = homeLL(), r = { day: d, label: dl, kind: st.kind, pins: [], loops: [], home: home };
    if (st.kind === 'match') {
      var m = b.ms.filter(hasTicket)[0] || b.ms[0], f = m.f, sl = stadiumLL(f.v);
      r.anchor = sl; r.place = CITY[cityOf(f.v)]; r.kicker = dl + ' \u00b7 Match day';
      // Match day is the hero of the walk-through (16 Nov): the teams with their stripes, kick-off and venue lead the card
      r.title = matchName(f) + ', ' + (f.k ? f.k + ' kick-off' : 'kick-off to be confirmed') + ', ' + VN(f.v);
      r.hero = { teams: f.t ? f.t.split(' v ') : [], k: f.k, v: f.v, ticket: hasTicket(m) };
      if (b.ms.length > 1) r.note = 'Also that day: ' + b.ms.filter(function (x) { return x !== m; }).map(function (x) { return matchName(x.f); }).join(', ');
      r.lead = goOne(m) + fanNearHtml(m.f);
      r.pins = productPins(nearProducts(f.v, weekdayOf(d), d, 3), f, m);
      // The map frames where the day starts (where they are staying, else the city centre the route starts at) and the
      // stadium, with the way there and back between them
      r.start = home || startOf(f);
      if (r.start && sl) r.loops.push({ from: r.start.ll, to: sl.ll, match: true });
    } else if (st.kind === 'watch') {
      var city = baseCity() || 'sydney';
      r.anchor = home || nearStadium(d, city); r.place = home ? home.name : CITY[city];
      r.kicker = dl + ' \u00b7 Free day'; r.title = (b.ms.length > 1 ? manyLine(b.ms) : kickLine(b.ms[0])) + '. Where to watch';
      r.body = venueRows(b.ms, evKey(b.ms));
      r.pins = venuesFor(b.ms).map(function (c) { return { key: 'w:' + c.j + ':' + evKey(b.ms), open: 'w:' + c.j + ':' + evKey(b.ms), title: c.sp.name, kindLabel: SPOT_TYPE[c.sp.type] || 'Screening', ll: GEO && GEO.watch[c.j] }; }).filter(function (x) { return x.ll; });
    } else if (st.kind === 'ko') {
      var kf = b.ms[0].f;
      r.anchor = stadiumLL(kf.v) || home || nearStadium(d, cityOf(kf.v)); r.place = VN(kf.v);
      r.kicker = dl + ' \u00b7 Later round'; r.title = koName(kf) + ' is on \u00b7 ' + (kf.t || 'teams to be decided');
      r.body = koBody(b);
    } else if (st.kind === 'half') {
      var wd = weekdayOf(d), c2 = b.base, fx = { d: dl, v: CITY[c2] };
      r.anchor = home || nearStadium(d, c2); r.place = home ? home.name : CITY[c2];
      r.kicker = dl + ' \u00b7 ' + (b.first ? 'Arrival day' : 'Last day'); r.title = 'Half a day, ' + halfWhere(b);
      if (basePlace() && !halfNear(b)) r.note = halfNote(b);
      if (dayFilled(d)) r.note = 'Your half day is full.';
      r.pins = ideaPins(d);
    } else if (st.kind === 'away') {
      var am = b.m, ll = AWAY_LL[am.f.a];
      r.anchor = home || nearStadium(d, 'sydney'); r.place = am.f.a; r.away = ll ? { ll: ll, name: am.f.a } : null;
      r.kicker = dl + ' \u00b7 Away'; r.title = matchName(am.f) + ' in ' + am.f.a;
      r.body = '<p class="tp-blk-note">Off this map: you\u2019re in ' + esc(am.f.a) + ' for the match.</p>';
    } else {
      var fd = freeInfo(d), city3 = b.base;
      r.anchor = home || nearStadium(d, city3); r.place = home ? home.name : CITY[city3];
      r.kicker = dl + ' \u00b7 Free day' + (home ? ' \u00b7 from ' + home.name : '');
      r.title = st.days.length > 1 ? st.days.length + ' free days' : ''; // one free day: the heading already says so
      var its = fd ? fd.its : dayItems(d);
      if (fd && fd.filled) r.body = '<p class="tp-fday-done">Your day: ' + placeLinks(its, ' and ') + '. New ideas move on to your next free day.</p>';
      else if (fd) {
        if (its.length) r.note = 'So far: ' + its.map(function (x) { return x.title; }).join(', ') + '. Room for one more.';
        r.pins = ideaPins(d);
      }
      // What is already on that day: shown as done pins, with a loop for a day trip
      its.forEach(function (x) {
        var ll = addedLL(x);
        if (ll) r.pins.push({ key: null, open: 'item:' + x.id, title: x.title, kindLabel: 'Added', ll: ll, done: true, trip: x.idea === 'day' }); // a tap opens it, as on your plan
      });
      r.pins.forEach(function (p) { if (p.trip && r.anchor) r.loops.push({ from: r.anchor.ll, to: p.ll, done: !!p.done }); });
    }
    // Match, half and watch days: what else is on their plan that day (a place saved from the map), said and pinned
    if (st.kind !== 'free' && st.kind !== 'away') {
      var also = alsoItems(d);
      if (also.length) r.note = (r.note ? r.note + ' ' : '') + 'Also on your plan: ' + also.map(function (x) { return x.title; }).join(', ') + '.';
      also.forEach(function (x) { var ll = addedLL(x); if (ll) r.pins.push({ key: null, title: x.title, kindLabel: 'Added', ll: ll, done: true }); });
    }
    pinsOf(r.pins, r.anchor);
    if (!r.body) r.body = r.pins.filter(function (p) { return p.html; }).length ? '<div class="tp-pcs tp-map-pcs">' + r.pins.filter(function (p) { return p.html; }).map(function (p) { return p.html.replace('<article class="tp-pc', '<article data-pin="' + p.n + '" class="tp-pc'); }).join('') + '</div>' : '';
    return r;
  }
  tp.mapPlan = function () {
    if (!LASTM || !LASTM.range || !GEO) return null;
    return stepsOf(LASTBS);
  };
  tp.mapStep = mapStep;
  // The block a day sits in (a match day, a free stretch, an arrival or last day): the trip map's Go to this day (27 Nov 2026)
  tp.narBlockKey = function (d) { var b = LASTBS.filter(function (x) { return x.kind === 'free' ? d >= x.a && d <= x.z : x.day === d; })[0]; return b ? b.key : null; };
  // See as a list: the list opens at that day's block
  tp.listShowDay = function (d) {
    var b = LASTBS.filter(function (x) { return x.kind === 'free' ? d >= x.a && d <= x.z : x.day === d; })[0];
    if (!b) return;
    openSet[b.key] = true;
    render(true);
    // An away day has no heading to open: the line itself takes focus
    var head = thirdList.querySelector('[data-blk-toggle="' + b.key + '"]') || thirdList.querySelector('.tp-blk--away[data-blk="' + b.key + '"]');
    if (!head) return;
    var top = head.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 16 - (window.tpCapRoom ? window.tpCapRoom() : 0);
    body.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    head.focus({ preventScroll: true });
  };

  /* ---------- Ideas, fastest from the stay first (30 Nov 2026) ----------
     The board (below) and the plan's Suggest ideas read these. */
  function ilFastest(i, d) { var s = ttStay(ideaTarget(i), d); return s && typeof s.mins === 'number' ? s.mins : 1e9; }
  function ilSorted() {
    return IDEAS.map(function (i) { return { i: i, m: ilFastest(i) }; })
      .sort(function (a, b) { return a.m - b.m || a.i.title.localeCompare(b.i.title); }).map(function (x) { return x.i; });
  }
  /* ---------- Free time as blocks (30 Nov 2026) ----------
     Each day of the stay has a morning and an afternoon block. The arrival day has only the afternoon, the departure day only the
     morning. A match takes the blocks within three hours of its kick-off (morning 8am to noon, afternoon noon to 6pm), shown as the
     match. A half day idea is one block, a full day both blocks of one day, two days or more both blocks of two free days in a row.
     An idea goes on a day that already has an idea in the same area if it fits there, otherwise the first gap in date order that fits.
     Nothing is ever moved or tidied: removing an idea just frees its blocks. A block's use is read from each added idea's slots. */
  var AM = [480, 720], PM = [720, 1080], MATCH_PAD = 180, PRE_MIN = 180;
  // "morning, daytime and night"
  function listAnd(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  // The part of a day an event's hours ("6pm to 10pm") mostly fall in, by their middle: am Morning, pm Daytime, ev Night
  function evPart(t) {
    var m = /^(\d+)(?::(\d+))?(am|pm) to (\d+)(?::(\d+))?(am|pm)$/.exec(t || ''); if (!m) return '';
    var a = kickMins(m[1] + ':' + (m[2] || '00') + m[3]), z = kickMins(m[4] + ':' + (m[5] || '00') + m[6]), mid = (a + (z > a ? z : z + 1440)) / 2;
    return mid >= PM[1] ? 'ev' : mid >= AM[1] ? 'pm' : 'am';
  }
  function stayGrid(ex) {
    var M = model(); if (!M || !M.range) return null;
    var bs = blocks(M), a = M.range.a, z = M.range.z, rows = [], by = {}, nm = 0, rowOf = {}, awayM = {}, tvEv = {}, tvDay = {};
    bs.forEach(function (b) {
      // A later round they have not picked takes no time: it is something to watch, like a match of theirs they are not at (9 Dec 2026, from testing)
      if (b.kind === 'match') { by[b.day] = b.ms; nm += b.ms.length; } else if (b.kind === 'away') { by[b.day] = 'away'; awayM[b.day] = b.m; }
      // A match of theirs to watch that evening (12 Dec 2026): its Night stays free, but Night ideas are not suggested over it
      else if (b.kind === 'watch' && b.ms.some(function (m) { var k = kickMins(m.f && m.f.k); return k !== null && k - MATCH_PAD - PM[0] >= PRE_MIN; })) tvEv[b.day] = 1;
      /* A match of theirs to watch in the day (13 Dec 2026, asked for): the day stays free and full-day ideas are still offered
         on it, with a note that it will be tight (tightNote). The earliest such kick-off is the one named */
      if (b.kind === 'watch') b.ms.forEach(function (m) { var k = kickMins(m.f && m.f.k); if (k !== null && k - MATCH_PAD - PM[0] < PRE_MIN && (!tvDay[b.day] || k < kickMins(tvDay[b.day].f.k))) tvDay[b.day] = m; });
    });
    for (var d = a; d <= z; d++) {
      /* Three parts a day (12 Dec 2026, asked for): am Morning, pm Daytime (the afternoon) and ev Night. Arriving takes the
         first morning; heading home takes the last daytime and night */
      var r = { d: d, am: { s: 'free' }, pm: { s: 'free' }, ev: { s: 'free' } }, ms = by[d];
      if (a === z) r.am.s = r.pm.s = r.ev.s = 'off'; else { if (d === a) r.am.s = 'off'; if (d === z) r.pm.s = r.ev.s = 'off'; }
      if (ms === 'away') { r.am = { s: 'off', away: awayM[d] }; r.pm = { s: 'off', away: awayM[d] }; r.ev = { s: 'off', away: awayM[d] }; } // at their match interstate (9 Dec 2026)
      // A day they marked as away in its sheet (9 Dec 2026, v1-plan.js): nothing goes on it. A match that day still wins
      else if (!ms && tp.awayDay && tp.awayDay(d)) { r.am = { s: 'off', mine: true }; r.pm = { s: 'off', mine: true }; r.ev = { s: 'off', mine: true }; }
      /* A match day (3 Dec 2026, asked for after testing): the time before kick-off is one slot, Before the match, when there are
         at least PRE_MIN minutes from the morning's start to MATCH_PAD before kick-off; the rest of the day is the match's. A
         screening they added (watching a match at a fan zone, 30 Nov 2026) makes a match day the same way. The earliest kick-off
         counts; one with no time yet takes the whole day. */
      var on = [], scr = null;
      if (ms && ms !== 'away') ms.forEach(function (m) { on.push(kickMins(m.f && m.f.k)); });
      state.added.forEach(function (x) {
        if (x.id === ex || x.kind !== 'screening' || !x.kick || tp.dayOf(x.day) !== d) return;
        var k = kickMins(x.kick); if (k === null) return;
        on.push(k); if (!scr) scr = x;
      });
      if (on.length) {
        var k0 = on.indexOf(null) > -1 ? null : Math.min.apply(null, on), pre = k0 === null ? 0 : k0 - MATCH_PAD - AM[0];
        var mk = function () { var c = { s: 'match' }; if (ms && ms !== 'away') c.m = ms.slice(); else c.w = scr; return c; };
        /* An evening kick-off (10 Dec 2026, Mopo): when the afternoon still has PRE_MIN minutes before MATCH_PAD ahead of
           kick-off, the match is the day's Evening, a third part, and the morning and afternoon stay as they were. Before,
           the match took the whole afternoon, so on an arrival day an 8:15pm screening hid a free afternoon and its ideas.
           On the last day they head home after the match, so its afternoon is free too. */
        if (k0 !== null && k0 - MATCH_PAD - PM[0] >= PRE_MIN) {
          r.ev = mk();
          if (d === z && d !== a && r.pm.s === 'off' && !r.pm.away && !r.pm.mine) r.pm = { s: 'free' };
          rows.push(r); rowOf[d] = r; continue;
        }
        /* An afternoon kick-off fills Daytime, and Night stays free (12 Dec 2026, asked for). A kick-off with no time yet takes
           the whole day */
        if (r.am.s === 'free') r.am = pre >= PRE_MIN ? { s: 'free', pre: true } : mk();
        if (r.pm.s === 'free' || (d === z && d !== a)) r.pm = mk();   // the last day's match keeps its afternoon: they head home after it, not before (9 Dec 2026)
        if (k0 === null && r.ev.s === 'free') r.ev = mk();
      }
      if (tvEv[d] && r.ev.s === 'free') r.ev.tv = true;
      if (tvDay[d]) r.tvDay = tvDay[d];
      rows.push(r); rowOf[d] = r;
    }
    // The day before and the day after a match interstate are travel, not free time (9 Dec 2026, from the expert review: about
    // five hours each way). Only time that was free: a match, or arriving and heading home, stays as it is
    Object.keys(awayM).forEach(function (k) {
      [+k - 1, +k + 1].forEach(function (d) { var r = rowOf[d]; if (!r) return; ['am', 'pm', 'ev'].forEach(function (b) { if (r[b].s === 'free') r[b] = { s: 'off', travel: awayM[k] }; }); });
    });
    state.added.forEach(function (x) {
      if (x.id === ex) return;
      (x.slots || []).forEach(function (sl) { var r = rowOf[sl.d]; if (r && r[sl.b] && r[sl.b].s === 'free') r[sl.b] = { s: 'used', id: x.id, area: x.area || '', k: x.slots.indexOf(sl), pre: r[sl.b].pre }; });
    });
    /* An event on the plan (the board's Events, 17 Dec 2026) takes the part of its day its hours fall in, so the day is not
       still said to be empty or to have room for a full day (17 Dec 2026, Mopo spotted Jazz on the harbour with Nothing
       planned yet under it). It is drawn with the day's other things, not as a block (evt), and stays on its date */
    state.added.forEach(function (x) {
      if (x.id === ex || String(x.id).indexOf('e:') !== 0) return;
      var r = rowOf[tp.dayOf(x.day)], b = evPart(x.note); if (!r || !b) return;
      if (r[b].s === 'free') r[b] = { s: 'used', id: x.id, area: x.place || '', evt: true, pre: r[b].pre };
    });
    state.added.forEach(function (x) {   // ideas added before blocks existed (the plan sheet's): a half day takes a block, a day both
      if (x.id === ex || x.slots || x.opt || x.kind === 'match' || !(x.idea === 'half' || x.idea === 'day')) return;
      var r = rowOf[tp.dayOf(x.day)]; if (!r) return;
      ['am', 'pm'].some(function (b) { if (r[b].s === 'free') { r[b] = { s: 'used', id: x.id, area: '', pre: r[b].pre }; return x.idea === 'half'; } return false; });
    });
    /* A full-day idea is the whole day (3 Dec 2026, asked for after testing: a morning held a full-day idea and the afternoon
       still said Free, but nothing could go there). Wherever such an idea holds one half of a day, the other half, if free, is
       taken by it too: counted as used, offered to nothing, and shown as taken by that idea. */
    state.added.forEach(function (x) {
      if (x.id === ex || x.opt || !(x.slots || x.idea === 'day')) return;
      if ((x.need || itemNeed(x)) === 'half' && x.idea !== 'day') return;
      rows.forEach(function (r) {
        var A = r.am, P = r.pm;
        if (A.s === 'used' && A.id === x.id && P.s === 'free') r.pm = { s: 'used', id: x.id, area: x.area || '', taken: true };
        else if (P.s === 'used' && P.id === x.id && A.s === 'free') r.am = { s: 'used', id: x.id, area: x.area || '', taken: true, pre: A.pre };
      });
    });
    return { rows: rows, matches: nm, a: a, z: z };
  }
  /* Choosing the day yourself (30 Nov 2026): a day with room, or a busy day as an option. An option sits on the day beside what is
     there: it takes no block, so the strip, the summary and Your free time is full are not touched (the item has no slots). */
  function capFirst(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function busyNote(r) {
    var t = []; ['am', 'pm', 'ev'].forEach(function (b) { if (!r[b]) return; var c = r[b], x = c.s === 'used' ? addedItem(c.id) : null; var n = x ? x.title : c.s === 'match' ? 'The match' : ''; if (n && t.indexOf(n) < 0) t.push(n); });
    return t.length ? 'Already has ' + t.join(' and ') : 'No room left';
  }
  /* night: Choose a day offers Night as well (12 Dec 2026, asked for); the automatic suggestions put half-day ideas only in
     Morning and Daytime. A Night idea goes only in a Night, wherever it is placed (halfParts) */
  function ilChoices(i, g, n, night) {
    var need = ilNeed(i), free = [], opts = [], fd = {}; n = need === 'two' ? Math.max(2, n || 2) : 1;
    if (need === 'half') g.rows.forEach(function (r) { halfParts(i, night).forEach(function (b) { if (r[b].s === 'free' && (night || !r[b].tv)) { free.push({ d: r.d, slots: [{ d: r.d, b: b }], when: whenAt(r.d, r[b]), note: r[b].pre ? 'Free before kick-off' : roomLine(r) }); fd[r.d] = 1; } }); });
    else ilCands(need, g, n).forEach(function (c) { c.note = (need === 'two' ? capFirst(numWord(n)) + ' whole days free' : 'Whole day free') + (tightNote(i, c.d, n, g) ? ', but tight' : ''); free.push(c); fd[c.d] = 1; });
    g.rows.forEach(function (r) {
      if (fd[r.d] || (r.am.s === 'off' && r.pm.s === 'off')) return;
      if (need === 'two' && !g.rows.some(function (x) { return x.d === r.d + n - 1; })) return;
      opts.push({ d: r.d, opt: true, when: need === 'two' ? whenSpan(r.d, n) : whenDay(r.d), note: busyNote(r) });
    });
    return { free: free, opts: opts };
  }
  function sameChoice(a, b) { return !!a && !!b && a.d === b.d && !!a.opt === !!b.opt && (a.opt || a.ev || (a.slots && b.slots && a.slots[0].b === b.slots[0].b)); }
  function ilOptItem(i, c) { return { id: i.itemId || 'i:' + i.id, kind: 'place', ll: i.itemId ? i.ll : undefined, idea: i.kind, title: i.title, kindLabel: (i.dur || 'Idea') + ' · option', place: howLine(i), day: dayLabel(c.d), area: i.area, when: c.when + ' as an option', need: ilNeed(i), dur: i.dur, opt: true }; }
  function ilItemFor(i, c) {
    var item = c.opt ? ilOptItem(i, c) : ilItem(i, c);
    if (!i.saved) return item;
    var placed = Object.assign({}, i.saved, item, { kind: i.saved.kind, place: i.saved.place || i.area });
    delete placed.unplaced;
    delete placed.nofit;
    placed.fromShortlist = true;
    if (i.fixed) placed.fixed = i.fixed;
    return placed;
  }
  /* Choose a day, as a calendar (30 Nov 2026): the stay's days in weeks, each with its morning and afternoon block, so what is free,
     busy or taken by a match reads at a glance. Tap a day to select it (a half day on a day with both blocks free then asks which),
     and Add on this day adds it there; a busy day is added as an option. */
  var pickSel = null, WDN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], MONN = { Oct: 'October', Nov: 'November', Sep: 'September', Dec: 'December' };
  function dayParts(d) { var q = dayLabel(d).split(' '); return { wd: q[0], n: q[1], mon: q[2] }; }
  function pmPick(i) {
    var g = stayGrid(); if (!g) return '<p class="tp-empty">Set your days to choose.</p>';
    var need = ilNeed(i), by = {};
    if (!pickSel || pickSel.iid !== i.id) { var n0 = need === 'two' ? lenPick(i, g, slotDays(addedItem('i:' + i.id)).length || 2) : 1; pickSel = { iid: i.id, n: n0, c: ilFit(asLen(i, n0), g, n0) }; }
    var n = need === 'two' ? lenPick(i, g, pickSel.n) : 1, ch = ilChoices(asLen(i, n), g, n, true);
    ch.free.forEach(function (c) { (by[c.d] = by[c.d] || { free: [] }).free.push(c); });
    ch.opts.forEach(function (c) { (by[c.d] = by[c.d] || { free: [] }).opt = c; });
    var cur = pickSel.c && !pickSel.c.reason ? pickSel.c : null;
    var span = []; if (cur) for (var sd = 0; sd < n; sd++) span.push(cur.d + sd);
    var intro = need === 'two' ? (n > 1 ? 'It takes ' + numWord(n) + ' free days in a row.' : 'As a day trip it takes a whole free day, and a long one.') : need === 'full' ? 'It takes a whole free day.' : nightOnly(i) ? 'It fits any day with room for an evening.' : '';
    var h = '<h3 class="v1-pc-h" id="v1-pc-h">' + esc(i.title) + '</h3><p class="v1-pc-p">' + esc(durL(i.dur) || 'Half day') + '.' + (intro ? ' ' + intro : '') + '</p>';
    // How long a two-days-or-more idea runs: Day trip, 1 night or 2 nights (17 Dec 2026, replacing the stepper)
    h += lenHtml(i, g, n, 'pc');
    h += '<ul class="v1-pc-key" aria-hidden="true"><li><i class="v1-pc-sw is-free"></i>Free</li><li><i class="v1-pc-sw is-opt"></i>Busy: add as an option</li><li><i class="v1-pc-sw is-idea"></i>Ideas</li><li><i class="v1-pc-sw is-match"></i>Match</li></ul>';
    // The weekday row sits under each month's name, as on the page's calendars (30 Nov 2026: it sat above the first month)
    var wdRow = '<div class="v1-pc-wd" aria-hidden="true">' + WDN.map(function (w) { return '<span>' + w.slice(0, 2) + '</span>'; }).join('') + '</div>';
    var months = [], mm = null;
    g.rows.forEach(function (r) { var q = dayParts(r.d); if (!mm || mm.mon !== q.mon) { mm = { mon: q.mon, rows: [] }; months.push(mm); } mm.rows.push({ r: r, q: q }); });
    months.forEach(function (m) {
      h += '<p class="v1-pc-m">' + esc(MONN[m.mon] || m.mon) + '</p>' + wdRow + '<div class="v1-pc-g" role="group" aria-label="' + esc(MONN[m.mon] || m.mon) + '">';
      for (var k = 0; k < Math.max(0, WDN.indexOf(m.rows[0].q.wd)); k++) h += '<span></span>';
      m.rows.forEach(function (x) {
        var r = x.r, e = by[r.d], st = e && e.free.length ? 'free' : e && e.opt ? 'opt' : 'off', sel = span.indexOf(r.d) > -1;
        var say = x.q.wd + ' ' + x.q.n + ' ' + x.q.mon + ', ' + (st === 'free' ? e.free[0].note.toLowerCase() : st === 'opt' ? e.opt.note.toLowerCase() + ', add as an option' : (r.am.s === 'match' || r.pm.s === 'match' ? 'taken by the match' : 'not available'));
        h += '<button type="button" class="v1-pc-d is-' + st + (sel ? ' is-sel' : '') + '" data-pc-day="' + r.d + '" aria-pressed="' + sel + '" aria-label="' + esc(say) + '"' + (st === 'off' ? ' disabled' : '') + '><span class="v1-pc-n">' + esc(x.q.n) + '</span>' + glass(r) + '</button>';
      });
      h += '</div>';
    });
    h += '<div class="v1-pc-foot">';
    var tn = cur && !cur.opt ? tightNote(i, cur.d, n, g) : '';   // a day they watch a match in the daytime (13 Dec 2026)
    h += '<p class="v1-pc-sum" id="v1-pc-sum">' + (cur ? 'Goes on <b>' + esc(cur.when) + '</b>' + (cur.opt ? ' as an option' : '') : 'Tap a day') + (tn ? '<span class="v1-pc-tight">' + esc(tn) + '</span>' : '') + '</p><button type="button" class="v1-pc-ok" data-pc-ok' + (cur ? '' : ' disabled') + '>' + (n > 1 ? 'Add on these days' : 'Add on this day') + '</button></div>';
    return h;
  }
  function pmPickDraw(focusSel) {
    var i = F.open && IDEAS.filter(function (q) { return 'ideaday:' + q.id === F.open.id; })[0]; if (!i) return;
    var top = pmBody.scrollTop; pmBody.innerHTML = '<div class="plan-modal-body tp-pm-pick">' + pmPick(i) + '</div>'; pmBody.scrollTop = top;
    var f = focusSel && pmBody.querySelector(focusSel); if (f) f.focus({ preventScroll: true });
  }
  /* Move, as a calendar (11 Dec 2026, asked for: the row of day pills under Move it to was hard to choose from, and said
     nothing about the rest of the trip). Move on anything planned opens this: the trip's days in weeks, the days it can go on
     ready to tap, where it is now marked, the rest greyed. A day with a free morning and afternoon asks which; Move here moves
     it, the sheet goes back to where Move was pressed, and a toast says where it landed (check 11). Placeholder copy. */
  var moveSel = null;
  function moveChoices(it) {
    if (!it || it.fixed || it.kind === 'screening') return [];
    if (it.slots) {
      var g = stayGrid(it.id); if (!g) return [];
      var need = itemNeed(it), cur = it.slots.map(function (x) { return x.d + x.b; }).join(), out = [];
      /* One choice a day (12 Dec 2026, asked for): Move here puts it in the day's first free part, Night included, and the
         day's sheet opens so it can be dragged to another part there. No Morning or Daytime question here */
      /* Round 2 testing (14 Dec 2026): it keeps the part of the day it had where that part is free (a daytime walk landed in
         Morning), and an idea far from where they stay never goes on the night of a match day (a dinner 2.5 hours away could go
         on a Sydney match night) */
      var order = halfParts(it, true), b0 = it.slots[0] && it.slots[0].b, far = moveFar(it);
      if (b0 && order.indexOf(b0) > -1) order = [b0].concat(order.filter(function (b) { return b !== b0; }));
      if (need === 'half') g.rows.forEach(function (r) { order.some(function (b) { if (r[b].s !== 'free' || r.d === it.slots[0].d) return false; if (far && b === 'ev' && matchDay(r)) return false; out.push({ d: r.d, slots: [{ d: r.d, b: b }], when: whenAt(r.d, r[b]) }); return true; }); });
      else out = ilCands(need, g, slotDays(it).length);
      return out.filter(function (c) { return c.slots.map(function (x) { return x.d + x.b; }).join() !== cur; });
    }
    if (it.kind === 'trip') return tripMoves(it.id, true).map(function (m) { return { d: m.start, when: m.label }; });
    if ((it.kind !== 'product' && it.kind !== 'place' && it.kind !== 'poi') || it.unplaced) return [];
    var now = tp.dayOf(it.day), st = stay(), a = st ? Math.max(0, st.a) : 0, z = st ? Math.min(43, st.z) : 43, o = [];
    for (var d = a; d <= z; d++) if (d !== now && openOn(it, d)) o.push({ d: d, when: dayLabel(d) });
    return o;
  }
  // A match day: one of their matches is on it, at the ground or watched in NSW
  function matchDay(r) { return ['am', 'pm', 'ev'].some(function (b) { return r[b] && r[b].s === 'match'; }) || !!r.tvDay; }
  // How far an added idea is from where they stay, when over an hour: { label, stay }, else null. Placeholder threshold
  var FAR_MIN = 60;
  function moveFar(it) {
    var i = IDEAS.filter(function (q) { return 'i:' + q.id === it.id; })[0]; if (!i) return null;
    var s = TT.soonest(placesOf(), i.times ? i : window.cnGeo && window.cnGeo.ideas[i.id]);
    return s && s.mins > FAR_MIN ? s : null;
  }
  // The days it takes, from a start day: a two-day idea or a longer trip covers more than one
  function moveLen(it) { return it.slots ? slotDays(it).length : it.kind === 'trip' && it.nights ? it.nights + 1 : 1; }
  function moveNow(it) { var a = it.slots ? slotDays(it)[0] : it.kind === 'trip' ? it.start : tp.dayOf(it.day), n = moveLen(it), o = []; if (a === null || a === undefined) return o; for (var k = 0; k < n; k++) o.push(a + k); return o; }
  function pmMove(it) {
    var g = stayGrid(it.id); if (!g) return '<p class="tp-empty">Set your days to move it.</p>';
    var ch = moveChoices(it), by = {}, now = moveNow(it), n = moveLen(it), c = moveSel && moveSel.c, span = [];
    ch.forEach(function (x) { (by[x.d] = by[x.d] || []).push(x); });
    if (c) for (var k = 0; k < n; k++) span.push(c.d + k);
    var h = '<h3 class="v1-pc-h" id="v1-pc-h">' + esc(it.title) + '</h3><p class="v1-pc-p">On <b>' + esc(it.when || it.day) + '</b> now. ' +
      (ch.length ? (n > 1 ? 'Tap the first day it can start on.' : 'Tap a day it can go on.') : 'No other day has room for it. Remove it, or something else, to make space.') + '</p>';
    // A far idea and match nights: say why those days are greyed (round 2 testing, 14 Dec 2026). Placeholder copy
    var far = it.slots && itemNeed(it) === 'half' ? moveFar(it) : null, farDs = far ? g.rows.filter(function (r) { return matchDay(r) && r.ev.s === 'free'; }).map(function (r) { return r.d; }) : [];
    if (farDs.length) h += '<p class="v1-pc-p v1-pc-far">Not on a match day: it\u2019s ' + esc(far.label) + ' from ' + esc(far.stay) + ', too far to get back for the night.</p>';
    h += '<ul class="v1-pc-key" aria-hidden="true"><li><i class="v1-pc-sw is-free"></i>Room for it</li><li><i class="v1-pc-sw is-now"></i>Where it is now</li><li><i class="v1-pc-sw is-idea"></i>Ideas</li><li><i class="v1-pc-sw is-match"></i>Match</li></ul>';
    var wdRow = '<div class="v1-pc-wd" aria-hidden="true">' + WDN.map(function (w) { return '<span>' + w.slice(0, 2) + '</span>'; }).join('') + '</div>';
    var months = [], mm = null;
    g.rows.forEach(function (r) { var q = dayParts(r.d); if (!mm || mm.mon !== q.mon) { mm = { mon: q.mon, rows: [] }; months.push(mm); } mm.rows.push({ r: r, q: q }); });
    months.forEach(function (m) {
      h += '<p class="v1-pc-m">' + esc(MONN[m.mon] || m.mon) + '</p>' + wdRow + '<div class="v1-pc-g" role="group" aria-label="' + esc(MONN[m.mon] || m.mon) + '">';
      for (var k2 = 0; k2 < Math.max(0, WDN.indexOf(m.rows[0].q.wd)); k2++) h += '<span></span>';
      m.rows.forEach(function (x) {
        var r = x.r, e = by[r.d], isNow = now.indexOf(r.d) > -1, st = e ? 'free' : isNow ? 'now' : 'off', on = span.indexOf(r.d) > -1;
        var say = x.q.wd + ' ' + x.q.n + ' ' + x.q.mon + ', ' + (isNow ? 'where it is now' + (e ? ', and there is room' : '') : e ? 'room for it' : farDs.indexOf(r.d) > -1 ? 'too far on a match day' : r.am.s === 'match' || r.pm.s === 'match' || r.ev.s === 'match' ? 'taken by the match' : 'no room');
        h += '<button type="button" class="v1-pc-d is-' + st + (isNow && e ? ' is-now' : '') + (on ? ' is-sel' : '') + '" data-mv-day="' + r.d + '" aria-pressed="' + on + '" aria-label="' + esc(say) + '"' + (e ? '' : ' disabled') + '><span class="v1-pc-n">' + esc(x.q.n) + '</span>' + glass(r) + '</button>';
      });
      h += '</div>';
    });
    h += '<div class="v1-pc-foot">';
    h += '<p class="v1-pc-sum">' + (c ? 'Moves to <b>' + esc(c.when) + '</b>' : ch.length ? 'Tap a day' : 'Nowhere else to go yet') + '</p><button type="button" class="v1-pc-ok" data-mv-ok' + (c ? '' : ' disabled') + '>Move here</button></div>';
    return h;
  }
  function pmMoveDraw(focusSel) {
    var it = F.open && F.open.id.indexOf('move:') === 0 ? addedItem(F.open.id.slice(5)) : null; if (!it) return;
    var top = pmBody.scrollTop; pmBody.innerHTML = '<div class="plan-modal-body tp-pm-pick tp-pm-move">' + pmMove(it) + '</div>'; pmBody.scrollTop = top;
    var f = focusSel && pmBody.querySelector(focusSel); if (f) f.focus({ preventScroll: true });
  }
  /* An idea by its id: one of the ideas, or a place from the home page map's Ideas layer (window.cnDestinations, towns such as
     Katoomba), which can go in the shortlist since 17 Dec 2026 (Mopo: ideas from anywhere, maps included). A map place reads as an
     idea of its length: half a day, or a full day */
  var DEST_IDEAS = {};
  // Drop Goal reads state.added to paint its saved buttons. Keep that record as the
  // source of truth, and only store its position in the same queue as board ideas.
  function savedIdea(id) {
    var it = addedItem(id.slice(6));
    if (!it || !it.unplaced) return null;
    var party = (window.DG2Parties || []).find(function (p) { return 'kick:' + p.id === it.id; });
    var fixed = party ? party.match.d : it.fixed;
    var fixture = party && tp.allMatches().find(function (m) { return m.f.d === fixed && m.f.t === party.match.t; });
    var time = fixture && kickMins(fixture.f.k);
    var full = it.idea === 'day' || it.dur === 'Full day';
    return { id: id, itemId: it.id, saved: it, fixed: fixed,
      part: time == null ? '' : time >= 1080 ? 'ev' : time >= 720 ? 'pm' : 'am', title: it.title, place: true,
      area: party ? party.match.t : it.area || it.place || '', ll: stopLLOf(it),
      kind: full ? 'day' : 'half', dur: full ? 'Full day' : 'Half day',
      kindName: party ? 'Watch party' : it.kindLabel || 'Place', img: it.title };
  }
  function ideaOf(id) {
    if (id.startsWith('saved:')) return savedIdea(id);
    var i = IDEAS.filter(function (x) { return x.id === id; })[0]; if (i) return i;
    if (DEST_IDEAS[id]) return DEST_IDEAS[id];
    /* An event on more than one of their days (18 Dec 2026, Mopo: a once-only event goes on the plan, one on several dates goes on
       the shortlist): its shortlist id is its plan id ('e:<event>'), and it sorts onto one of its own dates only */
    if (/^e:/.test(id)) {
      var ev = ((window.cnBoard || {}).events || []).filter(function (x) { return x.id === id.slice(2); })[0]; if (!ev) return null;
      return (DEST_IDEAS[id] = { id: id, itemId: id, title: ev.name, area: ev.area, kind: 'half', dur: 'Half day', kindName: 'Event', place: true, ev: ev });
    }
    /* A place from an article or the map's fan zones and pubs (17 Dec 2026, Mopo: they go to the shortlist too): its shortlist id is its plan
       id ('ap:<article>/<place>', 'fs:<spot>'), and it sorts as half a day */
    if (/^(ap|fs|po):/.test(id)) {
      var mi = mapItem({ ap: 'art', fs: 'fs', po: 'poi' }[id.slice(0, 2)], id.slice(3)); if (!mi) return null;
      return (DEST_IDEAS[id] = { id: id, itemId: id, title: mi.title, area: mi.place, kind: 'half', dur: 'Half day', kindName: mi.kindLabel, img: mi.title, ll: mi.ll, place: true });
    }
    var d = (window.cnDestinations || []).filter(function (x) { return x.id === id; })[0]; if (!d) return null;
    var ll = window.cnGeo && window.cnGeo.ideas && window.cnGeo.ideas[id];
    return (DEST_IDEAS[id] = { id: d.id, title: d.title, area: d.place || d.title, kind: d.kind === 'half' ? 'half' : 'day', dur: d.kind === 'half' ? 'Half day' : 'Full day', city: d.city,
      img: d.img || d.title, ll: ll, dest: { summary: d.summary, travel: d.travel, getting: d.getting, place: d.place }, how: { mode: '', from: '', mins: null }, party: d.party, fromMap: true });
  }
  function ilNeed(i) { return i.dur === 'Two days or more' ? 'two' : i.dur === 'Full day' ? 'full' : 'half'; }
  /* A full-day idea (or one of two days or more) offered on a day they are watching one of their matches in the daytime
     (13 Dec 2026, asked for: offer it, but say so). The note names the match and its kick-off; '' when the days are clear.
     d is the first day; n the days it takes. Placeholder copy */
  function tightNote(i, d, n, g) {
    var need = ilNeed(i); if (need === 'half') return '';
    g = g || stayGrid(); if (!g) return '';
    n = need === 'two' ? Math.max(2, n || 2) : 1;
    var m = null; g.rows.forEach(function (r) { if (!m && r.tvDay && r.d >= d && r.d < d + n) m = r.tvDay; });
    return m ? 'It will be tight: ' + matchName(m.f) + ' is on at ' + m.f.k : '';
  }
  /* Night ideas (12 Dec 2026, asked for: a free Night had nothing to add). An idea, or an item added from one, that lasts a Night
     takes a half's room but only ever a day's Night; the other half-day ideas keep Morning and Daytime */
  function nightOnly(x) { return !!x && x.dur === 'Night'; }
  // How long an idea takes, as people read it (17 Dec 2026, day fullness): a Night idea is a quick one, in the evening
  function durL(x) { return x === 'Night' ? 'Quick, evenings only' : x; }
  function halfParts(x, night) { return nightOnly(x) ? ['ev'] : night ? ['am', 'pm', 'ev'] : ['am', 'pm']; }
  function gridFree(g) { var n = 0; g.rows.forEach(function (r) { if (r.am.s === 'free') n++; if (r.pm.s === 'free') n++; }); return n; }
  // The day with its date, as suggestions say it (30 Nov 2026): "Thu 14 Oct", and two days "Thu 14 and Fri 15 Oct"
  function whenDay(d) { return dayLabel(d); }
  /* Day fullness (17 Dec 2026, Mopo: Morning, Daytime and Night leave every screen; the engine keeps them underneath). Where an
     idea goes is said by its day alone, or "before kick-off" on a match day, the one time of day people need to know */
  function whenAt(d, c) { return whenDay(d) + (c && c.pre ? ', before kick-off' : ''); }
  function whenTwo(d) { var a = dayLabel(d).split(' '), b = dayLabel(d + 1).split(' '); return a[2] === b[2] ? a[0] + ' ' + a[1] + ' and ' + dayLabel(d + 1) : dayLabel(d) + ' and ' + dayLabel(d + 1); }
  // Two days or more can run longer (9 Dec 2026): "Sun 17 and Mon 18 Oct" for two, "Sun 17 to Tue 19 Oct" beyond
  function whenSpan(d, n) { return n > 2 ? spanLabel(d, d + n - 1) : whenTwo(d); }
  function numWord(n) { return ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n); }
  function slotDays(it) { var o = []; ((it && it.slots) || []).forEach(function (x) { if (o.indexOf(x.d) < 0) o.push(x.d); }); return o.sort(function (a, b) { return a - b; }); }
  // The longest run of whole free days in the stay: as long as a two-days-or-more idea can be made
  function longestRun(g) { var best = 0, run = 0; g.rows.forEach(function (r) { run = r.am.s === 'free' && r.pm.s === 'free' ? run + 1 : 0; if (run > best) best = run; }); return best; }
  /* How long a trip of two days or more runs (17 Dec 2026, Mopo: the stepper read as confusing, and there was no way to make it a
     day trip). One choice of Day trip, 1 night or 2 nights; 1 night is the default, as these places are 1.5 hours or more away.
     Day trip is offered only when the place is within DAYTRIP_MAX of where they stay (Byron Bay is not), and 2 nights only when
     three whole days in a row are free. Placeholder copy */
  var DAYTRIP_MAX = 180;
  function dayTripOk(i) {
    var m = ilFastest(i);
    if (m >= 1e9) { var t = i.times || {}; Object.keys(t).forEach(function (k) { Object.keys(t[k]).forEach(function (q) { if (typeof t[k][q] === 'number') m = Math.min(m, t[k][q]); }); }); }
    return m <= DAYTRIP_MAX;
  }
  function lenOpts(i, g) { if (ilNeed(i) !== 'two') return [1]; var o = dayTripOk(i) ? [1] : []; o.push(2); if (g && longestRun(g) >= 3) o.push(3); return o; }
  // What they chose, else 1 night, or a day trip when no two days in a row are free
  function lenPick(i, g, want) { var o = lenOpts(i, g); return o.indexOf(want) > -1 ? want : o[0] === 1 && g && longestRun(g) < 2 ? 1 : o.indexOf(2) > -1 ? 2 : o[0]; }
  function lenName(n) { return n === 1 ? 'Day trip' : (n - 1) + (n === 2 ? ' night' : ' nights'); }
  // The idea as the length chosen: a day trip is a full day everywhere it shows (plan, day fullness, Move)
  function asLen(i, n) { return n === 1 && ilNeed(i) === 'two' ? Object.assign({}, i, { dur: 'Full day', dayTrip: true }) : i; }
  function lenItem(i, n, c) { var ii = asLen(i, n), it = ilItemFor(ii, c); if (ii.dayTrip) it.kindLabel = 'Day trip' + (c.opt ? ' \u00b7 option' : ''); return it; }
  function lenHtml(i, g, n, k) {
    var o = lenOpts(i, g); if (o.length < 2) return '';
    return '<div class="v1-len" role="group" aria-label="How long">' + o.map(function (m) {
      return '<button type="button" class="v1-len-b" data-' + k + '-len="' + m + '" aria-pressed="' + (m === n) + '">' + lenName(m) + '</button>';
    }).join('') + '</div>';
  }
  // Every place a duration could go: one per day (the first free block for a half day), or per start day for two days or more
  function ilCands(need, g, n, ev) {
    n = Math.max(2, n || 2);
    var rows = g.rows, cand = [];
    function whole(r) { return !!r && r.am.s === 'free' && r.pm.s === 'free' && r.ev.s !== 'match'; }   // an evening match leaves no whole day
    rows.forEach(function (r, k) {
      if (need === 'half') { (ev ? ['ev'] : ['am', 'pm']).some(function (b) { if (r[b].s !== 'free' || r[b].tv) return false; cand.push({ d: r.d, slots: [{ d: r.d, b: b }], when: whenAt(r.d, r[b]) }); return true; }); }
      else if (need === 'full') { if (whole(r)) cand.push({ d: r.d, slots: [{ d: r.d, b: 'am' }, { d: r.d, b: 'pm' }], when: whenDay(r.d) }); }
      else { var sl = []; for (var q = 0; q < n; q++) { if (!whole(rows[k + q])) return; sl.push({ d: r.d + q, b: 'am' }, { d: r.d + q, b: 'pm' }); } cand.push({ d: r.d, slots: sl, when: whenSpan(r.d, n) }); }
    });
    return cand;
  }
  function ilReason(need, g, ev) { return ev ? 'Every night is taken' : gridFree(g) === 0 ? 'Your free time is full' : need === 'two' ? 'Needs two whole free days in a row' : need === 'full' ? 'Needs a whole free day' : 'Your free time is full'; }
  // { d, slots, when } where it goes, or { reason } when it cannot go on a day
  function ilFit(i, g, n) {
    var need = ilNeed(i), rows = g.rows, cand = ilCands(need, g, n, nightOnly(i));
    if (!cand.length) return { reason: ilReason(need, g, nightOnly(i)) };
    var same = {}; rows.forEach(function (r) { if (i.area && ((r.am.s === 'used' && r.am.area === i.area) || (r.pm.s === 'used' && r.pm.area === i.area))) same[r.d] = true; });
    return preferredDay(i, cand) || cand.filter(function (c) { return same[c.d]; })[0] || cand[0];
  }
  /* One ideas engine (30 Nov 2026). The page's Ideas for your free time and the Your plan sheet's Suggest ideas read the same
     placement. ilAssign shares the free blocks out across the ideas in the page's order, so the cards don't all suggest the same
     slot: a day picked in Choose a day first, then the first slot no earlier card has taken (a day with an idea in the same area
     preferred), and only when every slot is taken does a card share one (ilFit). ideasForDay(d) lists what fits a day's free
     blocks: the ideas suggested for that day, then others from where they stay (suggested on other days), then the other host city. */
  var ilAsg = null, ilAsgKey = '';
  function ilAssign(g) {
    var key = JSON.stringify([g.rows.map(function (r) { return [r.d, r.am.s, r.pm.s, r.am.area || '', r.pm.area || '']; }), state.added.map(function (x) { return x.id; }), (state.trip || {}).base || '', (state.trip || {}).base2 || '', (state.trip || {}).moves]); // the stay sets the order (travel times)
    if (ilAsg && key === ilAsgKey) return ilAsg;
    var claim = {}, out = {}, rows = g.rows;
    function taken(c) { return (c.slots || []).some(function (x) { return claim[x.d + x.b]; }); }
    function take(c) { (c.slots || []).forEach(function (x) { claim[x.d + x.b] = 1; }); }
    var order = IDEAS.slice().sort(function (a, b) { return ilFastest(a) - ilFastest(b) || a.title.localeCompare(b.title); });
    order.forEach(function (i) {
      if (added('i:' + i.id)) return;
      var c = null;
      var cand = ilAllCands(i, g);
      if (!cand.length) { out[i.id] = { reason: ilReason(ilNeed(i), g, nightOnly(i)) }; return; }
      var same = {}; rows.forEach(function (r) { if (i.area && ((r.am.s === 'used' && r.am.area === i.area) || (r.pm.s === 'used' && r.pm.area === i.area))) same[r.d] = true; });
      var open = cand.filter(function (x) { return !taken(x); });
      c = preferredDay(i, open) || open.filter(function (x) { return same[x.d]; })[0] || open[0] || ilFit(i, g);
      out[i.id] = c; take(c);
    });
    ilAsg = out; ilAsgKey = key;
    return out;
  }
  // Every free place an idea could go: each free morning or afternoon for a half day (not only a day's first), whole days otherwise
  function ilAllCands(i, g) { var n = ilNeed(i); return n === 'half' ? ilChoices(i, g).free : ilCands(n, g); }
  function ilFitFor(i, g) { var a = ilAssign(g)[i.id]; return a || ilFit(i, g); }
  function ideasForDay(d) {
    var g = IDEAS.length ? stayGrid() : null; if (!g || !g.rows.some(function (r) { return r.d === d; })) return [];
    var asg = ilAssign(g), base = cityOfPlace(dayStays(d)[0]) || baseCity() || 'sydney', out = [];
    IDEAS.forEach(function (i) {
      if (added('i:' + i.id)) return;
      var here = ilAllCands(i, g).filter(function (c) { return c.d === d; }); if (!here.length) return;
      var a = asg[i.id], mine = a && !a.reason && a.d === d && !a.opt;
      out.push({ i: i, c: mine ? a : here[0], rank: mine ? 0 : i.city === base ? 1 : 2, m: ilFastest(i, d) });
    });
    return out.sort(function (a, b) { return a.rank - b.rank || a.m - b.m || a.i.title.localeCompare(b.i.title); });
  }
  tp.ideasForDay = ideasForDay;
  function itemNeed(it) { return ilNeed({ dur: it.dur || it.kindLabel }); }
  function ilItem(i, c) { return { id: i.itemId || 'i:' + i.id, kind: 'place', ll: i.itemId ? i.ll : undefined, idea: i.kind, title: i.title, kindLabel: durL(i.dur) || (i.kind === 'half' ? 'Half-day idea' : 'Day trip'), place: howLine(i), day: dayLabel(c.d), slots: c.slots, area: i.area, when: c.when, need: ilNeed(i), dur: i.dur }; }
  // Keep selections locally. Only displaced activities compete for the remaining free time.
  var dateUpdate;
  function reflowDays(was) {
    dateUpdate = null;
    var st = stay(); if (!st) return;
    var changes = [], moved = 0, returned = 0, events = 0;
    if (was && was.moves && !trip().moves) changes.push('Your stay dates no longer fit and have been removed.');
    if (was && was.from && was.to) {
      var lost = tp.userMatchesAll().filter(function (m) {
        return (tp.goingTo(m) || added('m:' + m.key)) && m.day >= tp.isoDay(was.from) && m.day <= tp.isoDay(was.to) && (m.day < st.a || m.day > st.z);
      }).length;
      if (lost) changes.push(lost + (lost === 1 ? ' match falls' : ' matches fall') + ' outside your new dates.');
    }
    var displaced = state.added.filter(function (it) {
      if (it.unplaced || (!it.fromShortlist && !/^(i|ap|fs|po|e):/.test(it.id))) return false;
      if (!tp.inTrip(it)) return true;
      if (!it.slots || evOf(it)) return false;
      var g = stayGrid(it.id);
      return g && it.slots.some(function (x) {
        var r = g.rows[x.d - g.a];
        return !r || !r[x.b] || r[x.b].s !== 'free' || r[x.b].tv;
      });
    });
    state.added = state.added.filter(function (it) { return displaced.indexOf(it) < 0; });
    displaced.forEach(function (it) {
      if (it.fromShortlist) {
        it.unplaced = true;
        it.day = '';
        delete it.slots;
        delete it.when;
        state.added.push(it);
        returned++;
        return;
      }
      var id = it.id.replace(/^i:/, ''), idea = ideaOf(id), n = slotDays(it).length, g = stayGrid();
      if (!idea) { state.added.push(it); return; }
      var c = !idea.ev && g && ilFit(asLen(idea, n), g, n);
      if (c && !c.reason) {
        it.day = dayLabel(c.d); it.slots = c.slots; it.when = c.when; delete it.opt;
        it.kindLabel = (it.kindLabel || '').replace(/ · option$/, '');
        state.added.push(it); moved++;
      } else {
        if (ilLiked.indexOf(id) < 0) ilLiked.push(id);
        if (idea.ev) events++; else returned++;
      }
    });
    if (returned || events) ilSave();
    if (moved) changes.push(moved + (moved === 1 ? ' idea moved' : ' ideas moved') + ' to fit your dates.');
    if (returned) changes.push(returned + (returned === 1 ? ' idea returned' : ' ideas returned') + ' to your shortlist.');
    if (events) changes.push(events + (events === 1 ? ' event' : ' events') + ' outside your dates returned to your shortlist.');
    if (changes.length) dateUpdate = { trip: trip(), text: 'Your plan has been updated. ' + changes.join(' '), pile: returned || events };
  }
  tp.onDays(reflowDays);
  function ilLoad() { try { var a = JSON.parse(localStorage.getItem('tp-liked-v1') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; } }
  function ilSave() { try { localStorage.setItem('tp-liked-v1', JSON.stringify(ilLiked)); } catch (e) {} }
  function resetShortlist() {
    ilLiked = [];
    try { localStorage.removeItem('tp-liked-v1'); } catch (e) {}
  }
  var ilLiked = ilLoad(), ilMoving = false;
  if (/[?&]reset\b/.test(location.search)) resetShortlist();
  // An idea that has gone on a day leaves the shortlist (the board and the plan's shortlist row both read it)
  function ilPrune() {
    var keep = ilLiked.filter(function (id) {
      var i = ideaOf(id);
      return i && (i.saved || !added(i.itemId || 'i:' + id));
    });
    if (window.phase2Deal) state.added.forEach(function (it) {
      var key = 'saved:' + it.id;
      if (it.unplaced && !keep.includes(key)) keep.push(key);
    });
    if (keep.length !== ilLiked.length || keep.some(function (id, n) { return id !== ilLiked[n]; })) { ilLiked = keep; ilSave(); }
  }
  /* ---------- The board (17 Dec 2026) ----------
     The 3rd half tab, once the questions are answered: a board of ideas with no dates (Mopo, 17 Dec 2026). Moods along the top
     (All first, 18 Dec 2026), a grid of pictures, and a square + on each. + puts an idea in the shortlist, shown at the top of the open plan, where it is
     sorted into a day; nothing lands on a day from here. Events have a date, so + puts an event straight on its first day inside
     the stay. Moods, Must see and events are sample data (v1-board-sample.js), pink with Annotations on. */
  var BO = window.cnBoard || { moods: ['All'], mustSee: [], mood: {}, events: [] }, boMood = BO.moods[0], BO_H = [150, 112, 132, 100, 142, 120];
  function boIdeas() {
    var all = ilSorted();
    if (boMood === 'All') return all;
    if (boMood === 'Must see') return all.filter(function (i) { return BO.mustSee.indexOf(i.id) > -1; });
    var ids = BO.mood[boMood] || [];
    return all.filter(function (i) { return ids.indexOf(i.id) > -1; });
  }
  // The days of the stay an event is on: a date range, or weekdays through the tournament
  /* An event's dates, from the contract's availability block (18 Dec 2026, Mopo: every date pattern ATDW gives). Sessions,
     where it has them, are its dates; otherwise every day from event_dates.start to .end that its recurrence allows
     (FREQ=DAILY, or FREQ=WEEKLY;BYDAY=WE,SA). Days are the planner's numbers (0 is Fri 1 Oct) */
  var BYDAY = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
  function evAll(e) {
    if (e.sessions && e.sessions.length) return e.sessions.map(function (x) { return tp.isoDay(x.datetime.slice(0, 10)); }).filter(function (d, i, a) { return a.indexOf(d) === i; }).sort(function (x, y) { return x - y; });
    var by = /BYDAY=([A-Z,]+)/.exec(e.recurrence || ''), wds = by ? by[1].split(',').map(function (k) { return BYDAY[k]; }) : null, out = [];
    for (var d = tp.isoDay(e.event_dates.start), z = tp.isoDay(e.event_dates.end); d <= z; d++) if (!wds || wds.indexOf(new Date(isoOf(d) + 'T00:00:00Z').getUTCDay()) > -1) out.push(d);
    return out;
  }
  // The dates it is on inside their stay
  function evDays(e) {
    var st = stay(); if (!st) return [];
    return evAll(e).filter(function (d) { return d >= st.a && d <= st.z; });
  }
  function evOf(it) { var m = /^e:(.+)$/.exec(it && it.id || ''); return m ? BO.events.filter(function (e) { return e.id === m[1]; })[0] || null : null; }
  // An event on one day of their stay stays on it: no Change day (18 Dec 2026, Mopo). One on more can move, to its other dates only
  tp.evFixed = function (it) { if (it.fixed) return true; var e = evOf(it); return !!e && evDays(e).length < 2; };
  var WDS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  function evWhen(e) {
    var all = evAll(e), md = function (d) { var x = new Date(isoOf(d) + 'T00:00:00Z'); return x.getUTCDate() + ' ' + (x.getUTCMonth() === 9 ? 'Oct' : 'Nov'); };
    if (e.sessions && e.sessions.length) return listAnd(all.map(dayLabel)).replace(/ (Oct|Nov)(?=,| and)/g, '');   // Sun 10, Sun 17 and Tue 19 Oct
    var by = /BYDAY=([A-Z,]+)/.exec(e.recurrence || '');
    if (by) {
      var ks = by[1].split(','), days = ks.join() === 'SA,SU' ? 'Weekends' : ks.length > 2 ? WDS[BYDAY[ks[0]]] + ' to ' + WDS[BYDAY[ks[ks.length - 1]]] : listAnd(ks.map(function (k) { return WDS[BYDAY[k]]; }));
      // Through the whole tournament it needs no dates; a shorter season says them
      var whole = e.event_dates.start <= '2027-10-01' && e.event_dates.end >= '2027-11-13';
      return whole ? days : days + ', ' + md(tp.isoDay(e.event_dates.start)) + ' to ' + md(tp.isoDay(e.event_dates.end));
    }
    var a = all[0], z = all[all.length - 1];
    return a === z ? dayLabel(a) : dayLabel(a) + ' to ' + dayLabel(z);
  }
  function evItem(e, d) { return { id: 'e:' + e.id, kind: 'place', title: e.name, kindLabel: 'Event', place: e.area, note: e.times, day: dayLabel(d) }; }
  // bk: a tap saves to the shortlist, so it shows the bookmark (outline, then filled yellow once saved; 18 Dec 2026, Mopo); else + and a tick
  function boPlus(id, on, label, extra, bk) {
    return '<button type="button" class="v1-bo-plus' + (bk ? ' is-bk' : '') + '" ' + extra + ' aria-pressed="' + on + '"><span aria-hidden="true">' + (bk ? (on ? window.tpIcons.saved : window.tpIcons.save) : on ? '\u2713' : '+') + '</span><span class="visually-hidden">' + esc(label) + '</span></button>';
  }
  function boCard(i, n) {
    var inPile = ilLiked.indexOf(i.id) > -1, onDay = added('i:' + i.id), tt = ideaTT(i), where = i.area && i.area !== 'City' ? i.area : '';
    // Its details open with Add to your shortlist (ideaDetail, pile); one already on a day opens at that day, with Added
    var g = stayGrid(), it = addedItem('i:' + i.id), d = it ? tp.dayOf(it.day) : g ? g.a : 0, key = 'i:' + i.id + '@' + d;
    var meta = [durL(i.dur), where || tt].filter(Boolean).join(' \u00b7 ');
    var plus = onDay ? '<span class="v1-bo-plus is-in" aria-hidden="true">\u2713</span><span class="visually-hidden">' + esc(i.title) + ' is in your plan</span>'
      : boPlus(i.id, inPile, inPile ? 'Take ' + i.title + ' off your shortlist' : 'Add ' + i.title + ' to your shortlist', 'data-bo-plus="' + esc(i.id) + '"', true);
    return '<li class="v1-bo-c" data-bo="' + esc(i.id) + '"><button type="button" class="v1-bo-main" data-open="idea:' + esc(key) + '" aria-haspopup="dialog">' +
      '<span class="ph-img v1-bo-img"' + imgKey(i.img || i.title) + ' style="--h:' + BO_H[n % BO_H.length] + 'px" aria-hidden="true"></span>' +
      '<span class="v1-bo-n">' + esc(i.title) + '</span><span class="v1-bo-m">' + esc(meta) + '</span></button>' + plus + '</li>';
  }
  function boEvent(e) {
    var ds = evDays(e), id = 'e:' + e.id, on = added(id), it = on ? state.added.filter(function (x) { return x.id === id; })[0] : null, pil = !on && ilLiked.indexOf(id) > -1;
    var d0 = it ? tp.dayOf(it.day) : ds[0], dt = new Date(isoOf(d0 === undefined || d0 < 0 ? 0 : d0) + 'T00:00:00Z');
    /* Its dates and times always show, added or not (18 Dec 2026, Mopo: once added, the line became "On Sun 10 Oct" and lost the
       other dates and the times). An event on more than one date says which one is in the plan, under them; the tick says the rest */
    var when = (ds.length || on ? GAP(esc(evWhen(e) + ' \u00b7 ' + e.times)) : 'Not on during your days') +
      (on && evAll(e).length > 1 ? '<span class="v1-bo-on">On your plan, ' + esc(it.day) + '</span>' : pil ? '<span class="v1-bo-on">On your shortlist</span>' : '');
    /* + on an event (18 Dec 2026, Mopo): one date in their days puts it straight on that day; more than one puts it on the shortlist,
       where it is sorted onto one of its dates */
    var plus = !ds.length && !on ? '' : boPlus(e.id, on || pil, on ? 'Take ' + e.name + ' off ' + it.day : pil ? 'Take ' + e.name + ' off your shortlist' : ds.length > 1 ? 'Add ' + e.name + ' to your shortlist' : 'Add ' + e.name + ' to ' + dayLabel(ds[0]), 'data-bo-ev="' + esc(e.id) + '"', !on && (pil || ds.length > 1));
    /* The tile (18 Dec 2026, Mopo): one date in their days says it; more than one says how many ("On 3 dates"), as the dates line
       beside it spells them out. Once one of those is on the plan, the tile turns black and shows that day */
    var dayTile = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getUTCDay()] + '<b>' + dt.getUTCDate() + '</b>' + (dt.getUTCMonth() === 9 ? 'Oct' : 'Nov');
    var many = ds.length > 1, tile = !ds.length && !on ? '<b>\u2013</b>' : on || !many ? dayTile : 'On<b>' + ds.length + '</b>dates';
    return '<li class="v1-bo-e' + (ds.length || on ? '' : ' is-off') + '"><span class="v1-bo-ed' + (on && many ? ' is-plan' : '') + '" aria-hidden="true">' + tile + '</span>' +
      '<span class="ph-img v1-bo-eimg" data-img="' + esc(e.img) + '" aria-hidden="true"></span>' +
      '<span class="v1-bo-et"><span class="v1-bo-n">' + esc(e.name) + '</span><span class="v1-bo-m">' + when + '</span><span class="v1-bo-b">' + GAP(esc(e.blurb)) + '</span></span>' + plus + '</li>';
  }
  function boInner() {
    ilPrune();
    var h = '<h3 class="v1-bo-h" id="v1-bo-h" tabindex="-1">Ideas for your 3rd half</h3>' +
      '<p class="v1-bo-sub">Tap the bookmark to save an idea to your shortlist. Sort it into your days in Your plan.</p>' +
      '<div class="v1-bo-chips" role="group" aria-label="Moods">' + BO.moods.map(function (m) {
        var g = m === 'Must see' || m === 'Events';
        return '<button type="button" class="tp-chip v1-bo-chip" data-bo-mood="' + esc(m) + '" aria-pressed="' + (m === boMood) + '">' + (g ? GAP(esc(m)) : esc(m)) + '</button>';
      }).join('') + '</div>';
    if (boMood === 'Events') {
      var evs = BO.events.slice().sort(function (a, b) { var x = evDays(a), y = evDays(b); return (x.length ? x[0] : 1e3) - (y.length ? y[0] : 1e3) || a.name.localeCompare(b.name); });
      h += '<p class="v1-bo-note">An event on one of your days goes straight on it. One on several goes on your shortlist, to pick the day.</p><ul class="v1-bo-evs">' + evs.map(boEvent).join('') + '</ul>';
    } else {
      var list = boIdeas();
      h += list.length ? '<ul class="v1-bo-grid">' + list.map(boCard).join('') + '</ul>' : '<p class="tp-empty">Nothing here yet.</p>';
    }
    return h + '<p class="visually-hidden" role="status" id="v1-bo-live"></p>';
  }
  function boardHtml() { return IDEAS.length && stay() ? '<section class="v1-bo" id="v1-board" aria-labelledby="v1-bo-h">' + boInner() + '</section>' : ''; }
  // A mood or a + redraws the board alone, so the page above keeps its place
  /* The moods stick under the header bar (18 Dec 2026, Mopo asked; CSS v1-board.css), so another mood is a tap away deep in the
     grid. A mood picked while they are stuck starts its ideas from the top, just under the moods, which stay where they are; the
     row keeps its sideways scroll when the board redraws */
  function boStuck(sec) {
    var c = sec.querySelector('.v1-bo-chips'), body = sec.closest('.tp-body');
    if (!c || !body) return null;
    var top = parseFloat(getComputedStyle(c).top) || 0, r = c.getBoundingClientRect(), b = body.getBoundingClientRect();
    return { c: c, body: body, stuck: r.top - b.top <= top + 1 && body.scrollTop > 0 };
  }
  // Stuck, the row gets a faint rule along its foot, so the ideas read as scrolling under it
  function boStuckMark(st) { if (st) st.c.classList.toggle('is-stuck', st.stuck); }
  var boRaf = 0;
  document.addEventListener('scroll', function (e) {
    if (boRaf || !e.target.classList || !e.target.classList.contains('tp-body')) return;
    boRaf = requestAnimationFrame(function () { boRaf = 0; var sec = document.getElementById('v1-board'); if (sec) boStuckMark(boStuck(sec)); });
  }, { capture: true, passive: true });
  function boRedraw(focusSel, say) {
    var sec = document.getElementById('v1-board'); if (!sec) return;
    var was = boStuck(sec), sx = was ? was.c.scrollLeft : 0, onMood = /data-bo-mood/.test(focusSel || '');
    sec.innerHTML = boInner();
    var now = boStuck(sec);
    if (now) {
      now.c.scrollLeft = sx;
      // Where the moods sit in the page when not stuck: just under the line above them
      if (onMood && was.stuck) {
        var sub = sec.querySelector('.v1-bo-sub'), gap = parseFloat(getComputedStyle(now.c).marginTop) || 0;
        var natural = sub.getBoundingClientRect().bottom - now.body.getBoundingClientRect().top + now.body.scrollTop + gap;
        // Going back up brings the header bar back (frame.html), so leave room for all of it
        var cap = document.querySelector('#tp-phone .tp-cap-wrap'), to = Math.max(0, natural - (cap ? cap.offsetHeight : 0));
        if (to < now.body.scrollTop - 1) now.body.scrollTop = to;
      }
      boStuckMark(now);
    }
    var f = focusSel && sec.querySelector(focusSel); if (f) f.focus({ preventScroll: true });
    var live = sec.querySelector('#v1-bo-live'); if (live && say) live.textContent = say;
  }
  // Open your plan, from the + toast: the plan opens with the shortlist row at its top and focus on Sort now
  function boOpenPile() { tp.openTimeline(); setTimeout(function () { var w = document.querySelector('#v1-bd .v1-pile-go'); if (w) { w.scrollIntoView({ block: 'center' }); w.focus({ preventScroll: true }); } }, 450); }
  /* The collapsed Your plan card, once dates are set (30 Nov 2026): the strip is one segment per block of the stay (filled when used,
     the match marked), the line says how much free time is planned, and each add swaps the line for "Added to Sun morning" for a
     moment. Only the text and the segments change; the card keeps its height. Before dates, the tournament strip stays. */
  var sbSet = null, sbTl = null, sbLast = '', sbPrevCls = [], sbNewIdx = [], sbFx = null, sbFxT = 0;
  /* The plan bar's one line (9 Dec 2026, from testing: "0 of 7½ free days planned · 1 match" did not add up). Two counts a
     person can check against what they did: every match they're going to, wherever it is played, and everything else they
     have put on the plan. The strip under it shows the free time. */
  /* 14 Dec 2026 (round 2 testing): the matches, then how many of the days have something on them, which the squares under it show
     ("1 match · 4 of 9 days planned"; placeholder copy) */
  function dayState(r) {
    var ps = [r.am.s, r.pm.s, r.ev.s];
    if (ps.indexOf('match') > -1) return 'match';
    if (ps.indexOf('used') > -1) return 'used';
    return ps.every(function (x) { return x === 'off'; }) ? 'off' : 'free';
  }
  /* Day fullness (17 Dec 2026, Mopo: a day fills up like a glass). How much of a day's time is taken, by the match and by
     ideas, out of the time they have that day: a morning and a daytime count two fifths each and a night one fifth, and time
     they're travelling or away doesn't count. The plan bar's boxes fill by it and the plan's percentage adds it up */
  var FW = { am: 0.4, pm: 0.4, ev: 0.2 };
  // A match takes two fifths of its day, getting there and back included, whichever part it kicks off in; ideas fill the rest
  // in proportion to the free time it leaves. m and u are shares of the day (0 to 1); cap is how much of the day they have
  var MATCH_SHARE = 0.4;
  function dayFill(r) {
    var cap = 0, free = 0, used = 0, match = false;
    ['am', 'pm', 'ev'].forEach(function (b) { var st = r[b].s; if (st === 'off') return; cap += FW[b]; if (st === 'match') match = true; else { free += FW[b]; if (st === 'used') used += FW[b]; } });
    var m = match ? MATCH_SHARE : 0, u = free ? used / free * (1 - m) : 0;
    return { cap: cap, m: m, u: u };
  }
  /* How much room a day has left, in idea sizes (17 Dec 2026): a full day, half a day or more, half a day, something quick */
  function roomLine(r) {
    var w = 0; ['am', 'pm', 'ev'].forEach(function (b) { if (r[b].s === 'free') w += FW[b]; });
    var whole = r.am.s === 'free' && r.pm.s === 'free' && r.ev.s !== 'match';
    return whole && w > 0.99 ? 'Room for a full day' : w > 0.79 ? 'Room for half a day or more' : w > 0.39 ? 'Room for half a day' : w > 0.01 ? 'Room for something quick' : 'Full';
  }
  // A day's glass, as the plan bar's box draws it: the match in black, ideas in orange, the room left empty
  function glassVars(r) { var f = dayFill(r), pc = function (x) { return Math.round(x * 100); }; return '--m:' + pc(f.m) + '%;--u:' + pc(f.m + f.u) + '%'; }
  function glass(r) { return '<span class="v1-pc-b v1-gl is-' + dayState(r) + '" style="' + glassVars(r) + '" aria-hidden="true"></span>'; }
  tp.dayRoom = function (d) { var g = IDEAS.length ? stayGrid() : null, r = g && g.rows.filter(function (x) { return x.d === d; })[0]; return r ? { line: roomLine(r), style: glassVars(r), st: dayState(r) } : null; };
  function planPct(g) {
    var cap = 0, got = 0; g.rows.forEach(function (r) { var f = dayFill(r); cap += f.cap; got += (f.m + f.u) * f.cap; });
    return cap ? Math.round(got / cap * 100) : 0;
  }
  tp.dayFill = function (d) { var g = IDEAS.length ? stayGrid() : null, r = g && g.rows.filter(function (x) { return x.d === d; })[0]; return r ? dayFill(r) : null; };
  function sbSummary(g) {
    var going = tp.userMatches().filter(function (m) { return !m.f.a || hasTicket(m); }).length;
    return (going ? going + (going === 1 ? ' match' : ' matches') : 'No matches') + ' \u00b7 Your plan is ' + planPct(g) + '% full';
  }
  tp.stayBar = function (tl, setValue, swap) {
    sbTl = tl; sbSet = setValue;
    var strip = tl.querySelector('.tp-tl-strip'), ends = tl.querySelectorAll('.tp-tl-end'), g = stayGrid(), box = strip.querySelector('.v1-tl-blocks');
    ends.forEach(function (e) { if (e.dataset.o === undefined) e.dataset.o = e.textContent; });
    var bar = tl.querySelector('.tp-tl-bar'), lab = document.getElementById('tp-tl-label');
    if (!g) {
      strip.classList.remove('v1-stay-on'); tl.classList.remove('v1-prog'); if (bar) bar.removeAttribute('aria-label');
      if (box) box.innerHTML = ''; ends.forEach(function (e) { e.textContent = e.dataset.o; }); sbLast = ''; return;
    }
    /* The progress bar (17 Dec 2026, Mopo): once the days are set the closed bar is a box a day (the match black, ideas orange,
       free days empty), the days planned, and one full-width button, Organise and share your plan. No teams: the label says
       Your plan, which the open plan's head shows too */
    tl.classList.add('v1-prog');
    if (lab && lab.textContent !== 'Your plan') lab.textContent = 'Your plan';
    if (bar && !bar.querySelector('.v1-prog-cta')) bar.insertAdjacentHTML('beforeend', '<span class="v1-prog-n" aria-hidden="true"></span><span class="v1-prog-cta" aria-hidden="true">Organise and share your plan</span>');
    if (!box) { box = document.createElement('span'); box.className = 'v1-tl-blocks'; strip.appendChild(box); }
    strip.classList.add('v1-stay-on');
    var h = '', n = 0, cls = [];
    // One square a day, 12px (14 Dec 2026, round 2 testing; it was three marks a day, morning, daytime and night): a match day,
    // a day with something planned, a free day, or a day away or unavailable
    // Each box fills from the bottom like a glass (17 Dec 2026): black for the match, orange for ideas, by how much of the day they take
    g.rows.forEach(function (r) {
      var st = dayState(r), f = dayFill(r), pc = function (x) { return Math.round(x * 100); };
      cls.push(st + pc(f.u));
      h += '<i class="v1-tl-b is-' + st + '" style="--i:' + Math.min(n++, 14) + ';--m:' + pc(f.m) + '%;--u:' + pc(f.m + f.u) + '%"></i>';
    });
    tl.style.setProperty('--tl-n', n); // on a desktop the squares keep their size and the end date follows them
    if (box.innerHTML !== h) {
      box.innerHTML = h;
      sbNewIdx = []; cls.forEach(function (c, k) { if (/^(used|match)/.test(c) && sbPrevCls[k] !== undefined && sbPrevCls[k] !== c) sbNewIdx.push(k); });
      sbPrevCls = cls; if (sbFx) fxApply();
    }
    var d1 = dayLabel(g.a).split(' ').slice(1).join(' '), d2 = dayLabel(g.z).split(' ').slice(1).join(' ');
    if (ends[0]) ends[0].textContent = d1; if (ends[1]) ends[1].textContent = d2;
    var txt = sbSummary(g), pn = bar && bar.querySelector('.v1-prog-n');
    setValue(txt);
    // One line under the boxes, from their left edge, so it sits with them however short the stay: the days and how full the
    // plan is (the matches show black in the boxes)
    if (pn) { var t0 = trip() || {}; pn.textContent = (t0.from && t0.to ? tp.isoRange(t0.from, t0.to) + ' \u00b7 ' : '') + txt.split(' \u00b7 ').pop(); }
    if (bar) bar.setAttribute('aria-label', 'Your plan: ' + txt + '. Organise and share your plan');
    if (txt !== sbLast) {
      sbLast = txt;
      var v = document.getElementById('tp-tl-value'); if (swap && v && v.animate && !reduce.matches) v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    }
  };
  /* The two moments (30 Nov 2026), each over in about a second and never blocking: the first idea added lands in the strip, and the add
     that fills the last free block sends one quiet rise along the used blocks. Transform only; reduced motion turns both off in the CSS. */
  function fxApply() {
    var box = sbTl && sbTl.querySelector('.v1-tl-blocks'), fx = sbFx; if (!box || !fx) return;
    var segs = box.querySelectorAll('.v1-tl-b');
    if (fx.first && sbNewIdx.length) sbNewIdx.forEach(function (k) { if (segs[k]) segs[k].classList.add('is-land'); });
    if (fx.full) box.classList.add('is-sweep');
    sbFx = null; clearTimeout(sbFxT);
    sbFxT = setTimeout(function () { box.classList.remove('is-sweep'); box.querySelectorAll('.is-land').forEach(function (e) { e.classList.remove('is-land'); }); }, 1300);
  }
  tp.stayFx = function (fx) { sbFx = fx && (fx.first || fx.full) ? fx : null; if (sbTl && sbSet) tp.stayBar(sbTl, sbSet, true); if (sbFx) fxApply(); };

  // The bar was first drawn before this script loaded (on a reload, with dates already saved): draw it again so the stay strip shows
  if (tp.tlUpdate) tp.tlUpdate();

  /* ---------- Free time in the open Your plan sheet (30 Nov 2026) ----------
     Added under the sheet's own day cards, nothing there replaced: Free time, day by day (each day's morning and afternoon, with
     what is placed, the match and what is unavailable; tap an idea for Move to and Remove) and, at the top, the shortlist row
     (17 Dec 2026, replaced the Waiting list). Move and Remove are the same actions the day cards use, so the strip, the summary
     and the ideas list follow. */
  var bdEl = document.getElementById('v1-bd'), bdFill = '';
  function bdMatchText(ms) { return (ms || []).map(function (m) { var f = m.f || {}; return (isKo(f) ? koName(f) + ', ' + (f.t || 'teams to be decided') : matchName(f)) + (f.k ? ', ' + f.k : ''); }).join('; '); }
  function bdIdea(id, g, key, day, sheet) {
    var it = addedItem(id); if (!it) return null;
    var at = id + '@' + day, need = itemNeed(it), part = '', span = '';
    if (need === 'two' && it.slots) { var sds = slotDays(it), k = Math.max(1, sds.indexOf(day) + 1); part = 'Day ' + k + ' of ' + sds.length; span = spanLabel(sds[0], sds[sds.length - 1]); }
    /* An idea in a day (9 Dec 2026, asked for) reads like anything else planned there: its picture, its name opening its
       details, and Move to… and Remove in view, not behind a tap on the name. In the day's sheet the details drill down
       (check 10); in the list they open as a sheet over the plan. Drawn by the plan's day component (masters/plan-day). */
    var idea = ideaOf(String(id).slice(2)), det = idea ? 'idea:' + id + '@' + day : 'item:' + id;
    return { id: id, at: at, day: day, name: it.title, img: imgSlug((idea && idea.img) || it.title), open: [sheet ? 'data-open' : 'data-bd-det', det], part: part,
      tt: idea ? ideaTT(idea, day) : '',   // the same time the idea's card shows; its Move opens move:<id>
      // For the compact List view (13 Dec 2026): the price cue, what it is and a two-day idea's days (span), said only once
      // the idea is opened
      price: idea && idea.price_band || '', blurb: idea && idea.dest && idea.dest.summary || '', span: span };
  }
  // One day's morning and afternoon blocks, inside that day's row in the open Your plan sheet (30 Nov 2026)
  function bdMatch(m) { var f = m.f; return (isKo(f) ? koName(f) : matchName(f)) + (f.k ? ', ' + f.k : '') + ' at ' + VN(f.v); }
  /* Where an idea in the day's sheet can go (12 Dec 2026, asked for): a free part of any day the sheet shows (span, set by
     v1-plan.js while it draws), or, for an idea that takes whole days, another date there, the day it was held on landing
     on that date and the rest moving with it (Day 1 of 2 dropped on Thu: Thu and Fri). Keys: '14ev' a part, '15d13' day 13
     to day 15. Its own place is left out of the grid, so a two-day idea can shift by one day */
  function bdTargets(it, day, span) {
    if (it.fixed) return [];
    var g = it && it.slots ? stayGrid(it.id) : null; if (!g) return [];
    var need = it.need || itemNeed(it), rows = g.rows.filter(function (x) { return x.d >= span[0] && x.d <= span[1]; }), out = [];
    var cur = it.slots.map(function (x) { return x.d + x.b; }).join();
    if (need === 'half') {
      rows.forEach(function (x) { if (x.d === day) return; halfParts(it, true).forEach(function (b) { if (x[b].s === 'free') out.push({ key: x.d + b, d: x.d, b: b }); }); });   // another day only: the parts of a day are no longer shown (17 Dec 2026)
      return out;
    }
    var sds = slotDays(it), n = sds.length, k = Math.max(0, sds.indexOf(day));
    function whole(x) { return !!x && x.am.s === 'free' && x.pm.s === 'free' && x.ev.s !== 'match'; }
    rows.forEach(function (x) {
      if (x.d === day) return;
      for (var q = 0; q < n; q++) { var y = g.rows.filter(function (z) { return z.d === x.d - k + q; })[0]; if (!whole(y)) return; }
      out.push({ key: x.d + 'd' + day, d: x.d, span: n > 1 ? whenSpan(x.d - k, n) : '' });
    });
    return out;
  }
  // The Move to buttons: on its own day the parts by name, then one per other date, which takes it to that date's first free part
  function bdToList(ts, day) {
    var o = [], seen = {};
    ts.forEach(function (t) {
      if (!seen[t.d]) { seen[t.d] = 1; o.push({ key: t.key, lab: t.span || dayLabel(t.d).replace(/ \w+$/, ''), d: t.d }); }   // an idea of several days names them all
    });
    return o;
  }
  // Something in the sheet's days can be dragged: then every day there shows its parts apart, so each is a place to put it
  function bdSpanDrag(g, span) {
    return g.rows.some(function (x) { return x.d >= span[0] && x.d <= span[1] && ['am', 'pm', 'ev'].some(function (b) { var c = x[b], it = c.s === 'used' && !c.taken ? addedItem(c.id) : null; return it && it.slots && bdTargets(it, x.d, span).length; }); });
  }
  // What the blocks hold, as data for the plan's day component (masters/plan-day, 10 Dec 2026): { blocks, stay }
  function bdBlocks(r, g, sheet) {
    var segs = [], first = r.d === g.a, last = r.d === g.z, A = r.am, P = r.pm;
    function same(x, y) { return x.s === y.s && !x.pre && !y.pre && !x.travel === !y.travel && (x.s !== 'used' || (x.id === y.id && !x.taken && !y.taken)); }
    // A match sits under the part of the day it kicks off in: an evening kick-off is Evening, not Afternoon (9 Dec 2026, from testing)
    function kickPart(c) { var k = kickMins(c.w ? c.w.kick : c.m && c.m[0] && c.m[0].f.k); return k === null || k === undefined ? '' : k >= 1080 ? 'Night' : k >= 720 ? 'Daytime' : 'Morning'; }
    /* Morning, Daytime and Night (12 Dec 2026, asked for). A day the same all through (away, a match with no time yet) is one
       part, All day; Morning and Daytime the same (a full-day idea, a match that takes both) are one, with Night after */
    /* In the day's sheet, a day with an idea that can move between parts shows each part on its own, so each is a place to put
       it (split). Otherwise free parts that run together are one, as before: All day, or Morning and daytime, offering the
       ideas for the whole day. Before an evening match there is no whole day, so its morning and daytime stay apart */
    var N = r.ev, span = sheet ? (tp.bdSpan || [r.d, r.d]) : null, split = !!sheet && bdSpanDrag(g, span);
    if (same(A, P) && same(P, N) && (A.s !== 'free' || !split)) segs.push({ lab: (A.s === 'match' && kickPart(A)) || 'All day', c: A });
    else {
      if (same(A, P) && (A.s !== 'free' || (!split && N.s !== 'match'))) segs.push({ lab: (A.s === 'match' && kickPart(A)) || 'Morning and daytime', c: A });
      else { segs.push({ lab: A.pre ? 'Before the match' : 'Morning', c: A, b: 'am' }); segs.push({ lab: (P.s === 'match' && kickPart(P)) || 'Daytime', c: P, b: 'pm' }); }
      segs.push({ lab: 'Night', c: N, b: 'ev' });
    }
    // The match is said once, in the part it kicks off in: the plan-day master puts it there (11 Dec 2026)
    // An event is listed with the day's other things, so its part draws nothing here (stayGrid, evt)
    segs = segs.filter(function (sg) { return !sg.c.evt; });
    return { stay: last ? bdStayData(r.d) : null, split: split, blocks: segs.map(function (sg) {
      var c = sg.c, o = { lab: sg.lab, s: c.s, pre: !!c.pre, at: split ? r.d + (sg.b || 'am') : '' };   // a joined part goes by its first
      // The other half of a full-day idea's day (3 Dec 2026): taken by it, never Free. Placeholder copy
      if (c.s === 'used' && c.taken) { var tk = addedItem(c.id); o.taken = true; o.text = 'Taken by ' + (tk ? tk.title : 'an idea') + ', ' + ((tk && (tk.dur || tk.need === 'two' && 'two days')) || 'full day').toLowerCase(); }
      else if (c.s === 'used') {
        o.idea = bdIdea(c.id, g, c.k, r.d, sheet);
        var ui = addedItem(c.id), ts = o.idea && split && ui ? bdTargets(ui, r.d, span) : [];
        if (o.idea) o.idea.card = !!sheet;
        if (ts.length) { o.idea.drag = true; o.idea.tgt = ts.map(function (t) { return t.key; }); o.idea.to = bdToList(ts, r.d); o.idea.lift = tp.planLift === c.id; }
      }
      // The match itself, not "Taken by the match" (9 Dec 2026, asked for): who, kick-off and where
      else if (c.s === 'match') o.text = c.w ? 'Watching ' + c.w.matchName + ' at ' + c.w.title : c.m && c.m.length ? c.m.map(bdMatch).join('; ') : 'Your match';
      else if (c.s === 'off') o.text = c.away ? 'In ' + c.away.f.a + ' for ' + matchName(c.away.f) : c.mine ? 'Away' : c.travel ? 'Travel'
        : first && sg.lab === 'Morning' ? 'Arriving' : last && (sg.lab === 'Daytime' || sg.lab === 'Night') ? 'Heading home' : 'Not available';
      else o.fill = sheet ? null : bdFillData(r, sg.b, sg.lab);   // Nothing planned yet, not Free, which read as costs nothing (9 Dec 2026, from testing). Placeholder copy
      return o;
    // In the day's sheet the day already says Arrival day above its parts, so its morning off is not said again as Arriving (19 Dec 2026, Mopo)
    }).filter(function (o) { return !(sheet && first && !last && o.s === 'off' && o.text === 'Arriving'); }) };
  }
  /* Stay longer (9 Dec 2026, asked for): under the last day, a stepper adds days after it. Nothing changes until Add; the
     number is kept if the plan closes first (check 10, unconfirmed input). The axis ends on 13 Nov. Placeholder copy. */
  // Closed, it is a quiet Stay longer beside Heading home; open, the stepper (11 Dec 2026, the clean-up)
  var bdStay = 0, bdStayOpen = false;
  function bdStayData(z) {
    var room = 43 - z; if (room < 1) return null;
    var n = Math.min(bdStay, room);
    return { room: room, n: n, last: dayLabel(z + n), open: bdStayOpen };
  }
  /* A free half day has its own way in (3 Dec 2026, asked for after testing: an afternoon said Free and nothing showed how to fill
     it). Add an idea opens, in place, the half-day ideas that fit, nearest first to what is on the other half of that day (the
     morning's place for an afternoon), or to where they stay when the other half holds no place. Add puts the idea on exactly
     that block. A whole free day (All day) has one too (3 Dec 2026, Experimental: it replaced the day's Suggest ideas, so a free
     day has one way to add): the ideas that fit that day, as the engine places them. Each idea is a compact row. Placeholder copy. */
  function bdFillList(r, b) {
    var o = r[b === 'pm' ? 'am' : 'pm'], oi = o && o.s === 'used' ? addedItem(o.id) : null, from = oi ? addedLL(oi) : null;
    var list = IDEAS.filter(function (i) { return !i.watch && ilNeed(i) === 'half' && nightOnly(i) === (b === 'ev') && !added('i:' + i.id); }).map(function (i) {
      var ll = i.ll || (window.cnGeo && window.cnGeo.ideas[i.id]);
      return { i: i, ll: ll, k: from && ll ? kmBetween(from, ll) : ilFastest(i, r.d) };
    });
    list.sort(function (x, y) { return x.k - y.k || x.i.title.localeCompare(y.i.title); });
    return { from: oi && from ? oi : null, from2: from, list: list };
  }
  function bdFillData(r, b, lab) {
    var key = r.d + (b || 'all'), f = b ? bdFillList(r, b) : null, all = b ? null : ideasForDay(r.d);
    if (b ? !f.list.length : !all.length) return null;
    var open = bdFill === key, when = dayLabel(r.d), out = { key: key, open: open, when: when };
    if (!open) return out;
    out.head = b ? 'Half-day ideas, nearest to ' + (f.from ? f.from.title : (trip().moves ? tp.list(dayStays(r.d)) : basePlace()) || 'where you\u2019re staying') + ' first' : 'Ideas that fit ' + dayLabel(r.d);
    var rows = b ? f.list.slice(0, 5).map(function (x) {
      var tt = f.from2 && x.ll ? ttBetween(f.from2, x.ll) : '', line = tt ? tt + ' from ' + f.from.title : ideaTT(x.i, r.d);
      return irRow(x.i.img || x.i.title, 'idea:i:' + x.i.id + '@' + r.d, x.i.title, line,
        '<button type="button" class="tp-add" data-bd-put="' + esc(x.i.id) + '" data-bd-at="' + key + '"><span aria-hidden="true">' + addLabel(false, 'Add') + '</span><span class="visually-hidden">Add ' + esc(x.i.title) + ', ' + esc(dayLabel(r.d)) + '</span></button>');
    }) : all.slice(0, 5).map(function (x) { return ideaRow(x.i, r.d, x.c); });
    out.rows = rows.join('');   // the ideas' own rows (irRow)
    return out;
  }
  /* The ideas that fit a day, or a run of empty days, as compact rows for the day's sheet (9 Dec 2026, v1-plan.js). Each is
     offered on the first of the days it fits; over several days, the ones that take two days come first. Add puts it where
     the engine places it that day. */
  function dayFits(days) {
    var seen = {}, rows = [];
    days.forEach(function (d) { ideasForDay(d).forEach(function (x) { if (x.i.watch || seen[x.i.id]) return; seen[x.i.id] = 1; rows.push({ x: x, d: d, two: ilNeed(x.i) === 'two' ? 0 : 1 }); }); });
    if (days.length > 1) rows.sort(function (a, b) { return a.two - b.two; });
    return rows;
  }
  function dayFitRow(r) {
    var i = r.x.i;
    return irRow(i.img || i.title, 'idea:i:' + i.id + '@' + r.d, i.title, [durL(i.dur) || (i.kind === 'half' ? 'Half day' : 'Day trip'), ideaTT(i, r.d) || i.area].filter(Boolean).join(' \u00b7 '),
      '<button type="button" class="tp-add" data-pd-add="' + esc(i.id) + '" data-pd-day="' + r.d + '"><span aria-hidden="true">' + addLabel(false, 'Add') + '</span><span class="visually-hidden">Add ' + esc(i.title) + ', ' + esc(dayLabel(r.d)) + '</span></button>', tightNote(i, r.d, r.x.c && r.x.c.slots ? slotDays(r.x.c).length : 0));
  }
  /* A free Night always gets some of the rows (12 Dec 2026, asked for: Fri 8 Oct's Night had nothing to add): up to two Night
     ideas, after the day's own, more when fewer day ideas fit */
  function withNights(rows, max) {
    var nt = rows.filter(function (r) { return nightOnly(r.x.i); }), dy = rows.filter(function (r) { return !nightOnly(r.x.i); });
    var nn = Math.min(nt.length, Math.max(2, max - dy.length));
    return dy.slice(0, max - nn).concat(nt.slice(0, nn));
  }
  // The ideas that fit a run of free days, in two groups (11 Dec 2026, asked for): those for a day (half days and day trips)
  // and those that take overnight or longer, which fill the days they need when added. max rows in each
  tp.dayIdeaGroups = function (days, max) {
    var rows = dayFits(days);
    return { day: withNights(rows.filter(function (r) { return r.two; }), max).map(dayFitRow).join(''), long: rows.filter(function (r) { return !r.two; }).slice(0, max).map(dayFitRow).join('') };
  };
  /* A day with something on it keeps its ideas (10 Dec 2026, asked for: adding one hid the rest, so there was nothing to
     compare it with). Under the day's plan, the ideas that still fit keep their Add; once an idea is on the day, the ones
     that no longer fit stay below them, quieter, and Choose a day puts one on another day. max rows in all. */
  tp.dayMore = function (days, max) {
    var g = IDEAS.length ? stayGrid() : null; if (!g) return { fit: '', other: '' };
    var fits = withNights(dayFits(days), max), has = {}, base = baseCity() || 'sydney';
    fits.forEach(function (r) { has[r.x.i.id] = 1; });
    var planned = g.rows.some(function (r) { return days.indexOf(r.d) > -1 && ((r.am.s === 'used') || (r.pm.s === 'used')); });
    var rest = !planned ? [] : IDEAS.filter(function (i) { return !i.watch && !has[i.id] && !added('i:' + i.id) && ilNeed(i) !== 'two' && ilAllCands(i, g).length; })
      .sort(function (a, b) { return (a.city === base ? 0 : 1) - (b.city === base ? 0 : 1) || ilFastest(a) - ilFastest(b) || a.title.localeCompare(b.title); }).slice(0, Math.max(0, max - fits.length));
    return { fit: fits.map(dayFitRow).join(''), other: rest.map(function (i) {
      return irRow(i.img || i.title, 'idea:i:' + i.id + '@' + days[0], i.title, [durL(i.dur) || (i.kind === 'half' ? 'Half day' : 'Day trip'), ideaTT(i) || i.area].filter(Boolean).join(' \u00b7 '),
        '<button type="button" class="rb-act pd-o-b" data-open="ideaday:' + esc(i.id) + '" aria-haspopup="dialog">Choose a day<span class="visually-hidden"> for ' + esc(i.title) + '</span></button>');
    }).join('') };
  };
  /* An idea to another part of its day (12 Dec 2026, asked for), by Move to or a drag in the day's sheet: only into a free
     part. The change shows where it was made, so no toast (check 11); focus goes to its name in its new part */
  /* An idea that takes whole days to another date in the sheet (12 Dec 2026, asked for): the day it was held on lands on d and
     the rest move with it; Morning and Daytime, as before */
  tp.bdMoveDay = function (id, from, d) {
    var it = addedItem(id); tp.planLift = null; if (!it || !it.slots) return false;
    var ok = bdTargets(it, from, [d, d]).filter(function (t) { return t.key === d + 'd' + from; })[0]; if (!ok) return false;
    var sds = slotDays(it), start = d - Math.max(0, sds.indexOf(from)), n = sds.length, sl = [];
    for (var q = 0; q < n; q++) sl.push({ d: start + q, b: 'am' }, { d: start + q, b: 'pm' });
    var when = n > 1 ? whenSpan(start, n) : whenDay(start);
    ilMoving = true; tp.removeItem(id); tp.addItem(Object.assign({}, it, { day: dayLabel(start), slots: sl, when: when })); ilMoving = false;
    render(true); renderBlk('[data-bd-it="' + CSS.escape(id + '@' + d) + '"]');
    tp.say(it.title + ' moved to ' + when + '.');
    return true;
  };
  tp.bdMoveTo = function (id, d, b) {
    var it = addedItem(id), g = stayGrid(id), row = g && g.rows.filter(function (x) { return x.d === d; })[0];
    tp.planLift = null;
    if (!it || it.fixed || !it.slots || !row || !row[b] || row[b].s !== 'free') return false;
    var c = { d: d, slots: [{ d: d, b: b }], when: whenAt(d, row[b]) };
    ilMoving = true; tp.removeItem(id); tp.addItem(Object.assign({}, it, { day: dayLabel(d), slots: c.slots, when: c.when })); ilMoving = false;
    render(true); renderBlk('[data-bd-it="' + CSS.escape(id + '@' + d) + '"]');
    tp.say(it.title + ' moved to ' + c.when + '.');
    return true;
  };
  tp.dayBlockData = function (d, sheet) { var g = IDEAS.length ? stayGrid() : null, r = g && g.rows.filter(function (x) { return x.d === d; })[0]; return r ? bdBlocks(r, g, sheet) : null; };
  tp.dayBlocks = function (d, sheet) { var x = tp.dayBlockData(d, sheet); return x ? window.exPlanDay.blocks(x.blocks) + window.exPlanDay.stay(x.stay) : ''; };
  tp.stayGrid = function () { return IDEAS.length ? stayGrid() : null; }; // the plan's calendar draws the same blocks (9 Dec 2026)
  tp.freeLine = function () { var g = IDEAS.length ? stayGrid() : null; return g ? sbSummary(g) : null; };
  /* ---------- The shortlist (17 Dec 2026, Mopo's shortlist with a best fit) ----------
     Ideas added with + on the board wait in the shortlist until they are sorted into a day. The open plan shows one row at its top,
     "N ideas to sort", with Sort now, which opens the deck (openPm 'sort'). Nothing lands on a day without a tap. */
  var sortSel = null, sortDone = 0, sortBusy = false;
  window.v1Deck = { pileN: function () { return pileIdeas().length; }, piled: function () { return ilLiked.length; } };
  /* Every idea added from outside a day goes to the shortlist (17 Dec 2026, Mopo: "It should work when adding an idea from anywhere
     including maps and homepage"): the board's +, an idea's sheet, a map pin. Only a day's own lists (its sheet, its List row)
     still put an idea on that day, as the person chose the day there. Returns true when it went in */
  function pileToggle(id) {
    var i = ideaOf(id); if (!i) return null;
    if (i.saved) { tp.removeItem(i.itemId); ilPrune(); return false; }
    var on = ilLiked.indexOf(id) < 0;
    ilLiked = on ? ilLiked.concat(id) : ilLiked.filter(function (x) { return x !== id; }); ilSave();
    boRedraw(null, ''); renderBlk(); notesRefresh();   // the maps' pins and the badge follow
    tp.say(i.title + (on ? ' added to your shortlist.' : ' taken off your shortlist.'));
    return on;
  }
  tp.inPile = function (id) { return ilLiked.indexOf(id) > -1; };
  /* The shortlist for the maps (18 Dec 2026, Mopo): the 3rd half trip map and Home's map pin it with a yellow bookmark, and on a wide
     screen the trip map lists it as cards on its left (v1-narrative.js). Each with where it is, its best day (the sorting deck's own
     pick, sortBest) and a Put on that day that does what the deck's Put on does */
  function pileLL(i) { return i.ll || ((window.cnGeo || {}).ideas || {})[i.id] || (i.ev && i.ev.ll) || null; }
  tp.shortlist = function () {
    var g = stayGrid();
    return pileIdeas().map(function (i) {
      var c = g ? sortBest(i, g, sortDays(i, g)) : null, n = g ? sortN(i, g) : 1;
      return { id: i.id, title: i.title, ll: pileLL(i), img: pileImg(i), place: !!i.place,
        meta: [i.place ? i.kindName : durL(i.dur), i.area && i.area !== 'City' ? i.area : ''].filter(Boolean).join(' \u00b7 '),
        open: i.place ? '' : 'idea:i:' + i.id + '@' + (c ? c.d : g ? g.a : 0),
        best: c ? { when: c.when, put: n > 1 ? c.when : dayLabel(c.d), opt: !!c.opt } : null };
    });
  };
  tp.shortlistPut = function (id) {
    var i = ideaOf(id), g = stayGrid(); if (!i || !g) return false;
    var n = sortN(i, g), c = sortBest(i, g, sortDays(i, g)); if (!c) return false;
    var nu = i.ev ? evItem(i.ev, c.d) : lenItem(i, n, c), line = i.title + ' on your plan, ' + c.when + (c.opt ? ' as an option' : '') + '.';
    tp.addItem(nu, true); ilPrune();   // quiet: the toast below names the day
    render(true); renderBlk(); boRedraw(null, ''); notesRefresh();
    tp.say(line); if (tp.toast) tp.toast(line, { label: 'Open your plan', fn: function () { tp.openTimeline(); } });
    return true;
  };
  tp.shortlistToggle = function (id) { return pileToggle(id); };
  function pileIdeas() { ilPrune(); return ilLiked.map(function (id) { return ideaOf(id); }).filter(Boolean); }
  function pileHtml() {
    var list = pileIdeas(); if (!list.length) return '';
    var n = list.length, pics = list.slice(0, 3).map(function (i) { return '<span class="ph-img v1-pile-img"' + pileImg(i) + '></span>'; }).join('');
    return '<div class="v1-pile"><span class="v1-pile-pics" aria-hidden="true">' + pics + '</span>' +
      '<p class="v1-pile-t" id="v1-pile-h"><b>' + n + (n === 1 ? ' idea' : ' ideas') + '</b> on your shortlist to sort</p>' +
      '<button type="button" class="v1-pc-ok v1-pile-go" data-open="sort" aria-haspopup="dialog">Sort now</button></div>';
  }
  // Every day of the stay, with the place the idea would take on it: free parts first, busy days as options only when no day is free
  /* An idea of two days or more is a run (17 Dec 2026, Mopo: Kiama read as one day): it starts on the day picked and runs for
     sortN days. How long is chosen as Day trip, 1 night or 2 nights (lenHtml), 1 night by default */
  function sortN(i, g) { return lenPick(i, g, sortSel && sortSel.iid === i.id ? sortSel.n : 0); }
  function sortDays(i, g) {
    // An event sorts onto its own dates in their days, whatever else is on them (it is only on then)
    if (i.ev) { var eds = evDays(i.ev); return g.rows.map(function (r) { return { d: r.d, cs: eds.indexOf(r.d) > -1 ? [{ d: r.d, when: dayLabel(r.d), ev: true }] : [] }; }); }
    if (i.saved) {
      var choices = ilAllCands(i, g);
      return g.rows.map(function (r) {
        var fits = (!i.fixed || i.fixed === dayLabel(r.d)) && openOn(i.saved, r.d);
        if (i.part) {
          var slot = r[i.part];
          return { d: r.d, cs: fits && slot.s === 'free' && !slot.pre ?
            [{ d: r.d, slots: [{ d: r.d, b: i.part }], when: dayLabel(r.d) }] : [] };
        }
        return { d: r.d, cs: fits ? choices.filter(function (c) { return c.d === r.d; }) : [] };
      });
    }
    var n = sortN(i, g), ii = asLen(i, n), free = n > 1 ? ilCands('two', g, n) : ilAllCands(ii, g), opts = free.length ? [] : ilChoices(ii, g, n).opts;
    return g.rows.map(function (r) {
      var on = free.filter(function (x) { return x.d === r.d; });
      return { d: r.d, cs: on.length ? on : opts.filter(function (x) { return x.d === r.d; }) };
    });
  }
  // Why this day: what is free there, anything near it already that day, and how far it is from where they're staying
  function sortWhy(i, c, g) {
    var row = g.rows.filter(function (r) { return r.d === c.d; })[0], need = ilNeed(i), why, tt = ideaTT(i, c.d);
    if (moving(c.d)) tt = 'You move from ' + dayStays(c.d).join(' to ') + ' that day. ' + tt;
    if (i.part) return 'This is when ' + i.area + ' is on.';
    if (i.ev) {
      var n = evDays(i.ev).length, pt = evPart(i.ev.times), p = row && pt ? row[pt] : null;
      return (!row ? 'A busy day' : !p || p.s === 'free' ? roomLine(row) : busyNote(row)) + '. It\u2019s on ' + numWord(n) + ' of your days, ' + i.ev.times + '.' + (trip().moves && tt ? ' ' + capFirst(tt) + '.' : '');
    }
    // Made a day trip: say gently that it is a long day there and back
    if (need === 'two' && !c.opt && c.slots && !c.slots[2]) return 'The whole day is free' + (tt ? '. ' + capFirst(tt.replace(' away from ', ' each way from ')) + ', so it\u2019s a long day. A night there is easier.' : '.');
    if (c.opt) why = (row ? busyNote(row) : 'A busy day') + ', so it goes in as an option';
    else if (need === 'half') { var b = c.slots[0].b; why = row && row[b].pre ? 'Free before kick-off' : roomLine(row); }
    else why = need === 'two' ? capFirst(numWord(slotDays(c).length || 2)) + ' whole days free in a row, so you can stay over' : 'The whole day is free';
    var near = '';
    if (row && i.area && !c.opt) ['am', 'pm', 'ev'].forEach(function (b) { var x = row[b], it = x && x.s === 'used' ? addedItem(x.id) : null; if (!near && it && x.area === i.area) near = it.title; });
    if (near) why += ', and it\u2019s near ' + near;
    return why + '.' + (tt ? ' ' + capFirst(tt) + '.' : '');
  }
  function sortBest(i, g, days) {
    // An event: the first of its dates with its part of the day free, else its first date
    if (i.ev) { var on = days.filter(function (x) { return x.cs.length; }), pt = evPart(i.ev.times);
      var free = on.filter(function (x) { var r = g.rows.filter(function (z) { return z.d === x.d; })[0]; return r && (!pt || r[pt].s === 'free'); });
      var dates = (free.length ? free : on).map(function (x) { return x.cs[0]; });
      return preferredDay(i, dates) || dates[0] || null; }
    var preferred = preferredDay(i, days.filter(function (x) { return x.cs.length; }).map(function (x) { return x.cs[0]; }));
    if (preferred) return preferred;
    if (i.saved) {
      var available = days.find(function (day) { return day.cs.length; });
      return available ? available.cs[0] : null;
    }
    var n = sortN(i, g), fit = ilNeed(i) === 'two' && n !== 2 ? null : ilFitFor(i, g);
    if (fit && (fit.slots || fit.opt)) return fit;
    var d = days.filter(function (x) { return x.cs.length; })[0];
    return d ? d.cs[0] : null;
  }
  /* What's new (17 Dec 2026): what was added on Home and not looked at yet (v1-badge.js keeps the list), then the shortlist */
  var nwSeen = 0;
  function newsList() { var B = window.v1Badge; return B ? B.news().map(addedItem).filter(Boolean) : []; }
  function newTotal() { return newsList().length + (stayGrid() ? pileIdeas().length : 0); }
  function itemDay(it) { if (!it || it.unplaced || !it.day) return null; var d = null; try { d = tp.dayOf(it.day); } catch (e) { d = null; } return d == null || isNaN(d) || d < 0 ? null : d; }
  /* The sheet's foot (17 Dec 2026, Mopo): the card's main action and Done sit together in a bar pinned to the foot, Done as the
     secondary button. Done does what the cross does (check 10's Save, renamed here as nothing waits to be saved); the line above
     them names the latest change, as the Save bar did */
  function soFoot(main) {
    return '<div class="v1-so-foot">' + (F.saidText ? '<p class="v1-so-said">' + esc(F.saidText) + '</p>' : '') +
      '<div class="v1-so-foot-b"><button type="button" class="cn-pill cn-pill--outline v1-so-done" data-pm-save>Done</button>' + (main || '') + '</div></div>';
  }
  function newHtml() {
    var list = newsList(), h = '<h2 class="cn-pp-title" id="tp-pm-title" tabindex="-1">What\u2019s new</h2>';
    var it = list[0], tot = newTotal() + nwSeen, d = itemDay(it), dated = it.kind === 'match' || /^e:/.test(it.id);
    var q = d != null ? dayParts(d) : null;
    h += '<p class="v1-so-count" id="v1-so-count">' + (tot === 1 ? 'Just this one' : (nwSeen + 1) + ' of ' + tot) + '</p>';
    h += '<div class="v1-so-deck">' + (newTotal() > 1 ? '<span class="v1-so-under" aria-hidden="true"></span>' : '') + '<div class="v1-so-card v1-nw-card" data-nw="' + esc(it.id) + '">';
    h += '<div class="v1-nw-main"><span class="v1-nw-d" aria-hidden="true">' + (q ? '<small>' + esc(q.wd) + '</small><b>' + esc(q.n) + '</b><small>' + esc(q.mon) + '</small>' : '<b>\u2013</b>') + '</span>' +
      '<span class="v1-nw-t"><span class="v1-so-m">' + esc([it.kindLabel, it.place].filter(Boolean).join(' \u00b7 ')) + '</span><span class="v1-so-n">' + esc(it.title) + '</span></span></div>';
    var fh = it.unplaced ? 'On your shortlist' : 'Already on ' + itemWhen(it);
    var why = it.unplaced ? 'Choose a day with Sort now.'
      : dated ? (it.kind === 'match' ? 'Matches' : 'Events') + ' have a date, so they go straight onto their day. Nothing to sort.'
      : 'It went on a day with room for it. You can move it in Your plan.';
    h += '<div class="v1-so-fit"><p class="v1-so-fh">' + esc(fh) + '</p><p class="v1-so-why">' + esc(why) + '</p></div></div></div>';
    h += '<p class="v1-so-acts">' + (d != null ? '<button type="button" class="tp-link" data-nw-day="' + d + '">Go to the day</button>' : '') + '<button type="button" class="tp-link" data-nw-rm>Remove from your plan</button></p>';
    return h + soFoot('<button type="button" class="v1-pc-ok v1-so-put" data-nw-ok>Got it</button>');
  }
  function newDone() {
    return '<h2 class="cn-pp-title" id="tp-pm-title" tabindex="-1">What\u2019s new</h2><div class="v1-so-done"><p class="v1-so-dh">All caught up</p><p class="tp-pm-note">Everything you added is in Your plan.</p>' +
      '<p><button type="button" class="v1-pc-ok" data-nw-plan>Open your plan</button></p></div>' + soFoot('');
  }
  // The next card: another new one, the shortlist (Sort your ideas takes over the sheet), or all caught up
  function nwDraw(leaving) {
    var host = pmBody.querySelector('.tp-pm-new'); if (!host) return;
    function put() {
      if (!newsList().length && pileIdeas().length) {
        host.classList.remove('tp-pm-new'); F.open.id = 'sort'; F.root = 'sort'; sortSel = null; sortDone = 0;
        host.innerHTML = sortHtml();
      } else host.innerHTML = newsList().length ? newHtml() : newDone();
      var f = host.querySelector('[data-nw-ok], [data-so-put], [data-so-days], [data-nw-plan], #tp-pm-title'); if (f) f.focus({ preventScroll: true });
      var card = host.querySelector('.v1-so-card, .v1-so-done');
      if (leaving && card && !reduce.matches && card.animate) card.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2, 0, 0, 1)' });
    }
    var old = host.querySelector('.v1-so-card');
    if (!leaving || !old || reduce.matches || !old.animate) { put(); return; }
    sortBusy = true;
    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-56px) rotate(-3deg)' }], { duration: 200, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' }).onfinish = function () { sortBusy = false; put(); };
  }
  function sortHtml() {
    var g = stayGrid(), list = pileIdeas();
    /* The bar names the idea on top, "Sort Blue Mountains from Katoomba", and how many are left is the heading (17 Dec 2026, Mopo:
       "Sort your ideas" went) */
    function hd(t) { return '<h2 class="cn-pp-title" id="tp-pm-title" tabindex="-1">' + esc(t) + '</h2>'; }
    pmKind.textContent = list.length && g ? 'Sort ' + list[0].title : 'Your shortlist';
    var h = '';
    if (!list.length) return hd('All sorted') + '<div class="v1-so-done"><p class="tp-pm-note">' +
      (sortDone ? 'Everything on your shortlist has a day.' : 'Your shortlist is empty. Tap the bookmark on an idea in Plan your 3rd half to save it.') + '</p></div>' + soFoot('');
    /* No days yet (17 Dec 2026): the shortlist still fills from anywhere, but a best fit needs days, so the deck asks for them */
    if (!g) return hd((list.length === 1 ? '1 idea' : list.length + ' ideas') + ' on your shortlist') + '<div class="v1-so-done">' +
      '<p class="tp-pm-note">Set your days and each one gets the day it fits best.</p><p><button type="button" class="tp-pill tp-pill--dark" data-so-days>' + window.tpIcons.cal + 'Set your days</button></p></div>' + soFoot('');
    var i = list[0], days = sortDays(i, g), best = sortBest(i, g, days);
    var n = sortN(i, g), c = sortSel && sortSel.iid === i.id && sortSel.c !== undefined ? sortSel.c : best, isBest = !!c && sameChoice(c, best) && (ilNeed(i) !== 'two' || n === 2);
    var span = c ? (c.slots ? slotDays(c) : [c.d]) : [];
    h += '<h2 class="cn-pp-title v1-so-head" id="tp-pm-title" tabindex="-1"><span id="v1-so-count">' + (list.length === 1 ? 'Last one to sort' : list.length + ' left to sort') + '</span></h2>' + (sortDone ? '<p class="v1-so-count">' + sortDone + ' sorted</p>' : '');
    h += '<div class="v1-so-deck">' + (list.length > 1 ? '<span class="v1-so-under" aria-hidden="true"></span>' : '') + '<div class="v1-so-card" data-so="' + esc(i.id) + '">';
    // A place (an article's, a fan zone, a pub) has no idea sheet: its card is not a link
    h += (i.place ? '<div class="v1-so-main">' : '<button type="button" class="v1-so-main" data-open="idea:i:' + esc(i.id) + '@' + (c ? c.d : g.a) + '" aria-haspopup="dialog">') + '<span class="ph-img v1-so-img"' + pileImg(i) + ' aria-hidden="true"></span>' +
      '<span class="v1-so-n">' + esc(i.title) + '</span><span class="v1-so-m">' + esc([i.place ? i.kindName : durL(i.dur), i.area && i.area !== 'City' ? i.area : ''].filter(Boolean).join(' \u00b7 ')) + '</span>' + (i.place ? '</div>' : '</button>');
    h += lenHtml(i, g, n, 'so');
    if (c) h += '<div class="v1-so-fit"><p class="v1-so-fh">' + (isBest ? 'Best fit: ' : '') + esc(c.when) + (c.opt ? ' as an option' : '') + '</p><p class="v1-so-why">' + esc(sortWhy(i, c, g)) + '</p></div>';
    else if (i.saved) h += '<div class="v1-so-fit"><p class="v1-so-fh">' + (i.fixed ? 'Only on ' + esc(i.fixed) : 'No free time fits yet') + '</p><p class="v1-so-why">Keep it on your shortlist until you have room in your plan.</p></div>';
    else if (i.ev) h += '<div class="v1-so-fit"><p class="v1-so-fh">Not on during your days</p><p class="v1-so-why">It isn\u2019t on any of the days you\u2019re here now. Remove it, or change your days.</p></div>';
    else h += '<div class="v1-so-fit"><p class="v1-so-fh">Nothing fits yet</p><p class="v1-so-why">' + esc(ilReason(ilNeed(i), g, nightOnly(i))) + '. Make room in Your plan, or leave it for later.</p></div>';
    // Or choose another day: a calendar of only the days they're here (17 Dec 2026, Mopo: the chips read as a date picker), drawn as
    // Choose a day's calendar is, each day with its morning, daytime and night; a day with no room is greyed
    if (days.some(function (x) { return x.cs.length; })) {
      h += '<p class="v1-so-oh" id="v1-so-oh">' + (n > 1 ? 'Or start on a different day' : 'Or pick a different day') + '</p>';
      var wdRow = '<div class="v1-pc-wd" aria-hidden="true">' + WDN.map(function (w) { return '<span>' + w.slice(0, 2) + '</span>'; }).join('') + '</div>', months = [], mm = null;
      days.forEach(function (x) { var q = dayParts(x.d); if (!mm || mm.mon !== q.mon) { mm = { mon: q.mon, rows: [] }; months.push(mm); } mm.rows.push({ x: x, q: q }); });
      months.forEach(function (m) {
        h += (months.length > 1 ? '<p class="v1-pc-m">' + esc(MONN[m.mon] || m.mon) + '</p>' : '') + wdRow + '<div class="v1-pc-g v1-so-cal" role="group" aria-label="' + esc(MONN[m.mon] || m.mon) + '">';
        for (var k = 0; k < Math.max(0, WDN.indexOf(m.rows[0].q.wd)); k++) h += '<span></span>';
        m.rows.forEach(function (y) {
          var x = y.x, r = g.rows.filter(function (z) { return z.d === x.d; })[0], on = span.indexOf(x.d) > -1, ok = x.cs.length > 0, opt = ok && x.cs[0].opt;
          var say = y.q.wd + ' ' + y.q.n + ' ' + y.q.mon + ', ' + (!ok ? (r.am.s === 'match' || r.pm.s === 'match' ? 'taken by the match' : 'no room') : opt ? 'busy, add as an option' : roomLine(r).toLowerCase());
          h += '<button type="button" class="v1-pc-d v1-so-day is-' + (ok ? (opt ? 'opt' : 'free') : on ? 'now' : 'off') + (on ? ' is-sel' : '') + '" data-so-day="' + x.d + '" aria-pressed="' + on + '" aria-label="' + esc(say + (on && !ok ? ', picked with the first day' : '')) + '"' + (ok ? '' : ' disabled') + '><span class="v1-pc-n">' + esc(y.q.n) + '</span>' +
            glass(r) + '</button>';
        });
        h += '</div>';
      });
    }
    h += '</div></div><p class="v1-so-acts">' + (list.length > 1 ? '<button type="button" class="tp-link" data-so-later>Sort later</button>' : '') + '<button type="button" class="tp-link" data-so-rm>Remove from shortlist</button></p>';
    return h + soFoot(c ? '<button type="button" class="v1-pc-ok v1-so-put" data-so-put>Put on ' + esc(n > 1 ? c.when : dayLabel(c.d)) + '</button>' : '');
  }
  /* Draw the deck again. A card that leaves (put on a day, later, removed) slides out to the left and the next comes in from the
     right, as sideways between equals; the sheet holds its height */
  /* back: the card leaves to the right and the one before comes in from the left (a swipe to the right); from: where a swipe let
     go, so the card carries on from there */
  function sortDraw(focusSel, leaving, back, from) {
    var host = pmBody.querySelector('.tp-pm-sort'); if (!host) return;
    function put() {
      host.innerHTML = sortHtml();
      var f = (focusSel && host.querySelector(focusSel)) || host.querySelector('[data-so-put], .v1-so-day:not(:disabled), #tp-pm-title'); if (f) f.focus({ preventScroll: true });
      var card = host.querySelector('.v1-so-card, .v1-so-done');
      if (leaving && card && !reduce.matches && card.animate) card.animate([{ opacity: 0, transform: 'translateX(' + (back ? -40 : 40) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2, 0, 0, 1)' });
    }
    var old = host.querySelector('.v1-so-card');
    if (!leaving || !old || reduce.matches || !old.animate) { put(); return; }
    sortBusy = true;
    var a = old.animate([{ opacity: 1, transform: from || 'none' }, { opacity: 0, transform: back ? 'translateX(160px) rotate(4deg)' : 'translateX(-160px) rotate(-4deg)' }], { duration: from ? 180 : 200, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
    a.onfinish = function () { sortBusy = false; put(); };
  }
  function renderBlk(focusSel) {
    if (!bdEl) return;
    var g = IDEAS.length ? stayGrid() : null;
    if (!g && !window.phase2Deal) { bdEl.hidden = true; bdEl.innerHTML = ''; return; }
    var lk = pileHtml();
    bdEl.hidden = !lk; bdEl.innerHTML = lk;
    // The day rows (v1-plan.js) hold the blocks: draw them again, then put focus back on the copy in the list
    if (focusSel && window.tpPlan) window.tpPlan.render();
    function put() { var f = focusSel && (document.querySelector('.rb-list ' + focusSel) || document.querySelector(focusSel)); if (f) f.focus({ preventScroll: true }); }
    put();
    // The page's own redraw puts focus back a moment later: if it left the sheet, bring it back to where the action was
    /* Not when focus is in the day's sheet (12 Dec 2026): someone who opened an idea's menu straight after Add had focus pulled
       out of it */
    if (focusSel) setTimeout(function () { var pn = document.getElementById('tp-tl-panel'), pm = document.getElementById('tp-pm'), a = document.activeElement; if (pn && !pn.contains(a) && !(pm && pm.contains(a) && a !== pm)) put(); }, 200);
  }
  phone.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bd-det],[data-bd-rm],[data-bd-to],[data-bd-fill],[data-bd-put],[data-bd-stay],[data-bd-stay-go],[data-bd-stay-open],[data-pd-add]'); if (!b) return; var d = b.dataset;
    if (d.bdStayOpen !== undefined) { bdStayOpen = !bdStayOpen; renderBlk(bdStayOpen ? '[data-bd-stay="1"]' : '[data-bd-stay-open]'); return; }
    if (d.pdAdd) {
      var pi = IDEAS.filter(function (x) { return x.id === d.pdAdd; })[0], px = pi && ideasForDay(+d.pdDay).filter(function (x) { return x.i === pi; })[0]; if (!px) return;
      var pit = px.c && px.c.slots ? ilItemFor(pi, px.c) : { id: 'i:' + pi.id, kind: 'place', idea: pi.kind, title: pi.title, kindLabel: durL(pi.dur) || (pi.kind === 'half' ? 'Half-day idea' : 'Day trip'), place: howLine(pi), day: dayLabel(+d.pdDay) };
      tp.addItem(pit); render(true);
      tp.say(pi.title + ' added to your plan on ' + (px.c && px.c.when || dayLabel(+d.pdDay)) + '. ' + state.added.length + ' added.');
      renderBlk('[data-bd-it^="' + CSS.escape('i:' + pi.id + '@') + '"]'); return;
    }
    if (d.bdStay) { bdStay = Math.max(0, bdStay + +d.bdStay); var inPanel = !!b.closest('#tp-tl-panel'); renderBlk('[data-bd-stay="' + d.bdStay + '"]');
      // The same button keeps focus; at either end it is disabled, so focus moves to the other one
      var sc = inPanel ? document.getElementById('tp-tl-panel') : phone, nb = sc && sc.querySelector('[data-bd-stay="' + d.bdStay + '"]');
      if (nb && nb.disabled) { var ob = sc.querySelector('[data-bd-stay="' + (-d.bdStay) + '"]'); if (ob) ob.focus({ preventScroll: true }); }
      return; }
    if (d.bdStayGo) {
      var t0 = trip(), s0 = stay(); if (!t0 || !s0) return;
      var to = isoOf(s0.z + +d.bdStayGo), was = snap(); bdStay = 0; bdStayOpen = false;
      tp.setTrip(Object.assign({}, t0, { to: to }));
      tp.say('Your days: ' + tp.isoRange(t0.from, to) + '.');
      changedSince(was, '');   // no toast: the new days show right where they acted, and a toast would sit over the stepper (check 11)
      renderBlk('.v1-stp-b:not(:disabled)'); return;
    }
    if (d.bdFill) { bdFill = bdFill === d.bdFill ? '' : d.bdFill; renderBlk(bdFill ? '.v1-bd-fl .tp-add' : '[data-bd-fill="' + d.bdFill + '"]'); return; }
    if (d.bdPut) {
      var at = /^(\d+)(am|pm|ev)$/.exec(d.bdAt), idea = IDEAS.filter(function (x) { return x.id === d.bdPut; })[0], g = stayGrid(), row = g && at && g.rows.filter(function (x) { return x.d === +at[1]; })[0];
      if (!idea || !row || row[at[2]].s !== 'free') return;
      var c = { d: row.d, slots: [{ d: row.d, b: at[2] }], when: whenAt(row.d, row[at[2]]) };
      bdFill = ''; tp.addItem(ilItem(idea, c)); render(true);
      tp.say(idea.title + ' added to ' + c.when + '.');
      renderBlk('[data-bd-it="' + CSS.escape('i:' + idea.id + '@' + row.d) + '"]'); return;
    }
    if (d.bdDet) { tp.openSheet(d.bdDet, b); return; }
    if (d.bdTo) { var t2 = /^(.*)\|(\d+)(am|pm|ev)$/.exec(d.bdTo), t3 = /^(.*)\|(\d+)d(\d+)$/.exec(d.bdTo); if (t2) tp.bdMoveTo(t2[1], +t2[2], t2[3]); else if (t3) tp.bdMoveDay(t3[1], +t3[3], +t3[2]); return; }
    if (d.bdRm) {
      var it = addedItem(d.bdRm); if (!it) return;
      tp.removeItem(it.id); tp.say(it.title + ' removed from your plan. ' + state.added.length + ' added.'); render(true); renderBlk('.rb-row .rb-c-h'); return;
    }
  });

  /* Watching in NSW instead? on an away day (round 2 testing, 14 Dec 2026: a tester opened the away day to drop Perth and found
     nothing to change it). The match sheet's own switch: the match comes off their matches, the day becomes a watch day with
     where to watch it, which shows in place, so no toast; focus goes to the match's name */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-instead]'); if (!b) return;
    var m = tp.match(b.dataset.instead); if (!m) return;
    var sel = '[data-open="match:' + m.key + '"], [data-dc-match="' + m.key + '"]';
    tp.setGoing(m, false);
    tp.say(matchName(m.f) + ' taken off your matches. You\u2019re watching it in NSW.');
    requestAnimationFrame(function () { var f = (document.querySelector('#tp-pm.is-open') || document).querySelector(sel); if (f) f.focus({ preventScroll: true }); });
  });
  function renderThird() {
    SUGG = {}; FREEINFO = []; LONGS = {};
    // With no team but their days set (T16), the days still lead: free stretches with day trips and longer trips
    var M = model(), bs = blocks(M), first = teaser() && !M.range;
    LASTM = M; LASTBS = bs;
    // Free days' ideas in date order, open or not, so nothing is suggested twice on the page
    FREE_LEFT = 0; bs.forEach(function (b) { if (b.kind === 'free') for (var d = b.a; d <= b.z; d++) if (!dayFilled(d)) FREE_LEFT++; });
    bs.forEach(function (b) { if (b.kind === 'free') b._html = freeBody(b, M); });
    /* E2 (22 Nov): the arrival and last day get Add ideas in the plan too, offering only the half-day ideas (we do not
       know arrival or departure times, so nothing longer and no time is guessed) */
    bs.forEach(function (b) {
      if (b.kind !== 'half') return;
      var d = b.day, dl = dayLabel(d), its = dayItems(d), dk = b.key + ':' + d, W = window.TP_WORDS || {}, kl = b.first ? (W.arrivalDay || 'Arrival day') : (W.lastDay || 'Last day');
      if (dayFilled(d)) { FREEINFO.push({ d: d, label: dl, filled: true, count: 0, dk: dk, its: its, show: [], more: false, base: b.base, half: kl }); return; }
      // The city's half-day ideas not already in the plan; they may also be offered on a free day, as the page shows
      // places near the base on these days instead (Who's coming? puts the ones that suit first)
      var show = partyFirst(IDEAS.filter(function (i) { return i.kind === 'half' && i.city === b.base && !ideaAdded(i); })).slice(0, 3);
      FREEINFO.push({ d: d, label: dl, filled: false, count: show.length, dk: dk, its: its, show: show, more: false, base: b.base, half: kl });
    });
    // The section's name follows whose matches it is about: no team picked (nor a match added), the NSW matches
    var tt = document.getElementById('tp-third-title'); if (tt) tt.textContent = thirdName();
    if (thirdNote) thirdNote.textContent = first ? 'A first look: around the next NSW match day. Each links out; nothing is booked here.'
      : M.range ? 'Your days in NSW, in order: match days and the free days between them. Each links out; nothing is booked here.'
      : M.own && !M.nsw.length && !M.local ? tp.list(state.picked.filter(function (n) { return tp.teams[n]; })) + ' plays interstate, so these are the NSW match days you could go to. Each links out; nothing is booked here.'
      : 'Each links out; nothing is booked here.';
    // Only the next block is open to start with; a different set of days starts again from the next one
    var sigNow = bs.map(function (b) { return b.key; }).join(',');
    if (sigNow !== blkSig || !openSet) { blkSig = sigNow; openSet = {}; var nx = bs.filter(function (b) { return b.kind !== 'away'; })[0]; if (nx) openSet[nx.key] = true; }
    // The board (17 Dec 2026) replaces the day-by-day page once the questions are answered: it has no dates, so it shows
    // whether or not a match falls in their days
    if (fc() === '' && IDEAS.length && stay()) { thirdList.innerHTML = boardHtml(); return; }
    if (!bs.length) {
      thirdList.innerHTML = '<p class="tp-empty">' + (stay() ? 'No NSW match falls in your days here (' + esc(tp.isoRange(trip().from, trip().to)) + '). Change your days.' : 'There are no NSW matches to plan around yet. See Where to watch above.') + '</p>';
      return;
    }
    var h = '';
    bs.forEach(function (b) {
      var hd = heading(b), open = !!openSet[b.key], bid = 'tp-blk-' + b.key;
      if (b.kind === 'away') { h += '<div class="tp-blk tp-blk--away" data-blk="' + b.key + '" tabindex="-1"><p class="tp-blk-line"><span class="tp-blk-when">' + esc(hd.when) + '</span> <span class="tp-blk-what">' + esc(hd.what) + '</span></p></div>'; return; }
      h += '<section class="tp-blk tp-blk--' + b.kind + '" data-blk="' + b.key + '"><h4 class="tp-blk-h"><button type="button" class="tp-blk-head" data-blk-toggle="' + b.key + '" aria-expanded="' + open + '" aria-controls="' + bid + '">' +
        '<span class="tp-blk-when">' + esc(hd.when) + '</span><span class="tp-blk-what">' + esc(hd.what) + '</span><span class="tp-blk-chev" aria-hidden="true"></span></button></h4>' +
        '<div class="tp-blk-body" id="' + bid + '"' + (open ? '' : ' hidden') + '>' + (open ? (b.kind === 'match' ? matchBody(b, M) : b.kind === 'free' ? b._html : b.kind === 'watch' ? watchBody(b) : b.kind === 'ko' ? koBody(b) : halfBody(b)) : '') + '</div></section>';
    });
    thirdList.innerHTML = h;
  }
  thirdList.addEventListener('click', function (e) {
    var bm = e.target.closest('[data-bo-mood]');
    if (bm) { boMood = bm.dataset.boMood; boRedraw('[data-bo-mood="' + CSS.escape(boMood) + '"]', 'Showing ' + boMood + '.'); return; }
    var bp = e.target.closest('[data-bo-plus]');
    if (bp) {
      var pid = bp.dataset.boPlus, pit = IDEAS.filter(function (x) { return x.id === pid; })[0], inP = ilLiked.indexOf(pid) > -1;
      if (inP) ilLiked = ilLiked.filter(function (x) { return x !== pid; }); else ilLiked.push(pid);
      ilSave(); renderBlk(); notesRefresh();   // the maps' bookmarks and the Shortlist switch follow
      var msg = pit ? pit.title + (inP ? ' taken off your shortlist.' : ' added to your shortlist.') : '';
      boRedraw('[data-bo-plus="' + CSS.escape(pid) + '"]', msg);
      // The shortlist is in Your plan, out of view, so a toast says it landed (check 11)
      if (!inP && tp.toast && pit) tp.toast(msg, { label: 'Open your plan', fn: boOpenPile });
      return;
    }
    var be = e.target.closest('[data-bo-ev]');
    if (be) {
      var ev = BO.events.filter(function (x) { return x.id === be.dataset.boEv; })[0]; if (!ev) return;
      var eid = 'e:' + ev.id;
      if (added(eid)) { tp.removeItem(eid); tp.say(ev.name + ' taken off your plan.'); }
      else if (ilLiked.indexOf(eid) > -1) { ilLiked = ilLiked.filter(function (x) { return x !== eid; }); ilSave(); renderBlk(); notesRefresh(); tp.say(ev.name + ' taken off your shortlist.'); }
      else if (evDays(ev).length > 1) {
        // On several of their days: the shortlist, sorted onto one of them in Your plan, out of view, so a toast (check 11)
        ilLiked.push(eid); ilSave(); renderBlk(); notesRefresh();
        if (tp.toast) tp.toast(ev.name + ' added to your shortlist.', { label: 'Open your plan', fn: boOpenPile });
      }
      else {
        var eds = evDays(ev); if (!eds.length) return;
        tp.addItem(evItem(ev, eds[0]));
        if (tp.toast) tp.toast(ev.name + ' added to your plan, ' + dayLabel(eds[0]) + '.', { label: 'Open your plan', fn: function () { tp.openTimeline(); } });
      }
      render(true); requestAnimationFrame(function () { var f = document.querySelector('[data-bo-ev="' + CSS.escape(ev.id) + '"]'); if (f) f.focus({ preventScroll: true }); });
      return;
    }
    var t = e.target.closest('[data-blk-toggle]');
    if (t) { var k = t.dataset.blkToggle; if (openSet[k]) delete openSet[k]; else openSet[k] = true; render(true, '[data-blk-toggle="' + k + '"]'); return; }
    var sp = e.target.closest('[data-sp-more]');
    if (sp) { spMore[sp.dataset.spMore] = sp.hasAttribute('data-sp-less') ? 0 : (spMore[sp.dataset.spMore] || 0) + 1; render(true, '[data-sp-more="' + CSS.escape(sp.dataset.spMore) + '"]'); return; }
    sp = e.target.closest('[data-sp-all]');
    if (sp) { spAll[sp.dataset.spAll] = !spAll[sp.dataset.spAll]; render(true, '[data-sp-all="' + CSS.escape(sp.dataset.spAll) + '"]'); return; }
    sp = e.target.closest('[data-sp-days]');
    if (sp) { spDays[sp.dataset.spDays] = !spDays[sp.dataset.spDays]; render(true, '[data-sp-days="' + CSS.escape(sp.dataset.spDays) + '"]'); return; }
    sp = e.target.closest('[data-sp-remove]');
    if (sp) {
      // Remove, inline next to Change day (28 Nov 2026): focus goes to the next item's Remove, else the block's first button
      var rid = sp.dataset.spRemove, rit = addedItem(rid); if (!rit) return;
      var rli = sp.closest('.v1-sp-ad'), rnx = rli && (rli.nextElementSibling || rli.previousElementSibling), rnb = rnx && rnx.querySelector('[data-sp-remove]'), rblk = sp.closest('.tp-blk');
      var rsel = rnb ? '[data-sp-remove="' + CSS.escape(rnb.dataset.spRemove) + '"]' : rblk && rblk.id ? '#' + CSS.escape(rblk.id) + ' button' : null;
      delete spChange[rid]; tp.removeItem(rid); tp.say(rit.title + ' removed from your plan. ' + state.added.length + ' added.');
      render(true, rsel); planToast(rid, rit.title, false);
      return;
    }
    sp = e.target.closest('[data-sp-change]');
    if (sp) { var cid = sp.dataset.spChange; spChange[cid] = !spChange[cid]; render(true, '[data-sp-change="' + CSS.escape(cid) + '"]'); return; }
    sp = e.target.closest('[data-sp-to]');
    if (sp) { moveSp(sp.dataset.spId, +sp.dataset.spTo); return; }
    var m = e.target.closest('[data-more]');
    if (m) { moreBlk[m.dataset.more] = !moreBlk[m.dataset.more]; render(true, '[data-more="' + m.dataset.more + '"]'); return; }
    var mv = e.target.closest('[data-move]');
    if (mv) {
      var k = mv.dataset.move;
      moveOpen = moveOpen === k ? null : k;
      render(true, '[data-move="' + CSS.escape(k) + '"]');
      // Opened: focus goes to the first other start
      var first = moveOpen && thirdList.querySelector('[data-move="' + CSS.escape(k) + '"]').closest('.tp-trip').querySelector('.tp-move [data-move-to]');
      if (first) first.focus({ preventScroll: true });
      return;
    }
    var to = e.target.closest('[data-move-to]');
    if (to) {
      // Move: the same trip, another valid start (in this stretch, or here from another one)
      var id = to.dataset.moveId;
      moveTrip(id, +to.dataset.moveTo);
      var back = thirdList.querySelector('[data-move^="' + CSS.escape(id) + '@"]') || thirdList.querySelector('.tp-add[data-item^="' + CSS.escape(id) + '@"]');
      if (back) back.focus({ preventScroll: true });
      return;
    }
  });

  /* ---------- Full-screen pages: a product, or a place to watch (summarised) ----------
     The same pattern as the itinerary prototype's product page (.cn-pp): over the whole phone, a close cross and what
     it is at the top, a placeholder image, then the facts. Each has Add to plan (in step with the card's Add) and
     View full page, which is not linked yet. Focus moves in and stays in; Escape or the cross closes it and focus goes
     back to what opened it. Gap fields keep the pink marker. */
  var WD_NAME = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' }, WD_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  // "Daily 7am to 3pm" or "Thu to Sun 4pm to midnight", from the week's opening hours
  function weekHours(p) {
    var oh = (p.availability && p.availability.opening_hours) || [];
    if (!oh.length) return '';
    var days = WD_ORDER.filter(function (d) { return oh.some(function (o) { return o.day === d; }); }), o = oh[0];
    var same = oh.every(function (x) { return x.opens === o.opens && x.closes === o.closes; });
    var span = days.length === 7 ? 'Daily' : WD_NAME[days[0]] + ' to ' + WD_NAME[days[days.length - 1]];
    return same ? span + ', ' + clock(o.opens) + ' to ' + clock(o.closes) : span;
  }
  /* The sheet frame is a master (masters/sheet-frame, 2 Dec 2026): the one sheet element, its scrim, the bar, the grabber,
     the Save bar, drilling down and back, the stacked form over the plan, and closing. What each sheet shows is drawn here
     (openPm, which the frame calls to draw a level). The bar is the idea-sheet component's (masters/idea-sheet), the same
     as on Phase 1's map pins' sheet */
  var IS = window.exIdeaSheet;
  var F = window.exSheetFrame({
    tp: tp, phone: phone, reduce: reduce,
    bar: IS.bar({ back: 'data-pm-back', backCls: 'tp-pm-back', kindId: 'tp-pm-kind', close: 'data-pm-close' }),
    render: function (id, opener, stacked, swap) { return openPm(id, opener, stacked, swap); },
    refresh: function () { takeSync(); notesRefresh(); },
    // A place, product or idea page has one change, and its button says it (Added to your plan): no Save bar (26 Nov
    // 2026). The days sheet holds its dates until Use these dates, its own button
    noSave: function (root) { return /^days/.test(root) || root === 'sort' || root === 'new' || /^(poi:|idea:|p:|day:|stay:|move:)/.test(root); },
    behind: function () { return [body, document.getElementById('tp-tl'), document.getElementById('tp-tl-scrim'), phone.querySelector('.v1-tm.is-full'), document.getElementById('v1z-wide')]; },
    layer: '.tp-mapfs:not([hidden])', // a full-screen map (the overview in full screen, Follow day by day)
    // A day's ideas, lent to the sheet over the plan: when the sheet closes they go home, and what was added settles in
    // the plan (after the sheet has slid away, so the ring is seen)
    stackClosing: function () {
      var wasIdeas = !!F.open && (F.open.id.indexOf('ideas:') === 0 || F.history.some(function (h) { return h.id.indexOf('ideas:') === 0; }));
      if (!wasIdeas) return null;
      return function () {
        var landed = tlIdeasAdded.filter(function (id) { return added(id); }); tlIdeasAdded = [];
        if (window.tpFreeApi) window.tpFreeApi.close(false);
        setTimeout(function () { tlIdeasReturn(); if (tp.tlSettle && landed.length) tp.tlSettle(landed); }, reduce.matches ? 0 : 320);
      };
    },
    // A level that could not be drawn: the day's ideas, already sent home, are drawn again
    redrawOnFail: function (prevId) { return prevId.indexOf('ideas:') === 0; },
    refocus: function (el, openerEl, back) {
      // Opened from Where to watch's You're at line, and the ticket was taken off there (21 Nov): the line has gone, so
      // focus goes to the match's card, back in Where to watch, not to a row elsewhere on the page
      if (openerEl && !document.contains(openerEl) && openerEl.classList && openerEl.classList.contains('tp-ws-at-m') && back) {
        var wk = back.replace(/^match:/, ''), wc = watchList.querySelector('.tp-wm[data-key="' + CSS.escape(wk) + '"]') || watchList.querySelector('.tp-ws-at-i[data-key="' + CSS.escape(wk) + '"] .tp-ws-at-m');
        if (wc) { if (!wc.hasAttribute('tabindex')) wc.setAttribute('tabindex', '-1'); el = wc; }
      }
      // The control that opened it was redrawn while the sheet was open (a card showing a new chip): its replacement
      if (!el && openerEl) {
        var d = openerEl.dataset || {}, k = ['openWatch', 'watchTeam', 'ko', 'open', 'goingMark'].filter(function (n) { return d[n] !== undefined; })[0];
        var sel = k ? '[data-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '="' + CSS.escape(d[k]) + '"]' : d.planDays !== undefined ? '[data-plan-days]' : null;
        if (sel) el = phone.querySelector('#tp-deck ' + sel) || phone.querySelector(sel);
      }
      return el;
    }
  });
  var pm = F.el, pmBody = F.body, pmKind = F.kind, pmSave = F.save, pmScrim = F.scrim, pmBack = F.back;
  /* Sort your ideas and What's new from the open plan take over the plan's box (17 Dec 2026, Mopo: a sheet over the plan read as
     a double modal; v1-teams.js stackTake). Back at the top left returns to the plan, as the plan's own Back does; Done in the
     foot ends sorting. Inside, a drill-down (an idea's details) keeps its usual Back to the level before */
  function takeOver(opener) { if (tp.stackTake) tp.stackTake(); F.showStacked(opener, true); takeSync(); if (pm.classList.contains('is-take')) F.back.focus({ preventScroll: true }); }
  function takeSync() { var root = pm.classList.contains('is-take') && !F.history.length; pm.classList.toggle('is-take-root', root); if (root) F.back.setAttribute('aria-label', 'Back to Your plan'); }
  F.el.addEventListener('click', function (e) {
    if (!F.el.classList.contains('is-take') || F.history.length || !e.target.closest('[data-pm-back]')) return;
    e.stopPropagation(); F.close();
  }, true);
  var said = F.said, saveOff = F.saveOff, pmPush = F.push, pmPop = F.pop, closePm = F.close, pmClearHistory = F.clearHistory, pmLayerBack = F.layerBack, wideModal = F.wide;
  /* Outbound links on a place sheet (27 Nov 2026, sandbox): one link to the place's page on sydney.com (visitnsw.com outside Sydney),
     and Get directions from where they are staying. Both open in a new tab. The real page where one is known (an idea's own url from
     concepts-destinations.js, and the listings in REAL_PAGE, found by search on 27 Nov 2026); otherwise a sample address (the
     site's front page), marked in pink. Directions use Google Maps' public directions link (an assumption: no trip planner deep link
     is confirmed), starting from their stay when they have one, or wherever the map app has them. */
  var REAL_PAGE = /* catalogue:REAL_PAGE */{"Bourke Street Bakery":"https://www.sydney.com/destinations/sydney/inner-sydney/surry-hills/food-and-drink/bourke-street-bakery-surry-hills","White Rabbit Gallery":"https://www.sydney.com/destinations/sydney/inner-sydney/chippendale/attractions/white-rabbit-gallery","Entertainment Quarter":"https://www.sydney.com/destinations/sydney/sydney-east/moore-park/attractions/the-entertainment-quarter"}/* end catalogue */;
  var NEWTAB = '<span class="visually-hidden"> (opens in a new tab)</span>';
  function outLinks(o) {
    if (!o || !o.title) return '';
    var url = o.url || REAL_PAGE[o.title], site = url ? (/visitnsw\.com/.test(url) ? 'visitnsw.com' : 'sydney.com') : (o.outside ? 'visitnsw.com' : 'sydney.com');
    var sample = !url; if (sample) url = 'https://www.' + site + '/';
    // Directions by coordinates (3 Dec 2026): from where they stay (its centre point) to o.ll; none without coordinates
    var fromLL = baseLL(), from = fromLL ? basePlace() : '', dir = MAPS && MAPS.directions(fromLL, o.ll);
    return '<p class="tp-pm-links tp-pm-out"><span class="tp-pm-lk' + (sample ? ' provenance-gap' : '') + '"><a class="tp-link" href="' + esc(url) + '" target="_blank" rel="noopener">See more on ' + site + NEWTAB + '</a></span>' +
      (dir ? '<a class="tp-link" href="' + esc(dir) + '" target="_blank" rel="noopener">Get directions<span class="visually-hidden">' + (from ? ' from ' + esc(from) : '') + ' to ' + esc(o.title) + ' (opens in a new tab)</span></a>' : '') + '</p>';
  }
  // Add on its own (30 Nov 2026): an idea's sheet puts it beside its kind, under the picture
  function pmAddBtn(id, label) {
    var on = added(ITEMS[id] ? ITEMS[id].id : id);
    return '<button type="button" class="tp-pill tp-pm-add" data-pm-add="' + esc(id) + '" aria-pressed="' + on + '"><span class="tp-pm-add-l">' + addLabel(on, on ? 'Added' : 'Add') + '</span><span class="visually-hidden">, ' + esc(label) + '</span></button>';
  }
  function pmActions(id, label, out, noAdd) {
    return '<div class="tp-pm-acts">' + (noAdd ? '' : pmAddBtn(id, label)) +
      '<span class="tp-pm-full" role="link" aria-disabled="true">View full page</span><span class="tp-pm-soon">Not linked yet</span></div>' + outLinks(out);
  }
  function pmProduct(id, x) {
    var p = x.p, f = x.f, h = '';
    h += '<div class="plan-modal-img ph-img"' + imgKey(p.title) + ' role="img" aria-label="' + esc(IMG(p.title)) + '"></div><div class="plan-modal-body">';
    h += '<p class="tp-pm-type provenance-gap">' + esc(PTYPE[p.type] || 'Product') + '</p>';
    h += '<h2 class="cn-pp-title" id="tp-pm-title">' + esc(p.title) + '</h2>';
    h += '<p class="cn-pp-venue">' + esc(p.address.suburb) + ' \u00b7 near ' + esc(VN(f.v)) + ', ' + esc(f.d) + '</p>';
    h += '<p class="tp-pm-why provenance-gap">' + esc(x.why) + '</p>';
    h += '<h3 class="cn-pp-h">Practical details</h3><dl class="pl-option-facts cn-pp-facts">' +
      '<div><dt>Getting there</dt><dd><span class="provenance-gap">' + travel(p.distance_to_venue, f.v) + '</span></dd></div>' +
      '<div><dt>' + esc(f.d) + '</dt><dd><span class="provenance-gap">Open ' + clock(x.o.opens) + ' to ' + clock(x.o.closes) + '</span></dd></div>' +
      '<div><dt>Opening hours</dt><dd><span class="provenance-gap">' + esc(weekHours(p)) + '</span></dd></div>' +
      '<div><dt>Price</dt><dd><span class="provenance-gap">' + (p.pricing.is_free ? 'Free' : esc(p.pricing.band) + ' (price band)') + '</span></dd></div></dl>';
    h += pmActions(id, p.title + ' on ' + f.d, { title: p.title, where: p.address && p.address.suburb, outside: cityOf(f.v) === 'newcastle', ll: GEO && GEO.products[p.id] }) + '</div>';
    return h;
  }
  /* A fan zone, fan village, pub or club opened from its pin on the trip map (28 Nov 2026): the same layout as an idea or a product
     (picture, kind, name, where, practical details, Add, links). Every detail is sample data (v1-fanspots.js). */
  function pmFanSpot(id, x) {
    var s = x.s, h = '';
    h += '<div class="plan-modal-img ph-img"' + imgKey(s.name) + ' role="img" aria-label="' + esc(IMG(s.name)) + '"></div><div class="plan-modal-body">';
    h += '<p class="tp-pm-type provenance-gap">' + esc(x.kind) + '</p>';
    h += '<h2 class="cn-pp-title provenance-gap" id="tp-pm-title">' + esc(s.name) + '</h2>';
    h += '<p class="cn-pp-venue provenance-gap">' + esc(s.suburb) + (s.addr ? ' \u00b7 ' + esc(s.addr) : '') + '</p>';
    h += '<h3 class="cn-pp-h">Practical details</h3><dl class="pl-option-facts cn-pp-facts">' +
      '<div><dt>Getting there</dt><dd><span class="provenance-gap">' + esc(s.transport) + '</span></dd></div>' +
      '<div><dt>Open</dt><dd><span class="provenance-gap">' + esc(s.opens) + '</span></dd></div>' +
      '<div><dt>What is there</dt><dd><span class="provenance-gap">' + esc(s.has.join(', ')) + '</span></dd></div></dl>';
    var out = { title: s.name, where: s.suburb, outside: s.city === 'newcastle', ll: s.ll };
    h += (x.item && ITEMS[x.item] ? pmActions(x.item, s.name + ' on ' + ITEMS[x.item].day, out) : outLinks(out)) + '</div>';
    return h;
  }
  function pmSpot(id, x) {
    var sp = x.sp, f = x.m.f, h = '';
    // Summarised: what it is, where, what it shows for this match, and how many of your other matches it shows
    var otherMs = tp.userMatches().filter(function (m) { return m.key !== x.m.key && Array.isArray(sp.shows) && sp.shows.indexOf(m.key) > -1; }), others = otherMs.length;
    // "Your matches" only when the match this sheet is about and every other one are matches of a team they follow (27 Nov 2026); otherwise just how many more it shows
    var allMine = otherMs.concat([x.m]).every(function (m) { return m.f.t && m.f.t.split(' v ').some(function (n) { return tp.isPicked(n); }); });
    var othersTxt = allMine ? others + ' more of your matches' : others + (others === 1 ? ' more match' : ' more matches');
    h += '<div class="plan-modal-img ph-img"' + imgKey(sp.name) + ' role="img" aria-label="' + esc(IMG(sp.name)) + '"></div><div class="plan-modal-body">';
    h += '<h2 class="cn-pp-title provenance-gap" id="tp-pm-title">' + esc(sp.name) + '</h2>';
    h += '<p class="cn-pp-venue provenance-gap">' + esc(spPlace(sp)) + '</p>';
    h += '<dl class="pl-option-facts cn-pp-facts tp-pm-summary">' +
      '<div><dt>Showing</dt><dd>' + esc(matchName(f)) + ', ' + esc(f.d) + ', ' + esc(f.k || TBC_L) + (f.a ? ' (played in ' + esc(f.a) + ')' : '') + '</dd></div>' +
      (others ? '<div><dt>Also shows</dt><dd><span class="provenance-gap">' + othersTxt + '</span></dd></div>' : '') +
      (sp.open_from && sp.open_to ? '<div><dt>Open</dt><dd><span class="provenance-gap">Daily, ' + esc(tp.isoRange(sp.open_from, sp.open_to)) + '</span></dd></div>' : '') +
      '</dl>';
    // Transport, opening times and what is there (sample, 26 Nov 2026)
    var fsp = window.v1FanByName && window.v1FanByName(sp.name);
    if (fsp) h += '<h3 class="cn-pp-h">About this place</h3><dl class="pl-option-facts cn-pp-facts">' +
      '<div><dt>Getting there</dt><dd>' + GAP(esc(fsp.transport)) + '</dd></div><div><dt>Open</dt><dd>' + GAP(esc(fsp.opens)) + '</dd></div>' +
      '<div><dt>What is there</dt><dd>' + GAP(esc(fsp.has.join(', '))) + '</dd></div></dl>';
    h += pmActions(id, sp.name + ' on ' + f.d, { title: sp.name, where: spPlace(sp), outside: /newcastle|broadmeadow|wickham|belmont/i.test(spPlace(sp)), ll: (fsp && fsp.ll) || (GEO && GEO.watch && GEO.watch[SPOTS.indexOf(sp)]) }) + '</div>';
    return h;
  }
  /* A match from All matches: the facts (date, Sydney kick-off, venue, city, in NSW or interstate), then what can be
     done with it. Add to my plan puts that one match on the plan even when neither team is picked (T12, a
     ticket for a match their team is not in). Add [team] to my teams does exactly what picking the card in the fan
     does. I have a ticket shows for any match with known teams; ticking it also puts the match on the plan, as a
     ticket means they are going. Nothing here adds a team without its own button. */
  function matchId(key) { return 'm:' + key; }
  var TICKETS_URL = 'https://www.rugbyworldcup.com/2027/en/tickets'; // the official Rugby World Cup 2027 site's Tickets & Packages page (opened and checked 27 Nov 2026)
  /* The sheet's contents are the match-sheet master's (masters/match-sheet, copied to ex-match-sheet.js, 14 Dec 2026): this
     works out the match's state and hands it over as plain data */
  function pmMatch(key) {
    var m = tp.match(key); if (!m) return '';
    var f = m.f, teams = f.t ? f.t.split(' v ') : [];
    var by = teams.filter(function (n) { return tp.isPicked(n); }), rugby = tp.rugby() && !f.a, on = added(matchId(key));
    var d = { type: f.t ? f.s.replace(/ \(\d+\)$/, '') : 'Teams to be decided', place: f.s, away: f.a || '', watch: null,
      teams: teams.map(function (n) { return { name: n, flag: tp.flag(n) || '' }; }),
      facts: { date: f.d, kick: f.k ? kickAt(f) : TBC, venue: VN(f.v), city: f.p + (f.a ? ' (interstate)' : ', NSW') } };
    // An interstate match leads with where to watch it in NSW: the fan zone, the village and pubs screening it (gap data)
    if (f.a || removedMatch(m)) {
      var away = hasTicket(m);
      d.watch = { going: away, canGo: !away && tp.stepMatches().indexOf(m) > -1 && !tp.goingTo(m),
        rows: away ? '' : spotsFor(m).map(function (sp) {
          var id = spotItem(sp, m), open = ITEMS[id].note;
          return venueRow(id, sp.name, esc(SPOT_TYPE[sp.type] || 'Screening') + ' \u00b7 ' + esc(spPlace(sp)) + (open ? ' \u00b7 ' + esc(open) : ''),
            addBtn(id, sp.name + ', ' + matchName(f) + ' on ' + f.d).replace('class="tp-add"', 'class="tp-add" data-pm-spot="' + esc(id) + '"'));
        }).join('') };
    }
    // Another match of the picked teams kicks off at the same time (20 Nov, tp.clashWith in concepts-teams.js)
    var cw = tp.clashWith ? tp.clashWith(m) : [];
    d.clash = cw.length ? clashLine(cw) : '';
    // No team: every NSW group match in their days is on the plan too (30 Nov 2026), and can be removed like a team's
    var t0 = trip() || {}, inDays = t0.from && t0.to && m.day >= tp.isoDay(t0.from) && m.day <= tp.isoDay(t0.to);
    var going = (by.length || (rugby && !!f.t && inDays)) && !tp.matchTaken(key);
    // Following a team puts none of its interstate matches on the plan (24 Dec 2026): until they say they're going, only the team is said
    d.onPlan = going ? (f.a && !hasTicket(m) ? 'You’re following ' + tp.list(by) : by.length ? 'On your plan: ' + tp.list(by) + (by.length === 1 ? ' is one of your teams' : ' are your teams') : 'On your plan, with every NSW match inside your days') : '';
    d.add = going ? null : { key: key, on: on };
    // 27 Nov 2026 (sandbox): Show on map and Remove for a match they are going to; a quiet link to official tickets for one they are not
    d.onMap = !f.a && tp.narOn && tp.narOn() && (going || on) ? f.v : '';
    d.drop = going && !f.a ? { key: key } : null;
    d.tickets = !going && !on ? TICKETS_URL : '';
    d.picks = teams.map(function (n) { return { name: n, on: tp.isPicked(n) }; });
    d.said = F.saidText;
    return window.exMatchSheet.body(d);
  }
  function pmRefresh(focusSel) {
    if (!F.open || F.open.id.indexOf('match:') !== 0) return;
    pmBody.innerHTML = pmMatch(F.open.id.slice(6));
    var el = focusSel && pm.querySelector(focusSel);
    (el || pm.querySelector('[data-pm-team], [data-pm-match], [data-pm-ticket], [data-pm-close]')).focus({ preventScroll: true });
  }
  /* A curated trip: what it is, how to get there from the base, when it runs and roughly what it costs (both worked out
     from its stops), then its stops as product cards. ATDW stops and DNSW's custom stops look the same apart from a
     small source label. Stops in a neutral order: travel time from the start, then name. */
  var SOURCE = { atdw: 'ATDW listing', custom: 'Custom: Destination NSW' };
  function dayRun(ds) {
    if (ds.length === 7) return 'Every day';
    if (!ds.length) return 'Check the stops';
    // A run of days, wrapping past Sunday ("Thu to Mon"), or else the days listed
    for (var k = 0; k < ds.length; k++) {
      var st = WD_ORDER.indexOf(ds[k]);
      if (ds.every(function (x, j) { return ds.indexOf(WD_ORDER[(st + j) % 7]) > -1; })) return WD_NAME[ds[k]] + ' to ' + WD_NAME[WD_ORDER[(st + ds.length - 1) % 7]];
    }
    return ds.map(function (d) { return WD_NAME[d]; }).join(', ');
  }
  function pmTrip(id, x) {
    var t = x.t, b = x.b, h = '';
    var bases = Object.keys(t.travel).map(function (k) { return mins(t.travel[k].minutes) + ' ' + (MODE[t.travel[k].mode] || '') + ' from ' + CITY[k]; }).join('; ');
    h += '<div class="plan-modal-img ph-img"' + imgKey(t.title || t.region) + ' role="img" aria-label="' + esc(IMG(t.region)) + '"></div><div class="plan-modal-body">';
    h += '<p class="tp-pm-type provenance-gap">' + (t.kind === 'day' ? 'Day trip' : 'Longer trip, ' + t.nights + (t.nights === 1 ? ' night' : ' nights')) + ' \u00b7 Curated by Destination NSW</p>';
    h += '<h2 class="cn-pp-title provenance-gap" id="tp-pm-title">' + esc(t.title) + '</h2>';
    h += '<p class="tp-pm-why provenance-gap">' + esc(x.why) + '</p>';
    h += '<p class="cn-pp-venue provenance-gap">' + esc(t.summary) + '</p>';
    h += '<h3 class="cn-pp-h">Practical details</h3><dl class="pl-option-facts cn-pp-facts">' +
      '<div><dt>Getting there</dt><dd><span class="provenance-gap">' + esc(bases) + '</span></dd></div>' +
      '<div><dt>Runs</dt><dd><span class="provenance-gap">' + esc(dayRun(tripDays(t))) + '</span> <span class="tp-pm-derived">(from its stops)</span></dd></div>' +
      '<div><dt>Price</dt><dd><span class="provenance-gap">' + esc(tripBand(t) === 'free' ? 'Free' : tripBand(t) + ' (price band)') + '</span> <span class="tp-pm-derived">(from its stops)</span></dd></div></dl>';
    var stops = t.stops.slice().sort(function (a, c) { return a.minutes_from_start - c.minutes_from_start || a.title.localeCompare(c.title); });
    h += '<h3 class="cn-pp-h">Stops</h3><div class="tp-pcs tp-stops">' + stops.map(function (st) {
      return '<article class="tp-pc tp-stop"><span class="ph-img tp-pc-img"' + imgKey(st.title) + ' aria-hidden="true"></span><span class="tp-pc-body"><span class="tp-pc-title provenance-gap">' + esc(st.title) + '</span>' +
        '<span class="tp-pc-type provenance-gap">' + esc(PTYPE[st.type] || 'Product') + ' \u00b7 ' + esc(st.suburb) + '</span>' +
        '<span class="tp-stop-src">' + esc(SOURCE[st.source]) + '</span></span></article>';
    }).join('') + '</div>';
    h += pmActions(id, t.region) + '</div>';
    return h;
  }
  /* ---------- An added item from the plan: its details, Move and Remove (stacked over the plan) ----------
     Where it can go: places and products on the days they are open (fixture opening hours, gap data), a fan zone or
     village between its open dates, all inside the days in NSW if set, else the tournament; trips use tripMoves.
     A screening belongs to one match's broadcast, so it is not moved, only removed. */
  function addedItem(id) { return state.added.filter(function (x) { return x.id === id; })[0] || null; }
  function productOf(it) { var pid = it.id.split(':')[1]; return PRODUCTS.filter(function (p) { return p.id === pid; })[0] || null; }
  function spotOf(it) { return SPOTS[+it.id.split(':')[1]] || null; }
  function openOn(it, d) {
    if (it.kind === 'poi') { var pp = poiOf(it); return !pp || pp.open.indexOf(weekdayOf(d)) > -1; }
    if (it.kind === 'product') { var p = productOf(it); return !p || !p.availability || p.availability.kind !== 'opening_hours' ? true : !!hoursOn(p, weekdayOf(d)); }
    var ev = evOf(it); if (ev) return evDays(ev).indexOf(d) > -1;   // an event, on its own dates only
    if (it.kind === 'place') { var sp = spotOf(it); return !sp || !sp.open_from ? true : d >= tp.isoDay(sp.open_from) && d <= tp.isoDay(sp.open_to); }
    return true;
  }
  /* For the day cards (concepts-plan.js, 16 Nov): what an added item can show without inventing anything. A product's
     opening hours on its day (indicative fixture data), and whether it sits before or after that day's match by the same
     rule as Before the match / After the final whistle (its hours against the kick-off). Nothing else has a time. */
  tp.itemHours = function (it) {
    if (it.kind !== 'product' || !it.day) return '';
    var p = productOf(it), o = p && hoursOn(p, weekdayOf(tp.dayOf(it.day)));
    return o ? 'Open ' + clock(o.opens) + ' to ' + clock(o.closes) : '';
  };
  tp.itemSlot = function (it, kick) {
    if (it.kind !== 'product' || !it.day) return null;
    var p = productOf(it), o = p && hoursOn(p, weekdayOf(tp.dayOf(it.day))), k = kickMins(kick);
    if (!o || k === null) return null;
    var bb = openAt(o, k - 90), aa = openAt(o, Math.min(1439, k + 150));
    return bb && aa ? null : bb ? 'before' : aa ? 'after' : hm(o.opens) < k ? 'before' : 'after';
  };
  tp.itemMoves = function (it) { return itemMoves(it); };
  /* The map's card row (17 Nov, concepts-map.js): the person's route as stops in day order, each with the things the
     page already offers there, as the same items (the same ids and Add) as everywhere else:
     - a match in NSW: the products near its stadium open that day (with their indicative hours) and the made-up places
       near it (open that day), nearest first, so none is ranked; an Add puts it on that match day;
     - a match interstate: the NSW screenings of it (its kick-off is their time);
     - with days set, each free day with ideas: those ideas (they have no hours).
     Positions are the prototype's made-up coordinates (concepts-geo.js); anything without one is left out. */
  tp.mapStops = function () {
    if (!tp.own()) return [];
    var GEOX = window.cnGeo || {}, POIS = (window.cnMapPoi && window.cnMapPoi.pois) || [], out = [], seen = {};
    function dist(a, b) { if (!a || !b) return 99; var dx = (a[1] - b[1]) * 92, dy = (a[0] - b[0]) * 111; return Math.sqrt(dx * dx + dy * dy); }
    tp.userMatches().forEach(function (m) {
      var f = m.f, wd = weekdayOf(m.day);
      if (!f.a) {
        var sk = 'm' + m.day + '|' + f.v; if (seen[sk]) { seen[sk].ms.push(m); return; }
        var at = GEOX.venues && GEOX.venues[f.v], its = [];
        PRODUCTS.forEach(function (p) {
          if (!p.distance_to_venue || p.distance_to_venue.venue_ref !== f.v) return;
          var o = hoursOn(p, wd), ll = GEOX.products && GEOX.products[p.id]; if (!o || !ll) return;
          var key = 'p:' + p.id + ':' + f.d;
          if (!ITEMS[key]) ITEMS[key] = { id: key, kind: 'product', title: p.title, kindLabel: PTYPE[p.type] || 'Product', place: p.address && p.address.suburb, day: f.d, matchName: matchName(f) };
          if (!MODAL[key]) MODAL[key] = { type: 'product', p: p, f: f, o: o, why: reason(p, o, { m: m }) };
          its.push({ key: key, open: key, title: p.title, type: PTYPE[p.type] || 'Product', time: 'Open ' + clock(o.opens) + ' to ' + clock(o.closes), ll: ll, d: dist(ll, at) });
        });
        POIS.forEach(function (q) {
          if (q.near !== f.v || q.open.indexOf(wd) < 0) return;
          var key = 'poi:' + q.id;
          // An Add from the card puts it on this match day (agreed 17 Nov), not in Saved, not placed yet
          ITEMS['mp:' + q.id + ':' + f.d] = { id: key, kind: 'poi', poi: q.id, title: q.title, kindLabel: q.cat, place: q.area, day: f.d, matchName: matchName(f) };
          its.push({ key: 'mp:' + q.id + ':' + f.d, open: 'poi:' + q.id, title: q.title, type: q.cat, time: 'Open ' + f.d, ll: q.ll, d: dist(q.ll, at), made: true });
        });
        its.sort(function (x, y) { return x.d - y.d || x.title.localeCompare(y.title); });
        var st = { key: sk, day: m.day, kind: 'match', ms: [m], label: f.d + ' · ' + VN(f.v), ll: at, items: its };
        seen[sk] = st; out.push(st);
      } else {
        var ws = [];
        SPOTS.forEach(function (v, j) {
          var ll = GEOX.watch && GEOX.watch[j]; if (!ll || !f.t || v.shows.indexOf(m.key) < 0) return;
          var key = spotItem(v, m); // the venue's own details, as from Where to watch
          ws.push({ key: key, open: key, title: v.name, type: (SPOT_TYPE[v.type] || 'Screening') + ' · ' + spPlace(v), time: f.k ? 'Shows the ' + f.k + ' kick-off' : '', ll: ll, d: SPOT_ORDER[v.type] * 10 + j, made: true });
        });
        ws.sort(function (x, y) { return x.d - y.d; });
        ws = ws.slice(0, 3); // three to start (fan zones first); Where to watch on the page lists them all
        // Said once per stop, under the stop line (20 Nov): where it is played, so a screening is not taken for a match here
        out.push({ key: 'a' + m.day + '|' + f.t, day: m.day, kind: 'away', ms: [m], label: f.d + ' · ' + (f.t || f.s), sub: 'Played in ' + f.a + '. Watch it in NSW.', ll: null, items: ws });
      }
    });
    // Later-round days inside their days: one card each, with the match to Add (27 Nov 2026)
    koOnDays().forEach(function (m) {
      var f = m.f, id = koItem(m), ll = GEOX.venues && GEOX.venues[f.v];
      out.push({ key: 'k' + m.day, day: m.day, kind: 'ko', ms: [m], label: f.d + ' \u00b7 Later round', sub: koName(f) + ' is on. ' + koLine(f) + '.', ll: ll || null,
        items: [{ key: id, open: 'match:' + m.key, title: koName(f), type: 'Later round', time: f.k ? f.k + ' Sydney time' : '', ll: ll || null }] });
    });
    // With days set: the free days and their ideas, in day order among the matches
    FREEINFO.forEach(function (fd) {
      if (fd.filled || !fd.show || !fd.show.length) return;
      var its = fd.show.map(function (i) {
        if (i.watch) { var wid = spotItem(i.sp, i.m), wll = GEOX.watch && GEOX.watch[i.j]; return wll ? { key: wid, open: wid, title: i.title, type: 'Watch zone \u00b7 ' + (SPOT_TYPE[i.sp.type] || 'Venue'), time: '', ll: wll, made: true } : null; }
        var key = 'i:' + i.id + '@' + fd.d, ll = GEOX.ideas && GEOX.ideas[i.id]; if (!ll || !ITEMS[key]) return null;
        return { key: key, open: 'idea:' + key, title: i.title, type: (i.kind === 'half' ? 'Half-day idea' : 'Day trip') + ' · ' + CITY[i.city], time: '', ll: ll, made: !!i.placeholder };
      }).filter(Boolean);
      if (its.length) out.push({ key: 'f' + fd.d, day: fd.d, kind: 'free', label: fd.label + ' · Free day', ll: null, items: its });
    });
    // With days set: arrival and last days (half days), the same three places Follow day by day offers (20 Nov), so
    // the cards never miss a day that following them shows
    LASTBS.forEach(function (b) {
      if (b.kind !== 'half') return;
      var d = b.day, wd = weekdayOf(d), dl = dayLabel(d);
      var its = halfPicks(b).map(function (p) {
        var o = hoursOn(p, wd), ll = GEOX.products && GEOX.products[p.id], id = 'p:' + p.id + ':' + dl; if (!o || !ll) return null;
        var why = ['Open ' + dl + ', ' + clock(o.opens) + ' to ' + clock(o.closes), p.pricing.is_free ? 'free' : p.pricing.band, p.address.suburb, prodTT(p)].filter(Boolean).join(' \u00b7 ');
        ITEMS[id] = { id: id, kind: 'product', title: p.title, kindLabel: PTYPE[p.type] || 'Product', place: p.address.suburb, day: dl };
        MODAL[id] = { type: 'product', p: p, f: { d: dl, v: CITY[b.base] }, o: o, why: why };
        return { key: id, open: id, title: p.title, type: PTYPE[p.type] || 'Product', time: 'Open ' + clock(o.opens) + ' to ' + clock(o.closes), ll: ll };
      }).filter(Boolean);
      if (its.length) out.push({ key: 'h' + d, day: d, kind: 'half', label: dl + ' · ' + (b.first ? 'Arrival day' : 'Last day'), sub: 'Half a day, ' + halfWhere(b) + '.', ll: null, items: its });
    });
    out.sort(function (a, b) { return a.day - b.day; });
    out = out.filter(function (st) { return st.items.length; });
    // With days in NSW set (20 Nov, a new rule): only the stops inside them. How many were left out is kept, so the
    // card row can say nothing falls in your days rather than vanish
    var s0 = stay(), all = out.length;
    if (s0) out = out.filter(function (st) { return st.day >= s0.a && st.day <= s0.z; });
    tp.mapStopsOut = all - out.length;
    return out;
  };
  tp.addBtnHtml = function (key, label) { return addBtn(key, label); };
  tp.imgAttr = function (title) { return imgKey(title); };
  tp.moveItem = function (id, d) { return moveItem(id, d); };
  /* ---------- For the plan's day cards (v1/v1-plan.js, 26 Nov 2026) ---------- */
  // The ideas for a free day, drawn as the page draws them (the cards and their Add buttons), all of them: the plan shows three and Show more
  /* A day's ideas, in the order the plan's list shows them, and the first three of them are what the full-screen map pins
     for that day (26 Nov 2026: the list and the map had each picked their own) */
  function dayIdeas(d) { return ideasForDay(d).map(function (x) { return x.i; }); } // the trip map's idea pins read the one engine too
  function ideaPins(d) {
    return dayIdeas(d).slice(0, 3).map(function (i) { if (i.watch) return { key: spotItem(i.sp, i.m), title: i.title, kindLabel: 'Watch zone', ll: GEO && GEO.watch && GEO.watch[i.j], trip: false, html: watchCard(i, d) }; var key = 'i:' + i.id + '@' + d; return { key: key, title: i.title, kindLabel: i.kind === 'half' ? 'Half-day idea' : 'Day trip', ll: GEO && GEO.ideas[i.id], trip: i.kind === 'day', html: ideaCard(i, d) }; }).filter(function (x) { return x.ll; });
  }
  // What a card can say about something added, without opening it: where it is, how to get there, what it costs, when it is open
  tp.itemMore = function (it) {
    var out = [];
    if (it.kind === 'product') {
      var pid = String(it.id || '').split(':')[1], p = PRODUCTS.filter(function (x) { return x.id === pid; })[0];
      if (p && p.distance_to_venue) { var dv = p.distance_to_venue; out.push((dv.transit_minutes ? dv.transit_minutes + ' min by public transport' : dv.walking_minutes + ' min walk') + ' to ' + dv.venue_ref); }
      if (p && p.pricing) out.push(p.pricing.is_free ? 'Free' : 'Price band ' + p.pricing.band);
    } else if (it.kind === 'screening') {
      var fs = window.v1FanByName && window.v1FanByName(it.title);
      if (fs) { out.push(fs.suburb + ': ' + fs.transport); out.push(fs.opens); }
    } else if (String(it.id || '').indexOf('i:') === 0) {
      var iid = it.id.slice(2).replace(/@.*$/, ''), idea = ideaOf(iid);
      if (idea) out.push(itemPlace(it));
    }
    if (!out.length && it.place) out.push(it.place);
    return out;
  };
  /* Where an added item is, as a line: an idea's travel time from where they stay now (an added idea keeps no copy of it,
     v1-teams.js bare(), 3 Dec 2026), anything else its own place (a suburb, a stadium, a fan zone) */
  function itemPlace(it) {
    if (it && String(it.id || '').indexOf('i:') === 0) { var iid = it.id.slice(2).replace(/@.*$/, ''), idea = ideaOf(iid); if (idea) return (trip() && trip().moves && ideaTT(idea, itemDay(it))) || howLine(idea); }
    return it && it.place || '';
  }
  tp.itemPlace = itemPlace;
  tp.goOne = function (m) { return goOne(m); };
  tp.itemLL = function (it) { return addedLL(it); }; // where an added item is (26 Nov 2026: the plan's map)
  tp.venueLL = function (v) { return GEO && GEO.venues[v] ? GEO.venues[v] : null; };
  tp.freeDays = function () { return FREEINFO.map(function (x) { return { d: x.d, filled: x.filled, count: x.count }; }); };
  tp.imgKey = function (title) { return imgKey(title); };
  tp.imgSlug = imgSlug;
  tp.itemClosed = function (it, d) { return (it.kind === 'product' || it.kind === 'place' || it.kind === 'poi') && !it.unplaced && !openOn(it, d); };

  /* ---------- Saved, not placed yet ----------
     A place added from the map before their days are set has no day yet (day '', unplaced). It waits in a "Saved, not
     placed yet" group in the plan and the plan, and is slotted once days are set, without asking: near a stadium,
     that stadium's match day if it is in their days; otherwise the first free day with room (none or one idea so far);
     always a day it is open. If nothing fits it stays in the group, saying so. Agreed 15 November 2026. */
  var POI = window.cnMapPoi || null;
  function poiOf(it) { return POI && it.poi ? POI.pois.filter(function (p) { return p.id === it.poi; })[0] || null : null; }
  // A place near a stadium (from the map above the matches): its own sheet, with Add to your plan
  function poiDays(p) {
    var order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], N = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
    var o = order.filter(function (d) { return p.open.indexOf(d) > -1; });
    if (o.length === 7) return 'Every day';
    var a = order.indexOf(o[0]), z = order.indexOf(o[o.length - 1]);
    return z - a + 1 === o.length ? N[o[0]] + ' to ' + N[o[o.length - 1]] : o.map(function (d) { return N[d]; }).join(', ');
  }
  function pmPoi(p) {
    var it = addedItem('poi:' + p.id), on = !!it, near = p.near === 'village' ? 'the fan village' : p.near;
    var h = '<div class="plan-modal-img ph-img"' + imgKey(p.title) + ' role="img" aria-label="' + esc(IMG(p.title)) + '"></div><div class="plan-modal-body">';
    h += '<p class="tp-pm-type provenance-gap">' + esc(p.cat) + '</p>';
    h += '<h2 class="cn-pp-title provenance-gap" id="tp-pm-title">' + esc(p.title) + '</h2>';
    h += '<p class="cn-pp-venue provenance-gap">' + esc(p.area) + ' \u00b7 near ' + esc(near) + '</p>';
    h += '<h3 class="cn-pp-h">Practical details</h3><dl class="pl-option-facts cn-pp-facts">' +
      '<div><dt>Open</dt><dd><span class="provenance-gap">' + esc(poiDays(p)) + '</span></dd></div>' +
      '<div><dt>On your plan</dt><dd>' + (!it ? 'Not yet' : it.unplaced ? 'On your shortlist' : esc(it.day)) + '</dd></div></dl>';
    h += '<div class="tp-pm-acts"><button type="button" class="tp-pill tp-pm-add" data-pm-poi="' + esc(p.id) + '" aria-pressed="' + on + '"><span class="tp-pm-add-l">' + addLabel(on, on ? 'Added' : 'Add') + '</span><span class="visually-hidden">, ' + esc(p.title) + '</span></button>' +
      '<span class="tp-pm-full" role="link" aria-disabled="true">View full page</span><span class="tp-pm-soon">Not linked yet</span></div>' + outLinks({ title: p.title, where: p.area, outside: p.near === 'Newcastle Stadium', ll: p.ll }) + '</div>';
    return h;
  }
  tp.poiItem = function (p) { return { id: 'poi:' + p.id, kind: 'poi', poi: p.id, title: p.title, kindLabel: p.cat, place: p.area, day: '', unplaced: true }; };
  tp.unplaced = function () { return state.added.filter(function (it) { return it.unplaced; }); };
  /* ---------- The home page map's Add (3 Dec 2026, asked for: the map's pin sheets lost Add when the shared map came in on 2 Dec) ----------
     The map component asks the page for its Add (window.exMapAdd, masters/where-the-matches/where-the-matches-layers.js). An idea
     the ideas engine has already placed goes on its suggested day, as its card's Add does; any other idea, and a fan zone or pub,
     is saved to the plan and goes into a free day once the days are set (tp.slotSaved), or waits in Saved, not placed yet. Add
     again takes it out. The item carries its point (ll) so the plan's map can pin it. */
  var MAP_DEST = window.cnDestinations || [], MAP_SPOTS = window.v1FanSpots || [], MAP_KINDS = window.v1FanKinds || {};
  /* An article's places (8 Dec 2026, asked for): k 'art', ref '<article slug>/<place id>', from Places in this article on the
     article page (concepts-home.js draws the buttons; the articles component holds the places). Saved like a fan zone or pub */
  /* A place near a stadium (18 Dec 2026, Mopo: the stadium's sheet has match day ideas): k 'poi', ref its id in window.cnMapPoi
     (concepts-geo.js, made up). Saved like a fan zone or pub, so it goes to the shortlist */
  function mapKey(k, ref) { return (k === 'idea' ? 'i:' : k === 'art' ? 'ap:' : k === 'poi' ? 'po:' : 'fs:') + ref; }
  function mapItem(k, ref) {
    if (k === 'art') {
      var pb = window.exArticles && window.exArticles.placeBy(ref.slice(0, ref.indexOf('/')), ref.slice(ref.indexOf('/') + 1)); if (!pb) return null;
      return { id: 'ap:' + ref, kind: 'place', title: pb.place.name, kindLabel: pb.place.kind, place: pb.place.area, ll: pb.place.ll, day: '', unplaced: true };
    }
    if (k === 'poi') {
      var q = ((window.cnMapPoi || {}).pois || []).filter(function (x) { return x.id === ref; })[0]; if (!q) return null;
      return { id: 'po:' + ref, kind: 'place', title: q.title, kindLabel: q.cat, place: q.area, ll: q.ll, day: '', unplaced: true };
    }
    if (k === 'idea') {
      var d = MAP_DEST.filter(function (x) { return x.id === ref; })[0]; if (!d) return null;
      var own = stay() && Object.keys(ITEMS).filter(function (key) { return key.indexOf('i:' + ref + '@') === 0 && ITEMS[key].slots; })[0];
      if (own) return Object.assign({}, ITEMS[own]);
      return { id: 'i:' + ref, kind: 'place', idea: d.kind, title: d.title, kindLabel: d.kind === 'half' ? 'Half-day idea' : 'Day trip', place: d.travel || '', day: '', unplaced: true };
    }
    var sp = MAP_SPOTS.filter(function (x) { return x.id === ref; })[0]; if (!sp) return null;
    return { id: 'fs:' + ref, kind: 'place', title: sp.name, kindLabel: MAP_KINDS[sp.kind] || 'Fan zone', place: sp.suburb, ll: sp.ll, day: '', unplaced: true };
  }
  // An idea from a map pin goes to the shortlist (17 Dec 2026), unless it is already on a day
  /* Everything added from a map or an article goes to the shortlist (17 Dec 2026, Mopo): an idea, a fan zone or pub, an article's place,
     unless it is already on a day. Its shortlist id is the idea's id, or the place's plan id */
  function pileId(k, ref) { return k === 'idea' ? ref : mapKey(k, ref); }
  function mapPile(k, ref) { return !added(mapKey(k, ref)) && !!ideaOf(pileId(k, ref)); }
  function mapOn(k, ref) { return added(mapKey(k, ref)) || (mapPile(k, ref) && ilLiked.indexOf(pileId(k, ref)) > -1); }
  function mapBtnInner(k, ref) {
    var it = mapItem(k, ref), on = mapOn(k, ref), t = it ? it.title : '', pile = mapPile(k, ref);
    if (pile) return '<span aria-hidden="true">' + pileLabel(on, on ? 'On your shortlist' : 'Add to your shortlist') + '</span><span class="visually-hidden">' + (on ? 'On your shortlist: ' : 'Add ') + esc(t) + (on ? '. Press to take it out' : ' to your shortlist') + '</span>';
    return '<span aria-hidden="true">' + addLabel(on, on ? 'Added' : 'Add') + '</span><span class="visually-hidden">' + (on ? 'Added: ' : 'Add ') + esc(t) + (on ? '. Press to remove' : ' to your plan') + '</span>';
  }
  window.exMapAdd = {
    has: function (k, ref) { return mapOn(k, ref); },
    // The shortlist for Home's map (18 Dec 2026): k 'idea' (a town idea that map pins), 'spot' (a fan zone or pub) or '' (anything
    // else, opened by open, the page's own sheet)
    pileList: function () {
      return tp.shortlist ? tp.shortlist().map(function (x) {
        var fs = /^fs:/.test(x.id), dest = !fs && !/^(ap|po|e|saved):/.test(x.id) && !IDEAS.some(function (i) { return i.id === x.id; });
        return { id: x.id, k: fs ? 'spot' : dest ? 'idea' : '', ref: fs ? x.id.slice(3) : x.id, label: x.title, ll: x.ll, open: x.open };
      }) : [];
    },
    html: function (k, ref) { return '<button type="button" class="tp-add" data-map-add="' + esc(k + ':' + ref) + '" aria-pressed="' + mapOn(k, ref) + '">' + mapBtnInner(k, ref) + '</button>'; }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-map-add]'); if (!b) return;
    var v = b.getAttribute('data-map-add'), k = v.slice(0, v.indexOf(':')), ref = v.slice(v.indexOf(':') + 1), id = mapKey(k, ref), it = mapItem(k, ref);
    if (!it) return;
    /* No toast from the map: the pill confirms it where the person tapped, and a toast would sit behind the sheet (check 11). On an
       article page there is no sheet, so the plan's own rule applies: the first save, with the plan bar out of sight, is confirmed */
    if (mapPile(k, ref)) pileToggle(pileId(k, ref));
    else if (added(id)) tp.removeItem(id);
    else { tp.addItem(it, k !== 'art'); if (stay()) tp.slotSaved(); }
    // Every Add for the same thing follows (18 Dec 2026): an article's place has one in Mentioned in this article and one in its details
    var on = mapOn(k, ref), inner = mapBtnInner(k, ref);
    [].forEach.call(document.querySelectorAll('[data-map-add="' + CSS.escape(v) + '"]'), function (x) { x.setAttribute('aria-pressed', on); x.innerHTML = inner; });
  });
  /* Classic planner only (21 Nov): places added from the game's card. They wait in Saved, not placed yet
     like the map's saves but are never slotted onto a day: a stop can be 1,150 km away, has no opening hours, and is a
     trip rather than a stop on a day, so the person plans that day themselves. Only §18 fields (data contract): name
     (the title), distance_km and route. tp.waiting() is the saves that do go onto free days once days are set. */
  tp.waiting = function () { return state.added.filter(function (it) { return it.unplaced && it.kind !== 'kick'; }); };
  tp.kicks = function () { return state.added.filter(function (it) { return it.kind === 'kick' && it.unplaced; }); };
  // tp.kickLine and tp.KICK_NOTE come from concepts-teams.js (the plan bar lists these before this file loads)
  function slotDay(it, s) {
    var p = poiOf(it), open = function (d) { return openOn(it, d); };
    var bs = blocks(model()), mine = (tp.own() ? tp.userMatches() : []).filter(function (m) { return !m.f.a && m.day >= s.a && m.day <= s.z; });
    if (p && p.near !== 'village') {
      var md = mine.filter(function (m) { return m.f.v === p.near && open(m.day); })[0];
      if (md) return md.day;
    }
    var free = [];
    bs.forEach(function (b) { if (b.kind === 'free') { for (var d = b.a; d <= b.z; d++) free.push(d); } else if (b.kind === 'watch') free.push(b.day); });
    free.sort(function (a, b) { return a - b; });
    for (var i = 0; i < free.length; i++) if (open(free[i]) && !dayFilled(free[i]) && dayItems(free[i]).length < 2) return free[i];
    return null;
  }
  tp.slotSaved = function () {
    // In the current planner only an explicit choice in Sort now places a save.
    if (window.phase2Deal) { ilPrune(); return []; }
    var s = stay(), out = [];
    state.added.forEach(function (it) {
      if (!it.unplaced || it.kind === 'kick') return; // kick destinations are never slotted (see tp.waiting)
      // Saved with no team or days but tied to a date (18 Nov): it goes on that date once it falls in their days
      var d = !s ? null : it.fixed ? (function (fd) { return fd >= s.a && fd <= s.z ? fd : null; })(tp.dayOf(it.fixed)) : slotDay(it, s);
      it.nofit = !!s && d === null;
      if (d === null) return;
      it.day = it.fixed || dayLabel(d); delete it.unplaced; delete it.nofit; delete it.fixed; out.push(it);
    });
    if (out.length) {
      tp.save();
      // Said after whatever else the change says (Your days: ...), so it is not talked over
      var msg = out.length === 1 ? 'Saved, now placed: ' + out[0].title + ' on ' + out[0].day + '.' : out.length + ' saved places placed into your days: ' + tp.list(out.map(function (x) { return x.title + ' on ' + x.day; })) + '.';
      setTimeout(function () { tp.say(msg); }, 1500);
    }
    return out;
  };
  // An idea placed in blocks moves only to days with room for its length (its own blocks count as free), never over a match
  function slotMoves(it) {
    if (it.fixed) return [];
    var g = stayGrid(it.id); if (!g) return [];
    var cur = it.slots.map(function (x) { return x.d + x.b; }).join();
    return ilCands(itemNeed(it), g, slotDays(it).length, nightOnly(it)).filter(function (c) { return c.slots.map(function (x) { return x.d + x.b; }).join() !== cur; });
  }
  function itemMoves(it) {
    if (it.slots) return slotMoves(it).map(function (c) { return { day: c.d, label: c.when }; });
    if (it.kind === 'trip') return tripMoves(it.id).map(function (m) { return { day: m.start, label: m.label, trip: true }; });
    if ((it.kind !== 'product' && it.kind !== 'place' && it.kind !== 'poi') || it.unplaced) return [];
    var cur = tp.dayOf(it.day), s = stay(), a = s ? Math.max(0, s.a) : 0, z = s ? Math.min(43, s.z) : 43, out = []; // the axis runs 1 Oct to 13 Nov
    var mine = {}; (tp.own() ? tp.userMatches() : []).forEach(function (m) { if (!m.f.a) mine[m.day] = true; });
    for (var d = a; d <= z; d++) if (d !== cur && openOn(it, d)) out.push(d);
    // The six nearest the current day, in date order
    out = out.sort(function (x, y) { return Math.abs(x - cur) - Math.abs(y - cur) || x - y; }).slice(0, 6).sort(function (x, y) { return x - y; });
    return out.map(function (d) { return { day: d, label: dayLabel(d) + (mine[d] ? ' · match day' : '') }; });
  }
  function moveItem(id, d) {
    var cur = addedItem(id); if (!cur) return id;
    if (cur.slots) {
      var c = slotMoves(cur).filter(function (x) { return x.d === d; })[0]; if (!c) return id;
      ilMoving = true; tp.removeItem(id); tp.addItem(Object.assign({}, cur, { day: dayLabel(c.d), slots: c.slots, when: c.when })); ilMoving = false;
      render(true); tp.say(cur.title + ' moved to ' + c.when + '.');
      return id;
    }
    if (cur.kind === 'trip') { moveTrip(id, d); return id; }
    // A place saved from the map keeps its id (poi:...), so the map still shows it as saved
    var nid = cur.kind === 'poi' || evOf(cur) ? cur.id : cur.kind === 'product' ? 'p:' + cur.id.split(':')[1] + ':' + dayLabel(d) : 'w:' + cur.id.split(':')[1] + ':moved:' + dayLabel(d);
    var nu = Object.assign({}, cur, { id: nid, day: dayLabel(d) });
    delete nu.matchName; // it was suggested for a match on its old day
    tp.removeItem(id); tp.addItem(nu);
    render(true);
    tp.say(cur.title + ' moved to ' + nu.day + '.');
    return nid;
  }
  function pmItem(id) {
    var it = addedItem(id); if (!it) return '<div class="plan-modal-body"><p class="cn-pp-text">This is no longer on your plan.</p></div>';
    var cl = tp.tlClash(id), mv = itemMoves(it), h = '<div class="plan-modal-body tp-pm-item">';
    h += '<p class="tp-pm-type">' + esc(it.kindLabel || 'Added') + '</p>';
    h += '<h2 class="cn-pp-title provenance-gap" id="tp-pm-title">' + esc(it.title) + '</h2>';
    h += '<dl class="pl-option-facts cn-pp-facts tp-pm-summary"><div><dt>When</dt><dd>' + esc(it.endDay ? (it.when || it.day + ' to ' + it.endDay) + ', ' + it.nights + (it.nights === 1 ? ' night' : ' nights') : it.day) + (it.matchName ? ', for ' + esc(it.matchName) : '') + '</dd></div>' +
      (itemPlace(it) ? '<div><dt>Where</dt><dd><span class="provenance-gap">' + esc(itemPlace(it)) + '</span></dd></div>' : '') +
      (it.note ? '<div><dt>Open</dt><dd><span class="provenance-gap">' + esc(it.note) + '</span></dd></div>' : '') + '</dl>';
    if (cl) {
      var who = cl.filter(function (c) { return !c.closed; }), shut = cl.some(function (c) { return c.closed; });
      h += '<p class="tp-tl-d-clash">' + (who.length ? 'Clashes with ' + esc(tp.list(who.map(function (c) { return c.name + ', ' + c.day; }))) + '. ' : '') + (shut ? '<span class="provenance-gap">It is closed that day (opening hours).</span> ' : '') + 'Nothing has been moved.</p>';
    }
    if (it.kind === 'screening') h += '<p class="tp-pm-note">A screening is for one match, so it stays on that match’s day. Remove it if your plans change.</p>';
    else if (tp.evFixed(it)) h += '<p class="tp-pm-note">It\u2019s on this day only during your stay. Remove it if your plans change.</p>';
    else if (!mv.length) h += '<p class="tp-pm-note">No other days fit it now. Remove it, or change your days.</p>';
    // Move to another day opens the calendar as the next level (11 Dec 2026; it was a row of day pills)
    h += '<div class="tp-pm-acts">' + (it.kind !== 'screening' && mv.length ? '<button type="button" class="tp-link" data-open="move:' + esc(id) + '" aria-haspopup="dialog"><span class="tp-u">Move to another day</span></button>' : '') +
      '<button type="button" class="tp-link" data-pm-remove="' + esc(id) + '">' + window.tpIcons.remove + '<span class="tp-u">Remove from plan</span></button></div>';
    h += '<p class="tp-pm-said" aria-hidden="true">' + esc(F.saidText) + '</p></div>';
    return h;
  }
  // The sheet over the plan (the frame's stacked form)
  tp.openSheet = function (id, opener) { openPm(id, opener, true); };
  // The day's sheet moved to the day before or after (v1-plan.js): the open level is now that day's, so back from a drill-down returns to it
  tp.sheetSwap = function (id) { if (F.open) { F.open.id = id; if (!F.history.length) F.root = id; } };
  tp.sheetSaid = function (t) { said(t); tp.say(t); };   // Home's Pick another team sheet: each change, on its Save bar (check 10)
  tp.moveItem = moveItem; // the plan's hold-and-drag
  // The days a dragged item may land on: a trip only on the start days it runs; anything else on any day it is open in
  // their days (every day of the axis without days)
  tp.itemStarts = function (id) {
    var it = addedItem(id); if (!it) return [];
    if (it.slots) return slotMoves(it).map(function (c) { return c.d; }).concat([tp.dayOf(it.day)]);
    if (it.kind === 'trip') return tripMoves(id, true).map(function (m) { return m.start; }).concat([it.start]);
    var s = stay(), a = s ? Math.max(0, s.a) : 0, z = s ? Math.min(43, s.z) : 43, out = [];
    for (var d = a; d <= z; d++) if (openOn(it, d)) out.push(d);
    var cur = tp.dayOf(it.day); if (out.indexOf(cur) < 0) out.push(cur);
    return out;
  };
  // More detail inside a sheet drills down (17 Nov, CLAUDE.md check 10): the frame's push and pop (masters/sheet-frame)
  /* ---------- Host city sheet (Home, 19 Nov, Figma 385:649) ----------
     From a city card or a map pin on Home: one NSW stadium, highlights of its area (19 Nov), its matches (each drills down to the match), places near it
     to eat or see (each drills down to the place), places to stay (no data yet: its empty state says so) and the
     curated day trips from that city (listed; they are fitted around your matches in Plan your 3rd half). */
  var HOSTS = /* catalogue:HOSTS */{"Sydney Football Stadium":{"title":"Sydney – Moore Park","base":"sydney","img":"sydney-football-stadium"},"Stadium Australia":{"title":"Sydney – Olympic Park","base":"sydney","img":"stadium-australia"},"Newcastle Stadium":{"title":"Newcastle","base":"newcastle","img":"Newcastle baths"}}/* end catalogue */;
  tp.hosts = HOSTS;
  tp.hostMatches = function (v) { return (window.cnFixtures || []).filter(function (f) { return f.v === v; }).map(function (f) { return tp.match(f.d + '|' + (f.t || f.s)); }).filter(Boolean); };
  function pmCity(v) {
    var c = HOSTS[v], ms = tp.hostMatches(v), pois = POI ? POI.pois.filter(function (q) { return q.near === v; }) : [];
    var trips = TRIPS.filter(function (t) { return t.kind === 'day' && t.bases.indexOf(c.base) > -1; }).sort(byTravel(c.base));
    var h = '<div class="plan-modal-img ph-img" data-img="' + esc(c.img) + '" role="img" aria-label="' + esc(IMG(c.title)) + '"></div><div class="plan-modal-body tp-pm-city">';
    h += '<h2 class="cn-pp-title" id="tp-pm-title">' + esc(c.title) + '</h2>';
    h += '<p class="cn-pp-venue">' + esc(VN(v)) + ' \u00b7 ' + ms.length + (ms.length === 1 ? ' match' : ' matches') + '</p>';
    // Highlights of the area (19 Nov, gap field highlights, §16): none, no heading
    var hl = (window.cnHostHighlights || {})[v] || [];
    if (hl.length) h += '<h3 class="cn-pp-h">Highlights</h3><ul class="tp-city-hl">' + hl.map(function (x) {
      return '<li><span class="tp-city-hl-t provenance-gap">' + esc(x.venue ? VN(v) : x.title) + '</span><span class="tp-city-hl-p provenance-gap">' + esc(x.text) + '</span></li>';
    }).join('') + '</ul>';
    h += '<h3 class="cn-pp-h">Match day</h3><ol class="tp-ko-list">' + ms.map(function (m) {
      var f = m.f;
      return '<li><button type="button" class="tp-ko-row" data-open="match:' + esc(m.key) + '" aria-haspopup="dialog"><span class="tp-ko-d">' + esc(f.d) + (f.k ? ', ' + esc(f.k) : '') + '</span><span class="tp-ko-s">' + esc(f.t || f.s.replace(/ \(\d+\)$/, '')) + '</span><span class="tp-ko-v">' + esc(f.t ? f.s : 'Teams known when the pools finish') + '</span></button></li>';
    }).join('') + '</ol>';
    h += '<p class="tp-city-ph">[One line on getting to ' + esc(VN(v)) + ' by public transport]</p>';
    h += '<h3 class="cn-pp-h">Near the stadium</h3>' + (pois.length ? '<ul class="tp-ko-list">' + pois.map(function (q) {
      return '<li><button type="button" class="tp-ko-row" data-open="poi:' + esc(q.id) + '" aria-haspopup="dialog"><span class="tp-ko-s">' + esc(q.title) + '</span><span class="tp-ko-v">' + esc(q.cat) + ' \u00b7 ' + esc(q.area) + '</span></button></li>';
    }).join('') + '</ul>' : '<p class="tp-city-empty">Nothing listed near this stadium yet.</p>');
    // Places to stay: no accommodation is tied to a stadium in the data yet (distance_to_venue is a gap field)
    h += '<h3 class="cn-pp-h">Where to stay</h3><p class="tp-city-empty">Places to stay near the stadium are to come.</p>';
    h += '<h3 class="cn-pp-h">Day trips from ' + esc(CITY[c.base]) + '</h3>' + (trips.length ? '<ul class="tp-ko-list">' + trips.map(function (t) {
      return '<li><span class="tp-ko-s tp-city-trip">' + esc(t.title) + '</span><span class="tp-ko-v">' + esc(getThere(t, c.base)) + '</span></li>';
    }).join('') + '</ul><p class="tp-ko-note">Pick your teams and set your days in Plan your 3rd half, and these are fitted around your matches.</p>' : '<p class="tp-city-empty">No day trips from here yet.</p>');
    return h + '</div>';
  }
  /* A stadium, from its pin on the trip map (9 Dec 2026, asked for: a stay near the ground sat over its pin and opened the
     stay form). The ground and how to get there lead; then the matches there, each drilling down to its own sheet. Where they
     stay is one quiet line with Change, and nothing asks for it when it is not set: the route then starts from the city
     centre and says so. Times and services are the prototype's sample details (pink with Annotations on). Placeholder copy. */
  function pmStadium(v) {
    var c = HOSTS[v], r = goRoute({ v: v }), own = userMatchesAt(v), ms = own.length ? own : tp.hostMatches(v);
    var h = (c ? '<div class="plan-modal-img ph-img" data-img="' + esc(c.img) + '" role="img" aria-label="' + esc(IMG(VN(v))) + '"></div>' : '') + '<div class="plan-modal-body tp-pm-stadium">';
    h += '<h2 class="cn-pp-title" id="tp-pm-title" tabindex="-1">' + esc(VN(v)) + '</h2>';
    if (c) h += '<p class="cn-pp-venue">' + esc(c.title.replace(' \u2013 ', ', ')) + '</p>';
    h += '<h3 class="cn-pp-h">Getting there</h3>';
    if (r) {
      h += '<p class="tp-go-p"><span class="provenance-gap">' + esc(goLine(r)) + '</span></p>';
      if (!r.fromDefault) h += '<p class="tp-pm-note tp-st-stay">' + esc(r.from) + ' is where you\u2019re staying. <button type="button" class="tp-link" data-go-stay>Change</button></p>';
      h += goMap(r);
      h += '<p class="tp-pm-links"><a class="tp-link" href="https://transportnsw.info/trip" target="_blank" rel="noopener">Plan this trip on Transport NSW<span class="visually-hidden"> (opens in a new tab)</span></a></p>';
    } else h += '<p class="tp-city-ph">[One line on getting to ' + esc(VN(v)) + ' by public transport]</p>';
    h += '<h3 class="cn-pp-h">' + (own.length ? 'Your matches here' : 'Matches here') + '</h3><ol class="tp-ko-list">' + ms.map(function (m) {
      var f = m.f;
      return '<li><button type="button" class="tp-ko-row" data-open="match:' + esc(m.key) + '" aria-haspopup="dialog"><span class="tp-ko-d">' + esc(f.d) + (f.k ? ', ' + esc(f.k) : '') + '</span><span class="tp-ko-s">' + esc(matchName(f)) + '</span></button></li>';
    }).join('') + '</ol>';
    return h + '</div>';
  }
  function userMatchesAt(v) { return (tp.own() ? tp.userMatches() : []).filter(function (m) { return m.f.v === v && !m.f.a; }).concat(koOnDays().filter(function (m) { return m.f.v === v; })); }
  function openPm(id, opener, stacked, swap) {
    /* From the trip map: a stadium's own sheet, and where they stay as a small card. No pin opens a form (9 Dec 2026): the
       stay card has Change, which drills down to Where you're staying. */
    if (id.indexOf('stadium:') === 0 || id.indexOf('stay:') === 0) {
      var isSt = id.charAt(2) === 'a' && id.indexOf('stadium:') === 0, nm = id.slice(id.indexOf(':') + 1);
      if (isSt ? !(GEO && GEO.venues[nm]) : placesOf().indexOf(nm) < 0) return false;
      if (!swap) { pmClearHistory(); F.root = id; saveOff(); }
      tlIdeasReturn(); F.saidText = ''; F.openerEl = null;
      pmBody.innerHTML = isSt ? pmStadium(nm) : '<div class="plan-modal-body tp-pm-stay"><h2 class="cn-pp-title" id="tp-pm-title" tabindex="-1">' + esc(nm) + '</h2>' +
        '<p class="tp-go-p">You\u2019re staying here. Ideas start near it, and match days show your own way there and back.</p>' +
        '<p class="tp-pm-links"><button type="button" class="tp-link" data-go-stay>Change where you\u2019re staying</button></p></div>';
      pmBody.scrollTop = 0; pmKind.classList.remove('is-date'); pmKind.textContent = isSt ? 'Stadium' : 'Your stay';
      F.open = { id: id, opener: opener && opener.dataset.open };
      if (swap) return true;
      if (stacked) F.showStacked(opener, isSt); else F.show(true, isSt);
      tp.say((isSt ? VN(nm) : nm) + ', details opened.'); notesRefresh();
      return true;
    }
    /* Sort your ideas (17 Dec 2026, Mopo's shortlist with a best fit): the shortlist as a deck, one idea at a time. Each card says the day
       it fits best and why, puts it there in one tap, or takes another day from the chips; Later sends it to the back and Remove
       takes it out of the shortlist. Opened from the shortlist row at the top of the open plan, so it stacks over the plan (check 10) */
    /* What's new (17 Dec 2026, Mopo): the badge on the 3rd half tab opens it. What was added on Home comes first, one card each,
       already on its day (a match or event has a date; an idea went on a day with room), with Got it; then the shortlist's ideas to
       sort, as Sort your ideas. With nothing new from Home it is Sort your ideas. Opened from Home, so it is a sheet over the page */
    if (id === 'new') {
      if (!newsList().length) return pileIdeas().length ? openPm('sort', opener, stacked, swap) : false;
      if (!swap) { pmClearHistory(); F.root = id; saveOff(); nwSeen = 0; }
      tlIdeasReturn(); F.saidText = ''; F.openerEl = null;
      pmBody.innerHTML = '<div class="plan-modal-body tp-pm-sort tp-pm-new">' + newHtml() + '</div>';
      pmBody.scrollTop = 0; pmKind.classList.remove('is-date'); pmKind.textContent = 'New in your plan';
      F.open = { id: id, opener: opener && opener.dataset.open };
      if (swap) return true;
      if (stacked) takeOver(opener); else F.show(true, true);
      tp.say('What\u2019s new, opened.'); notesRefresh();
      return true;
    }
    if (id === 'sort') {
      if (!stayGrid() && !pileIdeas().length) return false;
      if (!swap) { pmClearHistory(); F.root = id; saveOff(); sortSel = null; sortDone = 0; }
      tlIdeasReturn(); F.saidText = ''; F.openerEl = null;
      pmKind.classList.remove('is-date');
      pmBody.innerHTML = '<div class="plan-modal-body tp-pm-sort">' + sortHtml() + '</div>';
      pmBody.scrollTop = 0;
      F.open = { id: id, opener: opener && opener.dataset.open };
      if (swap) return true;
      if (stacked) takeOver(opener); else F.show(true, true);
      tp.say('Sort your ideas, opened.'); notesRefresh();
      return true;
    }
    // Pick another team, from Home (3 Dec 2026): the team grid, drawn by v1-phase.js; picks add or take off teams, with Save
    if (id === 'team') {
      if (!window.exHomeTeam) return false;
      if (!swap) { pmClearHistory(); F.root = id; saveOff(); }
      tlIdeasReturn(); F.saidText = ''; F.openerEl = null;
      pmBody.innerHTML = '<div class="plan-modal-body tp-pm-pickteam"><h2 class="cn-pp-title" id="tp-pm-title" tabindex="-1">Pick another team</h2>' +
        '<p class="tp-pm-note">Pick as many as you like.</p>' + window.exHomeTeam.grid() + '</div>';
      pmBody.scrollTop = 0; pmKind.classList.remove('is-date'); pmKind.textContent = 'Your team';
      F.open = { id: id, opener: opener && opener.dataset.open };
      if (swap) return true;
      F.show(true, false); tp.say('Pick another team, opened.'); notesRefresh();
      return true;
    }
    /* Your matches (9 Dec 2026, from testing: once the plan was open nothing led back to which matches you're going to). The
       matches in the opening sentence open the question's own list here, as its dates open Your days and its place opens
       Where you're staying. The list is v1-flow-c.js's; a pick applies at once, so each is named on the Save bar (check 10). */
    if (id === 'matches') {
      var MS = window.tpFlowC && window.tpFlowC.matchesSheet ? window.tpFlowC.matchesSheet() : null; if (!MS) return false;
      if (!swap) { pmClearHistory(); F.root = id; saveOff(); }
      tlIdeasReturn(); F.saidText = ''; F.openerEl = null;
      pmBody.innerHTML = '<div class="plan-modal-body tp-pm-matches"><h2 class="cn-pp-title" id="tp-pm-title" tabindex="-1">' + esc(MS.title) + '</h2>' +
        (MS.note ? '<p class="tp-pm-note">' + esc(MS.note) + '</p>' : '') + '</div>';
      pmBody.firstChild.appendChild(MS.el);
      pmBody.scrollTop = 0; pmKind.classList.remove('is-date'); pmKind.textContent = 'Your matches';
      F.open = { id: id, opener: opener && opener.dataset.open };
      if (swap) return true;
      if (stacked) F.showStacked(opener, true); else F.show(true, true);
      tp.say('Your matches, opened.'); notesRefresh();
      return true;
    }
    // Move: a calendar of the days it can go on (11 Dec 2026). Drills down from a day's sheet or an item's sheet
    if (id.indexOf('move:') === 0) {
      var mit = addedItem(id.slice(5)); if (!mit) return false;
      if (!swap) { pmClearHistory(); F.root = id; saveOff(); }
      tlIdeasReturn(); F.saidText = ''; F.openerEl = null;
      if (!moveSel || moveSel.id !== mit.id) moveSel = { id: mit.id, c: null };
      pmBody.innerHTML = '<div class="plan-modal-body tp-pm-pick tp-pm-move">' + pmMove(mit) + '</div>';
      pmBody.scrollTop = 0; pmKind.classList.remove('is-date'); pmKind.textContent = 'Move';
      F.open = { id: id, opener: opener && opener.dataset.open };
      if (swap) { pmTall(); return true; }
      if (stacked) F.showStacked(opener, true); else F.show(true, true);
      tp.say('Move ' + mit.title + ', opened.'); notesRefresh();
      return true;
    }
    /* A day of the plan (9 Dec 2026, asked for): opened from the calendar in Your plan, drawn by v1-plan.js. Every change in
       it shows where it was made, so it has no Save bar. */
    if (id.indexOf('day:') === 0) {
      var DV = window.tpPlan && window.tpPlan.dayView ? window.tpPlan.dayView(+id.slice(4)) : null; if (!DV) return false;
      if (!swap) { pmClearHistory(); F.root = id; saveOff(); }
      tlIdeasReturn(); F.saidText = ''; F.openerEl = null;
      pmBody.innerHTML = '<div class="plan-modal-body tp-pm-day">' + DV.html + '</div>';
      pmBody.scrollTop = 0; pmKind.classList.remove('is-date'); pmKind.textContent = DV.title; pmKind.classList.add('is-date'); // the date heads the sheet, in place of Your day (12 Dec 2026, asked for); it follows Previous and Next
      F.open = { id: id, opener: opener && opener.dataset.open };
      if (swap) return true;
      if (stacked) F.showStacked(opener, true); else F.show(true, true);
      tp.say(DV.title + ', opened.'); notesRefresh();
      return true;
    }
    var isMatch = id.indexOf('match:') === 0, isItem = id.indexOf('item:') === 0, isDays = id === 'days' || id === 'days:stay';
    var isKo = id.indexOf('ko:') === 0, isWt = id.indexOf('wt:') === 0, isIdeas = id.indexOf('ideas:') === 0;
    var isPoi = id.indexOf('poi:') === 0, isIdea = id.indexOf('idea:') === 0, isCity = id.indexOf('city:') === 0, isPick = id.indexOf('ideaday:') === 0;
    var pickI = isPick ? ideaOf(id.slice(8)) : null; if (isPick && !pickI) return false;
    if (isCity && !HOSTS[id.slice(5)]) return false;
    var poiP = isPoi && POI ? POI.pois.filter(function (q) { return q.id === id.slice(4); })[0] : null;
    // An idea's key is idea:i:<id>@<day>; one in the plan can come without its day (its pin on the trip map), and then opens at
    // its first day in the plan (13 Dec 2026: without the @, the id lost its last letter, so nothing opened)
    var ideaK = isIdea ? id.slice(5) : '', ideaAt = ideaK.lastIndexOf('@'); if (ideaAt < 0) ideaAt = ideaK.length;
    var ideaI = isIdea ? ideaOf(ideaK.slice(2, ideaAt)) : null;
    var ideaD = ideaAt < ideaK.length ? +ideaK.slice(ideaAt + 1) : isIdea ? slotDays(addedItem(ideaK.slice(0, ideaAt)))[0] : null;
    if ((isPoi && !poiP) || (isIdea && (!ideaI || !(ideaD >= 0)))) return false;
    if (!swap) pmClearHistory();
    tlIdeasReturn(); // the ideas list is lent to the sheet; take it back before the body is replaced
    var x = isCity ? { type: 'city' } : isPoi ? { type: 'poi' } : isPick ? { type: 'pick' } : isIdea ? { type: 'idea' } : isIdeas ? { type: 'ideas' } : isKo ? { type: 'ko' } : isWt ? { type: 'wt' } : isDays ? { type: 'days' } : isMatch ? { type: 'match', m: tp.match(id.slice(6)) } : isItem ? { type: 'item', it: addedItem(id.slice(5)) } : MODAL[id];
    if (!x || (isMatch && !x.m) || (isItem && !x.it)) return false;
    F.saidText = '';
    if (!swap) { F.root = id; saveOff(); }
    // Products, curated trips and watch spots open as sheets too (16 Nov), not full-screen pages: the page stays in view
    // above, and the cross, the scrim or Escape closes them
    var isRoute = x.type === 'route', asSheet = isCity || isMatch || isRoute || isDays || isKo || isWt || isIdeas || x.type === 'product' || x.type === 'trip' || x.type === 'spot' || x.type === 'fanspot' || isPoi || isIdea || isPick || isItem;
    F.openerEl = null;
    if (isPick) pickSel = null;
    pmBody.innerHTML = isCity ? pmCity(id.slice(5)) : isPoi ? pmPoi(poiP) : isPick ? '<div class="plan-modal-body tp-pm-pick">' + pmPick(pickI) + '</div>' : isIdea ? '<div class="plan-modal-body tp-pm-idea">' + ideaDetail(ideaI, ideaD, true, !!(opener && opener.closest && !opener.closest('.pd, .rb-list, #tp-dc'))) + '</div>' : isIdeas ? '<div class="plan-modal-body tp-pm-ideas"></div>' : isKo ? pmKo(id.slice(3)) : isWt ? pmWt(id.slice(3)) : isDays ? pmDays() : isMatch ? pmMatch(id.slice(6)) : isItem ? pmItem(id.slice(5)) : x.type === 'product' ? pmProduct(id, x) : x.type === 'trip' ? pmTrip(id, x) : isRoute ? pmRoute(id, x) : x.type === 'fanspot' ? pmFanSpot(id, x) : pmSpot(id, x);
    if (isIdeas) { if (!swap) tlIdeasAdded = []; pmBody.firstChild.appendChild(tlIdeas); tlIdeas.hidden = false; tlIdeasDay = +id.slice(6); renderTlIdeas(); }
    pmBody.scrollTop = 0;
    pmKind.classList.remove('is-date'); pmKind.textContent = isPick ? 'Choose a day' : isCity ? 'Host city' : isPoi ? (poiP.near === 'village' ? 'Near the fan village' : 'Near the stadium') : isIdea ? 'Idea for a free day' : isIdeas ? 'Ideas for a free day' : isKo ? LR_C + ' in NSW' : isWt ? 'Where to watch in NSW' : isDays ? (dStay ? 'Your trip' : 'Your days') : isMatch ? 'Match' : isItem ? 'On your plan' : x.type === 'product' ? thirdName() : x.type === 'trip' ? (x.t.kind === 'day' ? 'Day trip' : 'Longer trip') : isRoute ? 'Match day' : x.type === 'fanspot' ? 'Where to watch' : (SPOT_TYPE[x.sp.type] || 'Where to watch');
    F.open = { id: id, opener: opener && opener.dataset.open };
    if (swap) { if (isPick) pmTall(); return true; } // a sheet over a sheet (pmPush, pmPop): the sheet is already open, only its content changes
    if (stacked) {
      // Over the open plan: the stacked-sheet pattern does the motion, scrim, Tab, Escape, drag and focus return
      F.showStacked(opener, isMatch || isDays || isIdeas);
      tp.say(isPick ? 'Choose a day for ' + pickI.title + ', opened.' : isPoi || isIdea ? (isPoi ? poiP.title : ideaI.title) + ', details opened.' : isIdeas ? 'Ideas for ' + (freeInfo(tlIdeasDay) || {}).label + ', opened.' : isKo || isWt ? pmKind.textContent + ', opened.' : isDays ? (dStay ? 'Where you\u2019re staying, opened.' : 'Your days, opened. Pick your first day, then your last.') : (isMatch ? matchName(x.m.f) + ', ' + x.m.f.d : x.it ? x.it.title + ', ' + x.it.day : x.p ? x.p.title + (x.f ? ', ' + x.f.d : '') : '') + ', details opened.');
      notesRefresh();
      return;
    }
    F.show(asSheet, isMatch || isDays);
    tp.say(isPick ? 'Choose a day for ' + pickI.title + ', opened.' : isCity ? HOSTS[id.slice(5)].title + ', details opened.' : isPoi || isIdea || isItem ? (isPoi ? poiP.title : isIdea ? ideaI.title : x.it.title) + ', details opened.' : isKo || isWt ? pmKind.textContent + ', opened.' : isDays ? (dStay ? 'Where you\u2019re staying, opened.' : 'Your days, opened. Pick your first day, then your last.') : (isMatch ? matchName(x.m.f) + ', ' + x.m.f.d : x.type === 'product' ? x.p.title : x.type === 'trip' ? x.t.title : isRoute ? 'Getting there and back, ' + matchName(x.m.f) : (x.sp || x.s).name) + (asSheet ? ', details opened.' : ', page opened.'));
    notesRefresh();
  }
  /* A calendar drilled from a short sheet (Move, Choose a day) rises to the sheet's full height (11 Dec 2026, asked for: it
     kept the short height it opened at, so the calendar was cut off under Move here). It glides up, and going back keeps it */
  function pmTall() {
    if (F.stacked || wideModal() || !pm.classList.contains('is-sheet')) return;
    var from = pm.offsetHeight; pm.style.height = '88%'; var to = pm.offsetHeight;
    if (to - from > 1 && !reduce.matches && pm.animate) pm.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 320, easing: 'cubic-bezier(.3, .2, .25, 1)' });
  }
  // Move: tap a day (and a part of it if both are free), then Move here
  pmBody.addEventListener('click', function (e) {
    if (!F.open || F.open.id.indexOf('move:') !== 0) return;
    var id = F.open.id.slice(5), it = addedItem(id); if (!it) return;
    var dB = e.target.closest('[data-mv-day]'), bB = e.target.closest('[data-mv-blk]'), ok = e.target.closest('[data-mv-ok]');
    var ch = moveChoices(it);
    if (dB) {
      var d = +dB.dataset.mvDay, on = ch.filter(function (c) { return c.d === d; }), keep = moveSel && moveSel.c && on.filter(function (c) { return sameChoice(c, moveSel.c); })[0];
      moveSel = { id: id, c: keep || on[0] || null };
      pmMoveDraw('[data-mv-day="' + d + '"]'); tp.say(moveSel.c ? 'Moves to ' + moveSel.c.when + '.' : '');
      return;
    }
    if (bB) {
      var cur = moveSel && moveSel.c, on2 = cur ? ch.filter(function (c) { return c.d === cur.d; }) : [], c2 = on2[+bB.dataset.mvBlk];
      if (c2) { moveSel = { id: id, c: c2 }; pmMoveDraw('[data-mv-blk="' + bB.dataset.mvBlk + '"]'); tp.say('Moves to ' + c2.when + '.'); }
      return;
    }
    if (ok && moveSel && moveSel.c) {
      var c = moveSel.c, nid = id; moveSel = null;
      if (it.slots) { ilMoving = true; tp.removeItem(id); tp.addItem(Object.assign({}, it, { day: dayLabel(c.d), slots: c.slots, when: c.when })); ilMoving = false; render(true); }
      else nid = moveItem(id, c.d) || id;
      var line = it.title + ' moved to ' + c.when + '.';
      tp.say(line);
      if (window.tpPlan) window.tpPlan.render();
      /* An idea that takes part of a day lands on that day's sheet (12 Dec 2026, asked for): in its first free part, lifted
         for a moment, with a line saying it can be dragged or moved to another part. The change shows there, so no toast */
      if (it.slots && window.tpPlan && window.tpPlan.dayView) {
        tp.planLift = it.id;
        var tp0 = F.history.length ? F.history[F.history.length - 1] : null;
        if (tp0 && tp0.id.indexOf('day:') === 0) { pmPop(); window.tpPlan.showDay(c.d); }
        else openPm('day:' + c.d, null, false, true);
        tp.say(line + ' Drag it by its handle, or use its menu, to change the time or day.');
        // One line saying where it went (round 2 testing, 14 Dec 2026: the day opened with nothing saying it had moved)
        var moved = 'Moved to ' + c.when + '.';
        setTimeout(function () { tp.toast(moved); }, 0);
        return;
      }
      // Back to where Move was pressed: the day's sheet or the item's sheet (its id can change with the day), or the plan
      var quiet = false;   // back on the item's own sheet, its When line shows the new day: no toast (check 11)
      if (F.history.length) { var top = F.history[F.history.length - 1]; if (top.id === 'item:' + id) { top.id = 'item:' + nid; quiet = true; } pmPop(); }
      else { var nb = phone.querySelector('[data-open="move:' + CSS.escape(nid) + '"]'); if (nb) { F.openerEl = nb; if (F.stacked && tp.stackSetOpener) tp.stackSetOpener(nb); } closePm(); }   // focus back on its Move, in its new row
      // See the day (11 Dec 2026, asked for): the toast offers the day it went to, unless the open day's sheet already shows it
      var P = window.tpPlan, see = P && P.showDay && !P.dayShown(c.d) ? { label: 'See the day', fn: function () { P.showDay(c.d); } } : null;
      if (!quiet) setTimeout(function () { tp.toast(line, see); }, 0);
    }
  });
  // What's new: Got it moves on, Remove takes it off the plan, Go to the day opens the plan there, Open your plan at the end
  pmBody.addEventListener('click', function (e) {
    if (!F.open || F.open.id !== 'new' || sortBusy) return;
    var B = window.v1Badge, card = pmBody.querySelector('[data-nw]'), it = card ? addedItem(card.dataset.nw) : null;
    var ok = e.target.closest('[data-nw-ok]'), rm = e.target.closest('[data-nw-rm]'), dy = e.target.closest('[data-nw-day]'), pl = e.target.closest('[data-nw-plan]');
    if (pl) { closePm(); tp.openTimeline(); return; }
    if (!it || !B) return;
    if (ok) { B.drop(it.id); nwSeen++; tp.say(it.title + ', seen.'); nwDraw(true); return; }
    if (rm) { B.drop(it.id); tp.removeItem(it.id); said(it.title + ' removed from your plan.'); tp.say(it.title + ' removed from your plan.'); nwDraw(true); return; }
    if (dy) { B.drop(it.id); var act = seeDayAct(+dy.dataset.nwDay); if (act) act.fn(); }
  });
  /* Sort later (17 Dec 2026, Mopo: not sure of the day yet): the card goes to the back of the shortlist and the next comes up.
     A swipe does the same on a touch screen: to the left, Sort later; to the right, the last card comes back on top. The button
     stays, for a mouse, the keyboard and anyone who doesn't know to swipe; the card under the top one shows there are more */
  function sortLater(i, dir, from) {
    sortSel = null;
    if (dir > 0) { ilLiked = ilLiked.filter(function (x) { return x !== i.id; }).concat(i.id); tp.say(i.title + ' moved to the back of your shortlist.'); }
    else { var last = ilLiked[ilLiked.length - 1]; ilLiked = [last].concat(ilLiked.slice(0, -1)); var li = ideaOf(last); tp.say((li ? li.title : 'The last idea') + ', back on top.'); }
    ilSave(); sortDraw(dir > 0 ? '[data-so-later]' : null, true, dir < 0, from);
  }
  (function () {
    var sw = null, swallow = false;
    pmBody.addEventListener('pointerdown', function (e) {
      if (!F.open || F.open.id !== 'sort' || sortBusy || e.button) return;
      var card = e.target.closest('.v1-so-card'); if (!card || pileIdeas().length < 2) return;
      sw = { x: e.clientX, y: e.clientY, t: e.timeStamp, card: card, dx: 0, on: false, id: e.pointerId };
    });
    pmBody.addEventListener('pointermove', function (e) {
      if (!sw || e.pointerId !== sw.id) return;
      var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (!sw.on) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.5) { sw.on = true; try { sw.card.setPointerCapture(sw.id); } catch (er) { /* gone */ } }
        else if (Math.abs(dy) > 10) { sw = null; return; }
        else return;
      }
      sw.dx = dx; sw.card.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 40).toFixed(2) + 'deg)';
    });
    function up(e) {
      if (!sw || e.pointerId !== sw.id) return;
      var s0 = sw; sw = null; if (!s0.on) return;
      swallow = true; setTimeout(function () { swallow = false; }, 0);
      var v = Math.abs(s0.dx) / Math.max(1, e.timeStamp - s0.t), go = Math.abs(s0.dx) > 90 || (v > .6 && Math.abs(s0.dx) > 30);
      var from = s0.card.style.transform; s0.card.style.transform = '';
      var i = ideaOf(s0.card.dataset.so);
      if (go && i && e.type === 'pointerup') { sortLater(i, s0.dx < 0 ? 1 : -1, from); return; }
      if (!reduce.matches && s0.card.animate) s0.card.animate([{ transform: from }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
    pmBody.addEventListener('pointerup', up); pmBody.addEventListener('pointercancel', up);
    // A swipe that ends over a day or a button is not a tap on it
    pmBody.addEventListener('click', function (e) { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } }, true);
  })();
  // Sort your ideas: a day chip picks where it goes, Put adds it there, Later sends it to the back, Remove takes it out
  pmBody.addEventListener('click', function (e) {
    if (!F.open || F.open.id !== 'sort' || sortBusy) return;
    if (e.target.closest('[data-so-days]')) { var back = F.openerEl || phone.querySelector('#tp-cap [data-view="plan"]'); openDays(false, back); return; }
    var card = pmBody.querySelector('.v1-so-card'), g = stayGrid(); if (!card || !g) return;
    var i = ideaOf(card.dataset.so); if (!i) return;
    var stp = e.target.closest('[data-so-len]'), day = e.target.closest('[data-so-day]'), putB = e.target.closest('[data-so-put]'), later = e.target.closest('[data-so-later]'), rm = e.target.closest('[data-so-rm]');
    var days = sortDays(i, g), cur = sortSel && sortSel.iid === i.id && sortSel.c !== undefined ? sortSel.c : sortBest(i, g, days), n0 = sortN(i, g);
    if (stp) {
      // The first day stays if the new length still fits from it; otherwise the nearest first day that does
      if (+stp.dataset.soLen === n0) return;
      sortSel = { iid: i.id, n: +stp.dataset.soLen }; var starts = [];
      sortDays(i, g).forEach(function (x) { x.cs.forEach(function (cc) { starts.push(cc); }); });
      var at0 = cur ? cur.d : 0;
      sortSel.c = (cur && starts.filter(function (cc) { return cc.d === cur.d; })[0]) || starts.slice().sort(function (a, b) { return Math.abs(a.d - at0) - Math.abs(b.d - at0); })[0] || null;
      sortDraw('[data-so-len="' + stp.dataset.soLen + '"]');
      tp.say(lenName(sortN(i, g)) + (sortSel.c ? ', ' + sortSel.c.when : '') + '.');
      return;
    }
    if (day) {
      // The day's first free part (the parts are not shown, 17 Dec 2026); tapped again, it stays
      var d = +day.dataset.soDay, cs = (days.filter(function (x) { return x.d === d; })[0] || { cs: [] }).cs; if (!cs.length) return;
      var at = cur && cur.d === d ? cs.map(function (x) { return sameChoice(x, cur); }).indexOf(true) : -1;
      sortSel = { iid: i.id, n: n0, c: at > -1 ? cur : cs[0] };
      sortDraw('[data-so-day="' + d + '"]');
      tp.say('Goes on ' + sortSel.c.when + (sortSel.c.opt ? ' as an option' : '') + '.');
      return;
    }
    if (putB && cur) {
      var nu = i.ev ? evItem(i.ev, cur.d) : lenItem(i, n0, cur), line = i.title + ' put on ' + cur.when + (cur.opt ? ' as an option' : '') + '.';
      sortSel = null; sortDone++; tp.addItem(nu, true); ilPrune();   // quiet: the foot names it, so no first-save toast over it (check 11)
      render(true); renderBlk(); boRedraw(null, '');
      said(line); tp.say(line);
      sortDraw(null, true); return;
    }
    if (later) { sortLater(i, 1); return; }
    if (rm) {
      if (i.saved) tp.removeItem(i.itemId);
      sortSel = null; ilLiked = ilLiked.filter(function (x) { return x !== i.id; }); ilSave(); renderBlk(); boRedraw(null, '');
      said(i.title + ' taken off your shortlist.'); tp.say(i.title + ' taken off your shortlist.'); sortDraw(null, true);
    }
  });
  // Choose a day: tap a day to select it, a part of the day if there is a choice, and Add on this day to add it there
  pmBody.addEventListener('click', function (e) {
    if (!F.open || F.open.id.indexOf('ideaday:') !== 0) return;
    var iid = F.open.id.slice(8), i = ideaOf(iid), g = stayGrid(); if (!i || !g) return;
    var dBtn = e.target.closest('[data-pc-day]'), ok = e.target.closest('[data-pc-ok]'), stp = e.target.closest('[data-pc-len]');
    var pn = ilNeed(i) === 'two' ? lenPick(i, g, pickSel && pickSel.iid === iid ? pickSel.n : 0) : 1;
    if (stp) {
      // The start day stays where it is if the new length fits there; otherwise it moves to the nearest run that fits
      var n2 = +stp.dataset.pcLen; if (n2 === pn) return;
      var was = pickSel && pickSel.c, ch2 = ilChoices(asLen(i, n2), g, n2, true);
      var at = was ? ch2.free.filter(function (c) { return c.d === was.d; })[0] || (was.opt && ch2.opts.filter(function (c) { return c.d === was.d; })[0]) : null;
      var near = was ? ch2.free.slice().sort(function (x, y) { return Math.abs(x.d - was.d) - Math.abs(y.d - was.d); })[0] : ch2.free[0];
      pickSel = { iid: iid, n: n2, c: at || near || (was && ch2.opts.filter(function (c) { return c.d === was.d; })[0]) || ch2.opts[0] || null };
      pmPickDraw('[data-pc-len="' + n2 + '"]');
      tp.say(lenName(n2) + (pickSel.c ? ', goes on ' + pickSel.c.when + (pickSel.c.opt ? ' as an option' : '') : '') + '.');
      return;
    }
    if (dBtn) {
      var d = +dBtn.dataset.pcDay, ch = ilChoices(asLen(i, pn), g, pn, true), fr = ch.free.filter(function (c) { return c.d === d; }), op = ch.opts.filter(function (c) { return c.d === d; })[0];
      var keep = pickSel && pickSel.c && fr.filter(function (c) { return sameChoice(c, pickSel.c); })[0];
      pickSel = { iid: iid, n: pn, c: keep || fr[0] || op || null };
      pmPickDraw('[data-pc-day="' + d + '"]'); tp.say(pickSel.c ? 'Goes on ' + pickSel.c.when + (pickSel.c.opt ? ' as an option' : '') + '.' : '');
      return;
    }
    if (ok && pickSel && pickSel.c) {
      var pc = pickSel.c; pickSel = null;
      // The button adds the idea on the day chosen, wherever the calendar was opened from (9 Dec 2026, from testing: on an
      // idea's card Use this day only changed the suggested day, and people thought they had added it)
      var nu = lenItem(i, pn, pc), line = i.title + ' added to your plan on ' + pc.when + (pc.opt ? ' as an option' : '') + '.';
      var inDay = /^day:/.test(F.root || '');   // from a day's sheet in Your plan: it lands on another day, out of view, so a toast says where (check 11)
      tp.addItem(nu); tp.say(line + ' ' + state.added.length + ' added.');
      closePm();
      if (inDay) { setTimeout(function () { var sd = seeDayAct(pc.d); tp.toast(sd ? '' : i.title + ' added to your plan, ' + pc.when + '.', sd); }, 0); return; }
      setTimeout(function () { boRedraw('[data-open="item:' + CSS.escape(nu.id) + '"]', line); planToast(nu.id, i.title, true); }, 0);
    }
  });
  /* ---------- From the team cards (redesigned 16 Nov): small sheets, never a page jump ----------
     The knockout line opens the knockout path in NSW; See where to watch all N opens the screenings for each of the
     team's matches (with Add); Watch in NSW on a row opens that match's sheet at Where to watch it in NSW; Plan around
     your match day opens the days sheet. */
  function pmKo(key) {
    var c = tp.teams[key], ko = (window.cnFixtures || []).filter(function (f) { return !/^Pool /.test(f.s) && !f.a; });
    var mine = c ? ko.filter(function (f) { return f.t && f.t.indexOf(c.pool) > -1; })[0] : null, h = '<div class="plan-modal-body tp-pm-ko">';
    h += '<h2 class="cn-pp-title" id="tp-pm-title">' + (c ? esc(c.name) + '\u2019s way through' : LR_C + ' in NSW') + '</h2>';
    if (mine) {
      var pos = /(\w+) Pool /.exec(mine.t.split(' v ').filter(function (x) { return x.indexOf(c.pool) > -1; })[0])[1];
      h += '<p class="tp-ko-lead">If ' + esc(c.name) + ' finishes ' + (pos === '2nd' ? 'second' : pos === '1st' ? 'first' : esc(pos)) + ' in ' + esc(c.pool) + ', its Round of 16 match is in Sydney: <b>' + esc(mine.d) + (mine.k ? ', ' + esc(mine.k) : '') + ', ' + esc(VN(mine.v)) + '</b> (' + esc(mine.t) + ').</p>';
    } else if (c) h += '<p class="tp-ko-lead">' + esc(c.name) + '\u2019s Round of 16 would be interstate. If it goes through, the semi-finals and the final are in Sydney.</p>';
    h += '<p class="tp-ko-note">' + LR_C + ' in NSW, all in Sydney. Teams are known when the pools finish.</p><ol class="tp-ko-list">' + ko.map(function (f) {
      var hit = mine && f === mine;
      var mk = f.d + '|' + (f.t || f.s), row = '<span class="tp-ko-d">' + esc(f.d) + (f.k ? ', ' + esc(f.k) : '') + '</span><span class="tp-ko-s">' + esc(f.s.replace(/ \(\d+\)$/, '')) + (f.t ? ': ' + esc(f.t) : '') + '</span><span class="tp-ko-v">' + esc(VN(f.v)) + '</span>';
      return '<li' + (hit ? ' class="is-hit"' : '') + '>' + (tp.match(mk) ? '<button type="button" class="tp-ko-row" data-open="match:' + esc(mk) + '" aria-haspopup="dialog">' + row + '</button>' : row) + '</li>';
    }).join('') + '</ol></div>';
    return h;
  }
  function pmWt(name) {
    var ms = watchMatches().filter(function (m) { return m.f.t.split(' v ').indexOf(name) > -1; });
    var h = '<div class="plan-modal-body tp-pm-wt"><h2 class="cn-pp-title" id="tp-pm-title">Find the fan zones for ' + esc(name) + '</h2>' +
      '<p class="tp-ko-note">' + ms.length + (ms.length === 1 ? ' match' : ' matches') + ', each at fan zones, pubs and clubs in NSW. Add the one you\u2019ll go to. Venues are examples until real ones are supplied.</p>';
    ms.forEach(function (m) { h += '<section class="tp-wt-m">' + matchLine(m) + venueRows([m], evKey([m])) + '</section>'; });
    return h + '</div>';
  }
  tp.openMatchAt = function (key, opener, where) {
    openPm('match:' + key, opener); F.openerEl = opener || null;
    var t = pm.querySelector(where === 'ticket' ? '[data-pm-ticket]' : '#tp-pm-watch-h');
    if (!t) return;
    if (where !== 'ticket') { t.tabIndex = -1; pmBody.scrollTop = Math.max(0, t.getBoundingClientRect().top - pmBody.getBoundingClientRect().top + pmBody.scrollTop - 12); }
    t.focus({ preventScroll: where !== 'ticket' });
  };
  phone.addEventListener('click', function (e) {
    if (pm.contains(e.target)) return;
    var w = e.target.closest('[data-open-watch]');
    if (w) { tp.openMatchAt(w.dataset.openWatch, w, 'watch'); return; }
    var k = e.target.closest('[data-ko]');
    if (k) { openPm('ko:' + k.dataset.ko, k); F.openerEl = k; return; }
    var wt = e.target.closest('[data-watch-team]');
    if (wt) { openPm('wt:' + wt.dataset.watchTeam, wt); F.openerEl = wt; return; }
    var pd = e.target.closest('[data-plan-days]');
    if (pd) { openDays(false, pd); return; } // Every NSW match's Plan around your match days
  });

  /* ---------- Your days, and where you're staying, in a sheet (16 Nov) ----------
     Every way to the days from elsewhere on the page (Staying longer? Set your days, Set your days to see what fits,
     Change, the plan's Add your days) opens this sheet where the person is, instead of jumping the page down to
     Your days: the calendar is inline (October and November 2027, the tournament and two days either side), their NSW
     matches are marked, the first tap sets the first day and the second the last. Add where you're staying opens the
     same sheet on the staying question. Nothing moves behind it, and closing returns focus to what opened it. */
  var dsel = null, dStay = false, pmAnchor = null, sheetQ = '';
  /* Unconfirmed days are kept (21 Nov, check 10's "unconfirmed input"): days picked but not yet confirmed with Use these
     dates survive closing the sheet any way (cross, Escape, grabber, a tap outside) and come back when it reopens, with
     "Not saved yet". The draft is dropped by Use these dates, Remove my days, or the confirmed days changing elsewhere
     (base no longer matches). In memory only: a reload starts from the confirmed days. */
  var dDraft = null;
  function dKey(r) { return r ? r.a + '-' + r.z : ''; }
  function dSame(x, r) { return !x && !r ? true : !x || !r ? false : x.a === r.a && x.z === r.z; }
  function dStart() {
    var r = dRange();
    if (dDraft && dDraft.base === dKey(r)) return dDraft.sel ? { a: dDraft.sel.a, z: dDraft.sel.z } : null;
    dDraft = null; return r;
  }
  // What the opener sits in (a day's block), so focus and the page can be held even when the opener itself is rebuilt
  function anchorOf(op) { var c = op && op.closest('[data-blk], [id]'); return !c ? null : c.dataset.blk ? '[data-blk="' + CSS.escape(c.dataset.blk) + '"]' : '#' + CSS.escape(c.id); }
  function dRange() { var t = trip() || {}; return t.from && t.to ? { a: tp.isoDay(t.from), z: tp.isoDay(t.to) } : null; }
  // NSW pool fixtures for the chosen teams, or all NSW fixtures in Every NSW match mode.
  function dMatches(confirmedOnly) {
    var o = {}, src = tp.rugby() ? tp.allMatches() : tp.own() ? (confirmedOnly ? tp.userMatchesAll() : tp.dateFixtures()) : [];
    src.forEach(function (m) { if (!m.f.a && !isKo(m.f)) (o[m.day] = o[m.day] || []).push(m); });
    return o;
  }
  /* ---------- Dates (26 Nov 2026): one range calendar, open by default: the first tap sets the first day, the second the last.
     The read-only strip above it was taken out the same day (it was noise beside the calendar, which marks the same matches). */
  // The later rounds in NSW, by day
  function koDays() {
    var o = {};
    tp.allMatches().forEach(function (m) { if (!m.f.a && isKo(m.f)) (o[m.day] = o[m.day] || []).push(m); });
    return o;
  }
  // What they picked, so they need not go back to check: each match with its date (the step "When will you be in NSW?")
  function stepMatchesHtml() {
    if (!tp.own()) return '';
    if (tp.rugby()) return ''; // no team: nothing is inferred, and the matches inside the days are listed to add (Also on in NSW)
    var ms = tp.dateFixtures(); if (!ms.length) return '';
    // A carousel (30 Nov 2026): one card a match, side by side, the next one peeking, so the list no longer pushes the calendar down a phone
    // A match outside the days is dimmed, and says so to screen readers (14 Dec 2026, round 2 testing)
    var t = trip() || {}, a = t.from && t.to ? tp.isoDay(t.from) : null, z = a !== null ? tp.isoDay(t.to) : null;
    var card = function (m) {
      var f = m.f, nsw = !f.a, out = a !== null && (m.day < a || m.day > z);
      return '<li class="v1-dm-card' + (nsw ? ' is-nsw' : '') + (out ? ' is-out' : '') + '"><span class="v1-dm-d">' + esc(dayLabel(m.day)) + '<span class="v1-dm-w"> · ' + esc(f.a ? 'in ' + f.a : CITY[cityOf(f.v)] || cityOf(f.v)) + '</span></span>' +
        '<span class="v1-dm-n">' + esc(matchName(f)) + '</span>' + (out ? '<span class="visually-hidden">, outside your days</span>' : '') + '</li>';   // the place is said in words above (Sydney, or in Brisbane): no In NSW tag (11 Dec 2026, gestalt review)
    };
    return '<section class="v1-dm" aria-labelledby="v1-dm-h"><h4 class="v1-dm-h" id="v1-dm-h">Your matches</h4><ul class="v1-dm-c" tabindex="0" aria-labelledby="v1-dm-h">' + ms.map(card).join('') + '</ul></section>';
  }
  /* The matches carousel opens on the first match in NSW (the ones that decide the days), and keeps where the person left it while they pick days
     (the screen is drawn again on every tap). */
  var dmX = null, dmTry = 0;
  /* On the desktop website the carousel runs on to the window's right edge, past its column (3 Dec 2026, Experimental,
     check 6); its left edge stays on the column, as the question sits to its left. --dm-br is the room to the right */
  function dmBleed(c) {
    var sc = document.querySelector('#tp-phone > .cn-body'), wide = matchMedia('(min-width: 1024px)').matches && document.documentElement.classList.contains('pv-device');
    if (!wide || !sc) { c.style.removeProperty('--dm-br'); return; }
    var col = c.parentElement.getBoundingClientRect(), r = sc.getBoundingClientRect().right - (sc.offsetWidth - sc.clientWidth);
    c.style.setProperty('--dm-br', Math.max(0, Math.round(r - col.right)) + 'px');
  }
  window.addEventListener('resize', function () { var c = ask.querySelector('.v1-dm-c'); if (c) dmBleed(c); });
  function dmPlace() {
    var c = ask.querySelector('.v1-dm-c'); if (!c) return;
    // Laid out first: while the screen is hidden or not yet measured, try again on the next frames
    if (!c.clientWidth) { if ((dmTry = (dmTry || 0) + 1) < 12) requestAnimationFrame(dmPlace); return; }
    dmTry = 0;
    dmBleed(c);
    // That match lines up where the first card sits (the margin or the column), with no sliver of the one before (3 Dec 2026)
    if (dmX === null) { var n = c.querySelector('.v1-dm-card.is-nsw'), f0 = c.firstElementChild; dmX = n && f0 ? Math.max(0, n.offsetLeft - f0.offsetLeft) : 0; }
    c.scrollLeft = dmX;
    c.addEventListener('scroll', function () { dmX = c.scrollLeft; }, { passive: true });
  }
  // With a team: how many of their NSW matches fall inside the days; with no team: how many NSW matches do
  function matchCount(inN) { return tp.rugby() ? (inN ? inN + (inN === 1 ? ' NSW match' : ' NSW matches') : 'no NSW matches') : (inN ? inN + ' of your NSW matches' : 'none of your NSW matches'); }
  // The line above the calendar (and in the days sheet's bar): the days, how many matches fall in them, and the knockout matches in
  // NSW in them (14 Dec 2026: these replaced the grey line under each month; placeholder copy)
  function askSum(sel) {
    if (!sel) return 'Tap your first day, then your last.';
    if (sel.z === null) return 'First day: ' + dayLabel(sel.a) + '. Now tap your last day.';
    var n = sel.z - sel.a + 1, ms = dMatches(true), kd = koDays(), inN = 0, inK = 0;
    Object.keys(ms).forEach(function (d) { if (+d >= sel.a && +d <= sel.z) inN += ms[d].length; });
    Object.keys(kd).forEach(function (d) { if (+d >= sel.a && +d <= sel.z) inK += kd[d].length; });
    var parts = [];
    if (Object.keys(ms).length && (inN || !inK)) parts.push(matchCount(inN));
    if (inK) parts.push(inK + (inK === 1 ? ' knockout match' : ' knockout matches') + ' in NSW');
    return tp.isoRange(isoOf(sel.a), isoOf(sel.z)) + ' · ' + n + (n === 1 ? ' day' : ' days') + (parts.length ? ', ' + parts.join(', ') : '');
  }
  /* A tap once both days are set moves the nearer end there (14 Dec 2026, round 2 testing: a tap to stretch the days started
     again from that day): outside the days it stretches them, inside it shortens them. A tie moves the last day */
  function nearer(sel, d) {
    if (d < sel.a) return { a: d, z: sel.z };
    if (d > sel.z) return { a: sel.a, z: d };
    return d - sel.a < sel.z - d ? { a: d, z: sel.z } : { a: sel.a, z: d };
  }
  /* What is on a marked day (26 Nov 2026): hover on a desktop, a long hold on a phone, and keyboard focus, show the matches on
     that day and where they are: the match, its stadium and precinct, and the kick-off in Sydney time. Only the days the
     calendar marks have one (the person's own team's NSW matches, or every NSW match with no team, and the later rounds).
     A hold does not select the day: the tap that ends it is swallowed. Closed by moving off, a tap elsewhere, scrolling,
     Escape, or the calendar being drawn again. The one tooltip lives inside the calendar, so it scrolls with it. */
  var tipEl = null, tipBtn = null, tipTimer = 0, holdTimer = 0, holdAt = null, swallowClick = false, TIP_HOLD = 450, TIP_HOVER = 120;
  function dayOfBtn(b) { var v = b.dataset.cday !== undefined ? b.dataset.cday : b.dataset.dday; return v === undefined ? null : +v; }
  function tipHtml(d) {
    var rows = (dMatches()[d] || []).concat(koDays()[d] || []);
    if (!rows.length) return '';
    return '<p class="v1-caltip-d">' + esc(dayLabel(d)) + '</p>' + rows.map(function (m) {
      var f = m.f;
      return '<p class="v1-caltip-m"><b>' + esc(matchName(f)) + '</b>' + (isKo(f) && !f.t ? ' <span>teams to be decided</span>' : '') + '<span>' + esc(VN(f.v) + (f.p ? ', ' + f.p : '')) + '</span><span>' + esc(f.k ? f.k + ' Sydney time' : TBC) + '</span></p>';
    }).join('');
  }
  function tipHide() {
    clearTimeout(tipTimer); clearTimeout(holdTimer);
    if (tipBtn) tipBtn.removeAttribute('aria-describedby');
    if (tipEl && tipEl.parentNode) tipEl.parentNode.removeChild(tipEl);
    tipEl = null; tipBtn = null;
  }
  function tipShow(btn) {
    if (tipBtn === btn && tipEl && tipEl.isConnected) return;
    tipHide();
    var d = dayOfBtn(btn), cal = btn.closest('.tp-cal'), html = d === null ? '' : tipHtml(d);
    if (!html || !cal) return;
    tipEl = document.createElement('div');
    tipEl.className = 'v1-caltip'; tipEl.id = 'v1-caltip'; tipEl.setAttribute('role', 'tooltip'); tipEl.innerHTML = html;
    cal.appendChild(tipEl); tipBtn = btn; btn.setAttribute('aria-describedby', 'v1-caltip');
    // Above the day, kept inside the calendar's width; below it when there is no room above (under the sticky nav)
    var c = cal.getBoundingClientRect(), r = btn.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    var left = Math.max(0, Math.min(c.width - w, r.left - c.left + r.width / 2 - w / 2));
    var above = r.top - h - 8 > 96;
    tipEl.style.left = left + 'px';
    tipEl.style.top = (above ? r.top - c.top - h - 6 : r.bottom - c.top + 6) + 'px';
    tipEl.style.setProperty('--arrow-x', Math.max(10, Math.min(w - 10, r.left - c.left + r.width / 2 - left)) + 'px');
    tipEl.classList.toggle('is-below', !above);
  }
  function markedBtn(t) { var b = t && t.closest && t.closest('.tp-cal-d.is-match, .tp-cal-d.is-ko'); return b && phone.contains(b) ? b : null; }
  // Desktop: hover, after a short pause so a sweep across the calendar does not flicker
  phone.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var b = markedBtn(e.target); if (!b) return;
    clearTimeout(tipTimer); tipTimer = setTimeout(function () { tipShow(b); }, TIP_HOVER);
  });
  phone.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse') return;
    var b = markedBtn(e.target); if (!b) return;
    if (e.relatedTarget && b.contains(e.relatedTarget)) return;
    tipHide();
  });
  // Keyboard: focus shows it (only for keyboard focus, so a tap, which also focuses a button, does not)
  phone.addEventListener('focusin', function (e) {
    var b = markedBtn(e.target); if (b && b.matches(':focus-visible')) tipShow(b);
  });
  phone.addEventListener('focusout', function (e) { if (markedBtn(e.target)) tipHide(); });
  // Phone: a long hold. Moving, scrolling or lifting early is an ordinary tap or scroll
  phone.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') { if (tipEl && !markedBtn(e.target)) tipHide(); return; }
    var b = markedBtn(e.target);
    if (!b) { if (tipEl) tipHide(); return; }
    clearTimeout(holdTimer); holdAt = { x: e.clientX, y: e.clientY };
    holdTimer = setTimeout(function () {
      holdTimer = 0; swallowClick = true; tipShow(b);
      setTimeout(function () { swallowClick = false; }, 900);
    }, TIP_HOLD);
  });
  function holdCancel() { clearTimeout(holdTimer); holdTimer = 0; }
  phone.addEventListener('pointermove', function (e) {
    if (holdTimer && holdAt && Math.hypot(e.clientX - holdAt.x, e.clientY - holdAt.y) > 8) holdCancel();
  });
  phone.addEventListener('pointerup', holdCancel); phone.addEventListener('pointercancel', holdCancel);
  // The hold's own click must not pick the day; a long hold also raises a context menu on some phones
  phone.addEventListener('click', function (e) { if (swallowClick && markedBtn(e.target)) { e.stopPropagation(); e.preventDefault(); swallowClick = false; } }, true);
  phone.addEventListener('contextmenu', function (e) { if (markedBtn(e.target) && (holdTimer || tipEl)) e.preventDefault(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tipEl) { e.stopPropagation(); tipHide(); } }, true);
  body.addEventListener('scroll', function () { if (tipEl) tipHide(); holdCancel(); }, { passive: true });

  /* The calendar is one tab stop (28 Nov 2026), not forty: Tab lands on the start day (else the first match day, else the first day)
     and the arrow keys move between days (left and right a day, up and down a week, Home and End to the ends of the week, Page Up
     and Page Down four weeks), as a date grid does. Enter or Space picks the day, as for any button. It covers the step's calendar
     and the Your days sheet's, however often they are drawn again. */
  function calDays(cal) { return [].slice.call(cal.querySelectorAll('.tp-cal-d[data-cday], .tp-cal-d[data-dday]')); }
  function setStop(cal, on) { calDays(cal).forEach(function (b) { b.tabIndex = b === on ? 0 : -1; }); }
  function rovAll() {
    [].slice.call(phone.querySelectorAll('.tp-cal:not([data-rov])')).forEach(function (cal) {
      var bs = calDays(cal); if (!bs.length) return;
      cal.setAttribute('data-rov', '1');
      var act = document.activeElement, on = act && cal.contains(act) && act.classList.contains('tp-cal-d') ? act
        : bs.filter(function (b) { return b.classList.contains('is-start'); })[0] || bs.filter(function (b) { return b.classList.contains('is-match'); })[0] || bs[0];
      setStop(cal, on);
    });
  }
  if (window.MutationObserver) new MutationObserver(rovAll).observe(phone, { childList: true, subtree: true });
  rovAll();
  phone.addEventListener('focusin', function (e) { var b = e.target.closest && e.target.closest('.tp-cal-d'); if (b) setStop(b.closest('.tp-cal'), b); });
  phone.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.tp-cal-d'); if (!b || e.altKey || e.ctrlKey || e.metaKey) return;
    var attr = b.dataset.cday !== undefined ? 'cday' : 'dday', d = +b.dataset[attr], cal = b.closest('.tp-cal'), step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, PageUp: -28, PageDown: 28 }[e.key], to = null;
    if (step !== undefined) to = d + step;
    else if (e.key === 'Home' || e.key === 'End') { var wd = b.parentNode && [].slice.call(b.parentNode.children).indexOf(b) % 7; if (wd !== null) to = d + (e.key === 'Home' ? -wd : 6 - wd); }
    if (to === null) return;
    e.preventDefault();
    // Past an end of the calendar, or onto a day that cannot be picked, the key stays on the nearest day that can
    var days = calDays(cal), nb = cal.querySelector('.tp-cal-d[data-' + attr + '="' + to + '"]') || (to < d ? days[0] : days[days.length - 1]);
    if (nb && nb !== b) { setStop(cal, nb); nb.focus({ preventScroll: false }); }
  });
  // P74. Use the fixture stage so the calendar and the full match details share one schedule.
  function calMarks(pool, later) {
    if (!pool.length && !later.length) return '';
    var marks = pool.map(function (m) { return aoFlags(m.f); });
    later.forEach(function (m) {
      var stage = m.f.s.replace(/ (?:\(\d+\)|\d+)$/, '');
      var short = { 'Round of 16': 'R16', 'Quarter-final': 'QF', 'Semi-final': 'SF', 'Bronze Final': 'Bronze' };
      marks.push('<span>' + esc(short[stage] || stage) + '</span>');
    });
    return '<span class="tp-cal-marks" aria-hidden="true">' + marks.join('') + '</span>';
  }
  function calKey() { return '<p class="tp-cal-key">' + (tp.rugby() ? 'Flags show all NSW pool matches.' : 'Flags show NSW pool matches involving your teams.') + '</p>'; }
  function calMonth(y, mo, ms, sel, attr) {
    sel = sel === undefined ? dsel : sel; attr = attr || 'dday';
    var kd = koDays();
    // Monday-first weeks; days outside 29 Sep to 15 Nov are shown but cannot be picked
    var first = new Date(Date.UTC(y, mo, 1)), lead = (first.getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    var name = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][mo];
    var h = '<div class="tp-cal-m"><h4 class="tp-cal-h">' + name + ' ' + y + '</h4><div class="tp-cal-g" role="group" aria-label="' + name + ' ' + y + '">' +
      ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(function (d) { return '<span class="tp-cal-wd" aria-hidden="true">' + d + '</span>'; }).join('');
    var start = Math.round((first - Date.UTC(2027, 9, 1)) / 864e5) - lead, cells = Math.ceil((lead + days) / 7) * 7;
    cells = Math.min(cells, Math.ceil((RMAX - start + 1) / 7) * 7); // no weeks after 15 Nov
    for (var k = 0; k < cells; k++) {
      var d = start + k, dt = new Date(Date.UTC(2027, 9, 1 + d)), inMonth = dt.getUTCMonth() === mo;
      if (!inMonth && !(mo === 9 && d >= RMIN && d < 0)) { h += '<span class="tp-cal-x" aria-hidden="true"></span>'; continue; }
      var can = d >= RMIN && d <= RMAX, mm = ms[d] || [], oo = kd[d] || [], a = sel && sel.a, z = sel ? sel.z : null;
      var st = sel ? (d === a ? ' is-start' : '') + (z !== null && d === z ? ' is-end' : '') + (z !== null && d > a && d < z ? ' is-in' : '') : '';
      var lbl = dayLabel(d) + (mm.length ? ', ' + mm.map(function (m) { return matchName(m.f); }).join(' and ') : '') +
        (oo.length ? ', later round in NSW: ' + oo.map(function (m) { return matchName(m.f); }).join(' and ') : '') +
        (sel && d === a ? ', first day' : '') + (z !== null && sel && d === z ? ', last day' : '');
      h += can ? '<button type="button" class="tp-cal-d' + (oo.length ? ' is-ko' : mm.length ? ' is-match' : '') + (inMonth ? '' : ' is-other') + st + '" data-' + attr + '="' + d + '" aria-pressed="' + !!st + '" aria-label="' + esc(lbl) + '">' + dt.getUTCDate() + calMarks(mm, oo) + '</button>'
        : '<span class="tp-cal-d is-off" aria-hidden="true">' + dt.getUTCDate() + '</span>';
    }
    return h + '</div></div>';
  }
  // Only offered after setup. Until Save, changing order or dates edits this sheet alone.
  var moveDraft = null;
  function startMoves() {
    var t = trip(), names = placesOf();
    moveDraft = { names: names, dates: t.moves ? t.moves.slice() : names.slice(1).map(function () { return ''; }) };
  }
  function moveSheet() {
    var names = moveDraft.names, dates = moveDraft.dates, st = stay(), ready = dates.every(Boolean);
    var h = '<div class="plan-modal-body tp-days v1-moves"><h2 class="cn-pp-title" id="tp-pm-title">Dates for your stays</h2>' +
      '<p class="tp-days-note">Optional · ' + esc(spanLabel(st.a, st.z)) + '</p><p>Put your stays in order and choose when you move. We’ll use these dates for travel times and suggestions.</p>';
    names.forEach(function (name, i) {
      var a = i ? dates[i - 1] : trip().from, z = i < dates.length ? dates[i] : trip().to;
      h += '<section><div class="v1-move-line"><strong>' + (i + 1) + '. ' + esc(name) + '</strong>';
      if (i) h += '<button type="button" class="tp-link" data-swap-stay="' + i + '">' + (names.length === 2 ? 'Swap order' : 'Move up<span class="visually-hidden"> ' + esc(name) + '</span>') + '</button>';
      h += '</div>' + (a && z ? '<p>' + esc(tp.isoRange(a, z)) + '</p>' : '') + '</section>';
      if (i === dates.length) return;
      var lo = st.a + i + 1, hi = st.z - (dates.length - i);
      dates.forEach(function (date, j) {
        if (!date || i === j) return;
        if (j < i) lo = Math.max(lo, tp.isoDay(date) + i - j);
        else hi = Math.min(hi, tp.isoDay(date) - (j - i));
      });
      h += '<label>When do you move to ' + esc(names[i + 1]) + '?<select data-move-date="' + i + '"><option value="">Choose a date</option>';
      for (var d = lo; d <= hi; d++) h += '<option value="' + isoOf(d) + '"' + (dates[i] === isoOf(d) ? ' selected' : '') + '>' + dayLabel(d) + '</option>';
      h += '</select></label>';
    });
    if (trip().moves) h += '<button type="button" class="tp-link" data-moves-remove>Remove stay dates</button>';
    return h + '<div class="tp-days-acts"><button type="button" class="tp-link" data-dclose>Cancel</button>' +
      '<button type="button" class="tp-pill tp-pill--dark" data-moves-save' + (ready ? '' : ' disabled') + '>Save dates</button></div></div>';
  }
  pm.addEventListener('change', function (e) {
    if (!moveDraft || !e.target.matches('[data-move-date]')) return;
    var i = e.target.dataset.moveDate;
    moveDraft.dates[i] = e.target.value;
    daysRefresh('[data-move-date="' + i + '"]');
  });
  pm.addEventListener('click', function (e) {
    var b = e.target.closest('[data-moves-start], [data-swap-stay], [data-moves-save], [data-moves-remove]');
    if (!b) return;
    if (b.hasAttribute('data-moves-start')) { startMoves(); daysRefresh('[data-move-date]'); return; }
    var names = moveDraft.names, i = +b.dataset.swapStay;
    if (i) {
      names.splice(i - 1, 2, names[i], names[i - 1]);
      daysRefresh('[data-swap-stay="' + i + '"]');
      tp.say('Stay order updated. ' + tp.list(names));
      return;
    }
    var remove = b.hasAttribute('data-moves-remove');
    var next = Object.assign({}, trip(), remove ? { moves: null } : { base: names[0], base2: names.slice(1).join('|'), moves: moveDraft.dates });
    moveDraft = null;
    holdPlace(function () { tp.setTrip(next); });
    closePm();
    var msg = remove ? 'Stay dates removed.' : 'Stay dates saved.';
    if (stayWarnings().length) msg += ' Check travel times in your plan. Your activities haven’t moved.';
    tp.say(msg); tp.toast(msg);
  });
  function pmDays() {
    if (dStay && moveDraft) return moveSheet();
    var t = trip() || {}, ms = dMatches(), has = !!(t.from && t.to);
    var h = '<div class="plan-modal-body tp-days">';
    if (dStay) {
      // The same choices as step 3 and Your answers (26 Nov 2026): one builder; here one or two places, or outside NSW
      h += '<h2 class="cn-pp-title" id="tp-pm-title">Where are you staying, or thinking of staying?</h2><p class="tp-days-note">Ideas then start near it, and match days show your own way there and back.</p>' +
        '<span id="tp-sq-base" class="visually-hidden">Where are you staying, or thinking of staying?</span>' +
        stayChoicesHtml({ pre: 's', q: sheetQ, labelId: 'tp-sq-base' }) +
        (tp.canDateStays(t) ? '<p><button type="button" class="tp-link" data-moves-start>' + (t.moves ? 'Edit stay dates' : 'Add dates to your stays') + '</button></p>' : '') +
        '<div class="tp-days-acts"><button type="button" class="tp-pill" data-dclose>Done</button></div>';
      return h + '</div>';
    }
    var n = dsel && dsel.z !== null ? dsel.z - dsel.a + 1 : 0, sum = askSum(dsel);
    h += '<h2 class="cn-pp-title" id="tp-pm-title">Your days in NSW</h2><p class="tp-days-note">' + esc(WHY) + '</p>' +
      '<div class="tp-cal">' + calMonth(2027, 9, ms) + calMonth(2027, 10, ms) + '</div>' + (Object.keys(ms).length ? calKey() : '') +
      // Fixed to the bottom of the sheet (16 Nov): the calendar runs below the fold, so what is picked and Use these
      // dates stay in view and it is clear the plan waits for that tap
      '<div class="tp-days-bar"><p class="tp-days-draft" hidden></p><p class="tp-days-sum" aria-live="polite">' + esc(sum) + '</p>' +
      '<div class="tp-days-acts"><button type="button" class="tp-pill tp-pill--dark" data-duse' + (n ? '' : ' disabled') + '>' + window.tpIcons.cal + 'Use these dates</button>' +
      '</div></div>'; // no Remove my days: Your days is required (27 Nov 2026)
    return h + '</div>';
  }
  tp.openDays = function (opener) { openDays(false, opener); };
  function openDays(stay, opener) {
    moveDraft = null;
    if (stay && opener && opener.hasAttribute('data-plan-moves')) startMoves();
    dStay = !!stay; sheetQ = ''; dsel = stay ? dRange() : dStart();
    var tl = document.getElementById('tp-tl'), overTl = !!(tl && tl.classList.contains('is-open'));
    openPm(stay ? 'days:stay' : 'days', opener, overTl);
    F.openerEl = opener || null; pmAnchor = anchorOf(opener);
    daysPaint();
  }
  // Setting the days rebuilds the sections above the link that opened the sheet; the page is held so that link (now
  // Change) stays exactly where it was on screen, and focus goes back to it
  function holdPlace(fn) {
    var op = F.openerEl, sel = op && op.closest('#tp-third-trip') ? '#tp-third-trip [data-act="trip"]' : op && op.closest('#tp-tl-daysline') ? '#tp-tl-daysline [data-act="days"]' : op && op.closest('#tp-ask') ? '#tp-ask [data-act="change"], #tp-ask .tp-ask-title' : null;
    var an = pmAnchor && document.querySelector(pmAnchor), ref = op && document.contains(op) ? op : an;
    var y0 = ref ? ref.getBoundingClientRect().top : null, inPage = ref && body.contains(ref);
    fn();
    var nu = sel && document.querySelector(sel);
    if (!nu && op && document.contains(op)) nu = op;
    if (!nu && pmAnchor) { var an2 = document.querySelector(pmAnchor); nu = an2 && (an2.querySelector('[data-go-stay], .tp-go-btn, button, a[href]') || an2); }
    if (nu && y0 !== null && inPage) body.scrollTop += nu.getBoundingClientRect().top - y0;
    if (nu) { F.openerEl = nu; requestAnimationFrame(function () { nu.focus({ preventScroll: true }); }); }
  }
  function daysRefresh(focusSel) {
    pmBody.innerHTML = pmDays();
    daysPaint();
    var el = focusSel && pm.querySelector(focusSel);
    if (el && !el.disabled) el.focus({ preventScroll: true });
  }
  // Selection drawn in place (slider handles, calendar days, summary, Use these dates): a drag never rebuilds the sheet
  function daysPaint() {
    pm.querySelectorAll('[data-dday]').forEach(function (b) {
      var d = +b.dataset.dday, st = !!dsel, s0 = st && d === dsel.a, s1 = st && dsel.z !== null && d === dsel.z, mid = st && dsel.z !== null && d > dsel.a && d < dsel.z;
      b.classList.toggle('is-start', s0); b.classList.toggle('is-end', s1); b.classList.toggle('is-in', mid);
      b.setAttribute('aria-pressed', s0 || s1 || mid ? 'true' : 'false');
    });
    var n = dsel && dsel.z !== null ? dsel.z - dsel.a + 1 : 0;
    var sum = pm.querySelector('.tp-days-sum');
    if (sum) sum.textContent = askSum(dsel);
    var use = pm.querySelector('[data-duse]'); if (use) use.disabled = !n;
    // The draft follows every change (check 4): kept while it differs from the confirmed days, named in the bar
    var conf = dRange(), unsaved = !dSame(dsel, conf), dl = pm.querySelector('.tp-days-draft');
    dDraft = unsaved ? { sel: dsel ? { a: dsel.a, z: dsel.z } : null, base: dKey(conf) } : null;
    if (dl) { dl.hidden = !unsaved || !dsel; dl.textContent = dsel && dsel.z !== null ? 'Not saved yet. Use these dates to keep them.' : 'Not saved yet. Pick your last day, then Use these dates.'; } // the summary under it names the days
  }
  pm.addEventListener('click', function (e) {
    if (!F.open || F.open.id.indexOf('days') !== 0) return;
    var b = e.target.closest('[data-dday], [data-duse], [data-dclear], [data-sbase], [data-sout], [data-sparty], [data-dclose]'); if (!b) return;
    var t = trip() || {};
    if (b.dataset.dday !== undefined) {
      var d = +b.dataset.dday;
      if (!dsel || (dsel.z === null && d < dsel.a)) dsel = { a: d, z: null }; else if (dsel.z === null) dsel.z = d; else dsel = nearer(dsel, d);
      daysPaint();
      tp.say(dsel.z === null ? 'First day ' + dayLabel(d) + '. Now pick your last day.' : 'Last day ' + dayLabel(d) + '. ' + tp.isoRange(isoOf(dsel.a), isoOf(dsel.z)) + '.');
      return;
    }
    if (b.hasAttribute('data-duse')) {
      if (!dsel || dsel.z === null) return;
      var from = isoOf(dsel.a), to = isoOf(dsel.z);
      askEditing = false; askDraft = null; askError = ''; askOwn = true;
      var dBefore = snap();
      holdPlace(function () { tp.setTrip({ from: from, to: to, base: t.base, party: t.party }); });
      dDraft = null; closePm(); tp.say('Your days: ' + tp.isoRange(from, to) + '.');
      changedSince(dBefore, ''); daysToast(!!t.from, from, to);
      return;
    }
    if (b.hasAttribute('data-dclear')) {
      askEditing = false; askDraft = null; askError = ''; askOwn = true; dsel = null; dDraft = null;
      var cBefore = snap();
      holdPlace(function () { tp.setTrip({ base: t.base, base2: t.base2, party: t.party }); }); closePm(); tp.say('Your days are removed.');
      changedSince(cBefore, ''); changeToast('Your days are cleared', ['now works from your matches again', 'now work from your matches again']); return;
    }
    if (b.dataset.sbase !== undefined || b.dataset.sout !== undefined || b.dataset.sadd !== undefined || b.dataset.scancel !== undefined || b.dataset.srm !== undefined) {
      // The same choices as step 3
      sheetQ = '';
      var sr = stayDo('s', b); if (!sr || sr.none) return;
      var sBefore = snap();
      holdPlace(function () { stayPatch(sr.patch); }); changedSince(sBefore, ''); baseToast(sr.v);
      daysRefresh(sr.focus); tp.say(stayLine(trip()) + '.'); return;
    }
    if (b.dataset.sparty !== undefined) { var pv = t.party === b.dataset.sparty ? undefined : b.dataset.sparty; askOwn = true; holdPlace(function () { tp.setTrip({ from: t.from, to: t.to, base: t.base, base2: t.base2, party: pv }); }); daysRefresh('[data-sparty="' + CSS.escape(b.dataset.sparty) + '"]'); return; }
    if (b.hasAttribute('data-dclose')) closePm();
  });

  phone.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o && !pm.contains(o) && o.isConnected) { var tlEl = document.getElementById('tp-tl'); if (openPm(o.dataset.open, o, !!(tlEl && tlEl.classList.contains('is-open') && tlEl.contains(o))) !== false) F.openerEl = o; return; }
    var gs = e.target.closest('[data-go-stay]');
    if (gs && !pm.contains(gs) && gs.isConnected) { openStaying(gs); return; } // not one a sheet has just redrawn away
  });
  pm.addEventListener('click', function (e) {
    if (F.took(e)) return; // a drill-down link, the cross or Save: the frame has done it
    // From the travel sheet: Where are you staying? as the next level; Done comes back to the route, now their own
    var gst = e.target.closest('[data-go-stay]');
    if (gst) { moveDraft = null; dStay = true; dsel = dRange(); pmPush('days:stay', gst); return; }
    // An added item's sheet: Remove (Move to another day drills down to its calendar, move:<id>)
    var rmb = e.target.closest('[data-pm-remove]');
    if (rmb) {
      var gone = addedItem(rmb.dataset.pmRemove);
      tp.removeItem(rmb.dataset.pmRemove);
      if (gone) tp.say(gone.title + ' removed from your plan. ' + state.added.length + ' added.');
      tp.stackClose(false);
      document.getElementById('tp-tl-title').focus({ preventScroll: true });
      return;
    }
    // A match page's own actions
    var om = e.target.closest('[data-pm-onmap]');
    if (om) { var ven = om.dataset.pmOnmap; pmClearHistory(); closePm(); if (tp.closeTimeline) tp.closeTimeline(); tp.narShowOnMap(ven); return; }
    var md = e.target.closest('[data-pm-mdrop]');
    if (md) {
      var dk = md.dataset.pmMdrop, df = tp.match(dk).f;
      tp.dropMatch(dk);
      said(matchName(df) + ' is off your plan.');
      pmRefresh('[data-pm-match]'); // the sheet now offers Add, so it can be put back here
      tp.say(F.saidText);
      return;
    }
    var mb = e.target.closest('[data-pm-match]');
    if (mb) {
      var key = mb.dataset.pmMatch, f = tp.match(key).f, id = matchId(key), on = !added(id);
      if (on) tp.addItem({ id: id, kind: 'match', key: key, title: matchName(f), kindLabel: 'Match', day: f.d, place: VN(f.v) + ', ' + f.p });
      else tp.removeItem(id);
      said(on ? matchName(f) + ' is on your plan, ' + f.d + '.' : matchName(f) + ' is off your plan.');
      pmRefresh('[data-pm-match]');
      planToast(id, matchName(f), on);
      tp.say(F.saidText);
      return;
    }
    var tb = e.target.closest('[data-pm-team]');
    if (tb) {
      said(tp.pickTeam(tb.dataset.pmTeam) + '.');
      pmRefresh('[data-pm-team="' + CSS.escape(tb.dataset.pmTeam) + '"]');
      return; // the pick says its own line to screen readers
    }
    var sb = e.target.closest('[data-pm-spot]');
    if (sb) {
      var si = ITEMS[sb.dataset.pmSpot];
      // The page redraws on every change and clears its list of items, so after the first Add the rest found nothing
      // (and the first could not be undone): the sheet's own entries are rebuilt first
      if (!si && F.open && F.open.id.indexOf('match:') === 0) { pmBody.innerHTML = pmMatch(F.open.id.slice(6)); si = ITEMS[sb.dataset.pmSpot]; }
      if (!si) return;
      var son = !added(si.id);
      if (son) tp.addItem(Object.assign({}, si)); else tp.removeItem(si.id);
      said(si.title + (son ? ' added to your plan on ' + si.day + '.' : ' removed from your plan.'));
      e.stopPropagation(); // handled here: the page's own Add handler must not toggle it back
      pmRefresh('[data-pm-spot="' + CSS.escape(si.id) + '"]');
      planToast(si.id, si.title, son);
      tp.say(F.saidText + ' ' + state.added.length + ' added.');
      return;
    }
    // A screening's Add in a match's own sheet (Where to watch it in NSW): adds or takes it off, and the sheet redraws so
    // every Add in it stays live (they did nothing before: the page's handler leaves the sheet alone)
    // A day's own sheet (the plan's calendar): its fan zone offers ("Watch it at ...") work the same way, and the plan
    // redraws the day itself once the item is added or taken off
    var vb = e.target.closest('.tp-add[data-item]');
    if (vb && F.open && F.open.id.indexOf('day:') === 0) {
      var di = ITEMS[vb.dataset.item]; if (!di) return;
      var don = !added(di.id);
      if (don) tp.addItem(Object.assign({}, di)); else tp.removeItem(di.id);
      said(di.title + (don ? ' added to your plan on ' + di.day + '.' : ' removed from your plan.'));
      e.stopPropagation();
      var db = pm.querySelector('.tp-add[data-item="' + CSS.escape(di.id) + '"]'); if (db) db.focus({ preventScroll: true });
      planToast(di.id, di.title, don);
      tp.say(F.saidText + ' ' + state.added.length + ' added.');
      return;
    }
    if (vb && F.open && (F.open.id.indexOf('match:') === 0 || F.open.id.indexOf('wt:') === 0)) {
      var vid = vb.dataset.item, vi = ITEMS[vid], isWt = F.open.id.indexOf('wt:') === 0;
      var redraw = function () { pmBody.innerHTML = isWt ? pmWt(F.open.id.slice(3)) : pmMatch(F.open.id.slice(6)); };
      if (!vi) { redraw(); vi = ITEMS[vid]; } // the page redrew and cleared the list
      if (!vi) return;
      var von = !added(vi.id);
      if (von) tp.addItem(Object.assign({}, vi)); else tp.removeItem(vi.id);
      said(vi.title + (von ? ' added to your plan on ' + vi.day + '.' : ' removed from your plan.'));
      e.stopPropagation();
      if (isWt) { var st = pmBody.scrollTop; redraw(); pmBody.scrollTop = st; var fb = pm.querySelector('.tp-add[data-item="' + CSS.escape(vid) + '"]'); if (fb) fb.focus({ preventScroll: true }); }
      else pmRefresh('.tp-add[data-item="' + CSS.escape(vid) + '"]');
      planToast(vi.id, vi.title, von);
      tp.say(F.saidText + ' ' + state.added.length + ' added.');
      return;
    }
    var pb = e.target.closest('[data-pm-poi]');
    if (pb && POI) {
      var pp = POI.pois.filter(function (q) { return q.id === pb.dataset.pmPoi; })[0]; if (!pp) return;
      var pit = addedItem('poi:' + pp.id);
      if (pit) { tp.removeItem(pit.id); tp.say(pp.title + ' removed from your plan.'); planToast(pit.id, pp.title, false); }
      else {
        tp.addItem(tp.poiItem(pp));
        var nu = addedItem('poi:' + pp.id);
        if (nu) planToast(nu.id, pp.title, true);
        tp.say(!nu ? '' : nu.unplaced ? pp.title + ' saved to your shortlist.' : pp.title + ' added to your plan on ' + nu.day + '.');
      }
      pmBody.innerHTML = pmPoi(pp);
      var pf = pm.querySelector('[data-pm-poi]'); if (pf) pf.focus({ preventScroll: true });
      if (tp.ovRefresh) tp.ovRefresh();
      return;
    }
    // Watching in NSW instead? (an interstate match they said they're going to): it unpicks the match, and the sheet lists where to watch
    var ins = e.target.closest('.tp-pm-instead');
    if (ins && F.open && F.open.id.indexOf('match:') === 0) {
      var im = tp.match(F.open.id.slice(6)); if (!im) return;
      tp.setGoing(im, false);
      said(matchName(im.f) + ' taken off your matches.'); tp.say(matchName(im.f) + ' taken off your matches. Where to watch it in NSW.');
      pmRefresh('#tp-pm-watch-h'); return;
    }
    // Going to it after all? (one of their matches they had not picked, or had taken off): it is picked, as on Your matches
    var gi = e.target.closest('.tp-pm-going');
    if (gi && F.open && F.open.id.indexOf('match:') === 0) {
      var gm = tp.match(F.open.id.slice(6)); if (!gm) return;
      tp.setGoing(gm, true);
      said('You\u2019re going to ' + matchName(gm.f) + '.'); tp.say('You\u2019re going to ' + matchName(gm.f) + ', ' + gm.f.d + '.');
      pmRefresh('.tp-pm-instead'); return;
    }
    // Add to your shortlist, on an idea opened from the board: the button says it at once and the board's + follows behind the sheet
    var pb = e.target.closest('[data-pm-pile]');
    if (pb) {
      var pon = pileToggle(pb.dataset.pmPile); if (pon === null) return;
      pb.setAttribute('aria-pressed', pon ? 'true' : 'false');
      pb.querySelector('.tp-pm-add-l').innerHTML = pileLabel(pon, pon ? 'On your shortlist' : 'Add to your shortlist');
      return;
    }
    var b = e.target.closest('[data-pm-add]'); if (!b) return;
    var it = ITEMS[b.dataset.pmAdd]; if (!it) return;
    var on = !added(it.id);
    if (on && F.history.some(function (h) { return h.id.indexOf('ideas:') === 0; })) tlIdeasAdded.push(it.id); // from an idea's details: lands on the axis when the sheet closes
    if (on) tp.addItem(Object.assign({}, it)); else tp.removeItem(it.id);
    // The page stays open; its button follows (the card behind updates with the page)
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.querySelector('.tp-pm-add-l').innerHTML = addLabel(on, on ? 'Added' : 'Add');
    tp.say(it.title + (on ? ' added to your plan on ' + it.day + '. ' : ' removed from your plan. ') + state.added.length + ' added.');
    planToast(it.id, it.title, on);
    // An idea's own sheet (11 Dec 2026, asked for): the day it landed on is out of view, so a small toast offers Go to the day
    if (on && F.open && F.open.id.indexOf('idea:') === 0) ideaToast(it.id, it.title);
  });
  pm.addEventListener('change', function (e) { if (e.target.id === 'tp-splace-sel') pickPlace('s', e.target.parentNode, e.target.value); });
  pm.addEventListener('input', function (e) {
    if (e.target.id !== 'tp-splace') return;
    sheetQ = e.target.value;
    var list = pm.querySelector('#tp-splace-list');
    list.innerHTML = placeList('s', sheetQ); list.hidden = !sheetQ.trim();
    e.target.setAttribute('aria-expanded', sheetQ.trim() ? 'true' : 'false');
  });

  /* ---------- Add and remove (both sections) ---------- */
  phone.addEventListener('click', function (e) {
    var out = e.target.closest('.tp-out');
    if (out && out.getAttribute('href') === '#') { e.preventDefault(); tp.say(out.dataset.say || 'Placeholder link: it goes to the listing\u2019s own website once real listings are in.'); return; }
    var ad = e.target.closest('[data-at-day]');
    // See your match day: the plan, open on that day, as on the team cards (20 Nov; it moved the page to the day in Around your matches)
    if (ad) { tp.openPlanDay(+ad.dataset.atDay, ad); return; }
    if (e.target.closest('[data-at-plan]')) { tp.openPlan(); return; }
    // Not a button inside a sheet, and not one a sheet has just redrawn away (it is no longer in the page)
    var inIdeas = !!(tlIdeas && tlIdeas.contains(e.target));
    var b = e.target.closest('.tp-add'); if (!b || (pm.contains(b) && !inIdeas) || !b.isConnected) return;
    // An evening place keeps its Evening tag even where the map has listed the same place that day
    var it = (b.closest('.tp-eve') && EVE_I[b.dataset.item]) || ITEMS[b.dataset.item]; if (!it) return;
    if (added(it.id)) {
      tp.removeItem(it.id);
      tp.say(it.title + ' removed from your plan. ' + state.added.length + ' added.');
      if (!inIdeas && !b.closest('#tp-tl')) planToast(it.id, it.title, false); else if (inIdeas) said(it.title + ' removed from your plan.');
    } else if (inIdeas) {
      // Added from the ideas sheet: the axis is behind the sheet, so its marker settles with a ring once the sheet closes
      tp.addItem(Object.assign({}, it));
      tlIdeasAdded.push(it.id);
      tp.say(it.title + ' added to your plan on ' + it.day + '. ' + state.added.length + ' added.');
      said(it.title + ' added to your plan on ' + it.day + '.');
      return;
    } else if (b.closest('#tp-tl')) {
      // From a card in the open plan (Not going to the match?): it shows on that card at once, so no toast (check 11)
      tp.addItem(Object.assign({}, it));
      tp.say(it.title + ' added to your plan on ' + it.day + '. ' + state.added.length + ' saved.');
    } else {
      var fday = null; try { fday = it.day && !it.unplaced ? tp.dayOf(it.day) : null; } catch (e) { fday = null; }
      tp.flyToBar(b, fday);
      tp.addItem(Object.assign({}, it));
      var nuIt = addedItem(it.id);
      tp.say(it.title + (nuIt && nuIt.unplaced ? ' saved to your shortlist. ' : ' added to your plan on ' + it.day + '. ') + state.added.length + ' saved.');
      planToast(it.id, it.title, true);
    }
  });

  /* ---------- The one question ---------- */
  var askEditing = false, askManual = false, askError = '', askDraft = null, askUndo = [], askKeyT = 0;
  var I_UNDO = '<svg class="tp-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5.5 3.5L2.5 6.5l3 3M2.8 6.5H10a3.5 3.5 0 0 1 0 7H7"/></svg>';
  var I_RESET = '<svg class="tp-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8a5 5 0 1 0 1.5-3.6M4.5 1.8v2.8H7.3"/></svg>'; // askDraft: what they typed, kept through an error
  /* What an answer changed: a line under the answer ("Suggestions now for 9 to 16 Oct. Updated below: …"), gone once
     the person moves on, and a brief tint on each section that changed, played as it comes into view (the sections
     sit below the question, often off screen when it is answered). */
  var askNews = '', SECS = { watch: document.getElementById('tp-watch'), third: document.getElementById('tp-third') }, pending = [];
  function snap() { return { watch: watchList.textContent, third: thirdList.textContent }; }
  function changedSince(before, lead, same) {
    var after = snap(), names = [];
    pending = [];
    if (before.watch !== after.watch) { names.push('Where to watch'); pending.push(SECS.watch); }
    if (before.third !== after.third) { names.push(thirdName()); pending.push(SECS.third); }
    lastChanged = names.map(function (n, i) { return [n, pending[i]]; });
    askNews = names.length ? lead + ' Updated on the page: ' + names.join(' and ') + '.' : (same || lead + ' Nothing on the page needed to change.');
    // The answer is given in the open plan, over the page: the sections wait until it closes, then each is tinted
    // as it comes into view
    pending.forEach(function (sec) { sec.classList.remove('is-changed'); });
    if (!document.getElementById('tp-tl').classList.contains('is-open')) watchPending();
    return askNews;
  }
  /* Toasts for changes that reach other parts of the page (tp.toast, concepts-teams.js). The title says what the person
     did; the line says what it changed, naming the sections that changed (from changedSince), and the link goes to the
     first of them. verb(one, many) agrees with how many sections changed; with none, the line is `none` (or left out). */
  var lastChanged = [];
  function changeToast(title, verb, none) {
    if (fc() || fcLevel()) return;
    var ch = lastChanged.filter(function (c) { return c[1]; });
    // One line saying what they did; the link names the first section it changed (verb and none are no longer shown)
    tp.toast(title + '.', ch.length ? { label: 'See ' + ch[0][0], fn: function () { tp.goTo(ch[0][1]); } } : null);
  }
  function baseToast(v) {
    var t = trip() || {};
    if (v === 'local') changeToast('Ideas now suit a local', ['now shows the nearest first', 'now show the nearest first']);
    else if (v === 'outside') changeToast('Now staying outside NSW', ['is updated to suit', 'are updated to suit']);
    else if (t.base2) changeToast('Now staying in ' + tp.list(staysOf(t)), ['now measures from the nearer', 'now measure from the nearer']);
    else if (v) changeToast('Now staying in ' + v, ['now starts from there', 'now start from there']);
    else changeToast('Where you’re staying is cleared', ['is updated to suit', 'are updated to suit']);
  }
  // Compact (18 Nov): it repeats as the days are adjusted, so it is the title only, with a link to the first section
  // that changed, and a new one updates the one showing in place rather than popping up again
  function daysToast(had, from, to) {
    var update = dateUpdate; dateUpdate = null;
    if (update && update.trip === trip() && !fc() && !fcLevel()) {
      tp.say(update.text);
      tp.toast(update.text, update.pile ? { label: 'View shortlist', fn: boOpenPile } : null, 'date-update');
      return;
    }
    if (fc() || fcLevel()) return;
    var ch = lastChanged.filter(function (c) { return c[1]; });
    tp.toast('Your days are now ' + tp.isoRange(from, to) + '.', ch.length ? { label: 'See ' + ch[0][0], fn: function () { tp.goTo(ch[0][1]); } } : null, 'days');
  }
  function clashLine(cw) { return 'At the same time as ' + tp.list(cw.map(function (c) { return c.name + ' in ' + c.city; })) + '.'; }
  // Something put on, or taken off, the plan: says which day it landed on; the link opens the plan (not over a sheet)
  function planToast(id, title, on) {
    // In a sheet the Save bar says it, where they acted (check 11): no toast as well
    if (F.open && !/^days/.test(F.root)) {
      var si0 = addedItem(id);
      said(!on ? title + ' removed from your plan.' : si0 && si0.unplaced ? title + ' saved to your shortlist.' : title + ' added to your plan' + (si0 && si0.day ? ' on ' + si0.day : '') + '.');
      return;
    }
    // An add is undone from its own toast (28 Nov 2026), where it used to point at the plan
    var it = addedItem(id), act = F.open ? null : { label: 'Undo', fn: function () { if (!addedItem(id)) return; tp.removeItem(id); tp.say(title + ' removed from your plan.'); } };
    if (!on) { tp.toast(title + ' removed from your plan.'); return; }
    if (!it) return;
    if (it.unplaced) tp.toast(title + ' saved to your shortlist.', act);
    else tp.toast(title + ' added to your plan, ' + it.day + '.', act);
  }
  /* Go to the day (11 Dec 2026, asked for), the toast after an idea is added, on its own: it takes them to the day an idea landed on. Drilled
     from a day's sheet, it goes back to that sheet, turned to the day; over the plan, the sheet closes and the day's sheet
     opens; from the page, the sheet closes and the plan opens on the day */
  function seeDayAct(d) {
    var P = window.tpPlan; if (!P || !P.showDay || d == null || isNaN(d)) return null;
    return { label: 'Go to the day', fn: function () {
      var at = -1; F.history.forEach(function (h, k) { if (/^day:/.test(h.id)) at = k; });
      if (F.open && at > -1) { while (F.history.length > at) pmPop(); P.showDay(d); return; }
      var opener = (F.history[0] && F.history[0].openerEl) || F.openerEl, planOpen = document.getElementById('tp-tl').classList.contains('is-open');
      var stacked = F.stacked;
      if (F.open) { pmClearHistory(); closePm(); }
      if (!planOpen) { tp.openPlanDay(d, opener && document.contains(opener) ? opener : null); return; }
      // Over the plan: the day's sheet opens once this one has gone
      if (stacked && !reduce.matches) setTimeout(function () { P.showDay(d); }, 360); else P.showDay(d);
    } };
  }
  function ideaToast(id, title) {
    var it = addedItem(id); if (!it || it.unplaced || !it.day) return;
    var d = null; try { d = tp.dayOf(it.day); } catch (e) { d = null; }
    // The sentence and the link (round 2 testing, 14 Dec 2026: "Go to the day" on its own left a tester asking which day)
    var sd = seeDayAct(d); setTimeout(function () { tp.toast(title + ' added to ' + itemWhen(it) + '.', sd); }, 0);
  }
  function flash(sec) { sec.classList.remove('is-changed'); void sec.offsetWidth; sec.classList.add('is-changed'); }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      if (pending.indexOf(e.target) > -1) { pending.splice(pending.indexOf(e.target), 1); flash(e.target); }
    });
  }, { root: body, threshold: 0.12 }) : null;
  function watchPending() { pending.forEach(function (sec) { if (io) io.observe(sec); else flash(sec); }); }
  phone.addEventListener('tp:tlclose', watchPending);
  Object.keys(SECS).forEach(function (k) { if (SECS[k]) SECS[k].addEventListener('animationend', function () { SECS[k].classList.remove('is-changed'); }); });
  // The line stays until the person does something else on the page
  function dropNews(e) {
    if (!askNews || ask.contains(e.target)) return;
    askNews = '';
    var n = ask.querySelector('.tp-ask-news'); if (n) n.remove();
  }
  phone.addEventListener('pointerdown', dropNews);
  phone.addEventListener('keydown', dropNews);
  phone.addEventListener('focusin', dropNews); // tabbing on past the answer counts as moving on
  /* ---------- Your days, and Refine your plan (on the page, under the team picker) ----------
     Asked only once there is something to plan around (a team, every NSW match or a match of their own), and nothing is
     guessed: the days start empty. Two quick picks fill them in one tap (Around my matches: the day before their first
     NSW match to the day after their last; About a week: seven days from the day before their first NSW match), or the
     fields and the slider. Refine your plan (optional, folded) asks where they are staying and who is coming; the
     answers choose and order the ideas below, and apply as they are tapped. */
  var refineOpen = false, placeQ = '';
  function quickRange(kind) {
    var M = model(), ds = (M.nsw.length ? M.nsw : M.ms).map(function (m) { return m.day; }).sort(function (x, y) { return x - y; });
    if (!ds.length) return null;
    // ±N days: N days either side of their first and last match (as Airbnb's flexible dates); week: a week from the
    // day before the first; matches: one day either side
    var pm = /^pm(\d+)$/.exec(kind), w = pm ? +pm[1] : 1;
    var a = ds[0] - w, z = kind === 'week' ? ds[0] - 1 + 6 : ds[ds.length - 1] + w;
    if (kind === 'week') a = ds[0] - 1;
    return { from: isoOf(Math.max(RMIN, a)), to: isoOf(Math.min(RMAX, z)) };
  }
  // I'm a local was removed on 24 Nov (the user's call): with matches in both Sydney and Newcastle, local to where is
  // not clear. The local paths below (nearest first, Make a day of it) no longer run; a saved local answer is dropped
  /* Where you are staying (26 Nov 2026). The quick answers follow the person's matches in NSW: the ones inside their days
     (all of their team's with no days; every NSW match inside the days with no team). Sydney CBD when one is in Sydney,
     Sydney Olympic Park when one is at Stadium Australia, Moore Park when one is at the Sydney Football Stadium (the same
     names the plan uses),
     Newcastle when one is in Newcastle; with no match in NSW, Sydney CBD and Newcastle. Each button stores a place the
     distance, route and ideas logic knows (PLACES, cnGeo.places). Bondi and Outside NSW are no longer buttons: a saved
     answer still works and shows as the current place; Staying outside NSW is a quiet link under the search. */
  function stayOptions() {
    var r = dRange(), ms = tp.rugby() ? tp.allMatches().filter(function (m) { return !r || (m.day >= r.a && m.day <= r.z); }) : tp.userMatches().concat(koOnDays()); // a later round inside the days adds its stadium's precinct (27 Nov 2026)
    var at = { cbd: false, olympic: false, moore: false, newc: false };
    ms.forEach(function (m) {
      if (m.f.a) return;
      if (m.f.v === 'Stadium Australia') { at.cbd = true; at.olympic = true; }
      else if (m.f.v === 'Sydney Football Stadium') { at.cbd = true; at.moore = true; }
      else if (m.f.v === 'Newcastle Stadium') at.newc = true;
    });
    if (!at.cbd && !at.newc) { at.cbd = true; at.newc = true; }
    var o = [];
    if (at.cbd) o.push(['Sydney CBD', 'Sydney CBD']);
    if (at.olympic) o.push(['Sydney Olympic Park', 'Around Olympic Park']); // the button says where around; the place stored is the same (28 Nov 2026)
    if (at.moore) o.push(['Moore Park', 'Around Moore Park']);
    if (at.newc) o.push(['Newcastle', 'Around Newcastle']);
    return o;
  }
  var PARTY_Q = [['solo', 'Solo'], ['couple', 'Couple'], ['friends', 'Friends'], ['family', 'Family']];
  /* What the person has said about where they stay, in words (27 Nov 2026): always a place, one or two, or outside NSW. The
     plan, Your answers, the toasts and the share text all read it, and the buttons carry the same place names. */
  function stayLine(t) {
    t = t || {};
    if (t.base === 'outside') return 'Staying outside NSW';
    if (t.base === 'local') return 'I’m a local';
    return t.base ? 'Staying in ' + tp.list(staysOf(t).map(function (name, i) {
      return t.moves ? name + ' (' + tp.isoRange(t.moves[i - 1] || t.from, t.moves[i] || t.to) + ')' : name;
    })) : '';
  }
  tp.stayLine = stayLine;
  function baseLabel(b) { var t = trip() || {}; return stayLine(b === t.base ? t : { base: b }); }
  function partyLabel(p) { return { solo: 'Solo', couple: 'A couple', friends: 'Friends', family: 'Family' }[p] || ''; }
  function chip(attr, val, label, on) { return '<button type="button" class="tp-chip" data-' + attr + '="' + esc(val) + '" aria-pressed="' + !!on + '">' + label + '</button>'; }
  /* The stay choices, one builder for step 3 and Your answers (pre '') and the Your days sheet (pre 's'). A place is always
     required (27 Nov 2026). Since 9 Dec 2026 the quick answers are pills that can be picked together, as people split a
     trip between places: each is on or off, and each match is measured from the nearest one picked. The NSW place search
     adds a place as a picked pill beside them. Staying outside NSW is a pill too, drawn as an outline so it reads as a
     different kind of answer: it replaces the places, and picking a place replaces it. */
  /* On a phone (a coarse pointer or a narrow window) the keyboard covers the suggestions under the search box, so the place is a
     native select instead: the phone's own picker, nothing to type (30 Nov 2026). Everything else about the stay choices is the same:
     the select hands its pick to the same handler a tapped suggestion uses. */
  function nativePlaces() { return !!(window.matchMedia && window.matchMedia('(pointer: coarse), (max-width: 600px)').matches); }
  function placeSelect(pre, lbl) {
    var G = [['Sydney area', 'sydney'], ['Newcastle area', 'newcastle'], ['Elsewhere in NSW', null]], on = placesOf();
    var h = '<label class="tp-place tp-place--native"><span>' + lbl + '</span><select id="tp-' + pre + 'place-sel" class="tp-place-sel"><option value="">Choose a place</option>';
    G.forEach(function (g) {
      var list = PLACES.filter(function (x) { return x.c === g[1] && on.indexOf(x.n) < 0; }).sort(function (a, b) { return a.n.localeCompare(b.n); });
      if (list.length) h += '<optgroup label="' + g[0] + '">' + list.map(function (x) { return '<option value="' + esc(x.n) + '">' + esc(x.n) + '</option>'; }).join('') + '</optgroup>';
    });
    return h + '</select></label>';
  }
  /* On a phone the questions' place search opens in a sheet (30 Nov 2026), so people can still type: the field here is a button
     that looks like the search box, and the sheet (#tp-ps in the frame) has the real one pinned at its top with the matches
     straight under it, above the keyboard. With nothing typed it lists every NSW place by area, as the select did. */
  var I_FIND = '<svg class="tp-place-ico" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="4.75" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  function placeField(pre, lbl) {
    return '<div class="tp-place tp-place--sheet"><span id="tp-' + pre + 'place-lbl">' + lbl + '</span><button type="button" class="tp-place-field" id="tp-' + pre + 'place-btn" data-place-sheet="' + pre + '" aria-haspopup="dialog" aria-labelledby="tp-' + pre + 'place-lbl tp-' + pre + 'place-ph">' +
      I_FIND + '<span id="tp-' + pre + 'place-ph">For example Parramatta</span></button></div>';
  }
  var psEl = document.getElementById('tp-ps'), psFind = document.getElementById('tp-ps-find'), psListEl = document.getElementById('tp-ps-list'), psPre = '', psFrom = null;
  function psOpt(n, label) { return '<li><button type="button" class="tp-place-opt" data-ps="' + esc(n) + '">' + (label || esc(n)) + '</button></li>'; }
  function psList(q) {
    var first = placesOf(), ql = (q || '').trim().toLowerCase();
    if (!ql) return [['Sydney area', 'sydney'], ['Newcastle area', 'newcastle'], ['Elsewhere in NSW', null]].map(function (g) {
      var list = PLACES.filter(function (x) { return x.c === g[1] && first.indexOf(x.n) < 0; }).sort(function (a, b) { return a.n.localeCompare(b.n); });
      return list.length ? '<h4 class="tp-ps-h">' + g[0] + '</h4><ul class="tp-ps-l">' + list.map(function (x) { return psOpt(x.n); }).join('') + '</ul>' : '';
    }).join('');
    var hits = placeHits(ql, first);
    return hits.length ? '<ul class="tp-ps-l">' + hits.map(function (x) { return psOpt(x.n, hitLabel(x)); }).join('') + '</ul>' : noPlace(q, 'data-ps-out');
  }
  function psDraw() { psListEl.innerHTML = psList(psFind.value); }
  function psOpen(pre, opener) {
    if (!psEl || !tp.stackOpenSolo) return;
    psPre = pre; psFrom = opener; psFind.value = ''; psDraw();
    psEl.querySelector('.tp-ts-body').scrollTop = 0;
    tp.stackOpenSolo(psEl, opener);
    psFind.focus({ preventScroll: true }); // in the tap itself, so the phone brings its keyboard up
  }
  if (psEl) {
    psFind.addEventListener('input', function () { psDraw(); psEl.querySelector('.tp-ts-body').scrollTop = 0; });
    psListEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var from = psFrom && psFrom.isConnected ? psFrom.parentNode : ask.querySelector('.tp-refine-panel');
      tp.stackClose(false);
      if (b.hasAttribute('data-ps-out')) { var o = document.createElement('button'); o.type = 'button'; o.hidden = true; o.setAttribute('data-' + psPre + 'out', ''); from.appendChild(o); o.click(); if (o.isConnected) o.remove(); return; }
      pickPlace(psPre, from, b.getAttribute('data-ps'));
    });
  }
  // The select's pick goes through the handler a tapped suggestion uses (a button with data-[pre]base, put in the panel and clicked)
  function pickPlace(pre, from, v) {
    if (!v) return;
    var b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.setAttribute('data-' + pre + 'base', v);
    from.appendChild(b); b.click(); if (b.isConnected) b.remove();
  }
  function stayChoicesHtml(o) {
    var t = trip() || {}, pre = o.pre || '', out = t.base === 'outside', on = staysOf(t), opts = stayOptions();
    // A place found by search, or saved earlier, that is not a quick answer joins the pills, picked
    on.forEach(function (n) { if (!opts.some(function (x) { return x[0] === n; })) opts.push([n, n]); });
    // On the step's own screen the outside answer is a link in the bar, above See your plan (12 Dec 2026, v1-flow-c.js)
    var h = '<div class="tp-quick" role="group" aria-labelledby="' + o.labelId + '">' + opts.map(function (x) { return chip(pre + 'base', x[0], x[1], on.indexOf(x[0]) > -1); }).join('') +
      (o.noOut ? '' : '<button type="button" class="tp-chip tp-chip--out" data-' + pre + 'out aria-pressed="' + out + '">Or staying outside of NSW?</button>') + '</div>';
    var lbl = on.length ? 'Add another place in NSW' : 'Find a place in NSW';
    h += nativePlaces() && !pre ? placeField(pre, lbl) : nativePlaces() ? placeSelect(pre, on.length ? lbl : 'Or choose a place in NSW')
      : '<label class="tp-place"><span>' + lbl + '</span><input type="search" id="tp-' + pre + 'place" autocomplete="off" placeholder="For example Parramatta" value="' + esc(o.q) + '" aria-controls="tp-' + pre + 'place-list" aria-expanded="' + !!o.q + '"></label>' +
        '<ul class="tp-place-list" id="tp-' + pre + 'place-list" aria-label="NSW places"' + (o.q ? '' : ' hidden') + '>' + placeList(pre, o.q) + '</ul>';
    // Step 4: Staying outside of NSW sits under the search (14 Dec 2026, round 2 testing), a checkbox: ticked, it is the answer
    // and See your plan turns on; a place picked unticks it. The foot keeps only See your plan
    if (o.noOut) h += '<p class="tp-out-row"><button type="button" class="tp-fc-out" role="checkbox" data-' + pre + 'out aria-checked="' + out + '"><i aria-hidden="true"></i>Staying outside of NSW</button></p>';
    return h;
  }
  /* What a tap in the stay choices does, the same on step 3, Your answers and the sheet (pre '' or 's'): a patch to the
     trip and what to focus after. A place pill is a switch; a place from the search is always added. */
  function stayDo(pre, b) {
    var t = trip() || {}, g = function (n) { return b.dataset[pre + n]; }, v = g('base'), on = staysOf(t);
    var set = function (list) { return { base: list[0], base2: list.length > 1 ? list.slice(1).join('|') : undefined }; };
    if (v !== undefined) {
      var has = on.indexOf(v) > -1, pill = b.classList.contains('tp-chip');
      if (has && !pill) return { none: true };
      var next = has ? on.filter(function (n) { return n !== v; }) : on.concat([v]);
      // A searched place taken off leaves the pills, so focus moves to the search it came from
      var gone = has && !stayOptions().some(function (x) { return x[0] === v; });
      return { patch: set(next), focus: gone ? '#tp-' + pre + 'place, #tp-' + pre + 'place-sel, #tp-' + pre + 'place-btn' : '.tp-chip[data-' + pre + 'base="' + CSS.escape(v) + '"]', v: next.length ? v : '' };
    }
    if (g('out') !== undefined) return t.base === 'outside' ? { patch: set([]), focus: '[data-' + pre + 'out]', v: '' } : { patch: { base: 'outside', base2: undefined }, focus: '[data-' + pre + 'out]', v: 'outside' };
    return null;
  }
  function stayPatch(patch) {
    var t = trip() || {}, n = { from: t.from, to: t.to, base: t.base, base2: t.base2, party: t.party };
    Object.keys(patch).forEach(function (k) { n[k] = patch[k]; });
    if (n.base === 'outside') n.base2 = undefined;
    askOwn = true; tp.setTrip(n);
  }
  function renderAsk() {
    var t = trip() || {}, own = tp.own(), step = fc(), card = fcCard(), show = own || FLOW_B || step === 'days' || step === 'stay' || card;
    ask.hidden = !show;
    if (!show) { ask.innerHTML = ''; return; }
    var has = !!(t.from && t.to), h = '<h3 class="tp-ask-title" id="tp-ask-title">Your days in NSW</h3>';
    var asel = askDraft && askDraft.from && !askDraft.to ? { a: tp.isoDay(askDraft.from), z: null } : has ? { a: tp.isoDay(t.from), z: tp.isoDay(t.to) } : null;
    if (has && !askEditing && step !== 'days' && !card) {
      h += '<p class="tp-ask-sum">' + window.tpIcons.cal + '<span class="tp-ask-sum-text">' + esc(tp.isoRange(t.from, t.to)) + '</span> · <button type="button" class="tp-link" data-act="change">Change</button></p>';
    } else {
      // No quick picks and no Use these dates (16 Nov): every change applies as it is made, with Undo and Reset
      h += '<p class="tp-sec-note">' + esc(own ? WHY : WHY_NONE) + '</p>' +
        (step === 'days' ? stepMatchesHtml() : '') +
        // The summary of the dates sits above the calendar (28 Nov 2026), so on a phone it is seen without scrolling past two months
        '<p class="tp-days-sum v1-cal-sum" aria-live="polite">' + esc(askSum(asel)) + '</p>' +
        // Where the days came from, while they are still the ones filled in (14 Dec 2026, round 2 testing; placeholder copy)
        (step === 'days' && prefilled(t) ? '<p class="tp-days-pre">Filled in around your team’s matches</p>' : '') +
        '<div class="tp-cal v1-cal">' + calMonth(2027, 9, dMatches(), asel, 'cday') + calMonth(2027, 10, dMatches(), asel, 'cday') + '</div>' +
        (Object.keys(dMatches()).length ? calKey() : '') +
        (askError ? '<p class="tp-ask-err" role="alert">' + esc(askError) + '</p>' : '') +
        ((askUndo.length || has || (askDraft && (askDraft.from || askDraft.to))) ? '<div class="tp-ask-acts tp-ask-acts--links">' +
          (askUndo.length ? '<button type="button" class="tp-link tp-ico-link" data-act="undo">' + I_UNDO + 'Undo</button>' : '') +
          (step === 'days' && (has || (askDraft && (askDraft.from || askDraft.to))) ? '<button type="button" class="tp-link tp-ico-link" data-act="clear">' + I_RESET + 'Reset</button>' : '') + '</div>' : '');
    }
    // No line under Undo and Reset saying what changed (18 Nov): the toast and the section tint already say it, and
    // screen readers still hear it (askNews goes to tp.say)
    // Refine your plan: folded; a line under it says what is set
    var bits = [stayLine(t), t.party ? partyLabel(t.party) : ''].filter(Boolean);
    h += '<div class="tp-refine"><button type="button" class="tp-refine-btn" data-act="refine" aria-expanded="' + refineOpen + '" aria-controls="tp-refine-panel">Refine your plan by adding more details<svg class="tp-refine-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      (bits.length && !refineOpen ? '<p class="tp-refine-sum">' + esc(bits.join(' · ')) + '</p>' : '');
    if (refineOpen || step === 'stay' || card) {
      h += '<div class="tp-refine-panel" id="tp-refine-panel">' +
        // Where you're staying is required since 26 Nov 2026 (the base of the plan): the step's own title asks the question
        (step === 'stay' ? '<h4 class="tp-refine-q visually-hidden" id="tp-q-base">Where are you staying, or thinking of staying?</h4>'
          : card ? '<h4 class="tp-refine-q" id="tp-q-base">Where are you staying, or thinking of staying?</h4><p class="tp-sec-note tp-q-base-note">The plan starts from here.</p>'
          : '<h4 class="tp-refine-q" id="tp-q-base">Where are you staying, or thinking of staying?</h4>') +
        stayChoicesHtml({ pre: '', q: placeQ, labelId: 'tp-q-base', noOut: step === 'stay' }) +
        '</div>';
    }
    h += '</div>';
    ask.innerHTML = h;
    dmPlace();
  }
  function placeList(pre, q) {
    pre = pre || ''; q = (q === undefined ? placeQ : q) || '';
    var ql = q.trim().toLowerCase(); if (!ql) return '';
    var hits = placeHits(ql, placesOf()).slice(0, 5);
    return hits.length ? hits.map(function (x) { return '<li><button type="button" class="tp-place-opt" data-' + pre + 'base="' + esc(x.n) + '">' + hitLabel(x) + '</button></li>'; }).join('')
      : '<li class="tp-place-none">' + noPlace(q, '').replace(/^<p[^>]*>|<\/p>$/g, '') + '</li>';
  }
  /* Nothing found, said the same way in both searches (the list under the field and the phone's sheet). In the sheet the
     way out is in the line itself (9 Dec 2026, from testing: it said "Use the link below" where there was no link); under
     the field the Staying outside NSW pill is in view, so the line does not repeat it. */
  function noPlace(q, attr) {
    return '<p class="tp-place-none">No NSW place matches \u201c' + esc(q.trim()) + '\u201d.' + (attr ? ' <button type="button" class="tp-link" ' + attr + '>Or staying outside of NSW?</button>' : '') + '</p>';
  }
  function setPart(k, v, before, lead) {
    var t = trip() || {}, o = { from: t.from, to: t.to, base: t.base, base2: t.base2, party: t.party };
    o[k] = v; askOwn = true; tp.setTrip(o);
    return changedSince(before, lead);
  }
  ask.addEventListener('change', function (e) { if (e.target.id === 'tp-place-sel') pickPlace('', e.target.parentNode, e.target.value); });
  ask.addEventListener('input', function (e) {
    if (e.target.id !== 'tp-place') return;
    placeQ = e.target.value;
    var list = ask.querySelector('#tp-place-list');
    list.innerHTML = placeList('', placeQ); list.hidden = !placeQ.trim();
    e.target.setAttribute('aria-expanded', placeQ.trim() ? 'true' : 'false');
  });
  ask.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-place-sheet')) { psOpen(b.getAttribute('data-place-sheet'), b); return; }
    var t = trip() || {}, h0 = ask.offsetHeight, before = snap(), said;
    askNews = '';
    if (b.dataset.cday !== undefined) { cdayTap(+b.dataset.cday); return; }
    if (b.dataset.quick) {
      var r = quickRange(b.dataset.quick); if (!r) return;
      askEditing = false; askDraft = null; askError = '';
      askOwn = true; tp.setTrip({ from: r.from, to: r.to, base: t.base, base2: t.base2, party: t.party });
      said = changedSince(before, 'Your days: ' + tp.isoRange(r.from, r.to) + '.');
      settle('[data-act="change"]', h0); tp.say(said); daysToast(!!t.from, r.from, r.to); return;
    }
    if ((b.dataset.base !== undefined || b.dataset.out !== undefined) && ask.contains(b)) {
      // The stay choices: pills that switch on and off; a place is always required
      placeQ = '';
      var r = stayDo('', b); if (!r) return;
      if (r.none) return;
      stayPatch(r.patch);
      said = changedSince(before, stayLine(trip()) + '.');
      settle(r.focus, h0); tp.say(said); baseToast(r.v); return;
    }
    if (b.dataset.party) {
      var pv = t.party === b.dataset.party ? undefined : b.dataset.party;
      said = setPart('party', pv, before, pv ? 'Ideas ordered for ' + { solo: 'one', couple: 'a couple', friends: 'friends', family: 'a family' }[pv] + '.' : 'Who’s coming is cleared.');
      settle('[data-party="' + CSS.escape(b.dataset.party) + '"]', h0); tp.say(said);
      changeToast(pv ? 'Ideas now suit ' + { solo: 'one', couple: 'a couple', friends: 'a group of friends', family: 'a family' }[pv] : 'Who’s coming is cleared', pv ? ['is reordered to suit', 'are reordered to suit'] : ['goes back to its usual order', 'go back to their usual order']); return;
    }
    var act = b.dataset.act;
    if (act === 'refine') { refineOpen = !refineOpen; settle('[data-act="refine"]', h0); return; }
    if (act === 'change') { askEditing = true; settle('.tp-cal-d.is-start, [data-cday]', h0); return; }
    if (act === 'clear' || act === 'undo') { rRoot = ask; askHold(); daysStep(act, '[data-cday]'); }
    // (Use these dates is gone: days apply as they are set, see applyDays below)
  });
  // Undo and Reset, from either slider (rRoot): one history. Undoing the change that placed saved places puts them back
  // in Saved, not placed yet, as they were
  function daysStep(act, fallback) {
    var t = trip() || {}, before = snap(), said;
    if (act === 'clear') {
      if (t.from || t.to) askUndo.push({ from: t.from || '', to: t.to || '' });
      askEditing = true; askDraft = null; askError = '';
      askOwn = true; tp.setTrip({ base: t.base, party: t.party });
      said = changedSince(before, 'Your days are reset.');
      if (!onPagePicker()) changeToast('Your days are cleared', ['now works from your matches again', 'now work from your matches again']);
    } else {
      var prev = askUndo.pop(); if (!prev) return;
      askEditing = true; askDraft = null; askError = ''; askOwn = true;
      (prev.placed || []).forEach(function (id) { var it = addedItem(id); if (it) { it.day = ''; it.unplaced = true; } });
      tp.setTrip(prev.from ? { from: prev.from, to: prev.to, base: t.base, party: t.party } : { base: t.base, party: t.party });
      said = changedSince(before, prev.from ? 'Back to ' + tp.isoRange(prev.from, prev.to) + '.' : 'Your days are removed again.');
      if (!onPagePicker()) changeToast(prev.from ? 'Back to your days: ' + tp.isoRange(prev.from, prev.to) : 'Your days are cleared again', ['is back as it was', 'are back as they were']);
      said = said + ((prev.placed || []).length ? ' ' + prev.placed.length + (prev.placed.length === 1 ? ' saved place is' : ' saved places are') + ' back in Saved, not placed yet.' : '');
    }
    askQuiet(askUndo.length ? '[data-act="undo"]' : fallback); tp.say(said);
  }
  // Days apply as they are set: on letting go of a slider handle, a short pause after the arrow keys, or a date field
  // changing. Each change can be undone. The panel redraws quietly (no fade), focus stays where it was
  // Setting days can grow what sits above the panel (the map's Follow day by day line): the panel is held where it was
  // on screen, so nothing jumps under the person's finger
  var askY = null;
  function askHold() { askY = ask.getBoundingClientRect().top; }
  function askQuiet(sel) {
    render(true);
    if (askY !== null) { body.scrollTop += ask.getBoundingClientRect().top - askY; askY = null; }
    var el = sel && (rRoot || ask).querySelector(sel); if (el) el.focus({ preventScroll: true });
  }
  // The slider is in two places: Your days on the page (#tp-ask) and, while no days are set, the open plan
  // (#tp-tl-daysline). rRoot is the one in use, set as each event comes in; both share one Undo history
  var rRoot = null;
  function applyDays(a, z, sel) {
    var t = trip() || {}, lo = '2027-09-29', hi = '2027-11-15', before = snap();
    askDraft = { from: a, to: z };
    if (!a || !z) { askError = ''; return; } // waiting for the other day
    if (a < lo || a > hi || z < lo || z > hi) { askError = 'Pick days between 29 Sep and 15 Nov, around the tournament.'; askQuiet(sel); return; }
    if (z < a) { askError = 'The last day is before the first day.'; askQuiet(sel); return; }
    if (t.from === a && t.to === z) { askDraft = null; askQuiet(sel); return; }
    var step = { from: t.from || '', to: t.to || '' }, wait = tp.unplaced().map(function (x) { return x.id; });
    askUndo.push(step);
    askError = ''; askDraft = null; askEditing = true; askOwn = true;
    if (rRoot !== daysLine) askHold();
    var land = tlWaitRects();
    tp.setTrip({ from: a, to: z, base: t.base, party: t.party });
    step.placed = wait.filter(function (id) { var it = addedItem(id); return it && !it.unplaced; });
    tlWaitLand(land);
    // Work out what changed before the panel redraws, so its line under the slider is about this change, not the last
    var said = changedSince(before, 'Your days: ' + tp.isoRange(a, z) + '.');
    askQuiet(sel);
    tp.say(said);
    // No toast from the page's own date picker (18 Nov): it sat over the slider while the days were still being set,
    // and the dates already show under the slider. The plan's picker keeps it (check 11)
    if (!onPagePicker()) daysToast(!!(step.from && step.to), a, z);
  }
  function onPagePicker() { return (rRoot || ask) === ask; }
  function prefilled(t) { var p = tp.daysFilled && tp.daysFilled(); return !!(p && t.from === p.from && t.to === p.to && !askDraft); }
  // The calendar on the page or the step: the first tap sets the first day (kept as a draft), the second the last, and
  // the days apply as they are set, with Undo and Reset. A second tap before the first moves the first day there.
  function cdayTap(d) {
    rRoot = ask;
    var iso = isoOf(d), cur = askDraft && askDraft.from && !askDraft.to ? askDraft.from : '';
    askHold();
    var t = trip() || {};
    if (!cur && t.from && t.to) { var nr = nearer({ a: tp.isoDay(t.from), z: tp.isoDay(t.to) }, d); applyDays(isoOf(nr.a), isoOf(nr.z), '[data-cday="' + d + '"]'); return; }
    if (!cur) { askDraft = { from: iso, to: '' }; askQuiet('[data-cday="' + d + '"]'); tp.say('First day ' + dayLabel(d) + '. Now tap your last day.'); return; }
    var a = cur, z = iso; if (z < a) { a = iso; z = cur; }
    applyDays(a, z, '[data-cday="' + d + '"]');
  }
  /* Saved, not placed yet, going onto days as the days are set in the open plan: each glides from its row in the
     list to its day on the axis (the same flight as an idea landing), one after another */
  function tlWaitRects() {
    var out = {}, tl = document.getElementById('tp-tl');
    if (!tl || !tl.classList.contains('is-open')) return out;
    document.querySelectorAll('#tp-tl-wait [data-wait-rm]').forEach(function (b) { var li = b.closest('li'); if (li && li.getClientRects().length) out[b.dataset.waitRm] = li.getBoundingClientRect(); });
    return out;
  }
  function tlWaitLand(rects) {
    var n = 0;
    Object.keys(rects).forEach(function (id) {
      var it = addedItem(id); if (!it || it.unplaced || !tp.tlLand) return;
      var r = rects[id], at = n++;
      setTimeout(function () { tp.tlLand(id, { left: r.left + 16, top: r.top, width: 22, height: r.height }); }, at * 160);
    });
  }
  var lastTrip = '', askOwn = false;
  var RMIN = -2, RMAX = 45, RSPAN = RMAX - RMIN; // 29 Sep to 15 Nov: the tournament and two days either side
  // The question collapsing to its answer (or opening again) glides between the two heights
  function settle(focusSel, h0) {
    render(true);
    var h1 = ask.offsetHeight;
    if (!reduce.matches && ask.animate && Math.abs(h1 - h0) > 2) {
      ask.style.overflow = 'hidden';
      ask.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 280, easing: 'cubic-bezier(.2, .8, .2, 1)' }).onfinish = function () { ask.style.overflow = ''; };
    }
    if (ask.animate) ask.firstElementChild && ask.firstElementChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce.matches ? 120 : 220, easing: 'ease-out' });
    var el = focusSel && ask.querySelector(focusSel);
    if (el) el.focus({ preventScroll: true });
  }
  /* Every way to the days from elsewhere (Set your days, Change, the plan's line) opens them in a sheet where the
     person is; the page no longer jumps down to Your days (agreed 16 Nov) */
  function openAsk(dates, opener) {
    if (!tp.own()) return;
    openDays(false, opener);
  }
  phone.addEventListener('tp:ask', function () { openAsk(true); });
  /* The line under Suits your 3rd half: your days and Change, or the way to set them. Nothing guessed. */
  function renderTripLine() {
    if (!tripEl) return;
    var t = trip() || {}, M = model();
    if (!M.own) { tripEl.innerHTML = ''; return; }
    if (t.from && t.to) {
      tripEl.innerHTML = '<span class="tp-third-trip-a">Your days: ' + esc(tp.isoRange(t.from, t.to)) + '</span> · <button type="button" class="tp-link" data-act="trip">' + window.tpIcons.cal + 'Change</button>';
      return;
    }
    tripEl.innerHTML = '<button type="button" class="tp-link tp-third-trip-ask" data-act="trip">' + window.tpIcons.cal + (M.how === 'one' ? 'Staying longer? Set your days' : 'Set your days to see what fits your free days') + '</button>';
  }
  /* In the open plan, one line (22 Nov, E3; it held its own slider from 16 Nov): days set, Your days: [range] with
     Change; none set, Your days in NSW: not set. with Set your days. Both open the Your days sheet, stacked. */
  var daysLine = document.getElementById('tp-tl-daysline'), tlDaysEdit = false;
  function renderDaysLine() {
    if (!daysLine) return;
    var t = trip() || {}, bits = [], has = !!(t.from && t.to), wait = tp.waiting().length;
    if (has) bits.push('Your days: ' + tp.isoRange(t.from, t.to));
    if (stayLine(t)) bits.push(stayLine(t));
    if (t.party) bits.push(partyLabel(t.party));
    daysLine.hidden = !tp.own() && !wait;
    /* E3 (22 Nov): one slider only, under the team picker on the page (Figma 372:3060). The plan shows one line either
       way, and both open the Your days sheet, where the fields, calendar, Undo, Reset and Remove my days are */
    tlDaysEdit = false;
    daysLine.classList.remove('is-edit');
    var W = window.TP_WORDS || {};
    if (!has) bits.unshift(W.planDaysUnset || 'Your days in NSW: not set.');
    daysLine.innerHTML = (bits.length ? '<span>' + esc(bits.join(' · ')) + '</span> ' + (has ? '· ' : '') : '') + '<button type="button" class="tp-link" data-act="days" aria-haspopup="dialog">' + window.tpIcons.cal + (has ? 'Change' : esc(W.setDays || 'Set your days')) + '</button>';
  }
  if (daysLine) {
  }
  if (daysLine) daysLine.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act="undo"], [data-act="clear"]'); if (!b) return;
    rRoot = daysLine; daysStep(b.dataset.act, '[data-act="days"]');
  });
  // Closed and opened again, the plan shows the days as one line with Change
  phone.addEventListener('tp:tlclose', function () { if (tlDaysEdit) { tlDaysEdit = false; renderDaysLine(); } });
  phone.addEventListener('click', function (e) {
    var tb = e.target.closest('#tp-third-trip [data-act="trip"], #tp-tl-daysline [data-act="days"]');
    if (tb) openAsk(true, tb);
  });

  // From the results' interstate note: down to the screenings of their matches
  var toWatch = document.getElementById('tp-to-watch');
  if (toWatch) toWatch.addEventListener('click', function () {
    var w = document.getElementById('tp-watch'); if (!w || w.hidden) return;
    var top = w.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 16 - (window.tpCapRoom ? window.tpCapRoom() : 0);
    body.scrollTo({ top: Math.max(0, top), behavior: reduce.matches ? 'auto' : 'smooth' });
    document.getElementById('tp-watch-title').setAttribute('tabindex', '-1');
    document.getElementById('tp-watch-title').focus({ preventScroll: true });
  });

  /* ---------- Your plan so far: the end of the page ---------- */
  var planBody = document.getElementById('tp-plan-body'), copied = false;
  // When an added thing is on, for the copied text: an idea of two days or more names every day it takes ("Sun 17 and Mon 18
  // Oct"), not only its first (round 2 testing, 14 Dec 2026)
  // Options reserve no slots. Their saved date label includes the full span, even in older plans.
  function sharedWhen(it) {
    if (!it.opt || !it.when) return itemWhen(it);
    return it.when.replace(/ as an option$/, '').replace(/ (and|to) /, '–');
  }
  function sharedTitle(it) { return it.title + (it.opt ? ' (optional)' : ''); }
  function itemWhen(it) { var ds = it.slots ? slotDays(it) : []; return ds.length > 1 ? whenSpan(ds[0], ds.length) : it.day; }
  function planText() {
    var t = trip(), lines = ['My Rugby World Cup 2027 plan (Plan your 3rd half)'];
    if (t && t.from && t.to) lines.push('In NSW ' + tp.isoRange(t.from, t.to));
    if (t && stayLine(t)) lines.push(stayLine(t));
    if (t && t.party) lines.push('Coming: ' + partyLabel(t.party).toLowerCase());
    if (tp.own()) {
      lines.push('', 'Matches (kick-off times are Sydney time):');
      tp.userMatches().forEach(function (m) {
        var f = m.f;
        lines.push('- ' + f.d + ', ' + (f.k || TBC_L) + ': ' + matchName(f) + ', ' + VN(f.v) + ', ' + f.p + (f.a ? ' (interstate)' : '') + (hasTicket(m) ? ' (going)' : ''));
      });
    }
    var things = state.added.filter(tp.inTrip).filter(function (it) { return it.kind !== 'match' && !it.unplaced; }), waiting = tp.waiting(), kicks = tp.kicks();
    if (things.length) {
      lines.push('', 'Added:');
      things.forEach(function (it) {
        // A longer trip is a span: "Tue 12 to Thu 14 Oct: Hunter Valley (2 nights)"
        if (it.kind === 'trip') { var c = tp.clashes()[it.id]; lines.push('- ' + (it.nights ? spanLabel(it.start, it.start + it.nights) : it.day) + ': ' + it.title + (it.nights ? ' (' + it.nights + (it.nights === 1 ? ' night' : ' nights') + ')' : ' (day trip)') + (c ? ' [clashes with ' + c.map(function (x) { return x.name + ', ' + x.day; }).join('; ') + ']' : '')); return; }
        lines.push('- ' + sharedWhen(it) + ': ' + sharedTitle(it) + (itemPlace(it) ? ', ' + itemPlace(it) : '') + (it.matchName ? ' (for ' + it.matchName + ')' : ''));
      });
    }
    if (waiting.length || kicks.length) lines.push('', 'Shortlist');
    if (waiting.length) {
      waiting.forEach(function (it) { lines.push('- ' + it.title + (itemPlace(it) ? ', ' + itemPlace(it) : '')); });
    }
    if (kicks.length) {
      kicks.forEach(function (it) { var l = tp.kickLine(it); lines.push('- ' + it.title + (l ? ', ' + l : '')); });
    }
    if (things.length || waiting.length || kicks.length) lines.push('', 'Hours, prices and screenings are indicative in this prototype, not confirmed.');
    return lines.join('\n');
  }
  function renderPlan() {
    if (!planBody) return;
    var t = trip(), ms = tp.own() ? tp.userMatches() : [], n = state.added.filter(tp.inTrip).filter(function (it) { return it.kind !== 'match'; }).length;
    // Save & share in the plan only shows once there is a plan to keep
    if (ssBtn) ssBtn.hidden = !ms.length && !n;
    if (!ms.length && !n) {
      // Nothing yet: the way in is right here, the team list in a sheet (no jump back up to the cards)
      planBody.innerHTML = '<div class="tp-plan-acts"><button type="button" class="tp-plan-btn tp-plan-btn--primary" data-plan="teams" aria-haspopup="dialog">' + window.tpIcons.fan + 'Pick your teams</button></div>' +
        '<p class="tp-plan-empty">Or add a screening or a place above, and your plan builds up here.</p>';
      return;
    }
    var nsw = ms.filter(function (m) { return !m.f.a; }).length, tk = ms.filter(hasTicket).length;
    var when = t && t.from && t.to ? 'In NSW ' + tp.isoRange(t.from, t.to) : t && t.mode === 'local' ? 'Local' : '';
    var facts = [];
    if (ms.length) facts.push('<li>' + tp.countPhrase(ms.map(function (m) { return m.f; }), { num: function (x) { return '<strong>' + x + '</strong>'; } }) + ', ' + (tp.nswFig(ms.map(function (m) { return m.f; })) || (nsw === ms.length ? 'all in NSW' : nsw ? nsw + ' in NSW' : 'all interstate')) + (tk ? ', ' + tk + (tk === 1 ? ' ticket' : ' tickets') : '') + '</li>');
    facts.push('<li><strong>' + n + '</strong> ' + (n === 1 ? 'thing' : 'things') + ' added</li>');
    // With days confirmed, how many of their matches fall in them: the same figure the plan bar shows
    if (when && t.from && ms.length) {
      // Only NSW matches count as in your days: an interstate one in the same dates is watched here, not gone to
      var a = tp.isoDay(t.from), z = tp.isoDay(t.to), msN = ms.filter(function (m) { return !m.f.a; }), inD = msN.filter(function (m) { return m.day >= a && m.day <= z; }).length;
      // (Stage D) the count above already says how many NSW matches are in your days
    }
    if (when) facts.push('<li>' + esc(when) + '</li>');
    // A trip that clashes is said here too, with the way to fix it, not only in the open plan
    var cls = tp.clashes(), clash = state.added.filter(tp.inTrip).filter(function (it) { return cls[it.id]; }).map(function (it) {
      return '<p class="tp-plan-clash">' + esc(it.title) + ' (' + esc(it.when || it.day) + '): ' + 'clashes with ' + esc(tp.list(cls[it.id].map(function (c) { return c.name + ', ' + c.day; }))) + '</p>';
    }).join('');
    // Saved from the map before their days were set: a group of its own until a free day takes them
    var wait = tp.waiting(), kw = tp.kicks(), waitH = wait.length || kw.length ? '<div class="tp-plan-wait"><h4 class="tp-plan-wait-h">Saved, not placed yet</h4><ul>' + wait.map(function (it) { return '<li>' + esc(it.title) + (it.place ? '<span>, ' + esc(it.place) + '</span>' : '') + '</li>'; }).join('') +
      kw.map(function (it) { var l = tp.kickLine(it); return '<li>' + esc(it.title) + (l ? '<span>, ' + esc(l) + '</span>' : '') + '</li>'; }).join('') + '</ul>' +
      (wait.length ? '<p class="tp-plan-wait-n">' + (stay() ? 'No free day fits ' + (wait.length === 1 ? 'this' : 'these') + ' yet: your free days are full, or ' + (wait.length === 1 ? 'it is' : 'they are') + ' closed on them. Change your days, or remove ' + (wait.length === 1 ? 'it' : 'them') + ' in your plan.' : 'Each goes into a free day once you set your days.') + '</p>' : '') +
      (kw.length ? '<p class="tp-plan-wait-n">' + esc(tp.KICK_NOTE) + '</p>' : '') + '</div>' : '';
    if (window.phase2Deal) waitH = '';
    planBody.innerHTML = '<ul class="tp-plan-facts">' + facts.join('') + '</ul>' + waitH + (clash ? clash + '<p class="tp-plan-clash-how">Open your plan to move or remove it.</p>' : '') +
      '<div class="tp-plan-acts"><button type="button" class="tp-plan-btn tp-plan-btn--primary" data-plan="open">Open your plan</button>' +
      '<button type="button" class="tp-plan-btn" data-plan="copy">' + (copied ? 'Copied' : 'Copy plan') + '</button></div>' +
      '<p class="tp-plan-note">Copies as plain text. Nothing leaves this device unless you paste it.</p>';
  }
  if (planBody) planBody.addEventListener('click', function (e) {
    var b = e.target.closest('[data-plan]'); if (!b) return;
    if (b.dataset.plan === 'open') { tp.openTimeline(); return; }
    if (b.dataset.plan === 'teams') { if (tp.openTeams) tp.openTeams(b); return; }
    var text = planText();
    function done() {
      copied = true; render(true, '[data-plan="copy"]');
      tp.say('Plan copied. Paste it into your notes or a message.');
      setTimeout(function () { copied = false; render(true); }, 2400);
    }
    function fallback() {
      // Copying is blocked: show the text selected, to copy by hand
      // One fallback box at most: pressed again, the same box is filled and selected again
      if (!planBody.querySelector('.tp-plan-fallback')) planBody.insertAdjacentHTML('beforeend', '<label class="tp-plan-fallback"><span>Copying is blocked here. The text is selected: copy it with your device\u2019s Copy.</span><textarea readonly rows="6"></textarea></label>');
      var ta = planBody.querySelector('textarea'); ta.value = text; ta.focus(); ta.select();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  });

  /* ---------- Share and export options: a second sheet stacked over the open plan ----------
     The options are the shared component (masters/share-options, 3 Dec 2026, this page's copy v1-share-options.js): its
     groups, rows, panels, actions and toast. What they keep or send is this plan, which this file works out and hands over. */
  var ssBtn = document.getElementById('tp-tl-share'), ss = document.getElementById('tp-ss');
  var KIND = { screening: 'Screening', place: 'Place', product: 'Thing to do', poi: 'Place', kick: 'Place to go' };
  // One row per match or thing added, in date order: for the table, the spreadsheet and the route
  function planRows() {
    var rows = [];
    if (tp.own()) tp.userMatches().forEach(function (m) {
      var f = m.f;
      rows.push({ at: m.day, date: f.d, time: f.k || 'To be confirmed', what: matchName(f), kind: 'Match', where: VN(f.v) + ', ' + f.p, place: f.a ? '' : VN(f.v) + ', ' + f.p,
        ll: f.a ? null : tp.venueLL(f.v), label: VN(f.v), area: VN(f.v),
        note: [hasTicket(m) ? 'Going' : '', f.a ? 'Interstate' : ''].filter(Boolean).join(', ') });
    });
    state.added.filter(tp.inTrip).forEach(function (it) {
      if (it.kind === 'match') return;
      if (it.kind === 'kick' && it.unplaced) { var kl = tp.kickLine(it); rows.push({ at: 999, date: 'Shortlist', time: '', what: it.title, kind: KIND.kick, where: kl, place: it.title, ll: stopLLOf(it), label: it.title, note: 'Saved from ' + PLAY }); return; }
      if (it.unplaced) { rows.push({ at: 999, date: 'Shortlist', time: '', what: it.title, kind: KIND[it.kind] || 'Place', where: itemPlace(it) || '', place: itemPlace(it) || '', ll: stopLLOf(it), label: labelOf(it), area: areaOf(it), note: 'Saved from the map' }); return; }
      var at = it.start != null ? it.start : (function () { try { return tp.dayOf(it.day); } catch (e) { return 99; } })();
      var trip = it.kind === 'trip', c = trip && tp.clashes()[it.id];
      rows.push({ at: at, date: trip && it.nights ? spanLabel(it.start, it.start + it.nights) : it.day, time: '', what: it.title,
        kind: trip ? (it.nights ? 'Longer trip (' + it.nights + (it.nights === 1 ? ' night)' : ' nights)') : 'Day trip') : (KIND[it.kind] || 'Added'),
        where: trip ? it.title + (itemPlace(it) ? ' (' + itemPlace(it) + ')' : '') : itemPlace(it) || '', place: trip ? it.title : itemPlace(it) || '', ll: stopLLOf(it), label: labelOf(it), area: areaOf(it), note: c ? 'Clashes with ' + c.map(function (x) { return x.name + ', ' + x.day; }).join('; ') : (it.matchName ? 'For ' + it.matchName : '') });
    });
    return rows.sort(function (a, b) { return a.at - b.at; });
  }
  var COLS = ['Date', 'Time', 'What', 'Type', 'Where', 'Notes'];
  function rowCells(r) { return [r.date, r.time, r.what, r.kind, r.where, r.note]; }
  function aiText() {
    return 'Hi! I am a Rugby World Cup 2027 fan planning time in New South Wales, Australia. Please turn my plan below into a practical day-by-day itinerary. Keep my matches fixed, put things that are close to each other on the same day, and tell me if something does not fit.\n\n' + planText();
  }
  function fileName(ext) { var t = trip(); return 'rwc-2027-plan' + (t && t.from ? '-' + t.from + '-to-' + t.to : '') + '.' + ext; }
  /* Copy link (27 Nov 2026, sandbox; a short sample link since 10 Dec 2026, asked for: the plan packed into the address ran to
     some 1,600 characters in the copied text). The link ends ?p= and a short code, as the real site's would, where a server
     would keep the plan under that code. The prototype has no server, so the plan as it is now (the two saved records, the
     picks and the questions' progress) is kept in this browser under the code (tp-links-v1, the last 20), and the link opens
     it only in the browser that made it. The same plan gives the same code. Read back by the first script in frame.html,
     which still opens the older ?plan= links. The theme and phone view stay on the address; nothing else does */
  function planLink() {
    var rec = {};
    try { rec.p = JSON.parse(localStorage.getItem('tp-pick-v1') || 'null'); rec.f = JSON.parse(localStorage.getItem('tp-fc-v1') || 'null'); } catch (e) {}
    // Filter the shared copy only, so extending the original stay restores saved matches.
    if (rec.p) {
      if (rec.p.added) rec.p.added = rec.p.added.filter(tp.inTrip);
      ['tickets', 'notGoing'].forEach(function (k) {
        if (rec.p[k]) rec.p[k] = rec.p[k].filter(function (key) { return tp.inTrip({ day: key.split('|')[0] }); });
      });
    }
    var json = JSON.stringify(rec), h = 5381;
    for (var i = 0; i < json.length; i++) h = ((h * 33) ^ json.charCodeAt(i)) >>> 0;
    var code = ('000000' + h.toString(36)).slice(-6);
    try {
      var all = JSON.parse(localStorage.getItem('tp-links-v1') || '[]'); if (!Array.isArray(all)) all = [];
      all = all.filter(function (x) { return x && x.c !== code; }); all.push({ c: code, r: rec });
      localStorage.setItem('tp-links-v1', JSON.stringify(all.slice(-20)));
    } catch (e) {}
    var u = new URL(location.href), keep = new URLSearchParams();
    ['phone', 'theme'].forEach(function (k) { if (u.searchParams.has(k)) keep.set(k, u.searchParams.get(k)); });
    keep.set('p', code);
    return u.origin + u.pathname + '?' + keep.toString().replace(/=(?=&|$)/g, '');
  }
  /* Maps links by coordinates (3 Dec 2026, the maps-links component, ex-maps-links.js): each stop is sent as lat,lng from its
     own data, never its place line, which for an idea or a trip is travel time ("15 to 30 min away from Surry Hills") and for a
     product its suburb, which Google Maps turned into a business. A suburb, area or region is a fixed centre point in the data.
     Something with no coordinates is left out of the maps rather than searched for by name. */
  var MAPS = window.exMaps;
  // The fixture's venue key for a venue's shown name (its place line uses the shown name, cnVenueName)
  function venueKey(name) { var N = window.cnVenueName || {}; return Object.keys(N).filter(function (k) { return N[k] === name; })[0] || name; }
  function stopLLOf(it) {
    var G = GEO || {}, id = String(it.id || '').replace(/@.*$/, ''), m;
    if (it.kind === 'kick') return MAPS && MAPS.dropGoal({ id: it.kick && it.kick.place, name: it.title });
    if (it.kind === 'trip') return MAPS && MAPS.centre(it.title);
    if (it.kind === 'poi' || it.kind === 'product') return addedLL(it);
    if ((m = /^w:([^:]+):/.exec(id))) {   // a screening or the fan village: w:<index in cnWatchVenues>:<match>, or w:<fan spot id>:<match>
      if (/^\d+$/.test(m[1])) return G.watch && G.watch[+m[1]] || null;
      var fs = (window.v1FanSpots || []).filter(function (x) { return x.id === m[1]; })[0];
      return fs ? fs.ll : null;
    }
    if (it.kind === 'screening') { var f = window.v1FanByName && window.v1FanByName(it.title); return f ? f.ll : null; }
    if ((m = /^mt:(.+)$/.exec(id))) return tp.venueLL(venueKey(String(it.place || '').split(', ')[0]));   // a day trip to a match
    return G.ideas && G.ideas[id.replace(/^i:/, '')] || null;
  }
  // The place's name for a stop's label (the idea, product, fan zone or trip region), never its travel line
  function labelOf(it) { return it.title; }
  // Where it is, for the line under its name in Add to maps: a product's or place's suburb (never a travel line)
  function areaOf(it) { return it.kind === 'product' || it.kind === 'poi' ? it.place || '' : ''; }
  // The route runs through what is on a day, in date order; things not placed yet (at 999) stay under Add to maps but out of
  // the route (3 Dec 2026, asked for), as they have no place in its order
  function mapsUrl() { return MAPS ? MAPS.route(planRows().filter(function (r) { return r.ll && r.at < 999; })) : null; }
  /* ---------- Add to calendar (22 Nov): a link per event, no .ics file ----------
     Each match or dated thing gets its own Google Calendar and Outlook link. Matches start at kick-off (Sydney time,
     so the times hold for someone in another time zone) and last two hours; a match still to be confirmed, a dated
     thing or a trip is all day (a trip over its nights). Things not placed yet have no date, so they are left out. */
  var SYD = function (d) { return d >= 2 ? 11 : 10; }; // daylight saving starts on Sun 3 Oct 2027 (day 2)
  function ymd(d) { var x = new Date(Date.UTC(2027, 9, 1 + d)); return x.toISOString().slice(0, 10); }
  function calItems() {
    var out = [];
    if (tp.own()) tp.userMatches().forEach(function (m) {
      var f = m.f, k = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(f.k || ''), at = null;
      if (k) { var h = (+k[1] % 12) + (/pm/i.test(k[3]) ? 12 : 0); at = Date.UTC(2027, 9, 1 + m.day, h - SYD(m.day), +k[2]); }
      out.push({ d: m.day, what: matchName(f), when: f.d + ', ' + (f.k ? f.k + ' Sydney time' : TBC_L), where: VN(f.v) + ', ' + f.p, at: at, mins: 120, days: 1,
        note: 'Rugby World Cup 2027 match' + (f.s && f.t ? ', ' + f.s : '') + '. Kick-off is Sydney time.' + (hasTicket(m) ? ' You\u2019re going to this match.' : '') });
    });
    state.added.filter(tp.inTrip).forEach(function (it) {
      if (it.kind === 'match' || it.unplaced) return;
      var d = it.start != null ? it.start : (function () { try { return tp.dayOf(it.day); } catch (e) { return null; } })();
      if (d == null || isNaN(d) || d < 0 || d > 60) return;
      var trip = it.kind === 'trip', n = trip && it.nights ? it.nights : 0;
      out.push({ d: d, what: it.title + (trip ? (n ? ' (' + n + (n === 1 ? ' night)' : ' nights)') : ' (day trip)') : ''), when: (n ? spanLabel(d, d + n) : it.day || dayLabel(d)) + ', all day',
        where: itemPlace(it) || (trip ? it.title : ''), at: null, days: n + 1, note: 'From your Rugby World Cup 2027 plan.' + (it.matchName ? ' For ' + it.matchName + '.' : '') });
    });
    return out.sort(function (a, b) { return a.d - b.d || (a.at || 0) - (b.at || 0); });
  }
  function calLinks(e) {
    var g, o, enc = encodeURIComponent, base = 'subject=' + enc(e.what) + '&location=' + enc(e.where) + '&body=' + enc(e.note);
    if (e.at) {
      var a = new Date(e.at), z = new Date(e.at + e.mins * 6e4), gz = function (x) { return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
      g = gz(a) + '/' + gz(z);
      o = '&startdt=' + enc(a.toISOString().replace(/\.\d{3}/, '')) + '&enddt=' + enc(z.toISOString().replace(/\.\d{3}/, ''));
    } else {
      g = ymd(e.d).replace(/-/g, '') + '/' + ymd(e.d + e.days).replace(/-/g, '');
      o = '&allday=true&startdt=' + ymd(e.d) + '&enddt=' + ymd(e.d + e.days);
    }
    return {
      google: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + enc(e.what) + '&dates=' + g + '&details=' + enc(e.note) + '&location=' + enc(e.where) + '&ctz=Australia/Sydney',
      outlook: 'https://outlook.live.com/calendar/0/action/compose?rru=addevent&' + base + o
    };
  }

  /* ---------- Copy plan (22 Nov) ----------
     Detailed is planText; For AI assistant is aiText. Compact (one line per item) was removed on 11 Dec 2026, asked for. */
  /* For group chat (3 Dec 2026, asked for): short enough to read in a chat, one line each with an emoji to scan by: the days in
     NSW, the matches with when and where, what is planned on which day, the rest by name, and a link that opens the plan.
     Copy is a placeholder */
  function groupText() {
    var t = trip(), lines = ['\uD83C\uDFC9 Rugby World Cup 2027 in NSW \uD83C\uDFC9'];
    if (t && t.from && t.to) lines.push('\uD83D\uDCC5 In NSW ' + tp.isoRange(t.from, t.to));
    var ms = tp.own() ? tp.userMatches() : [], rows = [];
    if (ms.length) {
      lines.push('', 'The matches (Sydney time)');
      ms.forEach(function (m) { var f = m.f; lines.push('\uD83C\uDFDF\uFE0F ' + f.d + ', ' + (f.k || TBC_L) + ' \u00B7 ' + matchName(f) + ' \u00B7 ' + VN(f.v)); });
    }
    state.added.filter(tp.inTrip).forEach(function (it) {
      if (it.kind === 'match' || it.unplaced) return;
      var at = it.start != null ? it.start : (function () { try { return tp.dayOf(it.day); } catch (e) { return 99; } })();
      var when = it.kind === 'trip' && it.nights ? spanLabel(it.start, it.start + it.nights) : sharedWhen(it);
      rows.push({ at: at, line: (it.kind === 'trip' ? '\uD83E\uDDF3 ' : '\uD83D\uDCA1 ') + when + ' \u00B7 ' + sharedTitle(it) });
    });
    rows.sort(function (a, b) { return a.at - b.at; });
    var later = tp.waiting().concat(tp.kicks());
    if (rows.length || later.length) {
      lines.push('', 'While we\u2019re there');
      rows.forEach(function (r) { lines.push(r.line); });
      later.forEach(function (it) { lines.push('\uD83D\uDCCC ' + it.title + ' (day to be decided)'); });
    }
    lines.push('', 'Who\u2019s in? The whole plan: ' + planLink());
    return lines.join('\n');
  }
  var FORMATS = [
    { id: 'detailed', chip: 'Detailed', text: function () { return planText(); }, label: 'Your plan in full', links: true, msg: 'Copied. Paste it into a note, an email or a chat.' },
    { id: 'group', chip: 'For group chat', text: function () { return groupText(); }, label: 'Short, with a link to your plan', msg: 'Copied. Paste it into your group chat.' },
    { id: 'ai', chip: 'For AI assistant', text: function () { return aiText(); }, label: 'Your plan with a short request', msg: 'Copied. Paste it into your AI assistant.' }
  ];

  /* ---------- Add to maps (22 Nov): a link per place, in date order ----------
     Each place in the plan (interstate venues left out, as for the route) with Google Maps and Apple Maps links; the
     whole route in Google Maps sits on top when there are two places or more. */
  function placeItems() {
    var seen = {}, out = [];
    planRows().forEach(function (r) {
      if (!r.ll || !MAPS) return;
      var k = r.at + '|' + MAPS.pt(r.ll); if (seen[k]) return; seen[k] = 1;
      var l = MAPS.place(r.ll, r.label);
      out.push({ when: r.date, what: r.what, area: r.area, google: l.google, apple: l.apple });
    });
    return out;
  }

  var shareOpts = tpShare.create({
    formats: FORMATS,
    groupShortcut: true,
    share: function () { return { title: 'My Rugby World Cup 2027 plan', text: planText() }; },
    link: planLink,
    table: function () { return [COLS].concat(planRows().map(rowCells)); },
    fileName: fileName,
    cal: function () { return calItems().map(function (e) { var l = calLinks(e); return { what: e.what, when: e.when + (e.where ? ', ' + e.where : ''), google: l.google, outlook: l.outlook }; }); },
    places: function () { return placeItems().map(function (x) { return { what: x.what, when: x.when + (x.area ? ', ' + x.area : ''), google: x.google, apple: x.apple }; }); },
    route: mapsUrl,
    scroller: ss,
    toast: document.getElementById('tp-ss-toast')   // this page's own toast, at the sheet's foot, where it has always sat
  });
  ss.querySelector('.cn-view').appendChild(shareOpts.el);
  // Opens as a sheet stacked over the plan (tp.stackOpen in concepts-teams.js: motion, closing, focus, Tab), everything in it closed
  tp.openShare = function (opener) { shareOpts.reset(); ss.scrollTop = 0; tp.stackOpen(ss, opener || ssBtn); }; // also from the full width view's foot (3 Dec 2026)
  ssBtn.addEventListener('click', function () { tp.openShare(ssBtn); });

  /* ---------- Render: only when something it depends on changed ---------- */
  var sig = '', seen = {}, whys = {};
  function signature() {
    return JSON.stringify([state.picked, state.notGoing, state.trip, state.added.map(function (x) { return [x.id, x.day]; }), state.tab, openSet, moreBlk, moveOpen, askEditing, askManual, askError, openCard, copied]);
  }

  function pickedHas(f) { if (tp.rugby()) { var k = f.d + '|' + (f.t || f.s); return state.added.some(function (it) { return it.kind === 'match' && it.key === k; }); } return !!f.t && f.t.split(' v ').some(function (n) { return state.picked.indexOf(n) > -1; }); } // no team: only the matches they picked on the Your matches question (9 Dec 2026)
  function render(force, focusSel) {
    var s = signature();
    if (!force && s === sig) return;
    sig = s;
    // The control that had focus is rebuilt, so focus goes back to its replacement
    var active = document.activeElement, keep = null;
    // Focus in the plan's ideas stays there (the page has the same buttons): where it was, by position
    var scopeEl = active && active.closest ? active.closest('#tp-tl-ideas, #tp-map') : null, inIdeas = !!scopeEl;
    var ideasAt = inIdeas ? Array.prototype.indexOf.call(scopeEl.querySelectorAll('.tp-add'), active) : -1;
    if (active && phone.contains(active) && active.dataset) {
      if (active.dataset.item) keep = '.tp-add[data-item="' + CSS.escape(active.dataset.item) + '"]';
      else if (active.dataset.pmAdd) keep = '[data-pm-add="' + CSS.escape(active.dataset.pmAdd) + '"]';
      else if (active.dataset.day) keep = '[data-day="' + CSS.escape(active.dataset.day) + '"]';
      else if (active.dataset.mode) keep = '.tp-fork[data-mode="' + CSS.escape(active.dataset.mode) + '"]';
      else if (active.dataset.act === 'trip') keep = '#tp-third-trip [data-act="trip"]';
      else if (active.dataset.open && !pm.contains(active)) keep = '[data-open="' + CSS.escape(active.dataset.open) + '"]';
    }
    // Hold the page (9 Dec 2026): a tap on Add on the page keeps that button where it was, so the line above it changing never shifts the card
    var holdTop = keep && active.dataset.item && !active.closest('[role="dialog"], .tp-sheet, #tp-tl-panel') ? active.getBoundingClientRect().top : null;
    ITEMS = Object.assign({}, EVE_I); MODAL = Object.assign({}, EVE_M); // the plan's evening places keep working between redraws
    renderWatch();
    renderThird();
    renderTripLine();
    renderAsk();
    renderDaysLine();
    renderPlan();
    renderBlk();
    renderTlIdeas();
    if (tp.mapRender) tp.mapRender();
    // A gentle change: what is new fades up; a reason that changed glows briefly
    var now = {};
    phone.querySelectorAll('.tp-wm, .tp-pc').forEach(function (el) {
      var k = el.dataset.key || el.dataset.id;
      now[k] = true;
      if (sig && !seen[k] && Object.keys(seen).length) el.classList.add('is-in');
      var why = el.querySelector('.tp-pc-why');
      if (why) { if (whys[k] && whys[k] !== why.dataset.why) why.classList.add('is-updated'); whys[k] = why.dataset.why; }
    });
    seen = now;
    // In the plan's ideas the same buttons exist on the page too: look in the ideas first, so focus never jumps
    var f = (focusSel && phone.querySelector(focusSel)) || (keep && (inIdeas ? scopeEl.querySelector(keep) : phone.querySelector(keep)));
    // The idea just added leaves the list: focus goes to the idea now in its place, else the list's heading
    if (!f && inIdeas && !scopeEl.hidden) { var adds = scopeEl.querySelectorAll('.tp-add'); f = (ideasAt > -1 && (adds[ideasAt] || adds[adds.length - 1])) || scopeEl.querySelector('.tp-tl-ideas-next, .tp-map-card-h') || scopeEl.querySelector('.tp-tl-ideas-h'); }
    if (f && f !== document.activeElement) f.focus({ preventScroll: true });
    if (holdTop !== null && f && f.matches(keep)) {
      var dy = f.getBoundingClientRect().top - holdTop, sc = f.parentElement;
      while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      if (Math.abs(dy) >= 1) { if (sc && sc !== document.body) sc.scrollTop += dy; else window.scrollBy(0, dy); }
    }
    notesRefresh();
  }
  /* The narrative plan page's kit (27 Nov 2026, v1-narrative.js): what a block needs from here, as functions so it always reads
     the current ITEMS and MODAL (both are rebuilt on every render) */
  tp.narKit = {
    registerItem: function (id, it) { ITEMS[id] = it; },
    irRow: irRow, // the compact idea row (3 Dec 2026)
    item: function (id) { return ITEMS[id] || null; }, // the trip map's cards (27 Nov 2026)
    registerModal: function (id, x) { MODAL[id] = x; }, // a fan zone or pub's sheet, opened from its pin (28 Nov 2026)
    registerProduct: function (p, m, o) {
      var f = m.f, id = 'p:' + p.id + ':' + f.d;
      ITEMS[id] = { id: id, kind: 'product', title: p.title, kindLabel: PTYPE[p.type] || 'Product', place: p.address && p.address.suburb, day: f.d, matchName: matchName(f) };
      MODAL[id] = { type: 'product', p: p, f: f, o: o, why: reason(p, o, { m: m }) };
      return id;
    },
    registerPoi: function (q, f) {
      var key = 'mp:' + q.id + ':' + f.d;
      ITEMS[key] = { id: 'poi:' + q.id, kind: 'poi', poi: q.id, title: q.title, kindLabel: q.cat, place: q.area, day: f.d, matchName: matchName(f) };
      return key;
    },
    byMode: byMode, ttBetween: ttBetween, ttStay: ttStay, addBtn: addBtn, goRoute: goRoute, kmBetween: kmBetween, nearerPlace: nearerPlace, nearestFan: nearestFan, fanSpots: fanSpots, placesOf: placesOf,
    mins: mins, matchName: matchName, dayLabel: dayLabel, weekdayOf: weekdayOf, kickMins: kickMins, hoursOn: hoursOn, cityOf: cityOf,
    products: function () { return PRODUCTS; }, ptype: PTYPE, travel: travel, imgKey: imgKey, tbc: TBC_L, gap: GAP,
    isKo: isKo, koName: koName, koLine: koLine, koOnDays: koOnDays, hasTicket: hasTicket,
    openStay: function (opener) { openDays(true, opener); }
  };
  tp.render = function (force, sel) { render(!!force, sel); };
  phone.addEventListener('tp:state', function () { render(false); });
  tp.askRender = function () { render(true); }; // Option C: a step that borrows Your days or Where you're staying
  // Reset prototype (a reviewer tool): this section's own choices go back to a first visit too
  document.addEventListener('tp:resetplan', resetShortlist, true);
  document.addEventListener('tp:resetplan', function () { closePm(); dDraft = null; moveDraft = null; refineOpen = false; placeQ = ''; openSet = null; blkSig = ''; moreBlk = {}; moveOpen = null; openCard = null; askEditing = false; askDraft = null; askManual = false; askError = ''; seen = {}; whys = {}; render(true); });
  render(true);
})();
