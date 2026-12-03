/* COPY of masters/play-section/play-section.js for Experimental (sb-), made 2026-12-03 by npm run component:copy. Don't edit: change the master and copy again. master:5dd2d6a6202e copy:11dbd3624bce */
/* Home's Play section (2 Dec 2026; the master from Phase 1's): Drop goal's section on Home, headed Play Drop Goal on phones
   and desktop (3 Dec 2026, asked for; it was Play on phones and Drop Goal on desktop, set by each page's words). The game playing itself in a small
   frame (how to play) and the line that says the same in words. The picture is the way in: a tap or click on it opens the
   game (3 Dec 2026: Play now and Or see all the places were removed, as "click to drop" is call to action enough). Draws
   into the page's <section class="tp-home-sec" id="tp-home-kick"> and runs straight after it, so the page's own script (the
   game layer: sbPlay) finds the picture's button, #sb-demo-hit, when it binds it.
   Tokens: sb- the class and id prefix (v2-, sb-), sb the global prefix (sbDemoSync, which the game layer calls when it
   opens and closes), h3 the heading level, sbPlay the page's game layer, tpPicker the team picker, v1/drop-goal-v2/index.html the game's
   page, relative to the prototype's page.
   How to play: it plays once each time the section comes into view (24 Nov: on a loop it was repetitive), then rests. If it is
   scrolled away or the game is opened before it finishes, it goes back to rest. With a mouse, moving onto it plays it again,
   and on a wide screen the line says click (at phone size it says tap, 3 Dec 2026). There is no Replay button: after a game it read as "replay the game". With reduced motion it never
   plays (game.js). The kicker wears the team picked, or Australia, the host, before anyone has picked. */
(function () {
  var sec = document.getElementById('tp-home-kick');
  if (!sec) return;
  sec.setAttribute('aria-labelledby', 'tp-home-kick-title');
  sec.innerHTML =
    '<h3 class="tp-sec-title" id="tp-home-kick-title">Play Drop Goal</h3>' +
    '<p class="tp-home-intro">Line up your kick and go for goal. Wherever the ball lands is your next idea for somewhere to go in Sydney or NSW. Keep kicking to find more.</p>' +
    '<div class="tp-home-kick-img sb-demo" id="sb-demo" tabindex="-1">' +
      '<iframe class="sb-demo-frame" id="sb-demo-frame" title="Drop goal playing itself, to show how" aria-hidden="true" tabindex="-1"></iframe>' +
      '<button type="button" class="sb-demo-hit" id="sb-demo-hit" data-view="kick" aria-label="Play Drop goal"></button>' +
    '</div>' +
    '<p class="sb-demo-how" id="sb-demo-how"><strong>How to play:</strong> tap to drop the ball, then tap again as it bounces.</p>';

  // The demo starts once the page's picker and game layer have run (they load after this)
  function start() {
    var box = document.getElementById('sb-demo'), fr = document.getElementById('sb-demo-frame');
    var body = document.querySelector('#tp-phone .cn-body');
    if (!box || !fr) return;
    var seen = false, done = false;
    var how = document.getElementById('sb-demo-how');
    if (how && matchMedia('(hover: hover) and (pointer: fine) and (min-width: 700px)').matches) how.innerHTML = '<strong>How to play:</strong> click to drop the ball, then click again as it bounces.';
    function open() { try { return !!(window.sbPlay && window.sbPlay.isOpen()); } catch (e) { return false; } }
    function team() {
      var tp = window.tpPicker, p = tp && tp.state && Array.isArray(tp.state.picked) ? tp.state.picked.filter(function (n) { return n !== 'Every NSW match'; }) : [];
      return p[0] || 'Australia';
    }
    function api() { try { return fr.contentWindow && fr.contentWindow.__dgDemo; } catch (e) { return null; } }
    function sync() {
      var a = api(); if (!a) return;
      a.onDone = function () { done = true; };
      if (done) return;
      if (seen && !open()) { if (!a.playing()) a.play(); } else if (a.playing()) a.stop();
    }
    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && done) { done = false; sync(); } });
    fr.addEventListener('load', sync);
    fr.src = 'v1/drop-goal-v2/index.html?demo&team=' + encodeURIComponent(team());
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { var was = seen; seen = es[es.length - 1].isIntersecting; if (seen && !was) done = false; sync(); }, { root: body, threshold: 0.6 }).observe(box);
    else seen = true;
    window.sbDemoSync = sync;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
