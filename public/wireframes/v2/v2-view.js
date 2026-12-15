/* Version 2: what shows on the phone (24 Nov 2026). It takes the place of Options A to C's capsule script: Home is
   the page, the planner is not in Version 2 yet, and Drop goal opens over the whole screen.
   - The hand of cards (#tp-picker) is in Drop goal's team screen's markup (#v2-ob-teams, 2 Dec 2026), the only place it
     shows in Phase 1; Home's own Pick a team (v2-phase1.js) picks the same team. The Sections menu was removed on 1 Dec 2026.
   - Play: Play now opens the game (v2/drop-goal/, in a frame) as a full-screen layer. The close cross is
     top right; Escape and the phone's back button close it too; focus goes back to what opened it. ?view=kick opens
     it straight away. The picked teams go to the game in its address (?team=Wales,Japan), so the first kicks and all of
     them choose the places.
   - Saves: the game writes its saves into the same saved state the team cards keep (tp-pick-v1, filed under v2:), so
     they are merged back into the page's copy as they happen and a later pick never drops them.
   window.v2View keeps the shape the copied scripts expect (get, go, reveal); window.v2CapRoom is the room their
   jumps leave under the bar. */
(function () {
  'use strict';
  var phone = document.getElementById('tp-phone');
  if (!phone) return;
  var body = phone.querySelector('.cn-body'), home = document.getElementById('tp-home');
  var wrap = document.getElementById('v2-bar');
  var layer = document.getElementById('v2-play'), frame = document.getElementById('v2-game'), closeBtn = document.getElementById('v2-play-close');
  var tp = window.v2Picker;
  var still = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
  // Back closes the game (below): the browser must not also put the page's scroll back to where it remembers it, which
  // moved Home under the person. The page keeps its own place
  try { history.scrollRestoration = 'manual'; } catch (e) {}



  /* ---------- Where things go ---------- */
  function jump(el, focusEl) {
    if (!el) return;
    if (tp && tp.goTo) tp.goTo(el); else el.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
    if (focusEl) focusEl.focus({ preventScroll: true });
  }
  function go(v, from) {
    if (v === 'kick' || v === 'play') openGame(from);
    // The bar's Your plan tab (15 Dec 2026) opens the Your plan sheet where the person is; Home's own Plan buttons still go to Pick a team
    else if (v === 'plan' && from && from.closest && from.closest('#tp-cap') && window.v2Saved) window.v2Saved.open(from);
    else {
      // From an open article: Home comes back first (it goes back through the article's history entry, which puts
      // Home's scroll where it was), and the jump follows once that has settled
      var then = v === 'plan'
        ? function () { jump(document.getElementById('v2-p1-team'), document.getElementById('v2-p1-team-title')); }
        : function () { body.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' }); };
      if (window.v2Article && window.v2Article.get()) { window.v2Article.close(); setTimeout(then, 120); } else then();
    }
  }
  window.v2View = { get: function () { return 'event'; }, go: function (v) { go(v); }, reveal: function () {} };
  /* ---------- The bar (15 Dec 2026, as Phase 2's; CLAUDE.md check 1) ----------
     It sticks to the top. Scrolling down takes it up by as much as the page rises; scrolling up brings it back by as much
     as the page comes down; when scrolling stops part way it settles fully shown or fully hidden, the way the page was
     going. It shows while keyboard focus is in it. window.v2CapRoom is the room the page's jumps leave under it. */
  var off = 0, lastY = body.scrollTop, settleT = 0, down = false;
  function barH() { return wrap ? wrap.offsetHeight : 0; }
  function paint() { if (wrap) wrap.style.transform = off ? 'translateY(' + (-off) + 'px)' : ''; }
  function keyFocus() { var a = document.activeElement; return !!(wrap && a && wrap.contains(a) && a.matches(':focus-visible')); }
  function settle() {
    if (!off || off >= barH()) return;
    wrap.classList.add('is-settling');
    off = down && body.scrollTop >= barH() ? barH() : 0;
    paint();
  }
  if (wrap) {
    body.addEventListener('scroll', function () {
      var y = body.scrollTop, dy = y - lastY; lastY = y; if (dy) down = dy > 0;
      wrap.classList.remove('is-settling');
      off = keyFocus() ? 0 : Math.max(0, Math.min(barH(), off + dy, y));
      paint();
      clearTimeout(settleT); settleT = setTimeout(settle, 140);
    }, { passive: true });
    wrap.addEventListener('focusin', function () { if (keyFocus()) { wrap.classList.add('is-settling'); off = 0; paint(); } });
  }
  window.v2CapRoom = function () { return wrap && off < barH() ? barH() + 16 : 16; };

  /* ---------- Play: Drop goal over the whole screen ---------- */
  var GAME = 'v2/drop-goal/index.html';
  // The picked teams: the first kicks. Every kicker has a team (January brief): with none, the game is not loaded, and
  // opening it leads to the team screen first (v2-onboard.js)
  function teams() { return tp && tp.state && Array.isArray(tp.state.picked) ? tp.state.picked.filter(function (n) { return n !== 'Every NSW match'; }).join(',') : ''; }
  function gameUrl(t) { return GAME + (t ? '?team=' + encodeURIComponent(t) : ''); }
  var loaded = null;
  function loadGame() {
    var t = teams(); if (!t || t === loaded) return false;
    // The first load sets the frame's address; later ones replace it, so the back button never steps through old games
    if (loaded === null) frame.src = gameUrl(t);
    else try { frame.contentWindow.location.replace(gameUrl(t)); } catch (e) { frame.src = gameUrl(t); }
    loaded = t;
    return true;
  }
  var opener = null, inertWas = [], isOpen = false, leaving = null;
  /* The practice kick (v2/drop-goal/game.js): the first time the pitch is shown, and from the ? beside the cross. Seen
     is kept under v2: (v2ob-seen), so Reset shows it again; the game says when it is done or skipped */
  var SEEN = 'v2ob-seen', wantPractice = false;
  function seen() { try { return localStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }
  function gameApi() { try { return frame.contentWindow && frame.contentWindow.__dgPractice; } catch (e) { return null; } }
  function practise() { var a = gameApi(); if (a && isOpen) { wantPractice = false; a.start(); focusGame(); } else wantPractice = true; }
  // Onto the pitch: the game for the kicker (loaded again if the kicker changed), the focus, and the practice kick if
  // it has not been seen
  function enter() {
    var fresh = loadGame();
    if (!seen()) { if (fresh) wantPractice = true; else practise(); }
    else if (!fresh) try { if (frame.contentWindow.__dgRetype) frame.contentWindow.__dgRetype(); } catch (e) {}   // the caption above the bar is typed again as the game shows
    focusGame();
  }
  function focusGame() { try { frame.focus(); var d = frame.contentDocument && frame.contentDocument.getElementById('dg'); if (d) d.focus({ preventScroll: true }); } catch (e) {} }
  function openGame(from, quick) {
    if (isOpen || !layer) return;
    if (leaving) { leaving.onfinish = null; leaving.cancel(); leaving = null; }
    isOpen = true; opener = from || document.activeElement;
    loadGame();
    // Everything else on the phone steps back: what was already inert stays so when the game closes
    inertWas = [].filter.call(phone.children, function (el) { return el !== layer; }).map(function (el) { var was = el.inert; el.inert = true; return [el, was]; });
    layer.hidden = false; layer.style.pointerEvents = '';
    phone.classList.add('v2-playing');
    if (window.v2Saved) window.v2Saved.layer(true);
    if (window.v2DemoSync) window.v2DemoSync();
    if (!quick && layer.animate) layer.animate(still() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
    // No team: the team screen first, by every route (v2-onboard.js). Otherwise the pitch, with the practice kick the
    // first time
    if (!teams() && window.v2Onboard) window.v2Onboard.start(); else enter();
    try { history.pushState({ v2play: true }, ''); } catch (e) {}
    if (tp && tp.say) tp.say('Drop goal opened. Back to Home is at the top left.');
  }
  function shut() {
    if (!isOpen) return;
    isOpen = false;
    if (window.v2Onboard) window.v2Onboard.close();
    inertWas.forEach(function (p) { p[0].inert = p[1]; }); inertWas = [];
    phone.classList.remove('v2-playing');
    if (window.v2Saved) window.v2Saved.layer(false);
    if (window.v2DemoSync) window.v2DemoSync();
    // Once it has gone, a result card is put away, so the game opens again on the pitch
    var done = function () { leaving = null; layer.hidden = true; layer.style.pointerEvents = ''; try { if (frame.contentWindow.__dgAway) frame.contentWindow.__dgAway(); } catch (e) {} };
    if (!still() && layer.animate) {
      layer.style.pointerEvents = 'none';   // while it leaves, a press goes to the page under it
      leaving = layer.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(32px)' }], { duration: 220, easing: 'ease-in' });
      leaving.onfinish = done;
    } else done();
    if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
    opener = null;
    if (tp && tp.say) tp.say('Drop goal closed. Back to Home.');
  }
  // The cross and Escape go back through the history entry Play made, so the phone's back button and they do the same
  function closeGame() {
    if (!isOpen) return;
    if (history.state && history.state.v2play) history.back(); else shut();
  }
  window.addEventListener('popstate', function () { if (isOpen) shut(); });
  if (layer) {
    closeBtn.addEventListener('click', closeGame);
    layer.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closeGame(); } });
    // The game is ready as the page opens, so Play now shows it at once; a pick while it is closed dresses the kicker
    frame.addEventListener('load', function () { if (!isOpen) return; focusGame(); if (wantPractice) practise(); });
    loadGame();
    phone.addEventListener('tp:state', function () { if (!isOpen) loadGame(); });
  }
  // For the game (v2/drop-goal/): Escape on its kick screen closes it, and its own full-screen list hides the cross
  var howB = document.getElementById('v2-play-how');
  var crossOff = false, cardUp = false;
  // How to play (28 Nov 2026, Phase 1 since 2 Dec 2026 with the shared game): the ? opens the game's short how-to card,
  // which offers the practice kick; it used to start a practice at once, and on a result card that threw the card away
  function howTo() { var a = null; try { a = frame.contentWindow && frame.contentWindow.__dgHow; } catch (e) {} if (a && isOpen) a.open(); else practise(); }
  if (howB) howB.addEventListener('click', howTo);
  var pracOn = false, cardOn = false;
  function syncHow() { if (howB) howB.hidden = pracOn || cardOn || crossOff; }
  // a game loaded afresh (a new kicker) starts with no practice and no card
  if (frame) frame.addEventListener('load', function () { pracOn = false; cardOn = false; });
  window.v2Play = { open: openGame, close: closeGame, isOpen: function () { return isOpen; }, reload: loadGame, focus: focusGame, enter: enter,
    // During the practice kick How to play is put away; it comes back, fading in, when the game is ready
    practiceStart: function () { pracOn = true; syncHow(); },
    howClosed: function () { if (howB && !howB.hidden) howB.focus({ preventScroll: true }); },
    // A result card is up: How to play steps aside until it has gone
    card: function (up) { cardOn = !!up; syncHow(); },
    practiceDone: function () { pracOn = false; try { localStorage.setItem(SEEN, '1'); } catch (e) {} if (howB && howB.hidden && !crossOff && !cardOn) { howB.hidden = false; if (!still() && howB.animate) howB.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); } },
    changeTeam: function () { if (window.v2Onboard) window.v2Onboard.start(); },
    cross: function (show) { crossOff = !show; if (closeBtn) closeBtn.hidden = crossOff || cardUp; syncHow(); },
    syncHow: function () { syncHow(); },
    // A result card on a phone has its own close cross: Back steps aside while the card is up (v2/drop-goal/result.js)
    back: function (show) { cardUp = !show; if (closeBtn) closeBtn.hidden = crossOff || cardUp; } };

  // The how-to-play picture, and anything else that asks for the game or the planner by its old tab name
  phone.addEventListener('click', function (e) {
    var b = e.target.closest('[data-view]'); if (!b || !phone.contains(b)) return;
    // The how-to-play picture is the way in (3 Dec 2026: Play now was removed): focus goes back to it when the game closes
    go(b.dataset.view, b.matches('button, a') ? b : document.getElementById('v2-demo-hit'));
  });

  /* ---------- The game's saves, merged into the page's copy of the saved state ---------- */
  window.addEventListener('storage', function (e) {
    if (e.key !== 'v2:tp-pick-v1' || !e.newValue || !tp || !tp.state) return;
    try {
      var rec = JSON.parse(e.newValue), kicks = (Array.isArray(rec.added) ? rec.added : []).filter(function (x) { return x && x.kind === 'kick' && typeof x.id === 'string'; });
      tp.state.added = tp.state.added.filter(function (x) { return x.kind !== 'kick'; }).concat(kicks);
    } catch (x) {}
  });

  // How to play, Home's Play section: the play-section master (v2-play-section.js, 2 Dec 2026)

  /* ---------- At a glance: the cards' dots (the carousel on phones) ----------
     One dot per card. The dot for the card in view is marked as it is swiped, and a dot takes the row to its card */
  (function () {
    var row = document.querySelector('#tp-home-glance .tp-gl'), dots = document.getElementById('v2-gl-dots');
    if (!row || !dots) return;
    var cards = [].slice.call(row.querySelectorAll('.tp-gl-card'));
    dots.innerHTML = cards.map(function (c, i) { var h = c.querySelector('.tp-gl-h'); return '<button type="button" class="v2-gl-dot" data-i="' + i + '" aria-label="Card ' + (i + 1) + ' of ' + cards.length + ': ' + (h ? h.textContent.trim() : '') + '"></button>'; }).join('');
    var btns = [].slice.call(dots.children), at = -1, raf = 0;
    function mark() {
      raf = 0;
      var x = row.getBoundingClientRect().left, best = 0, d = Infinity;
      cards.forEach(function (c, i) { var k = Math.abs(c.getBoundingClientRect().left - x - parseFloat(getComputedStyle(row).paddingLeft || 0)); if (k < d) { d = k; best = i; } });
      // at the far end the last card cannot reach the left edge, so it counts once the row can scroll no further
      if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 2) best = cards.length - 1;
      if (best === at) return; at = best;
      btns.forEach(function (b, i) { if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    row.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(mark); }, { passive: true });
    dots.addEventListener('click', function (e) {
      var b = e.target.closest('.v2-gl-dot'); if (!b) return;
      var c = cards[+b.dataset.i];
      row.scrollTo({ left: c.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft || 0), behavior: still() ? 'auto' : 'smooth' });
    });
    mark();
  })();

  // A reset link that had the game open, or a shared link to it
  /* ?view=kick opens the game once. It is taken off the address first, so refreshing the page shows Home, not the game
     again (24 Nov) */
  if (/[?&]view=kick\b/.test(location.search)) {
    try { var u = new URL(location.href); u.searchParams.delete('view'); history.replaceState(history.state, '', u.pathname + u.search.replace(/=(?=&|$)/g, '') + u.hash); } catch (e) {}
    openGame(document.getElementById('v2-demo-hit'), true);
  }
})();
