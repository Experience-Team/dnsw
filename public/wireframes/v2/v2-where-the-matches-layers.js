/* COPY of masters/where-the-matches/where-the-matches-layers.js for Phase 1 (v2-), made 2026-12-18 by npm run component:copy. Don't edit: change the master and copy again. master:3511a0f63b65 copy:946147e63f8d */
/* Where the matches are, add-on: the map's layers and a pin's details sheet (a stadium's too, since 3 Dec 2026) (1 Dec 2026, from Phase 1's v2/v2-phase1.js of
   30 Nov 2026). Phase 1 had it alone from 1 Dec 2026; since 2 Dec 2026 every prototype
   has it, so the home page map is the same everywhere.
   One master, which no page loads: it is copied with the component (npm run component:copy; where-the-matches.js lists the
   tokens). Load the copy BEFORE the component's own script, which picks it up from window.v2MatchesAddons.
   Needs from the page, besides what the component needs: window.cnDestinations (the ideas), window.v2FanSpots and
   window.v2FanKinds (sample fan zones and pubs; the token SPOTG is the fan-spots component's global, v1 in Experimental),
   the idea-sheet component (window.v2IdeaSheet), and either a Your plan that reads
   data-v2-add buttons (idea:<id>, spot:<id>) and keeps what is added in the picker's state.added as v2idea:<id> and
   v2spot:<id> (Phase 1), or window.v2MapAdd, the page's own Add (Experimental, 3 Dec 2026; see hook() below). */
