/* COPY of masters/header/header.js for Experimental (ex-), made 2026-12-02 by npm run component:copy. Don't edit: change the master and copy again. master:eb6a929d2c10 copy:9879cc6e8cb7 */
/* The site header (2 Dec 2026; the master from Phase 1's): the host city lockup far left, The Third Half logo far right, on
   phones and on desktop. Draws them into the page's <header class="tp-top" id="ex-top">, and runs straight after it in the
   page, so anything that adds to the header later (the settings cog, Reset, Phase 1's Your plan slot) finds them there.
   The logo's path is the page's own assets/ folder. Styles: header.css. */
(function () {
  var h = document.getElementById('ex-top');
  if (!h) return;
  h.innerHTML =
    '<span class="tp-lockup" role="img" aria-label="Host city lockup, reserved space"><span class="tp-lockup-in" aria-hidden="true">' +
      '<span class="tp-lockup-t">Host city lockup</span><span class="tp-lockup-s">Host city + Feel New + World Rugby</span></span></span>' +
    '<span class="tp-logo" role="img" aria-label="The Third Half"><img src="assets/images/tth-logo.webp" alt="" width="72" height="54"></span>';
})();
