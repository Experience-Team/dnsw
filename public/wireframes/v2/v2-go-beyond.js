/* COPY of masters/go-beyond/go-beyond.js for Phase 1 (v2-), made 2026-12-19 by npm run component:copy. Don't edit: change the master and copy again. master:453a7ad4a461 copy:5864a2acae25 */
/* Go beyond the match (30 Nov 2026; the master since 2 Dec 2026, from Phase 1's copy): regions and road trips, each a card that
   links out to its page, in a row that scrolls sideways. It runs to the screen's edge on a phone and the window's edge on desktop,
   the first card lined up with the section's heading. Draws into #v2-p1-regions in the page's #v2-p1-beyond section.
   Needs from the page: window.cnDestinations (concepts-destinations.js) and window.cnTrips (concepts-fixtures.js).
   2 Dec 2026: each card leads with a picture of the place (from the picture library, assets/images), and where the prototype has
   a plan that keeps places (Phase 1), Add at its foot (the token ADD, the page's own Add button; empty elsewhere). The regions are
   window.v2Regions, for the page's plan to name what was added. */
(function () {
  'use strict';
  var TRIPS = window.cnTrips || [], DEST = window.cnDestinations || [];
  function $(id) { return document.getElementById(id); }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

  // ADD: the page's Add button for a region, {id} its id (Phase 1's plan reads data-v2-add); empty where the plan keeps no regions
  var ADD = '<button type="button" class="v2-add" data-v2-add="region:{id}"></button>';
  var REGIONS = [
    { n: 'Blue Mountains', img: 'art-blue-mountains-three-sisters', url: 'https://www.visitnsw.com/destinations/blue-mountains', host: 'visitnsw.com', dest: 'syd-katoomba' },
    { n: 'Hunter Valley', img: '172783_Audrey_Wilkinson_Pokolbin_DNSW_DT_0', url: 'https://www.visitnsw.com/destinations/hunter/hunter-valley', host: 'visitnsw.com', trip: 'trip-hunter', far: 'About 2 hours’ drive from Sydney, or 1 hour from Newcastle' },
    { n: 'Central Coast', img: 'sydneycom_secret-beaches-in-sydney_1', url: 'https://www.visitnsw.com/destinations/central-coast', host: 'visitnsw.com', dest: 'syd-terrigal' },
    { n: 'Port Stephens', img: 'coast-aerial', url: 'https://www.visitnsw.com/destinations/north-coast/port-stephens-area/nelson-bay', host: 'visitnsw.com', dest: 'ncl-nelson-bay', far: 'About 2 hours 45 minutes’ drive from Sydney, or 1 hour from Newcastle' },
    { n: 'South Coast', img: 'Kiama', url: 'https://www.visitnsw.com/destinations/south-coast/kiama-area/kiama', host: 'visitnsw.com', dest: 'syd-kiama' },
    { n: 'Lake Macquarie', img: 'sydneycom_water-activities-in-sydney_3', url: 'https://www.visitnsw.com/destinations/north-coast/lake-macquarie-area/warners-bay', host: 'visitnsw.com', dest: 'ncl-warners-bay', far: 'Just under 2 hours’ drive from Sydney, or 30 minutes from Newcastle' },
    // From the FAQ answer on getting to matches (supplied copy): not a gap field
    { n: 'Road trips in NSW', img: 'coast-headland', url: 'https://www.visitnsw.com/things-to-do/drives-and-road-trips', host: 'visitnsw.com', real: true, line: 'Turn the journey between Sydney and Newcastle into a road trip, with the Central Coast, Hunter Valley and more to discover along the way.' }
  ];
  /* far: how far it is where the destination page has no travel time, taken from its own summary (19 Dec 2026, Mopo: no "to be
     confirmed" on the page). Each region's line is the first sentence of its destination page's answer (concepts-destinations.js, read 22 Nov: contract section 19, gap
     fields, so marked in pink with Annotations on); the Hunter Valley has no page of its own in that data, so its line is the prototype's own */
  REGIONS.forEach(function (r) { r.id = r.n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); });
  window.v2Regions = REGIONS;
  function firstSentence(t) { var m = /^.*?[.!?](\s|$)/.exec(t || ''); return m ? m[0].trim() : (t || ''); }
  (function () {
    var el = $('v2-p1-regions'); if (!el) return;
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Regions and road trips');
    el.innerHTML = REGIONS.map(function (r) {
      var d = DEST.filter(function (x) { return x.id === r.dest; })[0], t = TRIPS.filter(function (x) { return x.id === r.trip; })[0];
      var line = r.line || (d ? firstSentence(d.summary) : t ? t.summary : '');
      // How far it is, in the destination page's own words (contract section 19, travel_time: gap, so pink with Annotations on)
      var far = r.real ? '' : '<p class="v2-p1-region-g provenance-gap">' + esc(d && d.travel ? d.travel : r.far) + '</p>';
      // The picture first, edge to edge across the top of the card; a stand-in from the library, named for screen readers
      return '<li class="v2-p1-region"><span class="ph-img v2-p1-region-img" data-img="' + esc(r.img) + '" role="img" aria-label="Picture: ' + esc(r.n) + '"></span>' +
        '<h3 class="v2-p1-region-t">' + esc(r.n) + '</h3>' + far + '<p class="v2-p1-region-l' + (r.real ? '' : ' provenance-gap') + '">' + esc(line) + '</p>' +
        '<a class="tp-link tp-out" href="' + r.url + '" target="_blank" rel="noopener">' + (r.real ? esc(r.n) : esc(r.n) + ' on ' + r.host) + '<span class="visually-hidden"> (opens in a new tab)</span></a>' +
        (ADD ? '<p class="v2-p1-region-add">' + ADD.replace('{id}', esc(r.id)) + '</p>' : '') + '</li>';
    }).join('');
    /* The row runs to the edge of the screen on a phone, and of the window on desktop, past the page's margins: the bleed is the gap
       between the scrolling page and this section, each side, so the first card stays lined up with the heading */
    var sec = $('v2-p1-beyond'), scroller = sec && sec.closest('.tp-body');
    function bleed() { if (!scroller || !sec.offsetParent) return; var g = Math.max(0, Math.round((scroller.clientWidth - sec.clientWidth) / 2 * 100) / 100); sec.style.setProperty('--v2-p1-bleed', g + 'px'); }
    if (window.ResizeObserver && scroller) { var ro = new ResizeObserver(bleed); ro.observe(scroller); ro.observe(sec); }
    bleed();
  })();
})();
