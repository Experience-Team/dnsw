/* Version 2: Your plan, a simple saved list (24 Nov 2026).
   Saving a place in Drop goal had nowhere to go. This is a stripped-back plan: a list, with the older prototypes' save
   and share options. No days, no map, no sign-in.
   - What goes in: the picked team's pool matches (2 Dec 2026), places and watch parties saved in Drop goal (kind 'kick',
     written by v2/drop-goal/result.js), and ideas, fan spots, regions and articles added from the page.
   - The matches come from the team, not from a stored list: they are drawn from the pick every time, first and by date,
     so switching team swaps them and Follow no team takes them out. A match outside NSW has an Interstate tag by its
     name and, in place of where it is played, "(Fan Zones and Villages TBA)". They have no Remove, and Clear all leaves them.
   - The button: pinned to the bottom of the phone on Home and in an article, with a badge that counts the saves; on
     the desktop website it sits in the header beside Menu. It appears with the first save and goes when the list is
     empty. Inside the game it is not shown: the game shows "[n] saved · Your plan" on its card and list instead, and
     that opens this same sheet over the game.
   - The sheet: one row per save (picture or poster, name, one line, Remove). Remove takes the row out at once and
     offers Undo. Clear all asks first. Save & share drills down inside the sheet (check 10).
   - Add from the page, with the button on screen: a dot flies into the button, the button bumps, the badge counts up.
   Everything is kept in Version 2's saved state (v2:tp-pick-v1, added), which Reset prototype clears. */
