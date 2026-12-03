/* Version 1, Phase 2 (29 Nov 2026): Home is the same single page that rewrites itself around the team the person picks as Version 2's Phase 1
   (v2/v2-phase1.js, of which this is Version 1's own copy), with the planner kept: the Plan tab and its questions are unchanged, and a
   followed team leads into them with Plan around your matches. Order: hero, Read before you go, Pick a team, the map and match list, Drop goal,
   Make more of match day, Go beyond the match, FAQs, Share, updates. This file draws and runs Pick a team, the venue precincts, the regions
   and the Share card. The map and match list are the where-the-matches component (ex-where-the-matches.js, 1 Dec 2026).
   - The team followed is the first of the picker's picks (window.tpPicker.state.picked). Picking on Home changes that one and leaves any other
     teams picked in the planner where they are; Version 1's planner takes several.
   - No team: every section still works and shows everything (all 17 NSW matches, every precinct, every region).
   - A saved pick, or a shared link with ?team=France, lands already personalised.
   - Picking or changing a team animates the change; with reduced motion it switches at once.
   Data: the NSW matches are Version 1's own fixtures (v1/concepts-fixtures.js). */
(function () {
  'use strict';
  // One name per venue (3 Dec 2026): the name shown is cnVenueName in concepts-fixtures.js; the fixture's own name stays the key.
  function VN(v) { return window.cnVenue ? window.cnVenue(v) : v; }
  var tp = window.tpPicker, phone = document.getElementById('tp-phone');
  if (!tp || !phone) return;
  var FX = window.cnFixtures || [], VC = window.cnVenueCity || {}, HL = window.cnHostHighlights || {}, TRIPS = window.cnTrips || [];
  var DEST = window.cnDestinations || [];
  var esc = tp.esc, state = tp.state, reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(id) { return document.getElementById(id); }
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


  /* ---------- 3. Pick a team ---------- */
  var pick = $('v1-p-pick'), teamTitle = $('v1-p-team-title'), teamIntro = $('v1-p-team-intro');
  var shown = undefined;   // shown: the team the sections were last drawn for (null: none)
  function plainRow(f) {
    var teams = isPool(f) ? f.t : 'Teams to be decided';
    var where = f.a ? VN(f.v) + ', ' + f.a : VN(f.v) + ', ' + cityOf(f);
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
    h += '<div class="v1-p-follow" id="v1-p-follow"><p class="v1-p-who"><span class="v1-p-who-f" aria-hidden="true">' + flag(n) + '</span><span class="v1-p-who-n">' + esc(n) + '</span></p>';
    if (nsw.length) {
      h += '<h4 class="v1-p-h3">In NSW</h4><ol class="v1-p-pms">' + nsw.map(plainRow).join('') + '</ol>';
      if (inter.length) h += '<h4 class="v1-p-h3">Interstate</h4><ol class="v1-p-pms">' + inter.map(plainRow).join('') + '</ol>';
    } else {
      h += '<p class="v1-p-inter"><strong>' + esc(n) + ' play interstate.</strong> Watch with other fans in NSW.</p>' +
        '<ol class="v1-p-pms">' + inter.map(plainRow).join('') + '</ol>' +
        '<p class="v1-p-faqlink"><a class="tp-link" href="#tp-home-faq-title" data-v1-p-faq="fan">See the fan festivals FAQ</a></p>';
    }
    // Pick another team (3 Dec 2026, asked for): on a phone, where the grid is a long way back up, a second button opens the
    // grid in a sheet where the person is. Not on desktop, where the grid is close (the style hides it there)
    h += '<p class="v1-p-another"><button type="button" class="tp-home-cta tp-home-cta--line" data-open="team" aria-haspopup="dialog">Pick another team</button></p>';
    // The planner is kept (Phase 2): a followed team leads into its questions, which the label says
    h += '<p class="v1-p-plan"><button type="button" class="tp-home-cta" data-v1-plan="1">Plan around your matches<svg class="tp-home-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button></p>';
    return h + '</div>';
  }
  /* 3 Dec 2026 (asked for): the grid stays once a team is picked, with that team marked, as in Phase 1; the team's matches
     and Plan around your matches follow under it, after a line to follow no team. A tap on another team switches straight
     away, so there is no Change */
  function renderTeam(animate) {
    var cur = current();
    teamTitle.textContent = cur ? 'You’re following ' + cur : 'Pick a team';
    teamIntro.hidden = !!cur;
    pick.innerHTML = gridHTML(cur) + (cur ? '<p class="v1-p-changing"><button type="button" class="tp-link" data-v1-clear="1">Follow no team</button></p>' + followHTML(cur) : '');
    if (!animate || still) return;   // a pick made in the sheet lands behind it, held still (no slide to throw the hold off)
    // A pick made here: the grid holds still and only what is new (the team's matches) comes in. From elsewhere: the whole section
    if (moment) { var f = $('v1-p-follow'); if (f) fade(f, { y: 12, ms: 420 }); }
    else fade(pick, { y: 12, ms: 420 });
  }
  /* A tap on a team on the page: the page glides down to the team's matches, with Follow no team just above them in view
     (3 Dec 2026, asked for). Focus stays on the tapped team. A pick made anywhere else (a shared link, a saved pick, the
     sheet) has none of this. Reduced motion: the page jumps there */
  var still = false, moment = null, scroller = phone.querySelector('.cn-body');
  function toMatches() {
    var to = pick.querySelector('[data-v1-clear]') || $('v1-p-follow'); if (!to || !scroller) return;
    var nav = phone.querySelector('.tp-cap-wrap'), top = nav ? nav.offsetHeight + 24 : 16;
    var r = to.getBoundingClientRect(), sr = scroller.getBoundingClientRect();
    var y = (scroller === document.scrollingElement || getComputedStyle(scroller).overflowY === 'visible') ? null : scroller;
    if (y) y.scrollTo({ top: y.scrollTop + r.top - sr.top - top, behavior: reduce.matches ? 'auto' : 'smooth' });
    else window.scrollTo({ top: window.scrollY + r.top - top, behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  pick.addEventListener('click', function (e) {
    var t = e.target.closest('[data-v1-team]');
    if (t) {
      var n = t.getAttribute('data-v1-team'), was = current();
      // Their team again unselects it, as Follow no team does (3 Dec 2026, asked for after testing: a tester tapped Scotland
      // again to unselect it and nothing happened); focus goes back to that team's tile
      if (n === was) { setTeam(null); if (current() === null && shown === null) renderAll(true); var again = pick.querySelector('[data-v1-team="' + n + '"]'); if (again) again.focus({ preventScroll: true }); return; }
      moment = true;
      setTeam(n);                       // the picker's state event redraws every section
      moment = null;
      if (current() === n) { var tile = pick.querySelector('[data-v1-team="' + n + '"]'); if (tile) tile.focus({ preventScroll: true }); toMatches(); }
      return;
    }
    if (e.target.closest('[data-v1-clear]')) { setTeam(null); if (current() === null && shown === null) renderAll(true); focusTitle(); return; }
    if (e.target.closest('[data-v1-plan]')) return;   // concepts-home.js takes it to the planner
    var fq = e.target.closest('[data-v1-p-faq]');
    if (fq) { e.preventDefault(); openFaq('fan'); }
  });
  function focusTitle() { teamTitle.focus({ preventScroll: true }); }
  /* Pick another team's sheet (3 Dec 2026, asked for): v1-third-half.js draws the sheet (its "team" level) with this grid. A
     tap on a team switches to it and closes the sheet; the page is held so Pick another team stays where it was, with the
     new team's matches above it. Their own team again just closes it */
  window.exHomeTeam = { grid: function () { return gridHTML(current()); } };
  phone.addEventListener('click', function (e) {
    var t = e.target.closest('.tp-pm-pickteam [data-v1-team]'); if (!t) return;
    var n = t.getAttribute('data-v1-team'), btn = pick.querySelector('[data-open="team"]'), at = btn ? btn.getBoundingClientRect().top : null;
    if (n !== current()) { still = true; setTeam(n); still = false; }
    if (tp.closeSheet) tp.closeSheet();
    // Held after the sheet has let go of the page, and again once its close has run, in case that moved the page
    function hold() {
      var nb = pick.querySelector('[data-open="team"]'); if (!nb || at == null || !scroller) return;
      var d = nb.getBoundingClientRect().top - at;
      if (Math.abs(d) > .5) { if (getComputedStyle(scroller).overflowY === 'visible') window.scrollBy(0, d); else scroller.scrollTop += d; }
    }
    hold(); requestAnimationFrame(hold); setTimeout(hold, reduce.matches ? 0 : 320);
    setTimeout(function () { var b2 = pick.querySelector('[data-open="team"]'); if (b2) b2.focus({ preventScroll: true }); }, reduce.matches ? 0 : 300);
    tp.say('You’re following ' + n + '.');
  });
  /* The fan festivals FAQ opens where it is, and the page goes to it (the link says it will) */
  function openFaq(which) {
    var faq = $('tp-faq'), item = null;
    if (faq) [].slice.call(faq.querySelectorAll('details, .tp-faq-i, [data-faq]')).forEach(function (d) { if (!item && /fan festival/i.test(d.textContent.slice(0, 140))) item = d; });
    if (item && item.tagName === 'DETAILS') item.open = true;
    else if (item) { var b = item.querySelector('button'); if (b && b.getAttribute('aria-expanded') === 'false') b.click(); }
    var sec = $('tp-home-faq'); if (tp.goTo) tp.goTo(sec); else sec.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
    var t = $('tp-home-faq-title'); if (t) t.focus({ preventScroll: true });
  }

  /* ---------- 4. The map and the match list: the where-the-matches component (ex-where-the-matches.js, a copy of
     masters/where-the-matches; 1 Dec 2026). It draws into #ex-wm and redraws itself when the team changes ---------- */

  /* ---------- 6. Make more of match day: the venue precincts ---------- */
  var VEN = [
    { v: 'Sydney Football Stadium', name: 'Moore Park', city: 'Sydney', line: '{v}, with the cricket ground, the parklands and the Entertainment Quarter beside it.', link: null },
    { v: 'Stadium Australia', name: 'Sydney Olympic Park', city: 'Sydney', line: '{v} and the Olympic precinct: pools, a surf park and 35 km of paths.', link: ['https://www.sydney.com/destinations/sydney/sydney-west/sydney-olympic-park', 'sydney.com'] },
    { v: 'Newcastle Stadium', name: 'Newcastle', city: 'Newcastle', line: '{v} at Broadmeadow, a short trip from the harbour, the baths and the beaches.', link: ['https://www.visitnsw.com/destinations/north-coast/newcastle-area', 'visitnsw.com'] }
  ];
  var venuesEl = $('v1-p-venues-list'), venuesIntro = $('v1-p-venues-intro'), moreEl = null;
  function venueHTML(x, cur) {
    var mine = cur ? nswOf(cur).filter(function (f) { return f.v === x.v; }) : [], hl = (HL[x.v] || []).slice(0, 3);
    // The team's precinct carries a tag, not a border, so it doesn't read as a picked option (3 Dec 2026, asked for after testing).
    // "[Team] play here" is a placeholder label; the match dates follow it
    return '<li class="v1-p-venue' + (mine.length ? ' is-yours' : '') + '" data-v1-ven="' + esc(x.v) + '">' +
      (mine.length ? '<p class="v1-p-venue-tag">' + esc(cur) + ' play here</p>' : '') +
      '<h4 class="v1-p-venue-t">' + esc(x.name) + '</h4><p class="v1-p-venue-s">' + esc(VN(x.v)) + ', ' + esc(x.city) + '</p>' +
      (mine.length ? '<p class="v1-p-venue-y">' + mine.map(function (f) { return esc(f.d); }).join(', ') + '</p>' : '') +
      '<p class="v1-p-venue-l">' + esc(x.line.replace('{v}', VN(x.v))) + '</p>' +
      (hl.length ? '<ul class="v1-p-venue-h">' + hl.map(function (h) { return '<li>' + esc(h.venue ? VN(x.v) : h.title) + '</li>'; }).join('') + '</ul>' : '') +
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
    /* With a team that plays in NSW, its precincts come first and the others wait under a collapsed Other match precincts
       (3 Dec 2026, asked for after testing: the tester couldn't see why every stadium showed when their match is at one).
       With no team, or one with no NSW match, all three show alike. "Other match precincts" is a placeholder label */
    var yours = order.filter(function (x) { return first[x.v] != null; }), rest = order.filter(function (x) { return first[x.v] == null; });
    if (!yours.length) { yours = order; rest = []; }
    var wasOpen = !!(moreEl && moreEl.open);
    venuesEl.innerHTML = yours.map(function (x) { return venueHTML(x, cur); }).join('');
    if (moreEl) moreEl.remove(); moreEl = null;
    if (rest.length) {
      moreEl = document.createElement('details'); moreEl.className = 'v1-p-venues-more'; moreEl.open = wasOpen;
      moreEl.innerHTML = '<summary class="v1-p-venues-sum">Other match precincts <span class="v1-p-venues-n">(' + rest.length + ')</span></summary><ul class="v1-p-venues-list">' + rest.map(function (x) { return venueHTML(x, cur); }).join('') + '</ul>';
      venuesEl.parentNode.insertBefore(moreEl, venuesEl.nextSibling);
    }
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

  /* ---------- 9. Share: the team, their next NSW match and the last place Drop goal landed on ---------- */
  var cardEl = $('v1-p-sharecard');
  function last() { try { var r = JSON.parse(localStorage.getItem('dg-last') || 'null'); return r && r.name ? r : null; } catch (e) { return null; } }
  function nextLine(cur) {
    if (!cur) return '';
    var n = nswOf(cur)[0];
    if (n) return 'Next NSW match: ' + n.d + ', ' + n.t + ', ' + VN(n.v) + ' (' + kick(n) + ')';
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
    /* No src yet: the play section sets it, with the picked team, once the page has loaded. Reading an empty src as a URL gave this
       page's own address, so the demo started loading a second copy of the whole page, cut off a moment later (2 Dec 2026) */
    var s = demo.getAttribute('src');
    if (s) { var m = /[?&]team=([^&#]*)/.exec(s); if (!m || decodeURIComponent(m[1]) !== demoWant) demo.src = s.replace(/([?&]team=)[^&#]*/, '$1' + encodeURIComponent(demoWant)); }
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
    renderTeam(animate && changed);
    renderVenues(animate && changed);
    renderShare();
    // Drop goal's how-to-play picture wears the team now picked (Australia, the host, before anyone has)
    if (changed) demoFor(cur || 'Australia');
    if (animate && changed) { fade($('v1-p-quiet'), { y: 4, ms: 300 }); }
    if (window.v1Notes) window.v1Notes();
  }
  phone.addEventListener('tp:state', function () { var cur = current(); if (cur !== shown) renderAll(true); else renderShare(); });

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
})();
