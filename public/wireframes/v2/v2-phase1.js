/* Version 2, Phase 1 (29 Nov 2026): one scrolling page that rewrites itself around the team the person picks.
   Order: hero, Some Post-Match Highlights, Pick a team, the map and match list, Drop goal, Go beyond the match, FAQs, Share, updates.
   This file draws and runs Pick a team, the regions and the Share card. The map and the match list are the where-the-matches
   component (v2-where-the-matches.js, 1 Dec 2026); Make more of match day was removed on 1 Dec 2026. The team itself is the picker's own (window.v2Picker.state.picked, one team here), so Drop goal and Your plan read
   the same pick. No screens and no steps: picking rewrites the sections where they stand, and the page does not move.
   - No team: every section still works and shows everything (all 17 NSW matches, every region).
   - A saved pick, or a shared link with ?team=France, lands already personalised.
   - Picking or changing a team animates the change; with reduced motion it switches at once.
   Data: the NSW matches are the fixtures (concepts-fixtures.js, read only); kick-off times are shown as Sydney time and are
   sample until checked against the official schedule. Region lines that are not confirmed are marked sample. */
(function () {
  'use strict';
  // One name per venue (3 Dec 2026): the name shown is cnVenueName in concepts-fixtures.js; the fixture's own name stays the key.
  function VN(v) { return window.cnVenue ? window.cnVenue(v) : v; }
  var tp = window.v2Picker, phone = document.getElementById('tp-phone');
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


  /* ---------- 3. Pick a team ---------- */
  var pick = $('v2-p1-pick'), teamTitle = $('v2-p1-team-title'), teamIntro = $('v2-p1-team-intro');
  var shown = undefined;   // shown: the team the sections were last drawn for (null: none)
  function plainRow(f) {
    var teams = isPool(f) ? f.t : 'Teams to be decided';
    var where = f.a ? VN(f.v) + ', ' + f.a : VN(f.v) + ', ' + cityOf(f);
    return '<li class="v2-p1-pm"><span class="v2-p1-pm-d">' + esc(f.d) + '</span> <span class="v2-p1-pm-t">' + esc(teams) + '</span> <span class="v2-p1-pm-w">' + esc(where) + ', ' + esc(kick(f)) + '</span></li>';
  }
  /* The teams in two groups, Playing in NSW then Playing elsewhere, each a list named by its heading (11 Dec 2026, gestalt
     review: an NSW tag on 15 of 24 teams marked the majority, so where a team sits now says it) */
  function gridHTML(cur) {
    function list(ns, lab, id) {
      return '<p class="v2-p1-grp" id="' + id + '">' + lab + '</p><ul class="v2-p1-grid" aria-labelledby="' + id + '">' + ns.map(function (n) {
        var on = n === cur;
        return '<li><button type="button" class="v2-p1-t' + (on ? ' is-on' : '') + '" data-v2-team="' + esc(n) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="v2-p1-t-f" aria-hidden="true">' + flag(n) + '</span>' +
          '<span class="v2-p1-t-n">' + esc(n) + '</span></button></li>';
      }).join('') + '</ul>';
    }
    return '<div class="v2-p1-grps">' + list(NAMES.filter(function (n) { return tp.teams[n].nsw > 0; }), 'Playing in NSW', 'v2-p1-ga') +
      list(NAMES.filter(function (n) { return !(tp.teams[n].nsw > 0); }), 'Playing elsewhere', 'v2-p1-gb') + '</div>';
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
    h += '<div class="v2-p1-card-top">' + (src ? '<img class="v2-p1-card-fl" id="v2-p1-card-fl" src="' + src + '" alt="" width="48" height="32">' : '<span></span>') + '</div>';
    if (nx) {
      var c = countdown(nx);
      h += '<p class="v2-p1-card-k">' + (nx.a ? 'Next match' : 'Next in NSW') + '</p>' +
        '<p class="v2-p1-card-n"><span class="v2-p1-card-big">' + c.big + '</span> ' + c.rest + '</p>' +
        '<p class="v2-p1-card-w">' + esc(nx.d) + ', ' + esc(kick(nx)) + '<br>' + esc(VN(nx.v)) + ', ' + esc(cityOf(nx)) + '</p>';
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
      // Where to watch in NSW (the fan festivals FAQ) waits for fan zone data (window.v2Fans, 3 Dec 2026)
      h += window.v2Fans === false ? '<p class="v2-p1-inter"><strong>' + esc(n) + ' play interstate.</strong></p>' :
        '<p class="v2-p1-inter"><strong>' + esc(n) + ' play interstate.</strong> Watch with other fans in NSW.</p>' +
        '<p class="v2-p1-faqlink"><a class="tp-link" href="#tp-home-faq-title" data-v2-p1-faq="fan">See the fan festivals FAQ</a></p>';
    }
    h += '</div><div class="v2-p1-follow-b"><h3 class="v2-p1-h3">' + esc(n) + '’s matches</h3><ol class="v2-p1-pms">' + all.map(tagged).join('') + '</ol></div>';
    return h + '</div>';
  }
  /* 1 Dec 2026: the grid stays once a team is picked, with that team marked; their card follows under it, after a line to follow
     no team. A tap on another team switches straight away, so there is no Change */
  function renderTeam(animate) {
    var cur = current();
    teamTitle.textContent = cur ? 'You’re following ' + cur : 'Pick a team';
    teamIntro.hidden = !!cur;
    pick.innerHTML = gridHTML(cur) + (cur ? '<p class="v2-p1-changing"><button type="button" class="tp-link" data-v2-clear="1">Follow no team</button></p>' + followHTML(cur) : '');
    var q = $('v2-p1-quiet'); if (q) q.hidden = !!cur;   // "No team?" only means something before a team is picked
    if (!animate) return;
    // A pick made here: the grid holds still and only what is new (the card and its matches) comes in. From elsewhere: the whole section
    if (moment) { var f = pick.querySelector('.v2-p1-follow'); if (f) fade(f, { y: 12, ms: 420 }); }
    else fade(pick, { y: 12, ms: 420 });
  }
  /* ---------- The pick moment (30 Nov 2026; 1 Dec 2026; 3 Dec 2026) ----------
     A tap on a team on the page: the grid stays, the team is marked, their card comes in under it, and the page glides down to
     that card, with the team's next match and their matches under it, and the map and match list (now showing that team) just
     below. Focus stays on the tapped team. Until 3 Dec it glided on to the map, past the card and, for a team with no NSW match,
     past the one line written for them (critique, 3 Dec). The change is then in view, so there is no toast (CLAUDE.md check 11).
     Reduced motion: the page jumps there. A pick made anywhere else (a shared link, a saved pick) has none of this: the page just
     arrives personalised. Asked for by the user on 1 Dec 2026. */
  var moment = null;                   // set while a pick made here is being drawn
  var body = document.querySelector('#tp-phone .cn-body');   // the page's scroller (the For France marks watch it)
  // The same scroll as the picker's goTo (under the section nav, 24px clear), without moving focus: the card has no heading
  function toCard() {
    var card = $('v2-p1-card'); if (!card || !body) return;
    var clear = pick.querySelector('[data-v2-clear]'); if (clear && clear.getBoundingClientRect().top < card.getBoundingClientRect().top) card = clear;   // Follow no team, just above the card, stays in view (under the section links since 3 Dec 2026)
    var nav = document.querySelector('#tp-phone .tp-cap-wrap'), top = nav ? nav.offsetHeight + 24 : 16;
    if (window.v2SectionLinks) top = Math.max(top, window.v2SectionLinks.inset());   // clear of the section links (3 Dec 2026)
    body.scrollTo({ top: body.scrollTop + card.getBoundingClientRect().top - body.getBoundingClientRect().top - top, behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  // Follow no team: the page stays put and the change lands below, so one toast says so, with a link there (check 11)
  function clearToast() { if (tp.toast) tp.toast('The page now shows every team.', { label: 'See the matches', fn: function () { if (tp.goTo) tp.goTo($('v2-wm')); } }); }
  pick.addEventListener('click', function (e) {
    var t = e.target.closest('[data-v2-team]');
    if (t) {
      var n = t.getAttribute('data-v2-team'), was = current();
      // Their team again unselects it, as Follow no team does (3 Dec 2026, asked for after testing: a tester tapped Scotland
      // again to unselect it and nothing happened); focus goes back to that team's tile
      if (n === was) { setTeam(null); if (current() === null && shown === null) renderAll(true); var again = pick.querySelector('[data-v2-team="' + n + '"]'); if (again) again.focus({ preventScroll: true }); clearToast(); return; }
      moment = true;
      setTeam(n);                       // the picker's state event redraws every section (a switch redraws twice: no team, then the new one)
      moment = null;
      if (current() === n) { if (tp.toastHide) tp.toastHide(true); var tile = pick.querySelector('[data-v2-team="' + n + '"]'); if (tile) tile.focus({ preventScroll: true }); toCard(); }   // the grid was redrawn: focus goes to the new tile   // an earlier toast (Follow no team's) no longer says what is true
      return;
    }
    if (e.target.closest('[data-v2-clear]')) {
      setTeam(null);
      if (current() === null && shown === null) renderAll(true);
      focusTitle(); clearToast(); return;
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

  /* ---------- 4. The map and the match list: the where-the-matches component (v2-where-the-matches.js, a copy of
     masters/where-the-matches; 1 Dec 2026). It draws into #v2-wm and redraws itself when the team changes ---------- */

  /* ---------- 9. Share: the team, their next NSW match and the last place Drop goal landed on ---------- */
  var cardEl = $('v2-p1-sc-sum');   // the panel's summary; the button and the device note sit beside it in the HTML (3 Dec 2026)
  function last() { try { var r = JSON.parse(localStorage.getItem('dg-last') || 'null'); return r && r.name ? r : null; } catch (e) { return null; } }
  function nextLine(cur) {
    if (!cur) return '';
    var n = nswOf(cur).filter(function (f) { return daysTo(f) >= 0; })[0];
    if (n) { var d = daysTo(n); return 'Next NSW match: ' + n.d + (d > 1 ? ' (' + d + ' days to go)' : d === 1 ? ' (tomorrow)' : ' (today)') + ', ' + n.t + ', ' + n.v + ', ' + kick(n); }
    return cur + ' play interstate.' + (window.v2Fans === false ? '' : ' Watch with other fans in NSW.');
  }
  /* Take your plan with you (30 Nov 2026): what the plan holds, in one card. The team's matches, what is saved, and the next
     match. Phase 1's plan has no days and no place to stay, so the card has neither. */
  function renderShare() {
    if (!cardEl) return;
    var cur = current(), n = window.v2Saved ? window.v2Saved.added() : 0, bits = [];   // the matches are counted once, from the team
    if (cur) bits.push(plural(matchesOf(cur).length, 'match', 'matches'));
    if (n) bits.push(plural(n, 'thing', 'things') + ' saved');
    var nx = cur ? nextOf(cur) : null;
    var src = cur ? flagSrc(cur) : '';   // whose plan it is: the team's flag beside the count (3 Dec 2026, asked for)
    cardEl.classList.toggle('is-empty', !bits.length);
    cardEl.innerHTML = '<p class="v2-p1-sc-t">Your plan</p>' +
      '<p class="v2-p1-sc-r">' + (src ? '<img class="v2-p1-sc-fl" src="' + src + '" alt="' + esc(cur) + '" width="24" height="16">' : '') +
      (bits.length ? esc(bits.join(', ')) : 'Nothing in it yet. Pick a team and their matches come in, or add articles, ideas and places from this page.') + '</p>' +
      (nx ? '<p class="v2-p1-sc-n">Next: ' + esc(nx.t) + ', ' + esc(nx.d) + (nx.k ? ', ' + esc(nx.k) : '') + ', ' + esc(VN(nx.v)) + '</p>' : '');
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
    /* No src yet: the play section sets it, with the picked team, once the page has loaded. Reading an empty src as a URL gave this
       page's own address, so the demo started loading a second copy of the whole page, cut off a moment later (2 Dec 2026) */
    var s = demo.getAttribute('src');
    if (s) { var m = /[?&]team=([^&#]*)/.exec(s); if (!m || decodeURIComponent(m[1]) !== demoWant) demo.src = s.replace(/([?&]team=)[^&#]*/, '$1' + encodeURIComponent(demoWant)); }
    demoWant = null;
  }
  (function () {
    var layer = $('v2-play'); if (!layer || !window.MutationObserver) return;
    new MutationObserver(function () { if (layer.hidden && demoWant) demoFor(demoWant); }).observe(layer, { attributes: true, attributeFilter: ['hidden'] });
  })();

  /* ---------- "For France": the sections that change with the team say so in their heading (30 Nov 2026) ----------
     A small tag in the colourway with the flag, at the end of the heading (never above it). Only sections that really change:
     the map and match list when the team plays in NSW, Drop goal (its kit and where a kick lands) and Share.
     After a pick on the page, each tag stamps in once, the first time it comes into view. */
  var MARKS = [['v2-wm-title', true], ['tp-home-kick-title', false]];   // Take your plan with you has none (30 Nov)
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
    renderTeam(animate && changed);
    renderShare();
    // Drop goal's how-to-play picture wears the team now picked (Australia, the host, before anyone has)
    if (changed) demoFor(cur || 'Australia');
    renderMarks(cur, animate && changed);
    if (window.v2Notes) window.v2Notes();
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
