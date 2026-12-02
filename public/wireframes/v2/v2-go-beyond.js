/* COPY of masters/go-beyond/go-beyond.js for Phase 1 (v2-), made 2026-12-02 by npm run component:copy. Don't edit: change the master and copy again. master:4fdde2afd820 copy:c084ecf6dcfb */
/* Go beyond the match (30 Nov 2026; the master since 2 Dec 2026, from Phase 1's copy): regions and road trips, each a card that
   links out to its page, in a row that scrolls sideways. It runs to the screen's edge on a phone and the window's edge on desktop,
   the first card lined up with the section's heading. Draws into #v2-p1-regions in the page's #v2-p1-beyond section.
   Needs from the page: window.cnDestinations (concepts-destinations.js) and window.cnTrips (concepts-fixtures.js). */
(function () {
  'use strict';
  var TRIPS = window.cnTrips || [], DEST = window.cnDestinations || [];
  function $(id) { return document.getElementById(id); }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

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
    var el = $('v2-p1-regions'); if (!el) return;
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Regions and road trips');
    el.innerHTML = REGIONS.map(function (r) {
      var d = DEST.filter(function (x) { return x.id === r.dest; })[0], t = TRIPS.filter(function (x) { return x.id === r.trip; })[0];
      var line = r.line || (d ? firstSentence(d.summary) : t ? t.summary : '');
      // How far it is, in the destination page's own words (contract section 19, travel_time: gap, so pink with Annotations on)
      var far = r.real ? '' : '<p class="v2-p1-region-g provenance-gap">' + esc(d && d.travel ? d.travel : 'Getting there to be confirmed') + '</p>';
      return '<li class="v2-p1-region"><h3 class="v2-p1-region-t">' + esc(r.n) + '</h3>' + far + '<p class="v2-p1-region-l' + (r.real ? '' : ' provenance-gap') + '">' + esc(line) + '</p>' +
        '<a class="tp-link tp-out" href="' + r.url + '" target="_blank" rel="noopener">' + (r.real ? esc(r.n) : esc(r.n) + ' on ' + r.host) + '<span class="visually-hidden"> (opens in a new tab)</span></a></li>';
    }).join('');
    /* The row runs to the edge of the screen on a phone, and of the window on desktop, past the page's margins: the bleed is the gap
       between the scrolling page and this section, each side, so the first card stays lined up with the heading */
    var sec = $('v2-p1-beyond'), scroller = sec && sec.closest('.tp-body');
    function bleed() { if (!scroller || !sec.offsetParent) return; var g = Math.max(0, Math.round((scroller.clientWidth - sec.clientWidth) / 2 * 100) / 100); sec.style.setProperty('--v2-p1-bleed', g + 'px'); }
    if (window.ResizeObserver && scroller) { var ro = new ResizeObserver(bleed); ro.observe(scroller); ro.observe(sec); }
    bleed();
  })();
})();
