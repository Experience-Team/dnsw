/* COPY of masters/ticker/ticker.js for Phase 2 (ex-), made 2026-12-15 by npm run component:copy. Don't edit: change the master and copy again. master:008bccf39e77 copy:008bccf39e77 */
/* Ticker (15 Dec 2026, Mopo asked; Figma "Ticker" component, used in Home desktop 332:4325): a band of very big Mono capitals
   that runs sideways without end, its words in Black and the last few in a colour. Any element with data-tk becomes one:
   data-tk="Lead words|Coloured words", data-tk-tone="yellow" (or orange). Decoration only: screen readers skip it, so the
   words must be said somewhere else if they matter. window.tpTicker(root) draws any added later. */
(function () {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function draw(el) {
    var t = (el.getAttribute('data-tk') || '').split('|'), tone = el.getAttribute('data-tk-tone') || 'yellow';
    var one = '<span class="tp-tk-i">' + esc(t[0]) + (t[1] ? ' <span class="tp-tk-em">' + esc(t[1]) + '</span>' : '') + '</span>';
    el.classList.add('tp-tk', 'tp-tk--' + tone);
    el.setAttribute('aria-hidden', 'true');
    // Two copies of the line, then a run of half its width: the band loops with no seam
    el.innerHTML = '<p class="tp-tk-run">' + one + one + '</p>';
    el.removeAttribute('data-tk');
  }
  window.tpTicker = function (root) { [].forEach.call((root || document).querySelectorAll('[data-tk]'), draw); };
  window.tpTicker();
})();