(function () {
  var tp = window.v2Picker, phone = document.getElementById('tp-phone');
  if (!tp || !phone) return;
  var state = tp.state, esc = tp.esc, reduce = tp.reduce || matchMedia('(prefers-reduced-motion: reduce)');
  var PLACES = window.DG2Places || [], PARTIES = window.DG2Parties || [], ARTS = window.TP_ARTICLES || [];
  var DESTS = window.cnDestinations || [], SPOTS = window.v2FanSpots || [], SPOT_KIND = window.v2FanKinds || {};   // ideas and fan spots from the map (30 Nov 2026)
  function slugImg(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  var FIX = (window.cnFixtures || []).filter(function (f) { return !f.a && f.t; });
  var MON = { Oct: 9, Nov: 10 }, CITY = { sydney: 'Sydney', newcastle: 'Newcastle' };
  var IMG = 'assets/images/';
  var still = function () { return reduce.matches; };
  var ICON = {
    list: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 2h9v12L8 11 3.5 14z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    x: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    back: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M12 7H2.5M6.5 3l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M6 1.5v9M1.5 6h9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    tick: '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M1.5 6.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    go: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M5 2.5l4.5 4.5L5 11.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- what is saved, as rows ---------- */
  function team() { var p = (state.picked || []).filter(function (n) { return n !== 'Every NSW match'; }); return p[0] || ''; }
  function dateOf(f) { var m = /(\d+) (\w+)/.exec(f.d); return Date.UTC(2027, MON[m[2]], +m[1]); }
  function cityOf(f) { return f.v === 'Newcastle Stadium' ? 'newcastle' : 'sydney'; }
  /* What a place fits around: the same rule as the game's card (result.js fits) */
  function fits(p) {
    var t = team(), ms = FIX.filter(function (f) { return t && f.t.split(' v ').indexOf(t) > -1 && cityOf(f) === p.host_city; }).sort(function (a, b) { return dateOf(a) - dateOf(b); });
    var m = ms.filter(function (x) { return dateOf(x) + 864e5 > Date.now(); })[0] || ms[0];
    return m ? m.d + ': before or after ' + m.t : 'A free day around ' + CITY[p.host_city];
  }
  function fixtureOf(p) { return p.match ? FIX.concat((window.cnFixtures || []).filter(function (f) { return f.a; })).filter(function (f) { return f.d === p.match.d && f.t === p.match.t; })[0] || (window.cnFixtures || []).filter(function (f) { return f.d === p.match.d && f.t === p.match.t; })[0] : null; }
  function colours() {
    var k = window.DG2Kit && window.DG2Kit.kitFor(team()), b = k && k.ball;
    return b ? { bg: b.stripe, band: b.stripe2 } : { bg: '#256a3e', band: '#fdce01' };
  }
  function isMine(x) { return x && (x.kind === 'kick' || x.kind === 'v2art' || x.kind === 'v2idea' || x.kind === 'v2spot' || x.kind === 'v2region'); }
  function mine() { return (state.added || []).filter(isMine); }
  function rowOf(it) {
    // An idea or a fan zone or pub added from the map's sheet (30 Nov 2026, v2-phase1.js)
    if (it.kind === 'v2idea') {
      var dd = DESTS.filter(function (x) { return x.id === it.ref; })[0]; if (!dd) return null;
      return { id: it.id, type: 'Idea', name: dd.title, line: (dd.kind === 'half' ? 'Half-day idea' : 'Day trip') + ' · ' + CITY[dd.city], place: { kind: 'idea', host_city: dd.city, travel: dd.travel }, pic: '<span class="ph-img v2-sv-pic" data-img="' + esc(slugImg(dd.title)) + '" aria-hidden="true"></span>' };
    }
    if (it.kind === 'v2spot') {
      var sp = SPOTS.filter(function (x) { return x.id === it.ref; })[0]; if (!sp) return null;
      return { id: it.id, type: 'Fan zone or pub', name: sp.name, line: (SPOT_KIND[sp.kind] || 'Fan zone') + ' · ' + sp.suburb + ' (sample)', place: { kind: 'spot', host_city: sp.city, location: sp.name + ', ' + sp.suburb }, pic: '<span class="ph-img v2-sv-pic" data-img="' + esc(slugImg(sp.name)) + '" aria-hidden="true"></span>' };
    }
    // A region from Go beyond the match (2 Dec 2026): its picture, and how far it is
    if (it.kind === 'v2region') {
      var rg = REGIONS().filter(function (x) { return x.id === it.ref; })[0]; if (!rg) return null;
      return { id: it.id, type: 'Region', name: rg.n, line: 'Go beyond the match', place: { kind: 'region' }, pic: '<span class="ph-img v2-sv-pic" data-img="' + esc(rg.img) + '" aria-hidden="true"></span>' };
    }
    if (it.kind === 'v2art') {
      var a = ARTS.filter(function (x) { return x.slug === it.art; })[0]; if (!a) return null;
      return { id: it.id, type: 'Article', name: a.title, line: a.cat + (a.mins ? ' · ' + a.mins + ' min read' : ''), art: a, pic: !a.img ? '<span class="v2-sv-pic tp-read-img--none" aria-hidden="true"></span>' : '<span class="ph-img v2-sv-pic" data-img="' + esc(a.img) + '" aria-hidden="true"></span>' };
    }
    var pid = it.kick && it.kick.place, p = PLACES.concat(PARTIES).filter(function (x) { return x.id === pid; })[0]; if (!p) return null;
    var c = colours();
    var pic = p.image ? '<span class="v2-sv-pic" aria-hidden="true"><img src="' + IMG + encodeURIComponent(p.image) + '" alt="" loading="lazy"></span>'
      : '<span class="v2-sv-pic v2-sv-pic--poster" style="background:' + c.bg + '" aria-hidden="true"><i style="background:' + c.band + '"></i></span>';
    if (p.kind === 'watch') {
      var f = fixtureOf(p);
      return { id: it.id, type: 'Watch party', name: p.name, line: p.match.d + ': ' + p.match.t + ' · ' + (p.location || 'Location to be confirmed'), place: p, fix: f, pic: pic };
    }
    return { id: it.id, type: 'Place', name: p.name, line: fits(p), place: p, pic: pic };
  }
  /* The picked team's pool matches, NSW and interstate, by date (2 Dec 2026): Phase 1 has no where-to-watch data for a
     match outside NSW, so its line says the fan zones and villages are to be announced */
  function matchRows() {
    var c = colours();
    return teamMatches().map(function (f) {
      var city = f.a || (window.cnVenueCity || {})[f.v] || f.p || '';
      return { id: 'match:' + f.d + ':' + f.t, type: 'Match', name: f.t, fix: f, fixed: true,
        // outside NSW where it is played isn't relevant (3 Dec 2026): the name carries an Interstate tag instead
        line: f.d + (f.k ? ', ' + f.k + ' Sydney time' : '') + (f.a ? ' (Fan Zones and Villages TBA)' : ' · ' + f.v + (city ? ', ' + city : '')), away: !!f.a,
        place: f.a ? null : { kind: 'match', host_city: cityOf(f), location: f.v + ', ' + city },
        pic: '<span class="v2-sv-pic v2-sv-pic--poster" style="background:' + c.bg + '" aria-hidden="true"><i style="background:' + c.band + '"></i></span>' };
    });
  }
  function addedRows() { return mine().map(rowOf).filter(Boolean); }
  function rows() { return matchRows().concat(addedRows()); }
  function count() { return rows().length; }
  function addedN() { return addedRows().length; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 'es'); }
  function summary() { var m = matchRows().length, a = addedN(); return m && !a ? plural(m, 'match') : (m ? plural(m, 'match') + ', ' : '') + a + ' added'; }
  function commit() { tp.save(); phone.dispatchEvent(new CustomEvent('tp:state')); }

  /* ---------- the button: bottom of the phone, or in the header on the desktop website ---------- */
  function mkBtn(cls) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.hidden = true; b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = ICON.list + '<span class="v2-pb-t">Your plan</span><b class="v2-pb-n"></b>';
    b.addEventListener('click', function () { open(b); });
    return b;
  }
  var btn = mkBtn('v2-pb'), top = mkBtn('v2-menu-btn v2-pb v2-pb--top');
  phone.appendChild(btn);
  var mwrap = document.getElementById('v2-menu-wrap');
  if (mwrap) mwrap.appendChild(top);
  function shownBtn() { return [top, btn].filter(function (b) { return !b.hidden && b.offsetParent; })[0] || null; }
  var held = null;   // while a dot is flying in, the badge keeps its old number
  function paintBtn(n) {
    [btn, top].forEach(function (b) {
      var was = b.hidden; b.hidden = !n;
      b.querySelector('.v2-pb-n').textContent = n || '';
      b.setAttribute('aria-label', 'Your plan, ' + summary());
      if (was && n && !still() && b.animate && b.offsetParent) b.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }
  function bump() {
    var b = shownBtn(); if (!b || still() || !b.animate) return;
    b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'cubic-bezier(.34,1.4,.64,1)' });
    var n = b.querySelector('.v2-pb-n'); if (n) n.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.4,.64,1)' });
  }
  /* The added thing travels from the button that added it to the plan button, which bumps as the badge counts up */
  function fly(from, n) {
    var to = shownBtn();
    if (!to || !from || still() || !document.body.animate) { held = null; paintBtn(n); return; }
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), ph = phone.getBoundingClientRect();
    var g = document.createElement('span'); g.className = 'tp-fly tp-fly--dot v2-fly';
    g.style.left = (a.left + a.width / 2 - ph.left - 5) + 'px'; g.style.top = (a.top + a.height / 2 - ph.top - 5) + 'px';
    phone.appendChild(g);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 40) + 'px) scale(1.3)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.7)', opacity: .3 }],
      { duration: 560, easing: 'cubic-bezier(.45, .05, .25, 1)' }).onfinish = function () { g.remove(); held = null; paintBtn(count()); bump(); };
  }

  /* ---------- Add on the page: articles (v2-home.js draws the empty buttons) ---------- */
  /* data-v2-add: "art:<slug>" an article, "idea:<id>" an idea and "spot:<id>" a fan zone or pub from the map's sheet (30 Nov 2026),
     and "region:<id>" a region from Go beyond the match (2 Dec 2026; window.v2Regions, the go-beyond component) */
  function REGIONS() { return window.v2Regions || []; }
  function artId(slug) { return 'v2art:' + slug; }
  function addOf(v) {
    var k = v.slice(0, v.indexOf(':')), ref = v.slice(v.indexOf(':') + 1), x;
    if (k === 'art') { x = ARTS.filter(function (a) { return a.slug === ref; })[0]; return x && { id: artId(ref), title: x.title, rec: { kind: 'v2art', art: ref } }; }
    if (k === 'idea') { x = DESTS.filter(function (a) { return a.id === ref; })[0]; return x && { id: 'v2idea:' + ref, title: x.title, rec: { kind: 'v2idea', ref: ref } }; }
    if (k === 'region') { x = REGIONS().filter(function (a) { return a.id === ref; })[0]; return x && { id: 'v2region:' + ref, title: x.n, rec: { kind: 'v2region', ref: ref } }; }
    if (k === 'spot') { x = SPOTS.filter(function (a) { return a.id === ref; })[0]; return x && { id: 'v2spot:' + ref, title: x.name, rec: { kind: 'v2spot', ref: ref } }; }
    return null;
  }
  function hasId(id) { return mine().some(function (x) { return x.id === id; }); }
  function paintAdds(scope) {
    [].forEach.call((scope || phone).querySelectorAll('[data-v2-add]'), function (b) {
      var a = addOf(b.dataset.v2Add), on = !!a && hasId(a.id);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', (on ? 'Added to your plan: ' : 'Add to your plan: ') + (a ? a.title : 'this') + (on ? '. Press to remove it' : ''));
      b.innerHTML = '<span class="v2-add-in">' + (on ? ICON.tick : ICON.plus) + '<span>' + (on ? 'Added' : 'Add') + '</span></span>';
    });
  }
  phone.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v2-add]'); if (!b) return;
    e.preventDefault();
    var a = addOf(b.dataset.v2Add); if (!a) return;
    var on = !hasId(a.id), before = count();
    state.added = (state.added || []).filter(function (x) { return x.id !== a.id; });
    if (on) state.added.push(Object.assign({ id: a.id, title: a.title, day: '', unplaced: true }, a.rec));
    if (on) {
      // the button shows before the dot sets off (the first save brings it in), holding the old number until it lands
      held = before; commit(); paintBtn(before || 1); if (!before) [btn, top].forEach(function (x) { x.querySelector('.v2-pb-n').textContent = ''; });
      fly(b, count());
    } else commit();
    tp.say(on ? a.title + ' added to your plan.' : a.title + ' removed from your plan.');
  });
  // tiles and the article are drawn after this runs, and again as articles open
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && (n.matches('[data-v2-add]') || n.querySelector('[data-v2-add]'))) paintAdds(n.matches('[data-v2-add]') ? n.parentNode : n); }); });
  }).observe(phone, { childList: true, subtree: true });

  /* ---------- the sheet ---------- */
  var scrim = document.createElement('div'); scrim.className = 'v2-sv-scrim'; scrim.hidden = true;
  var sheet = document.createElement('section');
  sheet.className = 'v2-sv'; sheet.id = 'v2-sv'; sheet.hidden = true; sheet.tabIndex = -1;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'v2-sv-title');
  sheet.innerHTML =
    '<button type="button" class="v2-sv-grab" id="v2-sv-grab" aria-label="Close Your plan"><i></i></button>' +
    '<header class="v2-sv-head"><button type="button" class="v2-sv-ic v2-sv-back" id="v2-sv-back" aria-label="Back to Your plan" hidden>' + ICON.back + '</button>' +
    '<h3 class="v2-sv-title" id="v2-sv-title" tabindex="-1">Your plan</h3>' +
    '<button type="button" class="v2-sv-ic v2-sv-x" id="v2-sv-x" aria-label="Close Your plan">' + ICON.x + '</button></header>' +
    '<div class="v2-sv-body" id="v2-sv-body"></div><div class="v2-sv-foot" id="v2-sv-foot"></div>';
  phone.appendChild(scrim); phone.appendChild(sheet);
  var bodyEl = sheet.querySelector('#v2-sv-body'), footEl = sheet.querySelector('#v2-sv-foot'), titleEl = sheet.querySelector('#v2-sv-title'), backB = sheet.querySelector('#v2-sv-back'), grab = sheet.querySelector('#v2-sv-grab');
  var isOpen = false, level = 'list', opener = null, after = null, inertWas = [], undo = null, undoT = 0, confirming = false, overGame = false;

  function listHtml() {
    var rs = rows(), h = '';
    if (undo) h += '<p class="v2-sv-undo" role="status"><span>' + esc(undo.msg) + '</span><button type="button" class="v2-sv-link" id="v2-sv-undo">Undo</button></p>';
    if (!rs.length) {
      h += '<div class="v2-sv-empty"><p>Nothing added yet. Score a goal in Drop goal and add where the ball lands, or add an article from Read before you go.</p>' +
        (overGame ? '<p class="v2-sv-acts"><button type="button" class="tp-home-cta" data-sv-go="close">Back to the game</button></p>'
          : '<p class="v2-sv-acts"><button type="button" class="tp-home-cta" data-sv-go="play">Play now' + ICON.go + '</button><button type="button" class="v2-kick-places" data-sv-go="places">Or see all the places</button></p>') + '</div>';
      return h;
    }
    var ms = rs.filter(function (r) { return r.fixed; }), ad = rs.filter(function (r) { return !r.fixed; });
    var li = function (r) {
      return '<li class="v2-sv-row' + (r.fixed ? ' v2-sv-row--match' : '') + '" data-id="' + esc(r.id) + '">' + r.pic + '<div class="v2-sv-t"><span class="v2-sv-kind">' + r.type + '</span>' + (r.away ? '<span class="v2-sv-name"><b>' + esc(r.name) + '</b> <span class="tp-tag tp-tag--away tp-tag--inline">Interstate</span></span>' : '<b>' + esc(r.name) + '</b>') + '<span class="v2-sv-line">' + esc(r.line) + '</span></div>' +
        (r.fixed ? '' : '<button type="button" class="v2-sv-rm" data-sv-rm="' + esc(r.id) + '" aria-label="Remove ' + esc(r.name) + ' from your plan">Remove</button>') + '</li>';
    };
    h += '<p class="v2-sv-count"><span>' + summary() + '</span>' + (ad.length ? '<button type="button" class="v2-sv-link" id="v2-sv-clear">Clear all</button>' : '') + '</p>';
    // the team's matches come first, with a line saying they follow the team (2 Dec 2026)
    if (ms.length) h += '<p class="v2-sv-note">With your team. Change team to change these.</p><ul class="v2-sv-list v2-sv-list--matches">' + ms.map(li).join('') + '</ul>';
    if (ad.length) h += '<ul class="v2-sv-list">' + ad.map(li).join('') + '</ul>';
    return h;
  }
  function footHtml() {
    if (level !== 'list' || !count()) return '';
    if (confirming) return '<div class="v2-sv-confirm" role="alertdialog" aria-labelledby="v2-sv-cq"><p id="v2-sv-cq">' + (matchRows().length ? 'Clear the ' + addedN() + ' you added? Your team and its matches stay.' : 'Clear all ' + addedN() + ' from your plan? Your team stays picked.') + '</p><p class="v2-sv-acts v2-sv-acts--row"><button type="button" class="tp-home-cta tp-home-cta--line" id="v2-sv-cno">Cancel</button><button type="button" class="tp-home-cta" id="v2-sv-cyes">Clear all</button></p></div>';
    return '<button type="button" class="tp-home-cta" id="v2-sv-share">Share and export options' + ICON.go + '</button>';
  }
  function draw(keepFocus) {
    titleEl.textContent = level === 'share' ? 'Share and export options' : 'Your plan';   // was Save & share (renamed 30 Nov 2026, as the page's button reads)
    backB.hidden = level === 'list';
    grab.setAttribute('aria-label', level === 'share' ? 'Back to Your plan' : 'Close Your plan');
    bodyEl.innerHTML = level === 'share' ? shareHtml() : listHtml();
    footEl.innerHTML = footHtml(); footEl.hidden = !footEl.innerHTML;
    sheet.classList.toggle('is-confirm', confirming);
    if (!keepFocus) titleEl.focus({ preventScroll: true });
  }
  function slide(dir) {
    if (still() || !bodyEl.animate) return;
    var go = { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' };
    [bodyEl, footEl].forEach(function (el) { el.animate([{ transform: 'translateX(' + dir * 28 + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], go); });
  }
  function toLevel(l) {
    if (l === level) return;
    if (l === 'share') sheet.style.height = sheet.getBoundingClientRect().height + 'px';   // the sheet holds its height while drilling (check 10)
    level = l; confirming = false; draw(); slide(l === 'share' ? 1 : -1);
    tp.say(l === 'share' ? 'Share and export options, details opened.' : 'Back to Your plan.');
    if (l === 'list') { var s = sheet.querySelector('#v2-sv-share'); if (s) s.focus({ preventScroll: true }); }
  }
  /* at: 'share' opens straight at Share and export options (the page's Take your plan with you button), with the back arrow to
     Your plan; with nothing saved there is nothing to share, so it opens on Your plan, whose empty state says how to add */
  function open(from, done, at) {
    if (isOpen) return;
    isOpen = true; opener = from || document.activeElement; after = done || null; level = at === 'share' && count() ? 'share' : 'list'; confirming = false;
    overGame = phone.classList.contains('v2-playing');
    inertWas = [].filter.call(phone.children, function (el) { return el !== sheet && el !== scrim; }).map(function (el) { var was = el.inert; el.inert = true; return [el, was]; });
    // opened over the game, the layer has made everything else on the phone inert, this sheet included
    sheet.inert = false; scrim.inert = false;
    sheet.style.height = ''; sheet.style.transform = '';
    scrim.hidden = false; sheet.hidden = false;
    draw();
    if (!still() && sheet.animate) {
      scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      sheet.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
    } else if (sheet.animate) sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    tp.say('Your plan opened. ' + summary() + '.');
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; clearTimeout(undoT); undo = null;
    inertWas.forEach(function (p) { p[0].inert = p[1]; }); inertWas = [];
    var done = function () { sheet.hidden = true; scrim.hidden = true; sheet.style.transform = ''; };
    if (!still() && sheet.animate) {
      scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).onfinish = function () { this.cancel(); };
      sheet.animate([{ transform: getComputedStyle(sheet).transform === 'none' ? 'none' : getComputedStyle(sheet).transform }, { transform: 'translateY(100%)' }], { duration: 240, easing: 'ease-in' }).onfinish = done;
    } else done();
    var o = opener, f = after; opener = null; after = null;
    if (f) f(); else { var t = o && o.isConnected && o.offsetParent ? o : shownBtn(); if (t && t.focus) t.focus({ preventScroll: true }); }
    tp.say('Your plan closed.');
  }
  function stepBack() { if (level === 'share') toLevel('list'); else if (confirming) { confirming = false; draw(true); var c = sheet.querySelector('#v2-sv-clear'); if (c) c.focus({ preventScroll: true }); } else close(); }
  sheet.querySelector('#v2-sv-x').addEventListener('click', close);
  backB.addEventListener('click', function () { toLevel('list'); });
  scrim.addEventListener('click', close);   // a tap outside closes it; on the confirm step that means Cancel (nothing is cleared)
  sheet.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stepBack(); } });

  /* The grabber: a tap, a drag past a third of the height or a flick goes back one step; a shorter drag springs back */
  (function () {
    var y0 = null, t0 = 0, dy = 0, moved = false;
    grab.addEventListener('pointerdown', function (e) { y0 = e.clientY; t0 = e.timeStamp; dy = 0; moved = false; try { grab.setPointerCapture(e.pointerId); } catch (x) {} });
    grab.addEventListener('pointermove', function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); if (dy > 4) moved = true; if (moved) sheet.style.transform = 'translateY(' + dy + 'px)'; });
    function end(e) {
      if (y0 === null) return; var h = sheet.getBoundingClientRect().height, fast = dy > 24 && dy / Math.max(1, e.timeStamp - t0) > .6; y0 = null;
      if (!moved) return;   // a tap: the click does it
      if (dy > h / 3 || fast) { if (level === 'share') { sheet.style.transform = ''; toLevel('list'); } else close(); }
      else if (!still() && sheet.animate) { sheet.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }); sheet.style.transform = ''; }
      else sheet.style.transform = '';
    }
    grab.addEventListener('pointerup', end); grab.addEventListener('pointercancel', end);
    grab.addEventListener('click', function () { if (moved) { moved = false; return; } stepBack(); });
  })();

  /* ---------- Remove, Undo, Clear all ---------- */
  function offerUndo(items, msg) {
    clearTimeout(undoT); undo = { items: items, msg: msg };
    undoT = setTimeout(function () { undo = null; if (isOpen && level === 'list') draw(true); }, 8000);
  }
  sheet.addEventListener('click', function (e) {
    var t = e.target, rm = t.closest('[data-sv-rm]'), go = t.closest('[data-sv-go]');
    if (rm) {
      var id = rm.dataset.svRm, i = state.added.findIndex(function (x) { return x.id === id; }), r = rows().filter(function (x) { return x.id === id; })[0]; if (i < 0) return;
      var gone = state.added.splice(i, 1)[0];
      offerUndo([{ at: i, it: gone }], 'Removed ' + (r ? r.name : 'it') + '.');
      commit(); draw(true);
      var u = sheet.querySelector('#v2-sv-undo'); if (u) u.focus({ preventScroll: true });
      tp.say((r ? r.name : 'It') + ' removed from your plan. Undo is available.');
      return;
    }
    if (t.closest('#v2-sv-undo')) {
      if (!undo) return;
      undo.items.slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (u) { state.added.splice(Math.min(u.at, state.added.length), 0, u.it); });
      var n = undo.items.length; clearTimeout(undoT); undo = null; commit(); draw();
      tp.say('Undone. ' + n + (n === 1 ? ' thing is' : ' things are') + ' back in your plan.');
      return;
    }
    if (t.closest('#v2-sv-clear')) { confirming = true; draw(true); sheet.querySelector('#v2-sv-cno').focus({ preventScroll: true }); return; }
    if (t.closest('#v2-sv-cno')) { confirming = false; draw(true); sheet.querySelector('#v2-sv-clear').focus({ preventScroll: true }); return; }
    if (t.closest('#v2-sv-cyes')) {
      var took = []; state.added.forEach(function (x, i) { if (isMine(x)) took.push({ at: i, it: x }); });
      state.added = state.added.filter(function (x) { return !isMine(x); });
      confirming = false; offerUndo(took, matchRows().length ? 'What you added is cleared.' : 'Your plan is cleared.'); commit(); draw(true);
      var u2 = sheet.querySelector('#v2-sv-undo'); if (u2) u2.focus({ preventScroll: true });
      tp.say((matchRows().length ? 'What you added is cleared. Your team\'s matches stay.' : 'Your plan is cleared.') + ' Undo is available.');
      return;
    }
    if (t.closest('#v2-sv-share')) { toLevel('share'); return; }
    if (go) {
      var what = go.dataset.svGo; close();
      if (what === 'play' && window.v2Play) window.v2Play.open(document.querySelector('#tp-home-kick button.tp-home-cta'));
      if (what === 'places' && window.v2Play) window.v2Play.places(document.getElementById('v2-kick-places'));
      return;
    }
    shareClick(e);
  });

  /* ---------- Save & share: the older prototypes' options that work for a plain list ----------
     Carried over: Copy plan (plain, or worded for an AI assistant), Email (the send is pretend, as before), Add to
     maps (each place by name), Download table and Copy for a spreadsheet. Add to calendar is for watch parties only,
     the one kind of save with a date. Left out: the route through every stop and the day-by-day formats, which need
     days and an order. */
  var fmt = 'plain', openRow = '';
  function textOf(f) {
    var rs = rows(), t = team(), out = [], by = function (k) { return rs.filter(function (r) { return r.type === k; }); };
    out.push(f === 'ai' ? 'I am planning a trip to New South Wales for the Rugby World Cup 2027' + (t ? ', following ' + t : '') + '. These are the things I have saved. Help me fit them around the matches, and suggest what is missing.' : 'Your plan: Rugby World Cup 2027 in NSW' + (t ? ' (following ' + t + ')' : ''));
    [['Match', 'Matches'], ['Place', 'Places'], ['Idea', 'Ideas'], ['Fan zone or pub', 'Fan zones and pubs'], ['Watch party', 'Watch parties'], ['Article', 'Reading']].forEach(function (g) {
      var l = by(g[0]); if (!l.length) return;
      out.push('', g[1]);
      l.forEach(function (r) { out.push('- ' + r.name + (r.away ? ' (interstate)' : '') + ': ' + r.line + (r.type === 'Place' && r.place.travel ? '. ' + r.place.travel + ' (estimate)' : r.type === 'Idea' && r.place.travel ? '. ' + r.place.travel : '')); });
    });
    return out.join('\n');
  }
  function table(sep) {
    var q = function (s) { s = String(s || ''); return sep === ',' ? '"' + s.replace(/"/g, '""') + '"' : s.replace(/\s+/g, ' '); };
    return [['Name', 'Type', 'Nearest host city', 'Fits around', 'Travel or location']].concat(rows().map(function (r) {
      var p = r.place;
      if (r.type === 'Match') return [r.name, 'Match', p ? CITY[p.host_city] : 'Interstate', r.fix.d + (r.fix.k ? ', ' + r.fix.k + ' Sydney time' : ''), p ? r.fix.v : 'Fan Zones and Villages TBA'];
      return [r.name, r.type, p ? CITY[p.host_city] : '', r.type === 'Article' ? '' : (r.type === 'Watch party' ? p.match.d + ': ' + p.match.t : r.line), p ? (p.kind === 'watch' || p.kind === 'spot' ? p.location : p.kind === 'idea' ? (p.travel || '') : (p.travel ? p.travel + ' (estimate)' : '')) : r.line];
    })).map(function (row) { return row.map(q).join(sep); }).join('\n');
  }
  /* The team's matches in a calendar (30 Nov 2026): every match of the team picked, NSW and interstate, at its Sydney-time
     kick-off (two hours), so "put the matches in your calendar" on the page is true */
  function teamMatches() {
    var t = team(); if (!t) return [];
    return (window.cnFixtures || []).filter(function (f) { return f.t && /^Pool /.test(f.s) && f.t.split(' v ').indexOf(t) > -1; }).sort(function (a, b) { return dateOf(a) - dateOf(b); });
  }
  /* Copy link (30 Nov 2026, as Phase 2 has it): a link ending ?plan=... carries this plan (the team and everything saved) as it
     is now; opening it puts the plan in that browser (the restore runs first in the page) */
  function planLink() {
    var rec = {};
    try { rec.p = JSON.parse(localStorage.getItem('tp-pick-v1') || 'null'); } catch (e) {}
    var code = btoa(unescape(encodeURIComponent(JSON.stringify(rec)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    var u = new URL(location.href), keep = new URLSearchParams();
    ['phone'].forEach(function (k) { if (u.searchParams.has(k)) keep.set(k, u.searchParams.get(k)); });
    keep.set('plan', code);
    return u.origin + u.pathname + '?' + keep.toString().replace(/=(?=&|$)/g, '');
  }
  function calLinks(e) {
    var m = /(\d+) (\w+)/.exec(e.d), y = 2027, mo = MON[m[2]], d = +m[1], enc = encodeURIComponent, pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var k = e.k && /(\d+):(\d+)(am|pm)/.exec(e.k), g, o;
    if (k) {
      var h = (+k[1] % 12) + (k[3] === 'pm' ? 12 : 0), a = new Date(Date.UTC(y, mo, d, h - 11, +k[2])), z = new Date(a.getTime() + 2 * 36e5);   // Sydney is UTC+11 in Oct and Nov
      var gz = function (x) { return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
      g = gz(a) + '/' + gz(z);
      o = '&startdt=' + enc(a.toISOString().replace(/\.\d{3}/, '')) + '&enddt=' + enc(z.toISOString().replace(/\.\d{3}/, ''));
    } else {
      var day = function (n) { var x = new Date(Date.UTC(y, mo, d + n)); return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()); };
      g = day(0).replace(/-/g, '') + '/' + day(1).replace(/-/g, ''); o = '&allday=true&startdt=' + day(0) + '&enddt=' + day(1);
    }
    var note = 'From your Rugby World Cup 2027 plan.';
    return { google: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + enc(e.what) + '&dates=' + g + '&details=' + enc(note) + '&location=' + enc(e.where) + '&ctz=Australia/Sydney',
      outlook: 'https://outlook.live.com/calendar/0/action/compose?rru=addevent&subject=' + enc(e.what) + '&location=' + enc(e.where) + '&body=' + enc(note) + o };
  }
  function srow(id, name, cap, expands) {
    var on = openRow === id;
    return '<li><button type="button" class="v2-ss-row" data-ss="' + id + '"' + (expands ? ' aria-expanded="' + (on ? 'true' : 'false') + '"' : '') + '><span class="v2-ss-text"><span class="v2-ss-name">' + name + '</span><span class="v2-ss-cap">' + cap + '</span></span><span class="v2-ss-state" data-ss-state="' + id + '" role="status"></span></button>' + (on ? panel(id) : '') + '</li>';
  }
  function panel(id) {
    var rs = rows();
    if (id === 'copy') return '<div class="v2-ss-panel"><div class="v2-ss-fmt" role="group" aria-label="Format">' + [['plain', 'Plain text'], ['ai', 'For AI assistant']].map(function (f) { return '<button type="button" class="tp-chip" data-ss-fmt="' + f[0] + '" aria-pressed="' + (fmt === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div>' +
      '<pre class="v2-ss-pre" id="v2-ss-pre" tabindex="0">' + esc(textOf(fmt)) + '</pre><button type="button" class="tp-home-cta" data-ss-do="copy">Copy</button></div>';
    if (id === 'mail') return '<div class="v2-ss-panel"><label class="visually-hidden" for="v2-ss-email">Email address</label><input class="cn-field v2-ss-field" id="v2-ss-email" type="email" autocomplete="email" placeholder="name@example.com" aria-describedby="v2-ss-err" />' +
      '<p class="v2-ss-err" id="v2-ss-err" role="alert" hidden>Enter an email like name@example.com</p><button type="button" class="tp-home-cta" data-ss-do="send">Send my plan</button></div>';
    /* Add to calendar and Add to maps (30 Nov 2026), as Phase 2 lists them: one line per match, watch party or place, with its
       when and where, and a link for each app (Google Calendar and Outlook; Google Maps and Apple Maps) */
    if (id === 'cal') {
      var evs = teamMatches().map(function (f) { return { what: f.t, when: f.d + (f.k ? ', ' + f.k : ''), where: f.v + ', ' + (f.a || f.p || ''), d: f.d, k: f.k }; })
        .concat(rs.filter(function (r) { return r.type === 'Watch party'; }).map(function (r) { return { what: 'Watch ' + r.place.match.t + ' at ' + r.name, when: r.place.match.d + (r.fix && r.fix.k ? ', ' + r.fix.k : ''), where: r.place.location || r.name, d: r.place.match.d, k: r.fix && r.fix.k }; }));
      if (!evs.length) return '<p class="v2-ss-none">Nothing with a date yet. Pick a team and their matches show here.</p>';
      return '<ul class="tp-ss-cal v2-ss-apps">' + evs.map(function (e) {
        var l = calLinks(e), nm = esc(e.what);
        return '<li><span class="tp-ss-cal-what">' + nm + '</span><span class="tp-ss-cal-when">' + esc(e.when) + ', ' + esc(e.where) + '</span><span class="tp-ss-cal-links">' +
          '<a href="' + esc(l.google) + '" target="_blank" rel="noopener" aria-label="Add ' + nm + ' to Google Calendar, opens in a new tab">Google Calendar</a>' +
          '<a href="' + esc(l.outlook) + '" target="_blank" rel="noopener" aria-label="Add ' + nm + ' to Outlook, opens in a new tab">Outlook</a></span></li>';
      }).join('') + '</ul>';
    }
    if (id === 'maps') {
      var ps = rs.filter(function (r) { return r.place; });   // NSW matches, places, ideas, fan zones and pubs, and watch parties
      if (!ps.length) return '<p class="v2-ss-none">Nothing to map yet. Places you add from Drop goal show here.</p>';
      return '<ul class="tp-ss-cal v2-ss-apps">' + ps.map(function (r) {
        var q = encodeURIComponent((r.place.kind === 'watch' || r.place.kind === 'match' ? r.place.location : r.name) + ', NSW, Australia'), nm = esc(r.name);
        return '<li><span class="tp-ss-cal-what">' + nm + '</span><span class="tp-ss-cal-when">' + esc(r.line) + '</span><span class="tp-ss-cal-links">' +
          '<a href="https://www.google.com/maps/search/?api=1&amp;query=' + q + '" target="_blank" rel="noopener" aria-label="Open ' + nm + ' in Google Maps, opens in a new tab">Google Maps</a>' +
          '<a href="https://maps.apple.com/?q=' + q + '" target="_blank" rel="noopener" aria-label="Open ' + nm + ' in Apple Maps, opens in a new tab">Apple Maps</a></span></li>';
      }).join('') + '</ul>';
    }
    return '';
  }
  /* The same options as Phase 2 (30 Nov 2026), in its three groups and words: Share (the phone's own share options, Copy link),
     Keep a copy (Email, Copy plan) and Open in your apps (calendar, maps, table, spreadsheet). Every row is always there; one
     with nothing to show yet says so when opened */
  function shareHtml() {
    // Share (the phone's own share options) is for phones only (1 Dec 2026): on the desktop layout (the page filling a window 1024px or
    // wider: html.pv-device, as the desktop styles use) it is left out. The viewer's phone frame on a desktop screen is a phone, so keeps it
    var desk = document.documentElement.classList.contains('pv-device') && matchMedia('(min-width: 1024px)').matches;
    return '<h3 class="v2-ss-h">Share</h3><ul class="v2-ss-list">' +
      (desk ? '' : srow('share', 'Share', 'Opens your phone’s own share options.', false)) +
      srow('link', 'Copy link', 'A link that opens this plan as it is now.', false) + '</ul>' +
      '<h3 class="v2-ss-h">Keep a copy</h3><ul class="v2-ss-list">' +
      srow('mail', 'Email', 'Your plan comes as a PDF attachment.', true) +
      srow('copy', 'Copy plan', 'Copy text for an AI assistant or your notes app.', true) + '</ul>' +
      '<h3 class="v2-ss-h">Open in your apps</h3><ul class="v2-ss-list">' +
      srow('cal', 'Add to calendar', 'Google Calendar or Outlook', true) +
      srow('maps', 'Add to maps', 'Google Maps or Apple Maps', true) +
      srow('csv', 'Download table', 'A .csv for Excel, Sheets or Numbers', false) +
      srow('tsv', 'Copy for a spreadsheet', 'Paste straight into cells', false) + '</ul>';
  }
  function said(id, msg) { var s = sheet.querySelector('[data-ss-state="' + id + '"]'); if (s) { s.textContent = msg; setTimeout(function () { if (s.isConnected) s.textContent = ''; }, 4000); } tp.say(msg); }
  function copy(text, id, ok) {
    var fail = function () { var pre = sheet.querySelector('#v2-ss-pre'); if (pre) { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } said(id, 'Copying was blocked. Select the text and copy it.'); };
    try { navigator.clipboard.writeText(text).then(function () { said(id, ok); }, fail); } catch (e) { fail(); }
  }
  function shareClick(e) {
    var t = e.target, row = t.closest('[data-ss]'), f = t.closest('[data-ss-fmt]'), act = t.closest('[data-ss-do]');
    if (f) { fmt = f.dataset.ssFmt; draw(true); sheet.querySelector('[data-ss-fmt="' + fmt + '"]').focus({ preventScroll: true }); return; }
    if (act) {
      if (act.dataset.ssDo === 'copy') copy(textOf(fmt), 'copy', 'Copied');
      if (act.dataset.ssDo === 'send') {
        var inp = sheet.querySelector('#v2-ss-email'), err = sheet.querySelector('#v2-ss-err'), ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim());
        err.hidden = ok; inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) { inp.focus(); return; }
        var to = inp.value.trim(); openRow = ''; draw(true); said('mail', 'Sent to ' + to); sheet.querySelector('[data-ss="mail"]').focus({ preventScroll: true });
      }
      return;
    }
    if (!row) return;
    var id = row.dataset.ss;
    if (id === 'csv') {
      try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([table(',')], { type: 'text/csv' })); a.download = 'your-plan.csv'; document.body.appendChild(a); a.click(); a.remove(); said('csv', 'Downloaded'); } catch (x) { said('csv', 'This browser blocked the download.'); }
      return;
    }
    if (id === 'tsv') { copy(table('\t'), 'tsv', 'Copied'); return; }
    if (id === 'link') { copy(planLink(), 'link', 'Link copied'); return; }
    if (id === 'share') {
      // The phone's own share options; where there are none, the plan is copied instead (as in Phase 2)
      if (navigator.share) navigator.share({ title: 'My Rugby World Cup 2027 plan', text: textOf('plain'), url: planLink() }).then(function () { said('share', 'Shared'); }, function () {});
      else copy(textOf('plain'), 'share', 'Copied: sharing isn’t available here');
      return;
    }
    openRow = openRow === id ? '' : id; draw(true);
    var again = sheet.querySelector('[data-ss="' + id + '"]'); if (again) again.focus({ preventScroll: true });
    if (openRow === 'mail') { var m = sheet.querySelector('#v2-ss-email'); if (m) m.focus({ preventScroll: true }); }
  }

  /* ---------- keeping everything in step ---------- */
  var layerN = null, lastTeam = null;
  function sync() {
    // a new team brings its matches in: the button bumps if it was already showing (paintBtn brings it in if not)
    var t = team(), wasShown = !!shownBtn();
    if (held === null) paintBtn(count());
    if (lastTeam !== null && t !== lastTeam && t && wasShown && matchRows().length) bump();
    lastTeam = t;
    paintAdds();
    if (isOpen) { if (level === 'share' && !count()) level = 'list'; draw(true); }
  }
  phone.addEventListener('tp:state', sync);
  // a save or remove made inside the game arrives through storage; the page's own copy is merged first (v2-view.js)
  window.addEventListener('storage', function (e) { if (e.key === 'v2:tp-pick-v1') setTimeout(sync, 0); });
  window.v2Saved = {
    open: open, close: close, isOpen: function () { return isOpen; }, count: count, added: addedN,
    /* The game's layer opens and closes (v2-view.js): back on Home, the button bumps once if the count changed */
    layer: function (on) { if (on) { layerN = count(); return; } var was = layerN; layerN = null; setTimeout(function () { sync(); if (was !== null && count() !== was && count()) bump(); }, 320); }
  };
  sync();
})();
