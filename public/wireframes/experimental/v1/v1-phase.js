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
  var FX = window.cnFixtures || [], VC = window.cnVenueCity || {}, TRIPS = window.cnTrips || [];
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
  function current() { return teams()[0] || null; }
  /* Several teams (3 Dec 2026, asked for): Home follows every team picked. Drop goal's kicker and the planner's first team stay
     the first one picked */
  function teams() { return (state.picked || []).filter(function (n) { return tp.teams[n]; }); }
  function key() { return teams().join('|') || null; }
  function names(ts) { return ts.length < 2 ? ts.join('') : ts.slice(0, -1).join(', ') + ' and ' + ts[ts.length - 1]; }
  // Several teams' matches mix in one list, so it goes by date ('Sat 16 Oct'), not by the fixture file's order
  var MON = { Sep: 9, Oct: 10, Nov: 11 };
  function byDate(a, b) { function k(f) { var m = /(\d+) (\w{3})/.exec(f.d) || [0, 0, '']; return (MON[m[2]] || 0) * 100 + +m[1]; } return k(a) - k(b) || FX.indexOf(a) - FX.indexOf(b); }
  function plays(f, ts) { var s = sidesOf(f); return ts.some(function (n) { return s.indexOf(n) > -1; }); }
  function matchesOf(n) { return FX.filter(function (f) { return sidesOf(f).indexOf(n) > -1; }); }
  function nswOf(n) { return matchesOf(n).filter(function (f) { return !f.a; }); }
  function interOf(n) { return matchesOf(n).filter(function (f) { return f.a; }); }
  function kick(f) { return f.k ? f.k + ' Sydney time' : 'Kick-off to be confirmed'; }
  /* A tap on a team adds it to the teams followed, or takes it off if it is already there; Clear teams takes them all off */
  function toggle(n) { tp.pickTeam(n); }
  function addTeam(n) { if (n && state.picked.indexOf(n) < 0) tp.pickTeam(n); }
  function clearTeams() { teams().forEach(function (n) { tp.pickTeam(n); }); }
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
  window.TeamFan.wire(pick);
  var shown = undefined;   // shown: the team the sections were last drawn for (null: none)
  /* folded (14 Dec 2026, round 2 testing, asked for): Done folds the grid into the hand of picked flags. Teams already picked when
     the page opens (a saved pick, a shared link) land folded; no team, the grid is open */
  var folded = null;
  var OFFICIAL = 'https://rwc2027.rugbyworldcup.com/';   // the official site; "Full draw on the official site" is placeholder copy
  function officialHTML() {
    return '<p class="v1-p-off"><a class="tp-out" href="' + OFFICIAL + '" target="_blank" rel="noopener">Full draw on the official site<span class="visually-hidden"> (opens in a new tab)</span></a></p>';
  }
  function plainRow(f) {
    var teams = isPool(f) ? f.t : 'Teams to be decided';
    var where = f.a ? VN(f.v) + ', ' + f.a : VN(f.v) + ', ' + cityOf(f);
    return '<li class="v1-p-pm"><span class="v1-p-pm-d">' + esc(f.d) + '</span> <span class="v1-p-pm-t">' + esc(teams) + '</span> <span class="v1-p-pm-w">' + esc(where) + ', ' + esc(kick(f)) + '</span></li>';
  }
  /* The teams in two groups, Playing in NSW then Playing elsewhere, each a list named by its heading (11 Dec 2026, gestalt
     review: an NSW tag on 15 of 24 teams marked the majority, so where a team sits now says it). gridN keeps the ids apart
     when the grid is drawn twice (the page and the team sheet). */
  var gridN = 0;
  function gridHTML(ts) {
    var k = ++gridN;
    function list(ns, lab, id) {
      return '<p class="v1-p-grp" id="' + id + '">' + lab + '</p><ul class="v1-p-grid" aria-labelledby="' + id + '">' + ns.map(function (n) {
        var on = ts.indexOf(n) > -1;
        return '<li><button type="button" class="v1-p-t' + (on ? ' is-on' : '') + '" data-v1-team="' + esc(n) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="v1-p-t-f" aria-hidden="true">' + flag(n) + '</span>' +
          '<span class="v1-p-t-n">' + esc(n) + '</span></button></li>';
      }).join('') + '</ul>';
    }
    return '<div class="v1-p-grps">' + list(NAMES.filter(function (n) { return tp.teams[n].nsw > 0; }), 'Playing in NSW', 'v1-p-g' + k + 'a') +
      list(NAMES.filter(function (n) { return !(tp.teams[n].nsw > 0); }), 'Playing elsewhere', 'v1-p-g' + k + 'b') + '</div>';
  }
  /* The counts under the hand: matches in NSW, then interstate (placeholder copy). Done makes them tick up from 0 */
  function countHTML(nsw, inter) {
    function n(x) { return '<span class="v1-p-n" data-n="' + x + '">' + x + '</span>'; }
    var parts = [];
    if (nsw) parts.push(n(nsw) + ' ' + (nsw === 1 ? 'match' : 'matches') + ' in NSW');
    if (inter) parts.push(n(inter) + (nsw ? ' interstate' : ' interstate ' + (inter === 1 ? 'match' : 'matches')));
    return '<p class="v1-p-count">' + parts.join(' · ') + '</p>';
  }
  function followHTML(ts) {
    var nsw = FX.filter(function (f) { return !f.a && plays(f, ts); }).sort(byDate), inter = FX.filter(function (f) { return f.a && plays(f, ts); }).sort(byDate), h = '';
    h += '<div class="v1-p-follow" id="v1-p-follow"><div class="v1-p-hand"><p class="v1-p-who">' + ts.map(function (n) {
      return '<span class="v1-p-who-i"><span class="v1-p-who-f" aria-hidden="true">' + flag(n) + '</span><span class="v1-p-who-n">' + esc(n) + '</span></span>';
    }).join('') + '</p>' +
      // Folded, the hand opens the grid again where it is (check 8)
      (folded ? '<button type="button" class="tp-link v1-p-change" data-v1-change="1" aria-expanded="false" aria-controls="v1-p-pick">Change teams</button>' : '') + '</div>' +
      countHTML(nsw.length, inter.length);
    if (nsw.length) {
      h += '<h4 class="v1-p-h3">In NSW</h4><ol class="v1-p-pms">' + nsw.map(plainRow).join('') + '</ol>';
      if (inter.length) h += '<h4 class="v1-p-h3">Interstate</h4><ol class="v1-p-pms">' + inter.map(plainRow).join('') + '</ol>' + officialHTML();
    } else {
      h += '<p class="v1-p-inter"><strong>' + esc(names(ts)) + ' play interstate.</strong> Watch with other fans in NSW.</p>' +
        '<ol class="v1-p-pms">' + inter.map(plainRow).join('') + '</ol>' + officialHTML() +
        '<p class="v1-p-faqlink"><a class="tp-link" href="#tp-home-faq-title" data-v1-p-faq="fan">See the fan festivals FAQ</a></p>';
    }
    // Pick another team (3 Dec 2026, asked for): on a phone, where the grid is a long way back up, a second button opens the
    // grid in a sheet where the person is. Not on desktop, where the grid is close (the style hides it there)
    h += '<p class="v1-p-another"><button type="button" class="tp-home-cta tp-home-cta--line" data-open="team" aria-haspopup="dialog">Pick another team</button></p>';
    // The planner is kept (Phase 2): a followed team leads into its questions, which the label says
    h += '<p class="v1-p-plan"><button type="button" class="tp-home-cta" data-v1-plan="1">Plan around your matches<svg class="tp-home-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button></p>';
    return h + '</div>';
  }
  /* Several teams at once (14 Dec 2026, round 2 testing, asked for): a tap on a team adds it, or takes it off, and the page stays
     put. Once one is picked, a Done row sits at the foot of the grid, pinned above the plan bar while the grid is in view; Done
     folds the grid into the hand of picked flags, the counts tick up and the page glides down to the matches (its label says so).
     Their matches follow under the grid as picks change. Folded, Change teams opens the grid again */
  function renderTeam(animate) {
    var ts = teams();
    if (!ts.length) folded = false; else if (folded === null) folded = true;
    teamTitle.textContent = ts.length ? 'You’re following ' + names(ts) : 'Plan your third half';
    teamIntro.hidden = !!ts.length;
    // Clear teams (CLAUDE.md check 3): one action to start again; it replaced Follow no team. Shown only once two or more teams are
    // picked (3 Dec 2026, asked for): with one, a tap on that team takes it off. It sits in the Done row
    pick.classList.toggle('is-folded', !!folded);
    // The team fan (masters/team-fan, 16 Dec 2026, Figma 651:2432) with the Done row under it; the sheet keeps the grid
    pick.innerHTML = (folded ? '' : window.TeamFan.html({ teams: NAMES, picked: ts, attr: 'data-v1-team', foot: ts.length ? '<div class="v1-p-done">' +
        (ts.length > 1 ? '<button type="button" class="tp-link" data-v1-clear="1">Clear teams</button>' : '<span></span>') +
        '<button type="button" class="tp-home-cta v1-p-done-b" data-v1-done="1">Done, see their matches<svg class="tp-home-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 3v10M4 9l4 4 4-4"/></svg></button></div>' : '' })) +
      (ts.length ? followHTML(ts) : '');
    window.TeamFan.after(pick);
    doneFoot(); setTimeout(doneFoot, 450);   // again once the plan bar, which shows with the first pick, has risen
    var q = $('v1-p-quiet'); if (q) q.hidden = !!ts.length;   // "No team?" only means something before a team is picked
    if (!animate || still) return;   // a pick made in the sheet lands behind it, held still (no slide to throw the hold off)
    // A pick made here: the grid holds still and only what is new (the team's matches) comes in. From elsewhere: the whole section
    if (moment) { var f = $('v1-p-follow'); if (f) fade(f, { y: 12, ms: 420 }); }
    else fade(pick, { y: 12, ms: 420 });
  }
  var still = false, moment = null, scroller = phone.querySelector('.cn-body');
  // The scrolling box: the phone's body, or the window where the body doesn't scroll (desktop)
  function box() { return scroller && getComputedStyle(scroller).overflowY !== 'visible' ? scroller : null; }
  function scrollByY(d, smooth) {
    var y = box(), b = smooth && !reduce.matches ? 'smooth' : 'auto';
    if (y) y.scrollTo({ top: y.scrollTop + d, behavior: b }); else window.scrollTo({ top: window.scrollY + d, behavior: b });
  }
  function viewTop() { var y = box(); return y ? y.getBoundingClientRect().top : 0; }
  // The Done row pins above the plan bar (check 6: it carries the bar's faint top rule)
  function doneFoot() {
    // what the plan bar covers of the scrolling box's foot (the bar's sheet sits below it, out of view)
    var y = box(), bar = $('tp-tl-toggle'), h = 0, foot = y ? y.getBoundingClientRect().bottom : window.innerHeight;
    if (bar && bar.offsetHeight) h = Math.max(0, Math.round(foot - bar.getBoundingClientRect().top));
    // sticky measures from inside the box's bottom padding, so that comes off
    if (y) h -= parseFloat(getComputedStyle(y).paddingBottom) || 0;
    pick.style.setProperty('--v1-done-b', h + 'px');
  }
  window.addEventListener('resize', doneFoot);
  function onScroll() { if (pick.querySelector('.v1-p-done')) doneFoot(); }
  if (scroller) scroller.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  // The counts tick up from 0 (about 0.6 seconds); reduced motion shows them at once
  function tick() {
    var els = [].slice.call(pick.querySelectorAll('.v1-p-n')); if (reduce.matches || !els.length) return;
    var t0 = performance.now(), D = 640;
    (function step(now) {
      var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      els.forEach(function (el) { el.textContent = Math.round(e * +el.dataset.n); });
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  /* Done: the grid folds away above, the hand and counts take the Done row's place (the page holds still while the grid goes),
     then the page glides so the title sits under the nav with the matches below it, while the counts tick up */
  function done() {
    var row = pick.querySelector('.v1-p-done'), at = row ? row.getBoundingClientRect().top : null;
    folded = true; renderTeam(false);
    var hand = pick.querySelector('.v1-p-follow'); if (!hand) return;
    if (at != null) scrollByY(hand.getBoundingClientRect().top - at, false);
    fade(hand.querySelector('.v1-p-hand'), { y: 8, ms: 320 });
    pick.querySelectorAll('.v1-p-n').forEach(function (el) { if (!reduce.matches) el.textContent = '0'; });
    var nav = phone.querySelector('.tp-cap-wrap'), gap = (nav ? nav.offsetHeight : 0) + 24;
    teamTitle.focus({ preventScroll: true });
    requestAnimationFrame(function () {
      tick();
      scrollByY(teamTitle.getBoundingClientRect().top - viewTop() - gap, true);
    });
  }
  // Change teams: the grid opens again under the title, where the person is; focus goes to the first team picked
  function change() {
    folded = false; renderTeam(false);
    var g = pick.querySelector('.tf'); fade(g, { y: 8, ms: 320 });
    var first = pick.querySelector('.tf-card.is-on'); if (first) first.focus({ preventScroll: true });
  }
  pick.addEventListener('click', function (e) {
    var t = e.target.closest('[data-v1-team]');
    if (t) {
      var n = t.getAttribute('data-v1-team'), adding = teams().indexOf(n) < 0, at = (t.parentElement || t).getBoundingClientRect().top;   // the card's place: a picked card lifts out of it
      moment = adding;
      toggle(n);                        // the picker's state event redraws every section
      moment = null;
      var tile = pick.querySelector('[data-v1-team="' + n + '"]'); if (tile) tile.focus({ preventScroll: true });   // the grid was redrawn
      // The page holds still (check 8): the intro line above the grid goes with the first pick and comes back with the last
      if (tile) { var d = (tile.parentElement || tile).getBoundingClientRect().top - at; if (Math.abs(d) > .5) scrollByY(d, false); }
      if (!adding && !teams().length) clearToast();
      return;
    }
    if (e.target.closest('[data-v1-done]')) { done(); return; }
    if (e.target.closest('[data-v1-change]')) { change(); return; }
    if (e.target.closest('[data-v1-clear]')) { clearTeams(); focusTitle(); clearToast(); return; }
    if (e.target.closest('[data-v1-plan]')) return;   // concepts-home.js takes it to the planner
    var fq = e.target.closest('[data-v1-p-faq]');
    if (fq) { e.preventDefault(); openFaq('fan'); }
  });
  function focusTitle() { teamTitle.focus({ preventScroll: true }); }
  // Clearing the teams: the page stays put and the change lands below, so one toast says so, with a link there (check 11)
  function clearToast() { if (tp.toast) tp.toast('The page now shows every team.', { label: 'See the matches', fn: function () { if (tp.goTo) tp.goTo($('ex-wm') || $('v1-wm')); } }); }
  /* Pick another team's sheet (3 Dec 2026, asked for): v1-third-half.js draws the sheet (its "team" level) with this grid. A tap
     adds a team or takes it off, as on the page; the sheet stays open, with a Save bar naming the latest change (check 10).
     Behind it the page is held, so Pick another team stays where it was */
  window.exHomeTeam = { grid: function () { return gridHTML(teams()); } };
  phone.addEventListener('click', function (e) {
    var t = e.target.closest('.tp-pm-pickteam [data-v1-team]'); if (!t) return;
    var n = t.getAttribute('data-v1-team'), adding = teams().indexOf(n) < 0, btn = pick.querySelector('[data-open="team"]'), at = btn ? btn.getBoundingClientRect().top : null;
    still = true; toggle(n); still = false;
    var g = t.closest('.v1-p-grps'); if (g) { g.outerHTML = gridHTML(teams()); var nt = document.querySelector('.tp-pm-pickteam [data-v1-team="' + n + '"]'); if (nt) nt.focus({ preventScroll: true }); }
    var nb = pick.querySelector('[data-open="team"]');
    if (nb && at != null && scroller) {
      var d = nb.getBoundingClientRect().top - at;
      if (Math.abs(d) > .5) { if (getComputedStyle(scroller).overflowY === 'visible') window.scrollBy(0, d); else scroller.scrollTop += d; }
    }
    var line = n + (adding ? ' added.' : ' taken off.');
    if (tp.sheetSaid) tp.sheetSaid(line); else tp.say(line);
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

  /* ---------- 6. Make more of match day: the venue precincts, a row of cards that scrolls sideways (9 Dec 2026) ----------
     It was a stack of boxed cards, each with the stadium, dates, a line, three highlights and a link, which was too much
     (9 Dec 2026, asked for). Each card is now a picture of the stadium, the precinct's name, where it is, one line on what is
     beside it, and two links: the stadium (its details sheet, the same one a stadium pin on the map opens, check 10) and the
     place (its page on sydney.com or visitnsw.com, in a new tab). The row runs to the screen's edge like Go beyond the match.
     With a team that plays in NSW, its precincts come first, tagged; the others follow in the same row (the collapsed Other
     match precincts went with the stack). pic: the stadium pictures in assets/images, the same as the stadium sheet's */
  var VEN = [
    { v: 'Sydney Football Stadium', name: 'Moore Park', city: 'Sydney', pic: 'home-stadium-moore-park', line: 'The cricket ground, Centennial Parklands and the Entertainment Quarter are next door.', link: ['https://www.sydney.com/destinations/sydney/sydney-east/moore-park', 'sydney.com'] },
    { v: 'Stadium Australia', name: 'Sydney Olympic Park', city: 'Sydney', pic: 'home-stadium-olympic-park', line: 'Pools, a surf park and 35 km of paths around the Olympic precinct.', link: ['https://www.sydney.com/destinations/sydney/sydney-west/sydney-olympic-park', 'sydney.com'] },
    { v: 'Newcastle Stadium', name: 'Newcastle', city: 'Newcastle', pic: 'home-stadium-newcastle', line: 'At Broadmeadow, a short trip from the harbour, the ocean baths and the beaches.', link: ['https://www.visitnsw.com/destinations/north-coast/newcastle-area', 'visitnsw.com'] }
  ];
  var venuesEl = $('v1-p-venues-list'), venuesIntro = $('v1-p-venues-intro');
  venuesEl.setAttribute('aria-label', 'Match precincts');
  function venueHTML(x, ts) {
    var mine = FX.filter(function (f) { return !f.a && f.v === x.v && plays(f, ts); }), who = ts.filter(function (n) { return mine.some(function (f) { return sidesOf(f).indexOf(n) > -1; }); });
    // The team's precinct carries a tag with its match dates, not a border, so it doesn't read as a picked option (3 Dec 2026).
    // "[Team] play here" is a placeholder label
    return '<li class="v1-p-venue' + (mine.length ? ' is-yours' : '') + '" data-v1-ven="' + esc(x.v) + '">' +
      '<span class="v1-p-venue-pic provenance-gap"><img class="v1-p-venue-img" src="assets/images/' + x.pic + '.webp" alt="" width="1200" height="675" loading="lazy" decoding="async">' +
      (mine.length ? '<span class="v1-p-venue-tag">' + esc(names(who)) + ' play here</span>' : '') + '</span>' +
      '<h4 class="v1-p-venue-t">' + esc(x.name) + '</h4>' +
      '<p class="v1-p-venue-s">' + esc(VN(x.v)) + ', ' + esc(x.city) + (mine.length ? '<span class="v1-p-venue-y"> · ' + mine.map(function (f) { return esc(f.d); }).join(', ') + '</span>' : '') + '</p>' +
      '<p class="v1-p-venue-l provenance-gap">' + esc(x.line) + '</p>' +
      '<p class="v1-p-venue-links">' +
        (window.exMatchesSheet ? '<button type="button" class="tp-link" data-v1-stadium="' + esc(x.v) + '">' + esc(VN(x.v)) + '</button>' : '') +
        '<a class="tp-link tp-out" href="' + x.link[0] + '" target="_blank" rel="noopener">' + esc(x.name) + ' on ' + x.link[1] + '<span class="visually-hidden"> (opens in a new tab)</span></a></p></li>';
  }
  // The stadium link opens the stadium's details where the person is (check 8), and closing it brings focus back here
  venuesEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v1-stadium]'); if (!b || !window.exMatchesSheet) return;
    window.exMatchesSheet.open('venue:' + b.getAttribute('data-v1-stadium'), b);
  });
  /* The row runs to the edge of the screen on a phone, and of the window on desktop, past the page's margins, as Go beyond the
     match's does: the bleed is the gap between the scrolling page and this section, each side */
  (function () {
    var sec = $('v1-p-venues'), scroller = sec && sec.closest('.tp-body');
    function bleed() { if (!scroller || !sec.offsetParent) return; var g = Math.max(0, Math.round((scroller.clientWidth - sec.clientWidth) / 2 * 100) / 100); sec.style.setProperty('--v1-p-bleed', g + 'px'); }
    if (window.ResizeObserver && scroller) { var ro = new ResizeObserver(bleed); ro.observe(scroller); ro.observe(sec); }
    bleed();
  })();
  function renderVenues(animate) {
    var ts = teams(), first = {};
    FX.forEach(function (f, i) { if (!f.a && plays(f, ts) && first[f.v] == null) first[f.v] = i; });
    var order = VEN.slice().sort(function (a, b) {
      var ia = first[a.v] == null ? 1e6 : first[a.v], ib = first[b.v] == null ? 1e6 : first[b.v];
      return ia - ib || VEN.indexOf(a) - VEN.indexOf(b);
    });
    var before = {}, was = [].map.call(venuesEl.children, function (li) { before[li.getAttribute('data-v1-ven')] = li.getBoundingClientRect(); return li.getAttribute('data-v1-ven'); }).join('|');
    venuesEl.innerHTML = order.map(function (x) { return venueHTML(x, ts); }).join('');
    var here = ts.filter(function (n) { return nswOf(n).length; });
    venuesIntro.textContent = here.length ? 'Where ' + names(here) + ' play comes first. Each precinct has more to do than the game.' : 'Three precincts host the matches. Each has more to do than the game.';
    // A new order starts the row at its first card, so the team's precinct is the one showing
    var moved = was && was !== order.map(function (x) { return x.v; }).join('|');
    if (moved && venuesEl.scrollLeft) venuesEl.scrollTo({ left: 0, behavior: animate && !reduce.matches ? 'smooth' : 'auto' });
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
  function nextLine(ts) {
    if (!ts.length) return '';
    var n = FX.filter(function (f) { return !f.a && plays(f, ts); })[0];
    if (n) return 'Next NSW match: ' + n.d + ', ' + n.t + ', ' + VN(n.v) + ' (' + kick(n) + ')';
    return names(ts) + ' play interstate. Watch with other fans in NSW.';
  }
  function renderShare() {
    if (!cardEl) return;
    var ts = teams(), l = last(), rows = [];
    if (ts.length) rows.push('<p class="v1-p-sc-t"><span aria-hidden="true">' + ts.map(flag).join(' ') + '</span> Following ' + esc(names(ts)) + '</p>', '<p class="v1-p-sc-r">' + esc(nextLine(ts)) + '</p>');
    else rows.push('<p class="v1-p-sc-t">Rugby World Cup 2027 in NSW</p>', '<p class="v1-p-sc-r">' + plural(NSW.length, 'match', 'matches') + ' in Sydney and Newcastle.</p>');
    if (l) rows.push('<p class="v1-p-sc-r">Last place Drop goal landed on: ' + esc(l.name) + '</p>');
    cardEl.innerHTML = rows.join('');
  }
  function shareUrl() {
    var u = new URL(location.href); u.hash = ''; ['team', 'view', 'reset', 'a'].forEach(function (k) { u.searchParams.delete(k); });
    var ts = teams(); if (ts.length) u.searchParams.set('team', ts.join(','));
    return u.toString().replace(/=(?=&|$)/g, '');
  }
  function shareText() {
    var ts = teams(), l = last(), bits = [ts.length ? 'I’m following ' + names(ts) + ' at Rugby World Cup 2027 in NSW.' : 'Rugby World Cup 2027 in NSW.'];
    if (ts.length) bits.push(nextLine(ts) + '.');
    if (l) bits.push('My last Drop goal landed on ' + l.name + '.');
    return bits.join(' ');
  }
  window.v1P = { shareUrl: shareUrl, shareText: shareText, team: current, teams: teams, addTeam: addTeam };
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
  var demoTeam;   // the first team picked, which Drop goal's kicker wears
  function renderAll(animate) {
    var cur = current(), was = shown, changed = was !== key(), firstWas = demoTeam;
    shown = key(); demoTeam = cur;
    renderTeam(animate && changed);
    renderVenues(animate && changed);
    renderShare();
    // Drop goal's how-to-play picture wears the team now picked (Australia, the host, before anyone has)
    if (cur !== firstWas) demoFor(cur || 'Australia');
    if (animate && changed) { fade($('v1-p-quiet'), { y: 4, ms: 300 }); }
    if (window.v1Notes) window.v1Notes();
  }
  phone.addEventListener('tp:state', function () { if (key() !== shown) renderAll(true); else renderShare(); });

  /* A shared link with ?team=France lands already personalised (a saved pick too: the picker restored it before this ran) */
  (function () {
    var m = /[?&]team=([^&#]+)/.exec(location.search);
    if (m) {
      // Every team in the link (team=France,Wales) is added to the ones followed
      decodeURIComponent(m[1].replace(/\+/g, ' ')).split(',').forEach(function (n) {
        var hit = NAMES.filter(function (x) { return x.toLowerCase() === n.trim().toLowerCase(); })[0];
        if (hit) addTeam(hit);
      });
    }
  })();
  renderAll(false);
})();
