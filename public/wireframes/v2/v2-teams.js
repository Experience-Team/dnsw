/* Version 2, Phase 1: the team engine (2 Dec 2026). What is left of Version 2's copy of ../concepts-teams.js once the old
   planner, which never showed in Phase 1, was removed (retired parts are removed, not hidden: CLAUDE.md). Git history has the
   full file. Nothing here is shared; ids and classes keep their tp- names so the shared styles still apply.
   - The team picked, and what is in Your plan, kept in this browser under tp-pick-v1 (filed under v2: by the page's first
     script): state.picked and state.added. ?reset clears them. Every NSW match is no longer a choice: saved from before,
     it is dropped.
   - The hand of 24 team cards (#tp-picker), on Drop goal's team screen (#v2-ob-teams).
   - say() for screen readers (#tp-live), toasts, and goTo() for the page's own jumps.
   - window.v2Picker: state, save, say, esc, teams, flag, reduce, pickTeam, toast, toastHide, goTo. A pick fires tp:state on
     #tp-phone, which Pick a team, Where the matches are, Your plan and Drop goal follow. */
(function () {
  'use strict';
  var GM = (window.TP_WORDS || {}).groupMatches || 'pool matches', GM1 = (window.TP_WORDS || {}).groupMatch || 'pool match', LR = (window.TP_WORDS || {}).laterRounds || 'the knockouts', LR_C = LR.charAt(0).toUpperCase() + LR.slice(1); // A2 (21 Nov): visitor-facing stage names
  var FIX = window.cnFixtures, phoneEl = document.getElementById('tp-phone');
  if (!phoneEl || !Array.isArray(FIX)) return;
  var live = document.getElementById('tp-live');
  var body = phoneEl.querySelector('.cn-body');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wideMq = matchMedia('(min-width: 1024px)');
  function wide() { return wideMq.matches && document.documentElement.classList.contains('pv-device'); }

  /* ---------- Data ---------- */
  var CODE = { 'Argentina': 'ARG', 'Australia': 'AUS', 'Canada': 'CAN', 'Chile': 'CHI', 'England': 'ENG', 'Fiji': 'FIJ', 'France': 'FRA', 'Georgia': 'GEO', 'Hong Kong China': 'HKG', 'Ireland': 'IRE', 'Italy': 'ITA', 'Japan': 'JPN', 'New Zealand': 'NZL', 'Portugal': 'POR', 'Romania': 'ROU', 'Samoa': 'SAM', 'Scotland': 'SCO', 'South Africa': 'RSA', 'Spain': 'ESP', 'Tonga': 'TGA', 'USA': 'USA', 'Uruguay': 'URU', 'Wales': 'WAL', 'Zimbabwe': 'ZIM' };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function ord(d) { var p = d.split(' '); return MON.indexOf(p[2]) * 100 + +p[1]; }
  var pool = FIX.filter(function (f) { return f.t && /^Pool /.test(f.s); }).sort(function (a, b) { return ord(a.d) - ord(b.d) || (a.k || '').localeCompare(b.k || ''); });
  var TEAMS = {};
  pool.forEach(function (f) {
    f.t.split(' v ').forEach(function (n) {
      var t = TEAMS[n] = TEAMS[n] || { name: n, code: CODE[n] || n.slice(0, 3).toUpperCase(), pool: f.s, matches: [] };
      t.matches.push(f);
    });
  });
  /* Team flags from the Rugby World Cup Figma Flag Pack (node 170:129), one SVG per team in v2/flags/ (25 x 16). Decorative
     everywhere: the team name is always said alongside. */
  var FLAG_FILE = { 'Argentina': 'argentina', 'Australia': 'australia', 'Canada': 'canada', 'Chile': 'chile', 'England': 'england', 'Fiji': 'fiji', 'France': 'france', 'Georgia': 'georgia', 'Hong Kong China': 'hongkong', 'Ireland': 'ireland', 'Italy': 'italy', 'Japan': 'japan', 'New Zealand': 'newzealand', 'Portugal': 'portugal', 'Romania': 'romania', 'Samoa': 'samoa', 'Scotland': 'scotland', 'South Africa': 'southafrica', 'Spain': 'spain', 'Tonga': 'tonga', 'USA': 'unitedstates', 'Uruguay': 'uruguay', 'Wales': 'wales', 'Zimbabwe': 'zimbabwe' };
  var FLAG = {};
  Object.keys(FLAG_FILE).forEach(function (n) { FLAG[n] = '<img class="tp-fl" src="v2/flags/' + FLAG_FILE[n] + '.svg" alt="" width="25" height="16" decoding="async">'; });
  var names = Object.keys(TEAMS).sort();
  names.forEach(function (n) { TEAMS[n].nsw = TEAMS[n].matches.filter(function (f) { return !f.a; }).length; });
  var CARDS = names.map(function (n) { return TEAMS[n]; });
  /* One counting rule for every count of matches on the page (summary, card, bar, plan): pool matches and knockouts
     are named apart whenever both are in the count, for example "9 pool matches + 8 knockouts". A team's knockouts are
     not known until the pools finish, so a team's count is pool matches only. short: the bar's tighter form
     ("9 pool + 8 knockouts"). num: wraps each number (the plan sets them bold). */
  function countPhrase(fs, opts) {
    opts = opts || {};
    var p = fs.filter(function (f) { return /^Pool /.test(f.s); }).length, k = fs.length - p, n = opts.num || String;
    var P = n(p) + ' ' + (p === 1 ? GM1 : GM), K = (window.TP_WORDS || {}).laterRoundMatches ? TP_WORDS.laterRoundMatches(n(k), k) : n(k) + ' ' + (k === 1 ? 'knockout' : 'knockouts');
    if (p && k) return opts.short ? n(p) + ' group + ' + K : P + ' + ' + K; // A2 follow-up (21 Nov)
    return p ? P : k ? K : 'No matches';
  }

  /* ---------- State, kept in this browser ----------
     The plan record (docs/phase-1/architecture.md §5): { v: 1, picked: [team names], added: [entries] }. v is the format's
     version. A record saved before versions (no v) is the same shape, so it reads as version 1 and gains v on the next
     save. A record from a newer version than this code knows is left as it is: the page starts empty and doesn't write
     over it until the person changes something. readPlan is the one way a record comes in, whether saved in this browser
     or opened from a shared ?plan= link (the page's head script puts the link's plan in storage first), so both are
     checked the same way: unknown teams go, entries need a string id and day of sensible length, duplicates go, and the
     list is capped. What an entry points at (a place, an article) is looked up in the data when it is shown, and an
     entry whose target is gone is skipped there (v2-saved.js rowOf). */
  var KEY = 'tp-pick-v1', PLAN_V = 1, MAX_ADDED = 200, MAX_STR = 200;
  var state = { picked: [], added: [] };
  function okStr(x) { return typeof x === 'string' && x.length <= MAX_STR; }
  function readPlan(rec) {
    var out = { picked: [], added: [] };
    if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return out;
    var v = rec.v === undefined ? 1 : rec.v;   // before versions: the same shape as version 1
    if (typeof v !== 'number' || v > PLAN_V) return out;
    // Every NSW match is no longer a choice (24 Nov): saved from before, under any of its names, it is dropped
    if (Array.isArray(rec.picked)) out.picked = rec.picked.filter(function (n, i, a) { return okStr(n) && TEAMS[n] && a.indexOf(n) === i; });
    if (Array.isArray(rec.added)) {
      var seen = {};
      out.added = rec.added.filter(function (x) {
        if (!x || typeof x !== 'object' || !okStr(x.id) || !okStr(x.day) || seen[x.id]) return false;
        if (x.kind !== undefined && !okStr(x.kind)) return false;
        seen[x.id] = true; return true;
      }).slice(0, MAX_ADDED);
    }
    return out;
  }
  try {
    if (/[?&]reset\b/.test(location.search)) localStorage.removeItem(KEY);
    state = readPlan(JSON.parse(localStorage.getItem(KEY) || 'null'));
  } catch (e) { /* storage blocked or the record unreadable: the picker still works, it just starts empty */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ v: PLAN_V, picked: state.picked, added: state.added })); } catch (e) {}
  }
  // What is on screen has changed: the page's sections and the annotation layer follow
  function notesOnly() { phoneEl.dispatchEvent(new CustomEvent('tp:state')); }
  function say(msg) { if (!live) return; live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30); }
  function isPicked(c) { return state.picked.indexOf(c.name) > -1; }
  function nswCount(c) { return c.nsw > 1 ? c.nsw + ' in NSW' : c.nsw === 1 ? '1 in NSW. ' + LR_C + ' are in NSW too' : 'all interstate, with screenings in NSW. ' + LR_C + ' are in NSW'; }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

  /* ---------- A pick ---------- */
  var TICK = '<svg class="tp-card-tick" width="14" height="12" viewBox="0 0 12 10" aria-hidden="true"><path d="M1 5l3.5 3.5L11 1.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  var NSW_MARK = '<span class="tp-nsw-mark" aria-hidden="true">NSW</span>';
  function cardLabel(c) { return c.name; }
  var seq = CARDS.map(function (c, i) { return i; });
  // a pick puts the team's matches in Your plan (2 Dec 2026, v2-saved.js), so the line says so
  function pickLine(c, on) { return on ? c.name + ' picked: ' + countPhrase(c.matches) + ', ' + nswCount(c) + '. Their matches are in your plan' : c.name + ' removed'; }
  // Pick or unpick a team: saved, the cards show it, screen readers hear it, and the page follows (tp:state)
  function toggle(i) {
    var c = CARDS[i], on = !isPicked(c);
    if (on) state.picked.push(c.name); else state.picked = state.picked.filter(function (n) { return n !== c.name; });
    return publishPick(c, on);
  }
  function publishPick(c, on) {
    save();
    sync2(true);
    var msg = pickLine(c, on);
    say(msg + '.');
    notesOnly();
    return msg;
  }

  /* ---------- The hand of cards (Figma node 282:26254) ----------
     All 24 teams at once, in rows on overlapping arcs, each card turned about a pivot below its row, later rows lying
     over earlier ones so each card's code and flag show at its top. Picks go through toggle(), so picks, Undo, the
     plan, saving and the Your teams sheet behave the same wherever they are made. (The original single fan, and the
     switch between the two, were removed on 23 Nov.)
     Geometry from the Figma frame (462 wide), scaled to the phone: per-column angles, a 214px radius, rows 67px apart.
     In Phase 1 the hand lives on Drop goal's team screen (#v2-ob-teams). The planner's Grid / Fan and Plays in NSW
     switches went with the planner (2 Dec 2026). */
  var fan2Wrap = document.getElementById('tp-fan2-wrap'), fan2 = document.getElementById('tp-fan2');
  var cards2 = null, f2Dealt = false, f2Focus = 0;
  function handFocusEl() { return fan2 && fan2.querySelector('.tp-card2[tabindex="0"]'); }
  if (fan2) {
    fan2.innerHTML = CARDS.map(function (c, i) {
      return '<button type="button" class="tp-card2" data-i="' + i + '" tabindex="-1" aria-pressed="false" aria-label="' +
        esc(cardLabel(c)) + '"><span class="tp-card2-code">' + esc(c.code) + '</span>' +
        (FLAG[c.name] ? '<span class="tp-card2-flag" aria-hidden="true">' + FLAG[c.name] + '</span>' : '') +
        // The full name, under the flag, in the hand and the grid (21 Nov); screen readers hear it in the label
        '<span class="tp-card2-name" aria-hidden="true">' + esc(c.name) + '</span>' + (c.nsw > 0 ? NSW_MARK : '') + TICK + '</button>';
    }).join('');
    cards2 = Array.prototype.slice.call(fan2.children);
  }
  // Where card k of the visible hand sits: its row of six (a short last row takes the middle angles), and the box and
  // pivot that turn it into place
  /* The hand, laid out for its real width (21 Nov): each card shows its code, flag and full country name. Five cards
     to an arc; the name is the largest size from 14 down to 12px at which every word fits its card. Where even 12px
     does not fit (narrow phones, the wider system font of the wireframe) the arcs take four cards, then three, so the
     hand grows taller rather than the type smaller. Each row is as tall as its longest name needs, so the row below
     never covers a name. Nothing is scaled, so the size set is the size seen. */
  var HG = null, HG_KEY = '';
  function wordW(fs) {
    var pr = handGeo.probe || (handGeo.probe = document.createElement('span'));
    if (!pr.isConnected) { pr.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:nowrap;visibility:hidden'; fan2.appendChild(pr); }
    var n0 = fan2.querySelector('.tp-card2-name'), cs = getComputedStyle(n0);
    pr.style.fontFamily = cs.fontFamily; pr.style.fontWeight = cs.fontWeight; pr.style.fontSize = fs + 'px';
    var m = 0;
    CARDS.forEach(function (c) { c.name.split(' ').forEach(function (w) { pr.textContent = w; m = Math.max(m, pr.getBoundingClientRect().width); }); });
    return Math.ceil(m);
  }
  function handGeo(n) {
    var W = fan2Wrap.clientWidth || 390, key = W + '|' + document.documentElement.className + '|' + n;
    if (HG && HG_KEY === key) return HG;
    var avail = W - 24 - 20, PAD = 6, OVER = 6, pick = null;
    wordW(14); // makes the probe
    for (var N = avail >= 700 ? 6 : 5; N >= 3 && !pick; N--) { // six to a row only where the hand is 744px or wider (the desktop Home split, 26 Nov 2026): the cards keep their size and 24 teams make four even rows
      var sp = avail / N, inner = sp - PAD * 2;
      for (var fs = 14; fs >= 12; fs--) if (wordW(fs) <= inner) { pick = { N: N, sp: sp, fs: fs }; break; }
    }
    if (!pick) pick = { N: 3, sp: avail / 3, fs: 12 };
    var w = pick.sp + OVER, R = 900;
    fan2.style.setProperty('--hand-fs', pick.fs + 'px');
    // Each name's height at the card's final width, measured off to the side (the cards may be gliding to a new width),
    // under where the code and flag end; the tallest in each row gives that row its height
    var n0 = fan2.querySelector('.tp-card2-name'), ncs = getComputedStyle(n0), pr = handGeo.probe;
    var top0 = n0.offsetTop, rows = [], rowsN = Math.ceil(n / pick.N);
    pr.style.whiteSpace = 'normal'; pr.style.width = (w - PAD * 2 - 4 - parseFloat(ncs.marginInlineEnd)).toFixed(1) + 'px'; pr.style.fontSize = pick.fs + 'px';
    pr.style.lineHeight = '1.2'; pr.style.textWrap = 'balance'; pr.style.display = 'block';
    for (var r = 0; r < rowsN; r++) rows.push(0);
    seq.forEach(function (i, k) { if (k >= n) return; pr.textContent = CARDS[i].name; rows[Math.floor(k / pick.N)] = Math.max(rows[Math.floor(k / pick.N)], top0 + pr.offsetHeight); });
    pr.style.whiteSpace = 'nowrap'; pr.style.width = ''; pr.style.display = '';
    var strips = rows.map(function (end) { return end + 10 + 10; }), /* 10 more: a picked card sits 10px up, and must not cover the name above it */ h = Math.max.apply(null, strips) + 26, tops = [], t = 18;
    strips.forEach(function (st) { tops.push(t); t += st; });
    var rc = R + h / 2, step = pick.sp / rc * 180 / Math.PI;
    var sag = rc * (1 - Math.cos(((pick.N - 1) / 2) * step * Math.PI / 180));
    HG = { N: pick.N, fs: pick.fs, w: w, h: h, R: R, step: step, tops: tops, cx: W / 2, height: Math.ceil(tops[tops.length - 1] + h + sag + 16) };
    // Measured before the names could be: hidden, every height reads zero, and the rows fold onto each other (as they did on
    // Drop goal's team screen on desktop). Keep nothing, and measure again on the next frame (30 Nov 2026; build notes in CLAUDE.md)
    // Only while the hand is on screen, and a few tries at most: hidden, it is measured again when it is shown (lent, or a resize)
    if (!(top0 > 0) || !(rows[0] > top0)) {
      HG_KEY = '';
      if (fan2.offsetParent && !handGeo.again && (handGeo.tries = (handGeo.tries || 0) + 1) <= 3) handGeo.again = requestAnimationFrame(function () { handGeo.again = 0; fitHand(); sync2(false); });
      return HG;
    }
    handGeo.tries = 0;
    HG_KEY = key;
    return HG;
  }
  function slot2(k, n) {
    var g = handGeo(n), N = g.N, row = Math.floor(k / N), col = k % N, inRow = Math.min(N, n - row * N), a = (col - (inRow - 1) / 2) * g.step;
    return { left: g.cx - g.w / 2, top: g.tops[row], w: g.w, h: g.h, ox: g.w / 2, oy: g.h / 2 + g.R, a: a, z: row * 10 + col };
  }
  function sync2(animate) {
    if (!cards2) return;
    var vis = seq.filter(function (i) { return true; }), n = vis.length;
    f2Focus = Math.max(0, Math.min(n - 1, f2Focus));
    cards2.forEach(function (b, i) {
      var k = vis.indexOf(i), c = CARDS[i], on = isPicked(c);
      b.classList.toggle('is-out', k < 0);
      b.classList.toggle('is-picked', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.tabIndex = k === f2Focus ? 0 : -1;
      if (k < 0) return; // a card out of the hand (In NSW on) keeps its last place and fades
      var sl = slot2(k, n);
      if (!animate) b.style.transition = 'none';
      b.style.left = sl.left.toFixed(1) + 'px'; b.style.top = sl.top.toFixed(1) + 'px';
      b.style.width = sl.w.toFixed(1) + 'px'; b.style.height = sl.h.toFixed(1) + 'px';
      b.style.transformOrigin = sl.ox.toFixed(1) + 'px ' + sl.oy.toFixed(1) + 'px';
      b.style.setProperty('--a', sl.a + 'deg');
      b.style.transform = 'rotate(' + sl.a + 'deg) translateY(' + (on ? -10 : 0) + 'px)';
      b.style.zIndex = sl.z;
      if (!animate) { void b.offsetWidth; b.style.transition = ''; }
    });
    if (HG) fan2Wrap.style.height = HG.height + 'px'; // the box follows the hand's real height
  }
  function showVariant(animate) {
    if (!fan2) return;
    fan2Wrap.hidden = false;
    fitHand();
    sync2(!!animate);
    deal2();
  }
  // The hand's box takes the hand's real height (handGeo); nothing is scaled
  function fitHand() {
    if (!fan2) return;
    fan2.style.transform = '';
    HG_KEY = ''; // a new width or font: measure again
    var n = seq.length; handGeo(n);
    fan2Wrap.style.height = HG.height + 'px';
  }
  window.addEventListener('resize', function () { fitHand(); sync2(false); });
  // The hand is measured in its own font: once the web font has loaded (high fidelity), measure again
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!fan2) return; HG_KEY = ''; fitHand(); sync2(false); });
  // The deal: the first time the stacked hand comes into view its cards come up into place, row by row
  function deal2() {
    if (f2Dealt) return;
    var go = function () {
      if (f2Dealt) return;
      f2Dealt = true;
      if (reduce.matches || !fan2.animate) return;
      cards2.forEach(function (b) {
        var k = seq.indexOf(+b.dataset.i); if (k < 0) return;
        b.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: Math.floor(k / (HG ? HG.N : 5)) * 90 + (k % (HG ? HG.N : 5)) * 25, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' });
      });
    };
    if (!('IntersectionObserver' in window)) { go(); return; }
    // Against the screen, not the page's scroller: the hand is on Drop goal's team screen, a layer over the page (2 Dec 2026;
    // watched against the page, it never dealt)
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); } }, { threshold: .3 });
    io.observe(fan2);
  }
  if (fan2) {
    fan2.addEventListener('click', function (e) {
      var b = e.target.closest('.tp-card2'); if (!b) return;
      var i = +b.dataset.i;
      f2Focus = Math.max(0, seq.indexOf(i));
      var on = !isPicked(CARDS[i]);
      // The pick is singled out: the card rises out of its row, a little larger and above its neighbours, then settles
      // (lifted a little while it stays picked). Reduced motion: no movement; the colour and tick still change.
      if (!reduce.matches && b.animate) {
        if (b._pull) b._pull.cancel();
        b.classList.add('is-pulling');
        // The card turns about a point far below it (the arc's centre), so growing it would also lift it that far:
        // the growth is offset so the card rises by its own small amount (21 Nov)
        var sc = on ? 1.14 : 1.06, piv = HG ? HG.R : 0;
        b._pull = b.animate([{ translate: '0 0', scale: '1' }, { translate: '0 ' + ((on ? -18 : -10) + (sc - 1) * piv).toFixed(1) + 'px', scale: String(sc), offset: .4 }, { translate: '0 0', scale: '1' }], { duration: 640, easing: 'cubic-bezier(.65, 0, .35, 1)' });
        b._pull.onfinish = b._pull.oncancel = function () { b.classList.remove('is-pulling'); b._pull = null; };
      }
      toggle(i, b);
    });
    fan2.addEventListener('keydown', function (e) {
      var k = e.key, n = seq.length, cur = f2Focus, to = null, rowN = HG ? HG.N : 5; // a row of the hand
      if (k === 'ArrowRight') to = cur + 1;
      else if (k === 'ArrowLeft') to = cur - 1;
      else if (k === 'ArrowDown') to = cur + rowN < n ? cur + rowN : cur;
      else if (k === 'ArrowUp') to = cur - rowN >= 0 ? cur - rowN : cur;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = n - 1;
      else if (/^[a-z]$/i.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        for (var d = 1; d <= n; d++) { var p = (cur + d) % n; if (CARDS[seq[p]].name.toLowerCase().charAt(0) === k.toLowerCase()) { to = p; break; } }
      }
      if (to === null) return;
      e.preventDefault();
      f2Focus = Math.max(0, Math.min(n - 1, to));
      sync2(true);
      cards2[seq[f2Focus]].focus({ preventScroll: true });
    });
    showVariant(false);
  }


  /* ---------- Toasts: what a change did, said where the person is ----------
     One at a time, near the foot of the screen: above the Your plan bar on a phone, at the foot of the content column
     on a desktop. One short line of body text saying what happened, and at most one link to where it shows (its label
     names where it goes, so the page only moves when asked). Stays 4 seconds, longer while the pointer or keyboard
     focus is on it; a tap on it closes it. A sheet or layer that opens after it showed puts it away, as it spoke
     for the screen underneath. Screen readers already hear each change from say(), so the toast is not a live
     region and says nothing twice. Rises 12px and fades in; reduced motion fades only. */
  var toastEl = document.createElement('div');
  toastEl.className = 'tp-toast';
  toastEl.hidden = true;
  toastEl.innerHTML = '<p class="tp-toast-txt"></p><button type="button" class="tp-toast-act"></button>';
  phoneEl.appendChild(toastEl);
  var toastT = 0, toastHeld = false, toastFn = null;
  /* Where it sits: from the bottom of the screen (16px on a phone, 24px on a desktop), and 12px above whatever is
     pinned to the bottom of the screen and showing on top there (PINNED). Only one that is actually on top counts (a bar
     under an open sheet does not), and only while its foot is at the screen's foot. Checked while the toast is up.
     The planner's pinned bars went with the planner (2 Dec 2026); Phase 1 pins nothing under a toast yet. */
  var PINNED = '';
  var toastWatch = 0;
  function onTop(el, r) {
    var x = r.left + r.width / 2, y = r.top + Math.min(6, r.height / 2);
    var hits = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    for (var i = 0; i < hits.length; i++) { if (toastEl.contains(hits[i])) continue; return el.contains(hits[i]) || hits[i] === el; }
    return false;
  }
  function toastPlace() {
    var pr = phoneEl.getBoundingClientRect(), base = wide() ? 24 : 16, b = base;
    var els = !PINNED ? [] : [].filter.call(phoneEl.querySelectorAll(PINNED), function (el) {
      if (!el.getClientRects().length) return false;
      var r = el.getBoundingClientRect();
      return r.height >= 1 && r.top < pr.bottom && r.right > pr.left && r.left < pr.right && onTop(el, r); // showing, and not under a sheet or layer (the swipe prompt takes no taps, so the hit test cannot see it; it only shows on top)
    }).map(function (el) { return el.getBoundingClientRect(); }).sort(function (x, y) { return y.bottom - x.bottom; });
    // Stack up from the foot: a thing counts if it reaches down to the level reached so far (the screen's foot first,
    // then the top of what sits there, so the map's swipe prompt above its card counts too)
    var level = pr.bottom, grew = true;
    while (grew) {
      grew = false;
      els.forEach(function (r) { if (r.bottom >= level - 40 && r.top < level) { level = r.top; grew = true; } });
    }
    if (level < pr.bottom) b = Math.max(base, Math.round(pr.bottom - level) + 12);
    toastEl.style.setProperty('--toast-b', b + 'px');
  }
  function toastHide(now) {
    clearTimeout(toastT);
    if (toastEl.hidden) return;
    if (now || reduce.matches || !toastEl.animate) { toastEl.hidden = true; toastFollow(false); return; }
    toastEl.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 180, easing: 'cubic-bezier(.4, 0, 1, 1)' }).onfinish = function () { toastEl.hidden = true; toastFollow(false); };
  }
  // The sheets and layers open over the page right now (a stacked sheet, the match sheet, the open plan, a full-screen
  // layer). A toast remembers which were up when it showed; one that opens afterwards puts the toast away
  function toastOver() {
    var pr = phoneEl.getBoundingClientRect();
    return [].filter.call(phoneEl.querySelectorAll('[role="dialog"], [role="alertdialog"]'), function (el) {
      if (el.hidden || el.inert || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') return false;
      var r = el.getBoundingClientRect();
      return r.height > 1 && r.top < pr.bottom - 1 && r.bottom > pr.top + 1;
    });
  }
  var toastUnder = [];
  function toastFollow(on) {
    clearInterval(toastWatch);
    if (on) toastWatch = setInterval(function () {
      if (toastEl.hidden) { clearInterval(toastWatch); return; }
      if (toastOver().some(function (el) { return toastUnder.indexOf(el) < 0; })) { toastHide(); return; }
      toastPlace();
    }, 100);
  }
  function toastArm() { clearTimeout(toastT); if (!toastHeld) toastT = setTimeout(function () { toastHide(); }, 4000); }
  /* key: a toast that repeats as someone adjusts something (setting days) passes one; while a toast with the same key
     is showing, the new one updates it in place, without the flash, and its six seconds start again */
  var toastKey = '';
  function toast(text, action, key) {
    var quiet = !toastEl.hidden && !!key && key === toastKey;
    toastKey = key || '';
    toastEl.querySelector('.tp-toast-txt').textContent = text;
    var act = toastEl.querySelector('.tp-toast-act');
    toastFn = action && action.fn || null;
    act.textContent = action ? action.label : ''; act.hidden = !action;
    var was = !toastEl.hidden;
    if (quiet) { toastPlace(); toastArm(); return; }
    toastEl.hidden = false;
    toastUnder = toastOver();
    toastEl.classList.add('is-placing'); toastPlace(); void toastEl.offsetWidth; toastEl.classList.remove('is-placing'); // first place without a glide
    toastFollow(true);
    if (toastEl.animate && !was) toastEl.animate(reduce.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: reduce.matches ? 150 : 260, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    else if (toastEl.animate) toastEl.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 160 }); // a new message replacing one on screen
    toastArm();
  }
  toastEl.addEventListener('click', function (e) { if (!e.target.closest('.tp-toast-act')) toastHide(); });
  toastEl.querySelector('.tp-toast-act').addEventListener('click', function () { var fn = toastFn; toastHide(true); if (fn) fn(); });
  toastEl.addEventListener('pointerenter', function () { toastHeld = true; clearTimeout(toastT); });
  toastEl.addEventListener('pointerleave', function () { toastHeld = false; toastArm(); });
  toastEl.addEventListener('focusin', function () { toastHeld = true; clearTimeout(toastT); });
  toastEl.addEventListener('focusout', function () { toastHeld = false; toastArm(); });
  // Go to a section named in a toast's link: it scrolls into view under the section nav, gently unless motion is reduced
  function goTo(sec) {
    if (!sec) return;
    var nav = phoneEl.querySelector('.tp-cap-wrap'), top = nav ? nav.offsetHeight + 24 : 16;
    body.scrollTo({ top: body.scrollTop + sec.getBoundingClientRect().top - body.getBoundingClientRect().top - top, behavior: reduce.matches ? 'auto' : 'smooth' });
    var h = sec.querySelector('h2, h3'); if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  window.v2Picker = {
    state: state, save: function () { save(); }, say: say, esc: esc, teams: TEAMS, reduce: reduce,
    flag: function (n) { return FLAG[n] || ''; },
    // Replace the whole selection before notifying the map, plan and live region.
    followTeam: function (name) {
      if (name && state.picked.length === 1 && state.picked[0] === name) return;
      var c = TEAMS[name || state.picked[0]];
      if (!c) return;
      state.picked = name ? [name] : [];
      publishPick(c, !!name);
    },
    pickTeam: function (n) { var c = TEAMS[n]; return c ? toggle(CARDS.indexOf(c)) : ''; },
    toast: toast, toastHide: toastHide, goTo: goTo
  };
})();