(function () {
  'use strict';
  var tp = window.v2Picker;
  if (!tp) return;
  var core = null, phone = null, mapEl = null;
  var DEST = window.cnDestinations || [], esc = tp.esc, state = tp.state, reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var VENUES = ['Sydney Football Stadium', 'Stadium Australia', 'Newcastle Stadium'];
  function current() { return core.current(); }
  function nswOf(n) { return core.nswOf(n); }
  function px(ll) { return core.px(ll); }

  /* ---------- The layers ----------
     Two switches over the map: Ideas, on from the start, and Fan zones and screenings. Ideas are the destination pages' places
     (concepts-destinations.js, with their points in concepts-geo.js); fan zones and pubs are sample (window.v2FanSpots). They show
     where the map is looking: the map frames the stadiums on show and, while Ideas is on, their cities' ideas (3 Dec 2026), and an idea or fan spot inside that view gets a small
     pin under the stadium pins. Its name sits beside it when there is room (the stadiums, the switches and other names come
     first), and a pin whose name has no room keeps its pin and its spoken name. A pin opens its details in a sheet (openSheet). */
  /* Fan zones, shortened from Fan zones and screenings (18 Dec 2026, Mopo), so the switches sit tidily on a phone. Shortlist (18 Dec
     2026): only where the page keeps a shortlist (the hook's pileList, Phase 2); its yellow bookmarks, shown once something is on it */
  var LAYERS = [['pile', 'Shortlist'], ['ideas', 'Ideas'], ['fans', 'Fan zones']], layer = { pile: true, ideas: true, fans: false };
  // FANS: false in Phase 1, which has no fan zone or pub data yet (3 Dec 2026, asked for), so the layer is left out there
  if (!(window.v2Fans === true)) LAYERS = LAYERS.filter(function (x) { return x[0] !== 'fans'; });
  function pileList() { var h = window.v2MapAdd; return h && h.pileList ? h.pileList() || [] : null; }
  if (!pileList()) LAYERS = LAYERS.filter(function (x) { return x[0] !== 'pile'; });
  var GEO = window.cnGeo, GEOI = (GEO && GEO.ideas) || {}, SPOTS = window.v2FanSpots || [], SKIND = window.v2FanKinds || {};
  var dotsEl = null, swEl = null;
  function dotItems() {
    var out = [], seen = {};
    /* The shortlist first, a bookmark each, whatever the other switches say: an idea or fan spot this map knows keeps its own sheet;
       anything else on the shortlist (the 3rd half's ideas) opens the page's own sheet for it (open, a data-open key) */
    if (layer.pile) (pileList() || []).forEach(function (q) {
      if (!q.ll) return;
      var d = q.k === 'idea' ? DEST.filter(function (x) { return x.id === q.ref; })[0] : null, s = q.k === 'spot' ? SPOTS.filter(function (x) { return x.id === q.ref; })[0] : null;
      var key = d ? 'idea:' + d.id : s ? 'spot:' + s.id : 'pile:' + q.id; seen[key] = 1;
      out.push({ key: key, kind: 'pile', label: q.label, ll: q.ll, d: d || undefined, s: s || undefined, open: d || s ? '' : q.open || '' });
    });
    // Fan spots first: there are fewer, and someone who switches them on wants to see them, so where they crowd an idea they win
    if (layer.fans) SPOTS.forEach(function (s) { if (!seen['spot:' + s.id]) out.push({ key: 'spot:' + s.id, kind: 'spot', label: s.name, ll: s.ll, s: s }); });
    if (layer.ideas) DEST.forEach(function (d) { var ll = GEOI[d.id]; if (ll && !seen['idea:' + d.id]) out.push({ key: 'idea:' + d.id, kind: 'idea', label: d.title, ll: ll, d: d }); });
    return out;
  }
  /* A page whose plan keeps things its own way (Experimental, 3 Dec 2026) sets window.v2MapAdd = { html(kind, id), has(kind, id) }:
     its own Add button for a pin's sheet, and whether a pin is in its plan. Without it, Add is a data-v2-add button the plan reads */
  function hook() { var h = window.v2MapAdd; return h && h.html && h.has ? h : null; }
  function addHtml(k, id) { var h = hook(); return h ? h.html(k, id) : '<button type="button" class="v2-add" data-v2-add="' + k + ':' + esc(id) + '"></button>'; }
  function addedKey(key) {
    var k = key.slice(0, key.indexOf(':')), ref = key.slice(key.indexOf(':') + 1), h = hook();
    if (h) return !!h.has(k, ref);
    var id = (k === 'idea' ? 'v2idea:' : 'v2spot:') + ref; return (state.added || []).some(function (x) { return x.id === id; });
  }
  function dotLabel(x) { if (x.kind === 'pile') return x.label + ', on your shortlist. Details'; return x.label + (x.kind === 'idea' ? ', idea' : ', ' + (SKIND[x.s.kind] || 'Fan zone').toLowerCase() + ', sample') + (addedKey(x.key) ? ', in your plan' : '') + '. Details'; }
  function drawDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = dotItems().map(function (x) {
      return '<button type="button" class="v2-wm-dot is-' + x.kind + (x.s && x.kind !== 'pile' ? (/pub|club/.test(x.s.kind) ? ' is-pub' : ' is-fz') : '') + (x.kind !== 'pile' && addedKey(x.key) ? ' is-added' : '') + '"' + (x.open ? ' data-open="' + esc(x.open) + '"' : '') + ' data-v2-wm-dot="' + esc(x.key) + '" aria-label="' + esc(dotLabel(x)) + '" aria-haspopup="dialog"><i aria-hidden="true"></i><b aria-hidden="true">' + (x.kind === 'idea' ? '<span class="v2-wm-dot-e">\uD83D\uDCA1</span>' : '') + esc(x.label) + '</b></button>';
    }).join('');
    positionDots();
  }
  // In place, so a focused pin keeps focus: which are in the plan (filled)
  // The Shortlist switch: shown once something is on it (no count here, so the three switches stay on one row over the map; the
  // 3rd half tab's badge counts them)
  var pileSig = '';
  function pileSw() {
    var b = swEl && swEl.querySelector('[data-v2-wm-layer="pile"]'); if (b) b.hidden = !(pileList() || []).length;
  }
  function markDots() {
    if (!dotsEl) return;
    var ps = (pileList() || []).map(function (q) { return q.id; }).join();
    if (ps !== pileSig) { pileSig = ps; pileSw(); drawKey(); drawDots(); if (core) core.placeNames(true); return; }
    var map = {}; dotItems().forEach(function (x) { map[x.key] = x; });
    [].forEach.call(dotsEl.children, function (b) { var x = map[b.getAttribute('data-v2-wm-dot')]; if (!x) return; b.classList.toggle('is-added', addedKey(x.key)); b.setAttribute('aria-label', dotLabel(x)); });
  }
  function positionDots() {
    if (!dotsEl || !core.view()) return;
    var v = core.view(), map = {}; dotItems().forEach(function (x) { map[x.key] = x; });
    [].forEach.call(dotsEl.children, function (b) {
      var x = map[b.getAttribute('data-v2-wm-dot')]; if (!x) return;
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
    if (keyIn && keyIn.offsetParent) { var k = keyIn.getBoundingClientRect(); placed.push([k.left - 4, k.top - 4, k.right + 4, k.bottom + 4]); }   // the key, full screen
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
     drag down past a third close it, and focus goes back to the pin. Add puts it in Your plan (the page's Your plan reads data-v2-add). */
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
  /* An idea's details are the idea-sheet component's (masters/idea-sheet, 2 Dec 2026), the same as Phase 2's sheet for an idea:
     the picture, Add, the name, Practical details, the description and the links out. Phase 1 shows no kind or fit line (its
     settings), as it has no days or plan to work them out from; Add is Phase 1's own (Your plan reads data-v2-add) */
  function ideaHTML(d) {
    return '<div class="plan-modal-body tp-pm-idea">' + IS.body({
      img: d.title, imgLabel: 'Picture: ' + d.title, title: d.title, titleId: 'v2-wm-sh-title',
      kind: (d.kind === 'half' ? 'Half-day idea' : 'Day trip') + ' · ' + ({ sydney: 'Sydney', newcastle: 'Newcastle' }[d.city] || ''),   // shown where the idea sheet's KIND is on
      add: addHtml('idea', d.id),
      getting: '<span class="provenance-gap">' + esc(d.travel || 'Getting there to be confirmed') + '</span>' + (d.getting ? '<span class="provenance-gap tp-idea-get">' + esc(d.getting) + '</span>' : ''),
      desc: d.summary,
      out: { title: d.title, url: d.url, outside: d.city !== 'sydney' || d.kind === 'day', ll: GEOI[d.id] }   // ll: directions by coordinates, where the prototype has maps-links
    }) + '</div>';
  }
  function spotHTML(s) {
    var k = SKIND[s.kind] || 'Fan zone';
    return '<div class="ph-img v2-wm-sh-img" data-img="' + esc(slugImg(s.name)) + '" role="img" aria-label="Picture: ' + esc(s.name) + '"></div>' +
      '<div class="v2-wm-sh-row"><p class="v2-wm-sh-type">' + esc(k) + ' · Sample</p>' + addHtml('spot', s.id) + '</div>' +
      '<h2 class="v2-wm-sh-t provenance-gap" id="v2-wm-sh-title" tabindex="-1">' + esc(s.name) + '</h2>' +
      '<p class="v2-wm-sh-why provenance-gap">' + esc(s.suburb + (s.addr ? ' · ' + s.addr : '')) + '</p>' +
      '<h3 class="v2-wm-sh-h">Practical details</h3><dl class="v2-wm-sh-facts">' +
      '<div><dt>Getting there</dt><dd><span class="provenance-gap">' + esc(s.transport) + '</span></dd></div>' +
      '<div><dt>Open</dt><dd><span class="provenance-gap">' + esc(s.opens) + '</span></dd></div>' +
      '<div><dt>What&rsquo;s on</dt><dd><span class="provenance-gap">' + esc((s.has || []).join(', ')) + '</span></dd></div></dl>';
  }
  /* A stadium's details (3 Dec 2026, asked for: a stadium pin used to narrow the list). Its picture, the stadium and where it
     is, then its matches in NSW by date as the list draws them, with the team picked's marked. Only the fixtures' own data */
  var VEN_PIC = { 'Sydney Football Stadium': 'home-stadium-moore-park', 'Stadium Australia': 'home-stadium-olympic-park', 'Newcastle Stadium': 'home-stadium-newcastle' };   // in assets/images
  /* The stadium's own page (18 Dec 2026, Mopo: the sheet links to the stadium page), opening in a new tab. The stadiums' own sites
     use their sponsor names, so the link says what it is rather than naming the stadium again. Checked 18 Dec 2026 */
  var VEN_URL = { 'Sydney Football Stadium': 'https://www.allianzstadium.com.au/', 'Stadium Australia': 'https://www.accorstadium.com.au/', 'Newcastle Stadium': 'https://www.venuesnsw.com/mcdonald_jones_stadium' };
  /* Make more of match day (18 Dec 2026, Mopo): places near the stadium to eat, drink and see before or after the match, each with
     the page's Add, so they go to the shortlist like any other add. The made-up places around each stadium (window.cnMapPoi,
     concepts-geo.js; names in pink with Annotations on). Only where the page keeps its own plan (window.v2MapAdd, Phase 2):
     Phase 1's plan does not read them, so its sheet has no such list. No details to drill down to: the row is the whole of it */
  function matchDayHTML(v) {
    var MP = window.cnMapPoi, ps = MP && hook() ? (MP.pois || []).filter(function (q) { return q.near === v; }) : [];
    if (!ps.length) return '';
    return '<h3 class="v2-wm-sh-h">Make more of match day</h3><p class="v2-wm-sh-md-lede">Places near the stadium to eat, drink and see, before or after the match.</p>' +
      '<ul class="v2-wm-sh-md">' + ps.map(function (q) {
        return '<li class="v2-wm-sh-md-row"><div class="v2-wm-sh-md-txt"><p class="v2-wm-sh-md-n provenance-gap">' + esc(q.title) + '</p>' +
          '<p class="v2-wm-sh-md-m">' + esc(q.cat) + ' <span aria-hidden="true">\u00b7</span> ' + esc(q.area) + '</p></div>' + addHtml('poi', q.id) + '</li>';
      }).join('') + '</ul>';
  }
  function venueHTML(v) {
    var ms = core.atVenue(v), f0 = ms[0] || {}, city = core.cityOf(f0), cur = current(), n = ms.length;
    var mine = cur ? ms.filter(function (f) { return f.t && f.t.split(' v ').indexOf(cur) > -1; }).length : 0;
    return '<img class="v2-wm-sh-img v2-wm-sh-pic" src="assets/images/' + VEN_PIC[v] + '.webp" alt="" width="1200" height="675" decoding="async">' +
      '<h2 class="v2-wm-sh-t" id="v2-wm-sh-title" tabindex="-1">' + esc(core.name ? core.name(v) : v) + '</h2>' +
      '<p class="v2-wm-sh-why">' + esc((f0.p && f0.p !== city ? f0.p + ', ' : '') + city) + '. ' + n + (n === 1 ? ' match' : ' matches') + ' here' + (mine ? ', ' + mine + ' of them ' + cur + '\u2019s' : '') + '.</p>' +
      (VEN_URL[v] ? '<p class="v2-wm-sh-out"><a class="tp-link tp-out" href="' + VEN_URL[v] + '" target="_blank" rel="noopener">Stadium website<span class="visually-hidden"> (opens in a new tab)</span></a></p>' : '') +
      '<h3 class="v2-wm-sh-h">Matches here</h3><ul class="v2-wm-sh-ms">' + ms.map(core.card).join('') + '</ul>' + matchDayHTML(v);
  }
  var IS = window.v2IdeaSheet;
  var sh = null, shScrim = null, shOpener = null, shWas = [], shOpen = false;
  function buildSheet() {
    shScrim = document.createElement('div'); shScrim.className = 'v2-wm-scrim'; shScrim.hidden = true;
    sh = document.createElement('div'); sh.className = 'v2-wm-sheet'; sh.hidden = true;
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', 'v2-wm-sh-title');
    sh.innerHTML = '<button type="button" class="v2-wm-sh-grab" aria-label="Close"><i></i></button>' +
      IS.bar({ kindId: 'v2-wm-sh-k', close: 'data-v2-wm-sh-x' }) +   // the top bar of Phase 2's sheets (masters/idea-sheet)
      '<div class="v2-wm-sh-body" id="v2-wm-sh-body"></div>';
    phone.appendChild(shScrim); phone.appendChild(sh);
    sh.querySelector('[data-v2-wm-sh-x]').addEventListener('click', function () { closeSheet(); });
    shScrim.addEventListener('click', function () { closeSheet(); });   // a tap outside closes it (check 10)
    sh.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSheet(); return; }
      if (e.key !== 'Tab') return;   // Tab stays in the sheet
      var fs = [].filter.call(sh.querySelectorAll('button, a[href], [tabindex="0"]'), function (el) { return el.getClientRects().length; });
      if (!fs.length) return; var a = fs[0], z = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    // The grabber: a tap, a drag past a third of the height or a flick closes it; a shorter drag springs back
    var grab = sh.querySelector('.v2-wm-sh-grab'), y0 = null, t0 = 0, dy = 0, moved = false;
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
    var k = key.slice(0, key.indexOf(':')), id = key.slice(key.indexOf(':') + 1), d, s, ap;
    /* A place named in an article (art:<article>/<place>, 18 Dec 2026): its details are the articles component's
       (window.v2Articles.sheet), in this sheet, so a place opens over the article page the way a pin's place opens over Home */
    if (k === 'art') { var AR = window.v2Articles, ix = id.indexOf('/'); ap = AR && AR.placeBy(id.slice(0, ix), id.slice(ix + 1)); if (!ap) return; }
    else if (k === 'venue') { if (!core.atVenue(id).length) return; }
    else if (k === 'idea') { d = DEST.filter(function (x) { return x.id === id; })[0]; if (!d) return; }
    else { s = SPOTS.filter(function (x) { return x.id === id; })[0]; if (!s) return; }
    sh.querySelector('#v2-wm-sh-k').textContent = ap ? 'In this article' : k === 'venue' ? 'Stadium' : d ? 'Idea near the matches' : (SKIND[s.kind] || 'Fan zone');
    sh.querySelector('#v2-wm-sh-body').innerHTML = ap ? window.v2Articles.sheet(id, 'v2-wm-sh-title') : k === 'venue' ? venueHTML(id) : d ? ideaHTML(d) : spotHTML(s);
    sh.querySelector('#v2-wm-sh-body').scrollTop = 0;
    shOpen = true; shOpener = opener || document.activeElement;
    shWas = [].filter.call(phone.children, function (el) { return el !== sh && el !== shScrim; }).map(function (el) { var w = el.inert; el.inert = true; return [el, w]; });
    sh.style.transform = ''; shScrim.hidden = false; sh.hidden = false;
    if (!reduce.matches && sh.animate) {
      shScrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      sh.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
    } else if (sh.animate) sh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    if (tp.toastHide) tp.toastHide(true);   // a toast belongs to the screen it appeared on (check 11)
    sh.querySelector('#v2-wm-sh-title').focus({ preventScroll: true });
    tp.say((ap ? ap.place.name : k === 'venue' ? (core.name ? core.name(id) : id) : d ? d.title : s.name) + ', details opened.');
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
    var key = o && o.getAttribute && o.getAttribute('data-v2-wm-dot'), again = key && dotsEl && dotsEl.querySelector('[data-v2-wm-dot="' + CSS.escape(key) + '"]');
    var t = again && again.tabIndex === 0 ? again : (o && o.isConnected ? o : mapEl);
    if (t && t.focus) t.focus({ preventScroll: true });
    tp.say('Details closed.');
  }
  window.v2MatchesSheet = { open: openSheet, close: closeSheet, isOpen: function () { return shOpen; } };   // art:<article>/<place> opens a place from an article (articles component)

  /* ---------- Hooked into the component (where-the-matches.js) ---------- */
  var keyEl = null, keyIn = null;
  function drawKey() {
    if (!keyEl) return;
    var rows = [['stadium', 'Stadium and its matches']];
    if (layer.ideas) rows.push(['idea', 'Idea']);
    if (layer.fans) rows.push(['fz', 'Fan zone'], ['pub', 'Pub or club']);
    if (layer.ideas || layer.fans) rows.push(['added', 'In your plan']);
    if (layer.pile && (pileList() || []).length) rows.push(['pile', 'On your shortlist']);
    var h = rows.map(function (r) { return '<li class="v2-wm-key-i"><i class="v2-wm-key-m is-' + r[0] + '" aria-hidden="true"></i>' + r[1] + '</li>'; }).join('');
    keyEl.innerHTML = h; if (keyIn) keyIn.innerHTML = h;
  }
  var addon = {
    // Switches over the map's top left, and the idea and fan spot pins under the stadium pins
    build: function (api) {
      core = api; phone = api.phone; mapEl = api.map;
      dotsEl = document.createElement('div'); dotsEl.className = 'v2-wm-dots'; mapEl.insertBefore(dotsEl, api.pinsBox);
      swEl = document.createElement('div'); swEl.className = 'v2-wm-sw'; swEl.setAttribute('role', 'group'); swEl.setAttribute('aria-label', 'Show on the map');
      swEl.innerHTML = LAYERS.map(function (x) { return '<button type="button" class="v2-wm-swb" data-v2-wm-layer="' + x[0] + '" aria-pressed="' + layer[x[0]] + '"' + (x[0] === 'pile' ? ' hidden' : '') + '><i aria-hidden="true"></i>' + (x[0] === 'pile' ? '<span class="v2-wm-bk" aria-hidden="true"></span>' + x[1] : x[1]) + '</button>'; }).join('');
      pileSw();
      mapEl.appendChild(swEl);
      // The key, under the map (2 Dec 2026): what each mark means, for the layers that are showing. Outside the map, so it stays put
      // when the map goes full screen
      keyEl = document.createElement('ul'); keyEl.className = 'v2-wm-key'; keyEl.setAttribute('aria-label', 'Map key');
      mapEl.parentNode.insertBefore(keyEl, mapEl.nextSibling);
      // and a copy inside the map, shown only while the map is full screen, where the one underneath is out of sight
      keyIn = document.createElement('ul'); keyIn.className = 'v2-wm-key is-in'; keyIn.setAttribute('aria-label', 'Map key');
      mapEl.appendChild(keyIn);
      drawKey(); drawDots();
    },
    click: function (e) {
      var sw = e.target.closest('[data-v2-wm-layer]');
      if (sw) {
        var k = sw.getAttribute('data-v2-wm-layer'); layer[k] = !layer[k]; sw.setAttribute('aria-pressed', layer[k]);
        drawKey(); drawDots(); core.placeNames(true);
        if (k === 'ideas') core.refit();   // the view takes the ideas in, or goes back to the stadiums, gliding there
        tp.say(({ pile: 'Your shortlist', ideas: 'Ideas', fans: 'Fan zones' }[k]) + (layer[k] ? ' shown on the map.' : ' taken off the map.'));
        return true;
      }
      var dot = e.target.closest('[data-v2-wm-dot]');
      if (dot) { if (dot.hasAttribute('data-open')) return false; openSheet(dot.getAttribute('data-v2-wm-dot'), dot); return true; }   // the page opens a data-open one
      // A stadium pin opens the stadium's details (3 Dec 2026)
      var pin = e.target.closest('[data-v2-wm-venue]');
      if (pin) { openSheet('venue:' + pin.getAttribute('data-v2-wm-venue'), pin); return true; }
      return false;
    },
    fit: function () { positionDots(); },
    // The map's view takes in the ideas of the host cities on show (3 Dec 2026): Newcastle's around Newcastle Stadium, Sydney's
    // around the other two, so Seal Rocks, Port Stephens and Bowral are on the map, and a stadium picked on its own still zooms in
    reach: function (on) {
      if (!layer.ideas || !GEO) return [];
      var cities = on.map(function (v) { return v === 'Newcastle Stadium' ? 'newcastle' : 'sydney'; });
      return DEST.filter(function (d) { return GEOI[d.id] && cities.indexOf(d.city) > -1; }).map(function (d) { return GEOI[d.id]; });
    },
    // The pins' names fade with the base map's names while the map moves
    fade: function (out, still) { if (!dotsEl) return; if (!out) dotsEl.classList.remove('is-out'); else if (!still) dotsEl.classList.add('is-out'); },
    place: function (placed, box) { placeDots(placed, box); },
    state: function () { markDots(); }
  };
  (window.v2MatchesAddons = window.v2MatchesAddons || []).push(addon);
})();
