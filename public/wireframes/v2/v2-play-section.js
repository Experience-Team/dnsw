/* COPY of masters/play-section/play-section.js for Phase 1 (v2-), made 2026-12-02 by npm run component:copy. Don't edit: change the master and copy again. master:358f3e67945a copy:825d56e7bba9 */
/* Home's Play section (2 Dec 2026; the master from Phase 1's): Drop goal's section on Home. The game playing itself in a small
   frame (how to play), the line that says the same in words, Play now, and Or see all the places. Draws into the page's
   <section class="tp-home-sec" id="tp-home-kick"> and runs straight after it, so the page's own script (the game layer:
   v2Play) finds Play now, the picture's tap area and #v2-kick-places when it binds them.
   Tokens: v2- the class and id prefix (v2-, sb-), v2 the global prefix (v2DemoSync, which the game layer calls when it
   opens and closes), h2 the heading level, v2Play the page's game layer, v2Picker the team picker, v2/drop-goal/index.html the game's
   page, relative to the prototype's page.
   How to play: it plays once each time the section comes into view (24 Nov: on a loop it was repetitive), then rests. If it is
   scrolled away or the game is opened before it finishes, it goes back to rest. With a mouse, moving onto it plays it again,
   and the line says click. There is no Replay button: after a game it read as "replay the game". With reduced motion it never
   plays (game.js). The kicker wears the team picked, or Australia, the host, before anyone has picked. */
(function () {
  var sec = document.getElementById('tp-home-kick');
  if (!sec) return;
  sec.setAttribute('aria-labelledby', 'tp-home-kick-title');
  var ARR = '<svg class="tp-home-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  sec.innerHTML =
    '<h2 class="tp-sec-title" id="tp-home-kick-title"><span class="tp-on-phone">Play</span><span class="tp-on-desk">Drop Goal</span></h2>' +
    '<p class="tp-home-intro">Line up your kick and go for goal. Wherever the ball lands is your next idea for somewhere to go in Sydney or NSW. Keep kicking to find more.</p>' +
    '<div class="tp-home-kick-img v2-demo" id="v2-demo" tabindex="-1">' +
      '<iframe class="v2-demo-frame" id="v2-demo-frame" title="Drop goal playing itself, to show how" aria-hidden="true" tabindex="-1"></iframe>' +
      '<span class="v2-demo-hit" id="v2-demo-hit" data-view="kick" aria-hidden="true"></span>' +
    '</div>' +
    '<p class="v2-demo-how" id="v2-demo-how"><strong>How to play:</strong> tap to drop the ball, then tap again as it bounces.</p>' +
    '<div class="v2-kick-acts">' +
      '<button type="button" class="tp-home-cta" data-view="kick">Play now' + ARR + '</button>' +
      '<button type="button" class="v2-kick-places" id="v2-kick-places">Or see all the places</button>' +
    '</div>';

  // The demo starts once the page's picker and game layer have run (they load after this)
  function start() {
    var box = document.getElementById('v2-demo'), fr = document.getElementById('v2-demo-frame');
    var body = document.querySelector('#tp-phone .cn-body');
    if (!box || !fr) return;
    var seen = false, done = false;
    var how = document.getElementById('v2-demo-how');
    if (how && matchMedia('(hover: hover) and (pointer: fine)').matches) how.innerHTML = '<strong>How to play:</strong> click to drop the ball, then click again as it bounces.';
    function open() { try { return !!(window.v2Play && window.v2Play.isOpen()); } catch (e) { return false; } }
    function team() {
      var tp = window.v2Picker, p = tp && tp.state && Array.isArray(tp.state.picked) ? tp.state.picked.filter(function (n) { return n !== 'Every NSW match'; }) : [];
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
    fr.src = 'v2/drop-goal/index.html?demo&team=' + encodeURIComponent(team());
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { var was = seen; seen = es[es.length - 1].isIntersecting; if (seen && !was) done = false; sync(); }, { root: body, threshold: 0.6 }).observe(box);
    else seen = true;
    window.v2DemoSync = sync;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
