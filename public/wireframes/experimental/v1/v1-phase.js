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


  /* ---------- Hero: the match count ---------- */
  (function () {
    var el = $('v1-p-nsw'); if (!el) return;
    var cities = {}; NSW.forEach(function (f) { cities[cityOf(f)] = (cities[cityOf(f)] || 0) + 1; });
    el.textContent = plural(NSW.length, 'match', 'matches') + ' in NSW, in Sydney and Newcastle';
  })();

  /* ---------- 3. Pick a team ---------- */
  var pick = $('v1-p-pick'), teamTitle = $('v1-p-team-title'), teamIntro = $('v1-p-team-intro');
  var changing = false, shown = undefined;   // shown: the team the sections were last drawn for (null: none)
  function plainRow(f) {
    var teams = isPool(f) ? f.t : 'Teams to be decided';
    var where = f.a ? f.v + ', ' + f.a : f.v + ', ' + cityOf(f);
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
    h += '<div class="v1-p-follow"><p class="v1-p-who"><span class="v1-p-who-f" aria-hidden="true">' + flag(n) + '</span><span class="v1-p-who-n">' + esc(n) + '</span>' +
      '<button type="button" class="tp-link v1-p-change" id="v1-p-change" aria-describedby="v1-p-team-title">Change</button></p>';
    if (nsw.length) {
      h += '<h4 class="v1-p-h3">In NSW</h4><ol class="v1-p-pms">' + nsw.map(plainRow).join('') + '</ol>';
      if (inter.length) h += '<h4 class="v1-p-h3">Interstate</h4><ol class="v1-p-pms">' + inter.map(plainRow).join('') + '</ol>';
    } else {
      h += '<p class="v1-p-inter"><strong>' + esc(n) + ' play interstate.</strong> Watch with other fans in NSW.</p>' +
        '<ol class="v1-p-pms">' + inter.map(plainRow).join('') + '</ol>' +
        '<p class="v1-p-faqlink"><a class="tp-link" href="#tp-home-faq-title" data-v1-p-faq="fan">See the fan festivals FAQ</a></p>';
    }
    // The planner is kept (Phase 2): a followed team leads into its questions, which the label says
    h += '<p class="v1-p-plan"><button type="button" class="tp-home-cta" data-v1-plan="1">Plan around your matches<svg class="tp-home-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button></p>';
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
      var extra = cur ? '<p class="v1-p-changing"><button type="button" class="tp-link" data-v1-keep="1">Keep following ' + esc(cur) + '</button><span aria-hidden="true"> · </span><button type="button" class="tp-link" data-v1-clear="1">Follow no team</button></p>' : '';
      pick.innerHTML = gridHTML(cur) + extra;
    }
    if (animate) fade(pick, { y: 12, ms: 420 });
  }
  pick.addEventListener('click', function (e) {
    var t = e.target.closest('[data-v1-team]');
    if (t) {
      var n = t.getAttribute('data-v1-team'), was = current();
      changing = false;
      if (n === was) { renderTeam(true); focusTitle(); return; }
      setTeam(n);                       // the picker's state event redraws every section
      return;
    }
    if (e.target.closest('#v1-p-change')) { changing = true; renderTeam(true); var on = pick.querySelector('.v1-p-t.is-on') || pick.querySelector('.v1-p-t'); if (on) on.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-v1-keep]')) { changing = false; renderTeam(true); var ch = $('v1-p-change'); if (ch) ch.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-v1-clear]')) { changing = false; setTeam(null); if (current() === null && shown === null) renderAll(true); return; }
    if (e.target.closest('[data-v1-plan]')) return;   // concepts-home.js takes it to the planner
    var fq = e.target.closest('[data-v1-p-faq]');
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

  /* ---------- 4. The map and the match list: the where-the-matches component (ex-where-the-matches.js, a copy of
     masters/where-the-matches; 1 Dec 2026). It draws into #ex-wm and redraws itself when the team changes ---------- */

  /* ---------- 6. Make more of match day: the venue precincts ---------- */
  var VEN = [
    { v: 'Sydney Football Stadium', name: 'Moore Park', city: 'Sydney', line: 'The Sydney Football Stadium, with the cricket ground, the parklands and the Entertainment Quarter beside it.', link: null },
    { v: 'Stadium Australia', name: 'Sydney Olympic Park', city: 'Sydney', line: 'Stadium Australia and the Olympic precinct: pools, a surf park and 35 km of paths.', link: ['https://www.sydney.com/destinations/sydney/sydney-west/sydney-olympic-park', 'sydney.com'] },
    { v: 'Newcastle Stadium', name: 'Newcastle', city: 'Newcastle', line: 'Newcastle Stadium at Broadmeadow, a short trip from the harbour, the baths and the beaches.', link: ['https://www.visitnsw.com/destinations/north-coast/newcastle-area', 'visitnsw.com'] }
  ];
  var venuesEl = $('v1-p-venues-list'), venuesIntro = $('v1-p-venues-intro');
  function venueHTML(x, cur) {
    var mine = cur ? nswOf(cur).filter(function (f) { return f.v === x.v; }) : [], hl = (HL[x.v] || []).slice(0, 3);
    return '<li class="v1-p-venue' + (mine.length ? ' is-yours' : '') + '" data-v1-ven="' + esc(x.v) + '">' +
      '<h4 class="v1-p-venue-t">' + esc(x.name) + '</h4><p class="v1-p-venue-s">' + esc(x.v) + ', ' + esc(x.city) + '</p>' +
      (mine.length ? '<p class="v1-p-venue-y"><strong>' + esc(cur) + ' play here:</strong> ' + mine.map(function (f) { return esc(f.d); }).join(', ') + '</p>' : '') +
      '<p class="v1-p-venue-l">' + esc(x.line) + '</p>' +
      (hl.length ? '<ul class="v1-p-venue-h">' + hl.map(function (h) { return '<li>' + esc(h.title) + '</li>'; }).join('') + '</ul>' : '') +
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
    venuesEl.innerHTML = order.map(function (x) { return venueHTML(x, cur); }).join('');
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
    var el = $('v1-p-regions'); if (!el) return;
    el.innerHTML = REGIONS.map(function (r) {
      var d = DEST.filter(function (x) { return x.id === r.dest; })[0], t = TRIPS.filter(function (x) { return x.id === r.trip; })[0];
      var line = r.line || (d ? firstSentence(d.summary) : t ? t.summary : '');
      return '<li class="v1-p-region"><h4 class="v1-p-region-t">' + esc(r.n) + '</h4><p class="v1-p-region-l' + (r.real ? '' : ' provenance-gap') + '">' + esc(line) + '</p>' +
        '<a class="tp-link tp-out" href="' + r.url + '" target="_blank" rel="noopener">' + (r.real ? esc(r.n) : esc(r.n) + ' on ' + r.host) + '<span class="visually-hidden"> (opens in a new tab)</span></a></li>';
    }).join('');
  })();

  /* ---------- 9. Share: the team, their next NSW match and the last place Drop goal landed on ---------- */
  var cardEl = $('v1-p-sharecard');
  function last() { try { var r = JSON.parse(localStorage.getItem('dg-last') || 'null'); return r && r.name ? r : null; } catch (e) { return null; } }
  function nextLine(cur) {
    if (!cur) return '';
    var n = nswOf(cur)[0];
    if (n) return 'Next NSW match: ' + n.d + ', ' + n.t + ', ' + n.v + ' (' + kick(n) + ')';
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
    try { var du = new URL(demo.src, location.href); if (du.searchParams.get('team') !== demoWant) { du.searchParams.set('team', demoWant); demo.src = du.toString(); } } catch (e) {}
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
    if (changed && !cur) changing = false;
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
