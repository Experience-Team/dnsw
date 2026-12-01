/* Version 2, Phase 1 (29 Nov 2026): one scrolling page that rewrites itself around the team the person picks.
   Order: hero, Read before you go, Pick a team, the map and match list, Drop goal, Make more of match day, Go beyond the match,
   FAQs, Share, updates. This file draws and runs Pick a team, the map and the match list, the venue precincts, the regions and the
   Share card. The team itself is the picker's own (window.v2Picker.state.picked, one team here), so Drop goal and Your plan read
   the same pick. No screens and no steps: picking rewrites the sections where they stand, and the page does not move.
   - No team: every section still works and shows everything (all 17 NSW matches, every precinct, every region).
   - A saved pick, or a shared link with ?team=France, lands already personalised.
   - Picking or changing a team animates the change; with reduced motion it switches at once.
   Data: the NSW matches are the fixtures (concepts-fixtures.js, read only); kick-off times are shown as Sydney time and are
   sample until checked against the official schedule. Region lines and the precinct links that are not confirmed are marked sample. */
(function () {
  'use strict';
  var tp = window.v2Picker, phone = document.getElementById('tp-phone');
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
  /* Dates: the fixtures say "Sun 17 Oct" (2027). A team's matches are listed by date, and the countdown counts whole days from
     today in Sydney to the match day (?tp-now=<ISO date> moves "today", as it does for the hero's countdown) */
  var MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  function dayOf(f) { var m = /(\d+) (\w{3})/.exec(f.d || ''); return m ? Date.UTC(2027, MON[m[2]], +m[1]) : 0; }
  function byDate(a, b) { return dayOf(a) - dayOf(b) || FX.indexOf(a) - FX.indexOf(b); }
  var nowOffset = (function () { var m = /[?&]tp-now=([^&]+)/.exec(location.search), t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? 0 : t - Date.now(); })();
  function today() {
    var d = new Date(Date.now() + nowOffset), p = {};
    try { new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d).forEach(function (x) { p[x.type] = +x.value; }); }
    catch (e) { p = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; }
    return Date.UTC(p.year, p.month - 1, p.day);
  }
  function daysTo(f) { return Math.round((dayOf(f) - today()) / 864e5); }
  function matchesOf(n) { return FX.filter(function (f) { return sidesOf(f).indexOf(n) > -1; }).sort(byDate); }
  /* The match the card counts down to: their next match in NSW, or their next match anywhere when none is left in NSW */
  function nextOf(n) {
    var up = matchesOf(n).filter(function (f) { return daysTo(f) >= 0; });
    return up.filter(function (f) { return !f.a; })[0] || up[0] || null;
  }
  function nswOf(n) { return matchesOf(n).filter(function (f) { return !f.a; }); }
  function interOf(n) { return matchesOf(n).filter(function (f) { return f.a; }); }
  function kick(f) { return f.k ? f.k + ' Sydney time' : 'Kick-off to be confirmed'; }
  function setTeam(n) {
    (state.picked || []).slice().forEach(function (x) { if (x !== n) tp.pickTeam(x); });
    if (n && (state.picked || []).indexOf(n) < 0) tp.pickTeam(n);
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
    var el = $('v2-p1-nsw'); if (!el) return;
    var cities = {}; NSW.forEach(function (f) { cities[cityOf(f)] = (cities[cityOf(f)] || 0) + 1; });
    el.textContent = plural(NSW.length, 'match', 'matches') + ' in NSW, in Sydney and Newcastle';
  })();

  /* ---------- 3. Pick a team ---------- */
  var pick = $('v2-p1-pick'), teamTitle = $('v2-p1-team-title'), teamIntro = $('v2-p1-team-intro');
  var changing = false, shown = undefined;   // shown: the team the sections were last drawn for (null: none)
  function matchRow(f, withCity) {
    var later = !isPool(f), cur = current(), yours = !!cur && sidesOf(f).indexOf(cur) > -1;
    var teams = later ? 'Teams to be decided' : f.t;
    return '<li class="v2-m' + (yours ? ' is-yours' : '') + '"><span class="v2-m-d">' + esc(f.d) + '</span>' +
      '<span class="v2-m-t">' + (yours ? '<span class="v2-m-fl" aria-hidden="true">' + flag(cur) + '</span>' : '') + esc(teams) + (later ? '<span class="v2-m-s">' + esc(f.s) + '</span>' : '') + '</span>' +
      '<span class="v2-m-w">' + esc(f.v) + ', ' + esc(cityOf(f)) + '</span>' +
      '<span class="v2-m-k provenance-gap">' + esc(kick(f)) + '</span></li>';
  }
  function plainRow(f) {
    var teams = isPool(f) ? f.t : 'Teams to be decided';
    var where = f.a ? f.v + ', ' + f.a : f.v + ', ' + cityOf(f);
    return '<li class="v2-p1-pm"><span class="v2-p1-pm-d">' + esc(f.d) + '</span> <span class="v2-p1-pm-t">' + esc(teams) + '</span> <span class="v2-p1-pm-w">' + esc(where) + ', ' + esc(kick(f)) + '</span></li>';
  }
  function gridHTML(cur) {
    return '<ul class="v2-p1-grid" aria-label="Teams">' + NAMES.map(function (n) {
      var t = tp.teams[n], nsw = t.nsw > 0, on = n === cur;
      return '<li><button type="button" class="v2-p1-t' + (on ? ' is-on' : '') + '" data-v2-team="' + esc(n) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="v2-p1-t-f" aria-hidden="true">' + flag(n) + '</span>' +
        '<span class="v2-p1-t-n">' + esc(n) + '</span>' +
        (nsw ? '<span class="v2-p1-t-nsw" aria-hidden="true">NSW</span><span class="visually-hidden">, plays in NSW</span>' : '') +
        '</button></li>';
    }).join('') + '</ul>';
  }
  function flagSrc(n) { var m = /src="([^"]+)"/.exec(flag(n)); return m ? m[1] : ''; }
  /* Following (30 Nov 2026): the team's card is the moment the page turns to their side. It wears the colourway (the fan's own),
     with their flag, and counts down to their next match in NSW (or their next match, when none is in NSW). Their matches follow
     in one list by date, each tagged In NSW or Interstate. */
  function countdown(f) {
    var d = daysTo(f);
    if (d === 0) return { big: 'Match day', rest: esc(f.t) };
    if (d === 1) return { big: 'Tomorrow', rest: esc(f.t) };
    return { big: d + ' days', rest: 'to ' + esc(f.t) };
  }
  function cardHTML(n) {
    var nx = nextOf(n), src = flagSrc(n), h = '<div class="v2-p1-card" id="v2-p1-card">';
    h += '<div class="v2-p1-card-top">' + (src ? '<img class="v2-p1-card-fl" id="v2-p1-card-fl" src="' + src + '" alt="" width="48" height="32">' : '<span></span>') +
      '<button type="button" class="tp-link v2-p1-change" id="v2-p1-change" aria-describedby="v2-p1-team-title">Change</button></div>';
    if (nx) {
      var c = countdown(nx);
      h += '<p class="v2-p1-card-k">' + (nx.a ? 'Next match' : 'Next in NSW') + '</p>' +
        '<p class="v2-p1-card-n"><span class="v2-p1-card-big">' + c.big + '</span> ' + c.rest + '</p>' +
        '<p class="v2-p1-card-w">' + esc(nx.d) + ', ' + esc(kick(nx)) + '<br>' + esc(nx.v) + ', ' + esc(cityOf(nx)) + '</p>';
    } else {
      h += '<p class="v2-p1-card-n">' + esc(n) + '’s group matches have been played.</p>';
    }
    return h + '</div>';
  }
  function tagged(f) {
    return plainRow(f).replace('<li class="v2-p1-pm">', '<li class="v2-p1-pm">' + (f.a ? '<span class="v2-p1-tag is-inter">Interstate</span>' : '<span class="v2-p1-tag is-nsw">In NSW</span>'));
  }
  function followHTML(n) {
    var all = matchesOf(n), h = '<div class="v2-p1-follow"><div class="v2-p1-follow-a">' + cardHTML(n);
    if (!nswOf(n).length) {
      h += '<p class="v2-p1-inter"><strong>' + esc(n) + ' play interstate.</strong> Watch with other fans in NSW.</p>' +
        '<p class="v2-p1-faqlink"><a class="tp-link" href="#tp-home-faq-title" data-v2-p1-faq="fan">See the fan festivals FAQ</a></p>';
    }
    h += '</div><div class="v2-p1-follow-b"><h3 class="v2-p1-h3">' + esc(n) + '’s matches</h3><ol class="v2-p1-pms">' + all.map(tagged).join('') + '</ol></div>';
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
      var extra = cur ? '<p class="v2-p1-changing"><button type="button" class="tp-link" data-v2-keep="1">Keep following ' + esc(cur) + '</button><span aria-hidden="true"> · </span><button type="button" class="tp-link" data-v2-clear="1">Follow no team</button></p>' : '';
      pick.innerHTML = gridHTML(cur) + extra;
    }
    var q = $('v2-p1-quiet'); if (q) q.hidden = !!cur;   // "No team?" only means something before a team is picked
    if (animate && !(cur && !changing && moment)) fade(pick, { y: 12, ms: 420 });
  }
  /* ---------- The pick moment (30 Nov 2026) ----------
     A tap on a team on the page: the grid gives way to their card where it stood. The page holds the card in view (the grid
     was up to two screens tall, so without this the card could land above the screen), the tapped flag flies into the card's
     corner, and the card opens downwards behind it. Focus goes to "You're following …", so a keyboard user is where the
     change is. One toast says the page follows them now, with a link to their matches (CLAUDE.md check 11). Reduced motion:
     no flight and no opening; the card is simply there. A pick made anywhere else (a shared link, a saved pick) has none of
     this: the page just arrives personalised. */
  var moment = null;                   // { from: the tapped flag's rect } while a pick made here is being drawn
  var body = document.querySelector('#tp-phone .cn-body');
  function holdCard() {
    if (!body) return;
    var nav = phone.querySelector('.tp-cap-wrap'), navH = nav && nav.offsetParent ? nav.offsetHeight : 0;
    var top = body.getBoundingClientRect().top, t = teamTitle.getBoundingClientRect(), card = $('v2-p1-card');
    var floor = body.getBoundingClientRect().bottom, cb = card ? card.getBoundingClientRect().bottom : t.bottom;
    // Only when the title went above the screen, or the card ends below it: then the title comes to just under the nav
    if (t.top < top + navH + 8 || cb > floor - 8) body.scrollTop += t.top - (top + navH + 24);
  }
  function flyFlag(from) {
    var card = $('v2-p1-card'), fl = $('v2-p1-card-fl');
    if (!card || reduce.matches || !card.animate) return;
    card.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 560, delay: 120, easing: 'cubic-bezier(.25, .8, .25, 1)', fill: 'backwards' });
    var rows = [].slice.call(pick.querySelectorAll('.v2-p1-follow-b > *, .v2-p1-pm'));
    rows.forEach(function (el, i) { fade(el, { y: 8, ms: 360, delay: 360 + Math.min(i * 40, 240) }); });
    if (!fl || !from) return;
    var to = fl.getBoundingClientRect();
    var ghost = fl.cloneNode(true); ghost.removeAttribute('id'); ghost.className = 'v2-p1-ghost'; ghost.setAttribute('aria-hidden', 'true');
    ghost.style.cssText = 'left:' + to.left + 'px;top:' + to.top + 'px;width:' + to.width + 'px;height:' + to.height + 'px';
    document.body.appendChild(ghost);
    fl.style.visibility = 'hidden';
    var sx = from.width / to.width, sy = from.height / to.height, dx = from.left - to.left, dy = from.top - to.top;
    // A glide the eye can follow (check 1): an even curve over 640ms, with a small lift on the way, landing on the card's corner
    ghost.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', boxShadow: '0 0 0 1px rgba(17,17,17,.15)' },
      { transform: 'translate(' + dx * .45 + 'px,' + (dy * .45 - 18) + 'px) scale(' + (1 + (sx - 1) * .3) * 1.12 + ')', boxShadow: '0 10px 24px rgba(17,17,17,.28)', offset: .55 },
      { transform: 'none', boxShadow: '0 0 0 1px rgba(17,17,17,.6)' }
    ], { duration: 640, easing: 'cubic-bezier(.45, .05, .25, 1)' }).onfinish = function () { fl.style.visibility = ''; ghost.remove(); };
  }
  function pickToast(cur) {
    if (!tp.toast) return;
    var go = function (sec) { return function () { if (tp.goTo) tp.goTo(sec); }; };
    if (!cur) tp.toast('The page now shows every team.', { label: 'See the matches', fn: go($('v2-p1-matches')) });
    else if (nswOf(cur).length) tp.toast('The page now follows ' + cur + '.', { label: 'See ' + cur + '’s matches', fn: go($('v2-p1-matches')) });
    else tp.toast('The page now follows ' + cur + '.', { label: 'See where to watch', fn: function () { openFaq('fan'); } });
  }
  pick.addEventListener('click', function (e) {
    var t = e.target.closest('[data-v2-team]');
    if (t) {
      var n = t.getAttribute('data-v2-team'), was = current();
      changing = false;
      if (n === was) { renderTeam(true); focusTitle(); return; }
      var tf = t.querySelector('.tp-fl');
      moment = { from: tf ? tf.getBoundingClientRect() : null };
      setTeam(n);                       // the picker's state event redraws every section (a switch redraws twice: no team, then the new one)
      var m = moment; moment = null;
      if (current() === n) { holdCard(); flyFlag(m.from); focusTitle(); pickToast(n); }
      return;
    }
    if (e.target.closest('#v2-p1-change')) { changing = true; renderTeam(true); var on = pick.querySelector('.v2-p1-t.is-on') || pick.querySelector('.v2-p1-t'); if (on) on.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-v2-keep]')) { changing = false; renderTeam(true); var ch = $('v2-p1-change'); if (ch) ch.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-v2-clear]')) {
      changing = false; setTeam(null);
      if (current() === null && shown === null) renderAll(true);
      focusTitle(); pickToast(null); return;
    }
    var fq = e.target.closest('[data-v2-p1-faq]');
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
  var mapEl = $('v2-p1-map'), filtersEl = $('v2-p1-filters'), listEl = $('v2-p1-list'), countEl = $('v2-p1-count'), matchesIntro = $('v2-p1-matches-intro');
  var filter = 'all', venueFilter = null, lastS = 1;
  var SHORT = { 'Stadium Australia': 'Olympic Park', 'Sydney Football Stadium': 'Moore Park', 'Newcastle Stadium': 'Newcastle' };
  var VENUES = ['Sydney Football Stadium', 'Stadium Australia', 'Newcastle Stadium'];
  var BM = window.v2BaseMap || { bounds: { lon0: 149.041, lon1: 154.495, lat0: -34.507, lat1: -32.196 }, land: '', lakes: '', names: [] };
  var IW = 2000, IH = 1000;   // the base map's own space (v2/v2-basemap.js, Version 1's drawn map)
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
      return '<button type="button" class="v2-p1-chip" data-v2-filter="' + c[0] + '" aria-pressed="' + (c[0] === filter ? 'true' : 'false') + '">' + esc(c[1]) + '</button>';
    }).join('') + (venueFilter ? '<button type="button" class="v2-p1-chip is-venue" data-v2-filter="venue" aria-label="Show every stadium again">' + esc(SHORT[venueFilter]) + '<span aria-hidden="true"> ×</span></button>' : '');
  }
  function renderList(animate) {
    var vs = visible(), cur = current(), note = '';
    if (cur && !nswOf(cur).length) note = esc(cur) + ' have no matches in NSW, so every NSW match is shown. ';
    countEl.innerHTML = note + 'Showing ' + vs.length + ' of ' + NSW.length + ' matches in NSW.';
    listEl.innerHTML = vs.map(function (f) { return matchRow(f).replace(/<\/li>$/, '<a class="v2-m-tix tp-link" href="' + TICKETS + '" target="_blank" rel="noopener">Tickets on the official site<span class="visually-hidden"> (opens in a new tab)</span></a></li>'); }).join('') ||
      '<li class="v2-m-none">No matches for this filter.</li>';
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
    mapEl.innerHTML = '<div class="v2-p1-map-in"><svg class="v2-p1-map-img" viewBox="0 0 ' + IW + ' ' + IH + '" width="' + IW + '" height="' + IH + '" aria-hidden="true" focusable="false"><path class="v2-p1-land" d="' + BM.land + '"/><path class="v2-p1-lake" d="' + BM.lakes + '"/></svg></div><div class="v2-p1-names" aria-hidden="true"></div><div class="v2-p1-pins"></div>';
    mapImg = mapEl.querySelector('.v2-p1-map-img'); namesEl = mapEl.querySelector('.v2-p1-names');
    var pins = mapEl.querySelector('.v2-p1-pins');
    VENUES.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'v2-p1-pin'; b.setAttribute('data-v2-venue', v);
      b.innerHTML = '<span class="v2-p1-pin-i" aria-hidden="true"></span><span class="v2-p1-pin-l"><span class="v2-p1-pin-n">' + esc(SHORT[v]) + '</span><span class="v2-p1-pin-c"></span></span>';
      pins.appendChild(b); pinEls[v] = b;
    });
    // The layers (30 Nov 2026): switches over the map's top left, and the idea and fan spot pins under the stadium pins
    var pinsBox = mapEl.querySelector('.v2-p1-pins');
    dotsEl = document.createElement('div'); dotsEl.className = 'v2-p1-dots'; mapEl.insertBefore(dotsEl, pinsBox);
    swEl = document.createElement('div'); swEl.className = 'v2-p1-sw'; swEl.setAttribute('role', 'group'); swEl.setAttribute('aria-label', 'Show on the map');
    swEl.innerHTML = LAYERS.map(function (x) { return '<button type="button" class="v2-p1-swb" data-v2-layer="' + x[0] + '" aria-pressed="' + layer[x[0]] + '"><i aria-hidden="true"></i>' + x[1] + '</button>'; }).join('');
    mapEl.appendChild(swEl);
    drawDots();
    mapEl.addEventListener('click', function (e) {
      var sw = e.target.closest('[data-v2-layer]');
      if (sw) {
        var k = sw.getAttribute('data-v2-layer'); layer[k] = !layer[k]; sw.setAttribute('aria-pressed', layer[k]);
        drawDots(); placeNames(true);
        tp.say((k === 'ideas' ? 'Ideas' : 'Fan zones and pubs') + (layer[k] ? ' shown on the map.' : ' taken off the map.'));
        return;
      }
      var dot = e.target.closest('[data-v2-dot]');
      if (dot) { openSheet(dot.getAttribute('data-v2-dot'), dot); return; }
      var p = e.target.closest('[data-v2-venue]'); if (!p) return;
      var v = p.getAttribute('data-v2-venue'); venueFilter = venueFilter === v ? null : v;
      renderFilters(); renderList(true); fitMap(true);
    });
    if (window.ResizeObserver) new ResizeObserver(function () { if (mapEl.clientWidth) fitMap(false); }).observe(mapEl);
  }
  /* ---------- The map's layers (30 Nov 2026), from Phase 2's trip map ----------
     Two switches over the map: Ideas, on from the start, and Fan zones and pubs. Ideas are the destination pages' places
     (concepts-destinations.js, with their points in concepts-geo.js); fan zones and pubs are sample (v2-fanspots.js). They show
     where the map is looking: the map still frames the stadiums on show, and an idea or fan spot inside that view gets a small
     pin under the stadium pins. Its name sits beside it when there is room (the stadiums, the switches and other names come
     first), and a pin whose name has no room keeps its pin and its spoken name. A pin opens its details in a sheet (openSheet). */
  var LAYERS = [['ideas', 'Ideas'], ['fans', 'Fan zones and pubs']], layer = { ideas: true, fans: false };
  var GEOI = (GEO && GEO.ideas) || {}, SPOTS = window.v2FanSpots || [], SKIND = window.v2FanKinds || {};
  var dotsEl = null, swEl = null;
  function dotItems() {
    var out = [];
    // Fan spots first: there are fewer, and someone who switches them on wants to see them, so where they crowd an idea they win
    if (layer.fans) SPOTS.forEach(function (s) { out.push({ key: 'spot:' + s.id, kind: 'spot', label: s.name, ll: s.ll, s: s }); });
    if (layer.ideas) DEST.forEach(function (d) { var ll = GEOI[d.id]; if (ll) out.push({ key: 'idea:' + d.id, kind: 'idea', label: d.title, ll: ll, d: d }); });
    return out;
  }
  function addedKey(key) { var id = (key.indexOf('idea:') === 0 ? 'v2idea:' : 'v2spot:') + key.slice(key.indexOf(':') + 1); return (state.added || []).some(function (x) { return x.id === id; }); }
  function dotLabel(x) { return x.label + (x.kind === 'idea' ? ', idea' : ', ' + (SKIND[x.s.kind] || 'Fan zone').toLowerCase() + ', sample') + (addedKey(x.key) ? ', in your plan' : '') + '. Details'; }
  function drawDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = dotItems().map(function (x) {
      return '<button type="button" class="v2-p1-dot is-' + x.kind + (x.s ? (/pub|club/.test(x.s.kind) ? ' is-pub' : ' is-fz') : '') + (addedKey(x.key) ? ' is-added' : '') + '" data-v2-dot="' + esc(x.key) + '" aria-label="' + esc(dotLabel(x)) + '" aria-haspopup="dialog"><i aria-hidden="true"></i><b aria-hidden="true">' + esc(x.label) + '</b></button>';
    }).join('');
    positionDots();
  }
  // In place, so a focused pin keeps focus: which are in the plan (filled)
  function markDots() {
    if (!dotsEl) return;
    var map = {}; dotItems().forEach(function (x) { map[x.key] = x; });
    [].forEach.call(dotsEl.children, function (b) { var x = map[b.getAttribute('data-v2-dot')]; if (!x) return; b.classList.toggle('is-added', addedKey(x.key)); b.setAttribute('aria-label', dotLabel(x)); });
  }
  function positionDots() {
    if (!dotsEl || !lastView) return;
    var v = lastView, map = {}; dotItems().forEach(function (x) { map[x.key] = x; });
    [].forEach.call(dotsEl.children, function (b) {
      var x = map[b.getAttribute('data-v2-dot')]; if (!x) return;
      var p = px(x.ll), l = (p[0] - v.x0) / v.vw * 100, t = (p[1] - v.y0) / v.vh * 100, inside = l > 3 && l < 97 && t > 3 && t < 97;
      b.style.left = l.toFixed(2) + '%'; b.style.top = t.toFixed(2) + '%';
      b.classList.toggle('is-away', !inside); b.tabIndex = inside ? 0 : -1;
    });
  }
  /* Once the map has settled: a pin under the switches or a stadium pin steps aside (hidden), then each name goes right of its pin,
     or left, or is left off when neither has room. placed: the stadium pins and their labels, in screen boxes; this adds to it */
  function placeDots(placed, box) {
    if (!dotsEl) return;
    var hit = function (q) { return placed.some(function (o) { return q[0] < o[2] && o[0] < q[2] && q[1] < o[3] && o[1] < q[3]; }); };
    if (swEl) { var s = swEl.getBoundingClientRect(); placed.push([s.left - 4, s.top - 4, s.right + 4, s.bottom + 4]); }
    var on = [];
    [].forEach.call(dotsEl.children, function (b) {
      b.classList.remove('is-l', 'no-l', 'is-under');
      if (b.classList.contains('is-away')) return;
      var r = b.querySelector('i').getBoundingClientRect(), q = [r.left - 1, r.top - 1, r.right + 1, r.bottom + 1];
      if (hit(q)) { b.classList.add('is-under'); b.tabIndex = -1; return; }
      b.tabIndex = 0; placed.push(q); on.push(b);
    });
    on.forEach(function (b) {
      var lb = b.querySelector('b');
      var fits = function () { var r = lb.getBoundingClientRect(), q = [r.left - 2, r.top - 1, r.right + 2, r.bottom + 1]; return r.left >= box.left + 4 && r.right <= box.right - 4 && r.top >= box.top + 2 && r.bottom <= box.bottom - 2 && !hit(q) ? q : null; };
      var q = fits();
      if (!q) { b.classList.add('is-l'); q = fits(); }
      if (!q) { b.classList.remove('is-l'); b.classList.add('no-l'); return; }
      placed.push(q);
    });
  }

  /* ---------- A pin's details, in a sheet (30 Nov 2026) ----------
     The layout of Phase 2's sheet for an idea or a fan spot: the picture, then its kind with Add on the right, the name, why it is
     worth it, Practical details and a link out. One level, so the close cross, Escape, a tap outside, a tap on the grabber or a
     drag down past a third close it, and focus goes back to the pin. Add puts it in Your plan (v2-saved.js reads data-v2-add). */
  var VEN_NAME = { 'Sydney Football Stadium': 'Moore Park', 'Stadium Australia': 'Sydney Olympic Park', 'Newcastle Stadium': 'Newcastle Stadium' };
  function km(a, b) { var R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r, h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2); return 2 * R * Math.asin(Math.sqrt(h)); }
  // The nearest stadium: of the team's NSW matches when there are some, otherwise of all three
  function nearest(ll) {
    var cur = current(), vs = cur && nswOf(cur).length ? nswOf(cur).map(function (f) { return f.v; }) : VENUES.slice(), best = null;
    vs.forEach(function (v) { var d = km(ll, GEO.venues[v]); if (!best || d < best.d) best = { v: v, d: d }; });
    return best && { name: VEN_NAME[best.v] || best.v, km: Math.round(best.d), mine: !!(cur && nswOf(cur).length), team: cur };
  }
  function slugImg(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function ideaHTML(d) {
    var n = nearest(GEOI[d.id]), CITYN = { sydney: 'Sydney', newcastle: 'Newcastle' };
    var why = (d.kind === 'half' ? 'It takes about half a day.' : 'It takes the whole day.') + (n ? ' About ' + n.km + ' km from ' + n.name + (n.mine ? ', where ' + n.team + ' play' : '') + '.' : '');
    return '<div class="ph-img v2-p1-sh-img" data-img="' + esc(slugImg(d.title)) + '" role="img" aria-label="Picture: ' + esc(d.title) + '"></div>' +
      '<div class="v2-p1-sh-row"><p class="v2-p1-sh-type">' + (d.kind === 'half' ? 'Half-day idea' : 'Day trip') + ' · ' + CITYN[d.city] + '</p><button type="button" class="v2-add" data-v2-add="idea:' + esc(d.id) + '"></button></div>' +
      '<h2 class="v2-p1-sh-t" id="v2-p1-sh-title" tabindex="-1">' + esc(d.title) + '</h2>' +
      '<p class="v2-p1-sh-why provenance-gap">' + esc(why) + '</p>' +
      '<h3 class="v2-p1-sh-h">Practical details</h3><dl class="v2-p1-sh-facts"><div><dt>Getting there</dt><dd><span class="provenance-gap">' + esc(d.travel || 'Getting there to be confirmed') + '</span>' + (d.getting ? '<span class="provenance-gap v2-p1-sh-get">' + esc(d.getting) + '</span>' : '') + '</dd></div></dl>' +
      '<p class="v2-p1-sh-desc provenance-gap">' + esc(d.summary) + '</p>' +
      (d.url ? '<p class="v2-p1-sh-out"><a class="tp-link tp-out" href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.title) + ' on ' + esc(hostOf(d.url)) + '<span class="visually-hidden"> (opens in a new tab)</span></a></p>' : '');
  }
  function spotHTML(s) {
    var k = SKIND[s.kind] || 'Fan zone';
    return '<div class="ph-img v2-p1-sh-img" data-img="' + esc(slugImg(s.name)) + '" role="img" aria-label="Picture: ' + esc(s.name) + '"></div>' +
      '<div class="v2-p1-sh-row"><p class="v2-p1-sh-type">' + esc(k) + ' · Sample</p><button type="button" class="v2-add" data-v2-add="spot:' + esc(s.id) + '"></button></div>' +
      '<h2 class="v2-p1-sh-t provenance-gap" id="v2-p1-sh-title" tabindex="-1">' + esc(s.name) + '</h2>' +
      '<p class="v2-p1-sh-why provenance-gap">' + esc(s.suburb + (s.addr ? ' · ' + s.addr : '')) + '</p>' +
      '<h3 class="v2-p1-sh-h">Practical details</h3><dl class="v2-p1-sh-facts">' +
      '<div><dt>Getting there</dt><dd><span class="provenance-gap">' + esc(s.transport) + '</span></dd></div>' +
      '<div><dt>Open</dt><dd><span class="provenance-gap">' + esc(s.opens) + '</span></dd></div>' +
      '<div><dt>What&rsquo;s on</dt><dd><span class="provenance-gap">' + esc((s.has || []).join(', ')) + '</span></dd></div></dl>';
  }
  var sh = null, shScrim = null, shOpener = null, shWas = [], shOpen = false;
  function buildSheet() {
    shScrim = document.createElement('div'); shScrim.className = 'v2-p1-scrim'; shScrim.hidden = true;
    sh = document.createElement('div'); sh.className = 'v2-p1-sheet'; sh.hidden = true;
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', 'v2-p1-sh-title');
    sh.innerHTML = '<button type="button" class="v2-p1-sh-grab" aria-label="Close"><i></i></button>' +
      '<div class="v2-p1-sh-head"><p class="v2-p1-sh-k" id="v2-p1-sh-k"></p><button type="button" class="v2-p1-sh-x" aria-label="Close"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>' +
      '<div class="v2-p1-sh-body" id="v2-p1-sh-body"></div>';
    phone.appendChild(shScrim); phone.appendChild(sh);
    sh.querySelector('.v2-p1-sh-x').addEventListener('click', function () { closeSheet(); });
    shScrim.addEventListener('click', function () { closeSheet(); });   // a tap outside closes it (check 10)
    sh.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSheet(); return; }
      if (e.key !== 'Tab') return;   // Tab stays in the sheet
      var fs = [].filter.call(sh.querySelectorAll('button, a[href], [tabindex="0"]'), function (el) { return el.getClientRects().length; });
      if (!fs.length) return; var a = fs[0], z = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    // The grabber: a tap, a drag past a third of the height or a flick closes it; a shorter drag springs back
    var grab = sh.querySelector('.v2-p1-sh-grab'), y0 = null, t0 = 0, dy = 0, moved = false;
    grab.addEventListener('pointerdown', function (e) { y0 = e.clientY; t0 = e.timeStamp; dy = 0; moved = false; try { grab.setPointerCapture(e.pointerId); } catch (x) {} });
    grab.addEventListener('pointermove', function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); if (dy > 4) moved = true; if (moved) sh.style.transform = 'translateY(' + dy + 'px)'; });
    function end(e) {
      if (y0 === null) return; var h = sh.getBoundingClientRect().height, fast = dy > 24 && dy / Math.max(1, e.timeStamp - t0) > .6; y0 = null;
      if (!moved) return;
      if (dy > h / 3 || fast) closeSheet();
      else if (sh.animate && !reduce.matches) { var from = sh.style.transform; sh.style.transform = ''; sh.animate([{ transform: from }, { transform: 'none' }], { duration: 220, easing: EASE }); }
      else sh.style.transform = '';
    }
    grab.addEventListener('pointerup', end); grab.addEventListener('pointercancel', end);
    grab.addEventListener('click', function () { if (!moved) closeSheet(); moved = false; });
  }
  function openSheet(key, opener) {
    if (!sh) buildSheet();
    if (shOpen) return;
    var k = key.slice(0, key.indexOf(':')), id = key.slice(key.indexOf(':') + 1), d, s;
    if (k === 'idea') { d = DEST.filter(function (x) { return x.id === id; })[0]; if (!d) return; }
    else { s = SPOTS.filter(function (x) { return x.id === id; })[0]; if (!s) return; }
    sh.querySelector('#v2-p1-sh-k').textContent = d ? 'Idea near the matches' : (SKIND[s.kind] || 'Fan zone');
    sh.querySelector('#v2-p1-sh-body').innerHTML = d ? ideaHTML(d) : spotHTML(s);
    sh.querySelector('#v2-p1-sh-body').scrollTop = 0;
    shOpen = true; shOpener = opener || document.activeElement;
    shWas = [].filter.call(phone.children, function (el) { return el !== sh && el !== shScrim; }).map(function (el) { var w = el.inert; el.inert = true; return [el, w]; });
    sh.style.transform = ''; shScrim.hidden = false; sh.hidden = false;
    if (!reduce.matches && sh.animate) {
      shScrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      sh.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
    } else if (sh.animate) sh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    if (tp.toastHide) tp.toastHide(true);   // a toast belongs to the screen it appeared on (check 11)
    sh.querySelector('#v2-p1-sh-title').focus({ preventScroll: true });
    tp.say((d ? d.title : s.name) + ', details opened.');
  }
  function closeSheet() {
    if (!shOpen) return;
    shOpen = false;
    shWas.forEach(function (p) { p[0].inert = p[1]; }); shWas = [];
    var done = function () { sh.hidden = true; shScrim.hidden = true; sh.style.transform = ''; };
    if (!reduce.matches && sh.animate) {
      shScrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).onfinish = function () { this.cancel(); };
      sh.animate([{ transform: getComputedStyle(sh).transform === 'none' ? 'none' : getComputedStyle(sh).transform }, { transform: 'translateY(100%)' }], { duration: 240, easing: 'ease-in' }).onfinish = done;
    } else done();
    var o = shOpener; shOpener = null;
    var key = o && o.getAttribute && o.getAttribute('data-v2-dot'), again = key && dotsEl && dotsEl.querySelector('[data-v2-dot="' + CSS.escape(key) + '"]');
    var t = again && again.tabIndex === 0 ? again : (o && o.isConnected ? o : mapEl);
    if (t && t.focus) t.focus({ preventScroll: true });
    tp.say('Details closed.');
  }
  window.v2P1Sheet = { open: openSheet, close: closeSheet, isOpen: function () { return shOpen; } };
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
      b.querySelector('.v2-p1-pin-c').textContent = n ? ' ' + n : '';
      b.setAttribute('aria-label', SHORT[v] + ', ' + plural(n, 'match', 'matches') + (venueFilter === v ? '. Showing only this stadium' : '. Show only this stadium'));
      b.tabIndex = n ? 0 : -1;
      if (n) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true');
    });
    placeLabels(on);
    lastView = { x0: x0, y0: y0, vw: vw, vh: vh, s: s };
    positionDots();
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
      var l = p.b.querySelector('.v2-p1-pin-l').getBoundingClientRect();
      if (l.left < box.left + 2 || l.right > box.right - 2) { p.b.classList.remove('is-l', 'is-r'); p.b.classList.add(p.side === 'l' ? 'is-r' : 'is-l'); }
    });
  }
  /* The base map's own names, quiet and never tappable: only those the zoom allows, dropped wherever a pin, its label or another name already is.
     Placed once the pins have settled (they glide), so what is measured is where things are */
  function placeNames(still) {
    if (!namesEl || !lastView) return;
    clearTimeout(nameTimer);
    namesEl.classList.add('is-out'); if (dotsEl && !still) dotsEl.classList.add('is-out');
    nameTimer = setTimeout(draw, still ? 0 : 860);
    function draw() {
      var v = lastView, s = v.s, W = mapEl.clientWidth, H = mapEl.clientHeight, box = mapEl.getBoundingClientRect(), placed = [];
      [].slice.call(mapEl.querySelectorAll('.v2-p1-pin:not(.is-off)')).forEach(function (p) {
        [p.querySelector('.v2-p1-pin-i'), p.querySelector('.v2-p1-pin-l')].forEach(function (el) { var r = el.getBoundingClientRect(); placed.push([r.left - 6, r.top - 4, r.right + 6, r.bottom + 4]); });
      });
      placeDots(placed, box);
      var said = {}; VENUES.forEach(function (v2) { said[SHORT[v2].toLowerCase()] = 1; });
      var out = '';
      BM.names.slice().sort(function (a, b) { return (a[5] === 'c' ? 0 : 1) - (b[5] === 'c' ? 0 : 1); }).forEach(function (n) {
        if (s < n[3] || s >= n[4] || said[n[0].toLowerCase()]) return;
        var left = (n[1] - v.x0) * s, top = (n[2] - v.y0) * s;
        if (left < 8 || top < 8 || left > W - 8 || top > H - 8) return;
        var el = document.createElement('span'); el.className = 'v2-p1-nm is-' + n[5]; el.textContent = n[0]; el.style.left = left + 'px'; el.style.top = top + 'px'; namesEl.appendChild(el);
        var r = el.getBoundingClientRect(), q = [r.left - 3, r.top - 2, r.right + 3, r.bottom + 2];
        var inside = r.left >= box.left + 4 && r.right <= box.right - 4 && r.top >= box.top + 2 && r.bottom <= box.bottom - 2;
        var hit = placed.some(function (o) { return q[0] < o[2] && o[0] < q[2] && q[1] < o[3] && o[1] < q[3]; });
        if (!inside || hit) el.remove(); else placed.push(q);
      });
      namesEl.classList.remove('is-out'); if (dotsEl) dotsEl.classList.remove('is-out');
    }
    namesEl.textContent = '';
  }
  filtersEl.addEventListener('click', function (e) {
    var c = e.target.closest('[data-v2-filter]'); if (!c) return;
    var f = c.getAttribute('data-v2-filter');
    if (f === 'venue') venueFilter = null; else filter = f;
    renderFilters(); renderList(true); fitMap(true);
    var again = filtersEl.querySelector('[data-v2-filter="' + (f === 'venue' ? filter : f) + '"]'); if (again) again.focus({ preventScroll: true });
  });

  /* ---------- 6. Make more of match day: the venue precincts ---------- */
  var VEN = [
    { v: 'Sydney Football Stadium', name: 'Moore Park', city: 'Sydney', line: 'The Sydney Football Stadium, with the cricket ground, the parklands and the Entertainment Quarter beside it.', link: null },
    { v: 'Stadium Australia', name: 'Sydney Olympic Park', city: 'Sydney', line: 'Stadium Australia and the Olympic precinct: pools, a surf park and 35 km of paths.', link: ['https://www.sydney.com/destinations/sydney/sydney-west/sydney-olympic-park', 'sydney.com'] },
    { v: 'Newcastle Stadium', name: 'Newcastle', city: 'Newcastle', line: 'Newcastle Stadium at Broadmeadow, a short trip from the harbour, the baths and the beaches.', link: ['https://www.visitnsw.com/destinations/north-coast/newcastle-area', 'visitnsw.com'] }
  ];
  var venuesEl = $('v2-p1-venues-list'), venuesIntro = $('v2-p1-venues-intro');
  function venueHTML(x, cur) {
    var mine = cur ? nswOf(cur).filter(function (f) { return f.v === x.v; }) : [], hl = (HL[x.v] || []).slice(0, 3);
    return '<li class="v2-p1-venue' + (mine.length ? ' is-yours' : '') + '" data-v2-ven="' + esc(x.v) + '">' +
      '<h3 class="v2-p1-venue-t">' + esc(x.name) + '</h3><p class="v2-p1-venue-s">' + esc(x.v) + ', ' + esc(x.city) + '</p>' +
      (mine.length ? '<p class="v2-p1-venue-y"><strong>' + esc(cur) + ' play here:</strong> ' + mine.map(function (f) { return esc(f.d); }).join(', ') + '</p>' : '') +
      '<p class="v2-p1-venue-l">' + esc(x.line) + '</p>' +
      (hl.length ? '<ul class="v2-p1-venue-h">' + hl.map(function (h) { return '<li>' + esc(h.title) + '</li>'; }).join('') + '</ul>' : '') +
      (x.link ? '<a class="tp-link tp-out" href="' + x.link[0] + '" target="_blank" rel="noopener">More about ' + esc(x.name) + ' on ' + x.link[1] + '<span class="visually-hidden"> (opens in a new tab)</span></a>'
        : '<p class="tp-home-ph">[Sample: the link to the Moore Park page is to come]</p>') + '</li>';
  }
  function renderVenues(animate) {
    var cur = current(), first = {};
    if (cur) nswOf(cur).forEach(function (f) { if (first[f.v] == null) first[f.v] = dayOf(f); });
    var order = VEN.slice().sort(function (a, b) {
      var ia = first[a.v] == null ? Infinity : first[a.v], ib = first[b.v] == null ? Infinity : first[b.v];
      return ia - ib || VEN.indexOf(a) - VEN.indexOf(b);
    });
    var before = {};
    [].slice.call(venuesEl.children).forEach(function (li) { before[li.getAttribute('data-v2-ven')] = li.getBoundingClientRect(); });
    venuesEl.innerHTML = order.map(function (x) { return venueHTML(x, cur); }).join('');
    venuesIntro.textContent = cur && nswOf(cur).length ? 'Where ' + cur + ' play comes first. Each precinct has more to do than the game.' : 'Three precincts host the matches. Each has more to do than the game.';
    if (animate && !reduce.matches) {
      [].slice.call(venuesEl.children).forEach(function (li, i) {
        var b = before[li.getAttribute('data-v2-ven')]; if (!b || !li.animate) { fade(li, { delay: i * 40 }); return; }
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
    var el = $('v2-p1-regions'); if (!el) return;
    el.innerHTML = REGIONS.map(function (r) {
      var d = DEST.filter(function (x) { return x.id === r.dest; })[0], t = TRIPS.filter(function (x) { return x.id === r.trip; })[0];
      var line = r.line || (d ? firstSentence(d.summary) : t ? t.summary : '');
      // How far it is, in the destination page's own words (contract section 19, travel_time: gap, so pink with Annotations on)
      var far = r.real ? '' : '<p class="v2-p1-region-g provenance-gap">' + esc(d && d.travel ? d.travel : 'Getting there to be confirmed') + '</p>';
      return '<li class="v2-p1-region"><h3 class="v2-p1-region-t">' + esc(r.n) + '</h3>' + far + '<p class="v2-p1-region-l' + (r.real ? '' : ' provenance-gap') + '">' + esc(line) + '</p>' +
        '<a class="tp-link tp-out" href="' + r.url + '" target="_blank" rel="noopener">' + (r.real ? esc(r.n) : esc(r.n) + ' on ' + r.host) + '<span class="visually-hidden"> (opens in a new tab)</span></a></li>';
    }).join('');
    /* The row runs to the edge of the screen on a phone, and of the window on desktop, past the page's margins: the bleed is the gap
       between the scrolling page and this section, each side, so the first card stays lined up with the heading */
    var sec = $('v2-p1-beyond'), scroller = sec && sec.closest('.tp-body');
    function bleed() { if (!scroller || !sec.offsetParent) return; var g = Math.max(0, Math.round((scroller.clientWidth - sec.clientWidth) / 2 * 100) / 100); sec.style.setProperty('--v2-p1-bleed', g + 'px'); }
    if (window.ResizeObserver && scroller) { var ro = new ResizeObserver(bleed); ro.observe(scroller); ro.observe(sec); }
    bleed();
  })();

  /* ---------- 9. Share: the team, their next NSW match and the last place Drop goal landed on ---------- */
  var cardEl = $('v2-p1-sharecard');
  function last() { try { var r = JSON.parse(localStorage.getItem('dg-last') || 'null'); return r && r.name ? r : null; } catch (e) { return null; } }
  function nextLine(cur) {
    if (!cur) return '';
    var n = nswOf(cur).filter(function (f) { return daysTo(f) >= 0; })[0];
    if (n) { var d = daysTo(n); return 'Next NSW match: ' + n.d + (d > 1 ? ' (' + d + ' days to go)' : d === 1 ? ' (tomorrow)' : ' (today)') + ', ' + n.t + ', ' + n.v + ', ' + kick(n); }
    return cur + ' play interstate. Watch with other fans in NSW.';
  }
  /* Take your plan with you (30 Nov 2026): what the plan holds, in one card. The team's matches, what is saved, and the next
     match. Phase 1's plan has no days and no place to stay, so the card has neither. */
  function renderShare() {
    if (!cardEl) return;
    var cur = current(), n = window.v2Saved ? window.v2Saved.count() : 0, bits = [];
    if (cur) bits.push(plural(matchesOf(cur).length, 'match', 'matches'));
    if (n) bits.push(plural(n, 'thing', 'things') + ' saved');
    var nx = cur ? nextOf(cur) : null;
    cardEl.innerHTML = '<p class="v2-p1-sc-t">Your 3rd half</p>' +
      '<p class="v2-p1-sc-r">' + (bits.length ? esc(bits.join(', ')) : 'Nothing in it yet. Pick a team, or add things from this page.') + '</p>' +
      (nx ? '<p class="v2-p1-sc-n">Next: ' + esc(nx.t) + ', ' + esc(nx.d) + (nx.k ? ', ' + esc(nx.k) : '') + ', ' + esc(nx.v) + '</p>' : '');
  }
  (function () {
    var b = $('v2-p1-share-btn'); if (!b) return;
    b.addEventListener('click', function () { if (window.v2Saved) window.v2Saved.open(b, null, 'share'); });
  })();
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
  window.v2P1 = { shareUrl: shareUrl, shareText: shareText, team: current, setTeam: setTeam };
  window.addEventListener('storage', function (e) { if (!e.key || /dg-last|tp-pick-v1/.test(e.key)) setTimeout(renderShare, 20); });   // a save made in the game counts here too

  /* Drop goal's how-to-play picture is its own small page; a new kit means loading it again. That waits while the game is open over the page
     (the game opens, and closes, without anything else moving) and happens as it closes */
  var demoWant = null;
  function demoFor(team) {
    demoWant = team;
    var layer = $('v2-play');
    if (layer && !layer.hidden) return;
    var demo = $('v2-demo-frame'); if (!demo || !demoWant) return;
    try { var du = new URL(demo.src, location.href); if (du.searchParams.get('team') !== demoWant) { du.searchParams.set('team', demoWant); demo.src = du.toString(); } } catch (e) {}
    demoWant = null;
  }
  (function () {
    var layer = $('v2-play'); if (!layer || !window.MutationObserver) return;
    new MutationObserver(function () { if (layer.hidden && demoWant) demoFor(demoWant); }).observe(layer, { attributes: true, attributeFilter: ['hidden'] });
  })();

  /* ---------- "For France": the sections that change with the team say so in their heading (30 Nov 2026) ----------
     A small tag in the colourway with the flag, at the end of the heading (never above it). Only sections that really change:
     the map and match list and the precincts when the team plays in NSW, Drop goal (its kit and where a kick lands) and Share.
     After a pick on the page, each tag stamps in once, the first time it comes into view. */
  var MARKS = [['v2-p1-matches-title', true], ['tp-home-kick-title', false]];   // Make more of match day is hidden, and Take your plan with you has none (30 Nov)
  var markIO = null;
  function renderMarks(cur, animate) {
    if (markIO) { markIO.disconnect(); markIO = null; }
    var fresh = [];
    MARKS.forEach(function (m) {
      var h = $(m[0]); if (!h) return;
      var old = h.querySelector('.v2-p1-for-w'); if (old) old.remove();
      if (!cur || (m[1] && !nswOf(cur).length)) return;
      // A real space before the tag, so when it wraps under a long heading it starts on the heading's edge
      var src = flagSrc(cur), w = document.createElement('span');
      w.className = 'v2-p1-for-w';
      w.innerHTML = ' <span class="v2-p1-for"><span class="visually-hidden">, </span>' + (src ? '<img src="' + src + '" alt="" width="18" height="12">' : '') + 'For ' + esc(cur) + '</span>';
      h.appendChild(w); fresh.push(w.lastChild);
    });
    if (!animate || reduce.matches || !window.IntersectionObserver || !fresh.length) return;
    markIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        markIO.unobserve(e.target); e.target.style.opacity = '';
        if (e.target.animate) e.target.animate([{ transform: 'scale(1.35) rotate(-5deg)', opacity: 0 }, { transform: 'scale(.96) rotate(1deg)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }],
          { duration: 460, easing: 'cubic-bezier(.3, .7, .3, 1)' });
      });
    }, { root: body, rootMargin: '0px 0px -10% 0px', threshold: 1 });
    // Tags already on screen at the pick are simply there: only those met while scrolling on wait, unseen, to stamp in
    var vb = body ? body.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    fresh.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.bottom < vb.top || r.top > vb.bottom) { el.style.opacity = '0'; markIO.observe(el); } });
  }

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
    renderMarks(cur, animate && changed);
    if (window.v2Notes) window.v2Notes();
  }
  phone.addEventListener('tp:state', function () { var cur = current(); if (cur !== shown) renderAll(true); else renderShare(); markDots(); });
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
