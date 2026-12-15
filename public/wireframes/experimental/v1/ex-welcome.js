/* COPY of masters/welcome/welcome.js for Phase 2 (ex-), made 2026-12-15 by npm run component:copy. Don't edit: change the master and copy again. master:ba585f21af37 copy:ba585f21af37 */
/* Welcome (15 Dec 2026, Figma Home desktop 571:5060; the master for both phases): the block straight under the hero. A
   Yellow band edge to edge, a Purple strip down its left edge and an Orange one down its right, then "Welcome to The Third
   Half" as a small Bold capital line (the page's one h1) over the welcome itself in big Bold type, its "The Third Half."
   in Purple. Figma has a desktop design only; the phone is ours: the same band and strips (8px), 14px over 30px type.
   Draws into the page's <section class="tp-home-sec tp-home-welcome" id="tp-home-welcome"> and runs straight after it.
   Copy: Figma's, the first two sentences of the welcome supplied on 30 Nov 2026. */
(function () {
  var sec = document.getElementById('tp-home-welcome');
  if (!sec) return;
  sec.setAttribute('aria-labelledby', 'tp-home-h1');
  sec.innerHTML =
    '<div class="tp-wel-in">' +
      '<h1 class="tp-wel-h" id="tp-home-h1">Welcome to The Third Half</h1>' +
      '<p class="tp-wel-p">In rugby, there’s a name for what happens after the final whistle: <span class="tp-wel-em">The Third Half.</span> ' +
        'It’s when the score stops mattering and the good times start, and for Rugby World Cup 2027, NSW is where it’s played.</p>' +
    '</div>';
})();
