/* Version 2, Phase 1 (29 Nov 2026): one scrolling page that rewrites itself around the team the person picks.
   Order: hero, Read before you go, Pick a team, the map and match list, Drop goal, Go beyond the match, FAQs, Share, updates.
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


  /* ---------- Hero: the match count ---------- */
  (function () {
    var el = $('v2-p1-nsw'); if (!el) return;
    var cities = {}; NSW.forEach(function (f) { cities[cityOf(f)] = (cities[cityOf(f)] || 0) + 1; });
    el.textContent = plural(NSW.length, 'match', 'matches') + ' in NSW, in Sydney and Newcastle';
  })();

  /* ---------- 3. Pick a team ---------- */
  var pick = $('v2-p1-pick'), teamTitle = $('v2-p1-team-title'), teamIntro = $('v2-p1-team-intro');
  var shown = undefined;   // shown: the team the sections were last drawn for (null: none)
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
    h += '<div class="v2-p1-card-top">' + (src ? '<img class="v2-p1-card-fl" id="v2-p1-card-fl" src="' + src + '" alt="" width="48" height="32">' : '<span></span>') + '</div>';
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
  /* ---------- The pick moment (30 Nov 2026; 1 Dec 2026) ----------
     A tap on a team on the page: the grid stays, the team is marked, their card comes in under it, and the page glides down to the
     map and match list, now showing that team; focus goes to its heading, so a keyboard user is where the change is. The change is
     then in view, so there is no toast (CLAUDE.md check 11). Reduced motion: the page jumps there. A pick made anywhere else (a
     shared link, a saved pick) has none of this: the page just arrives personalised. Asked for by the user on 1 Dec 2026. */
  var moment = null;                   // set while a pick made here is being drawn
  var body = document.querySelector('#tp-phone .cn-body');   // the page's scroller (the For France marks watch it)
  function toMap() { var sec = $('v2-wm'); if (sec && tp.goTo) tp.goTo(sec); }
  // Follow no team: the page stays put and the change lands below, so one toast says so, with a link there (check 11)
  function clearToast() { if (tp.toast) tp.toast('The page now shows every team.', { label: 'See the matches', fn: function () { if (tp.goTo) tp.goTo($('v2-wm')); } }); }
  pick.addEventListener('click', function (e) {
    var t = e.target.closest('[data-v2-team]');
    if (t) {
      var n = t.getAttribute('data-v2-team'), was = current();
      if (n === was) { toMap(); return; }   // their team already: take them to it again
      moment = true;
      setTeam(n);                       // the picker's state event redraws every section (a switch redraws twice: no team, then the new one)
      moment = null;
      if (current() === n) { if (tp.toastHide) tp.toastHide(true); toMap(); }   // an earlier toast (Follow no team's) no longer says what is true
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
