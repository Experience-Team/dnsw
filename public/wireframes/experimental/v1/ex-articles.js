/* COPY of masters/articles/articles.js for Experimental (ex-), made 2026-12-04 by npm run component:copy. Don't edit: change the master and copy again. master:ee1006c92c13 copy:a1647fe7df31 */
/* The article grid, Some Post-Match Highlights on Home (2 Dec 2026). One master, in masters/articles/, which no page loads; each
   prototype has its own copy (npm run component:copy -- articles <prototype>). Change the master, then copy it.
   Tokens: ex the prototype's global prefix, ex- its class prefix, and this component's own (prototypes.json): SPOTG, the
   fan-spots component's global; FANS; and TEXT, which makes a tile with no picture yet text only.

   window.exArticles:
   - tile(a, after): one tile, a link to its article (?a=<slug>): the picture (an empty frame where none is supplied yet), the
     category, the title, the sell and the read time (left out while the article is to come). after: anything the page puts
     after the link, in the tile (Phase 1's Add).
   - grid(): the articles in the grid, in order. An article a page keeps for itself (grid: false, such as Experimental's fan
     zones page, opened from its own card) is left out, so the grid is the same in every prototype.
   - fanCards(city): the fan zone and fan village cards of a city, for an article's ['fz', city] block (the fan zones article).
   - tbc(a): true while an article is to come (no body yet); its page shows the title, the sell and the picture, and says so. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ARTS = window.TP_ARTICLES || [];
  /* FANS (3 Dec 2026, asked for): false in Phase 1, which has no data yet for fan zones and villages, so the fan zones article is
     taken out of the page's list (the grid, ?a= links and the plan all read it) until it has (prototypes.json). Best Newcastle
     pubs to watch the match stays: it is an article, not watch data (put back 4 Dec 2026, asked for) */
  if (!true) window.TP_ARTICLES = ARTS = ARTS.filter(function (a) { return a.slug !== 'fan-zones'; });
  /* and the sells that name a pub or villages lose that phrase there (3 Dec 2026, approved), the article kept */
  var TRIM = { '72-hours-george-gregan': [', the sports pub with the best view and', ' and'], 'carless-day-trips': [' and charming coastal villages', ''] };
  if (!true) ARTS.forEach(function (a) { var t = TRIM[a.slug]; if (t && a.dek) a.dek = a.dek.replace(t[0], t[1]); });
  function tbc(a) { return !a.body || !a.body.length; }
  /* TEXT (4 Dec 2026, asked for): true in Phase 1 and Experimental, where a tile with no picture yet is text only, with a rule
     above it, rather than an empty "To be sourced" frame; false in Phase 2 (frozen), which keeps the frame */
  var TEXT = true;
  function tile(a, after) {
    var text = !a.img && TEXT;
    var pic = a.img ? '<span class="ph-img tp-read-img" data-img="' + esc(a.img) + '" style="aspect-ratio:' + a.r + '" aria-hidden="true"></span>'
      : text ? '' : '<span class="tp-read-img tp-read-img--none" style="aspect-ratio:' + a.r + '" aria-hidden="true"></span>';
    return '<li class="tp-read' + (text ? ' tp-read--text' : '') + '"><a class="tp-read-a" href="?a=' + esc(a.slug) + '" data-read="' + esc(a.slug) + '">' + pic +
      '<span class="tp-read-cat">' + esc(a.cat) + '</span><span class="tp-read-t">' + esc(a.title) + '</span>' +
      '<span class="tp-read-s">' + esc(a.dek) + '</span>' +
      (a.mins ? '<span class="tp-read-m">' + a.mins + ' min read</span>' : '') + '</a>' + (after || '') + '</li>';
  }
  function grid() { return ARTS.filter(function (a) { return a.grid !== false; }); }
  /* The fan zone and fan village cards of one city, for an article's ['fz', city] block (the fan zones article). Sample data, from
     the fan-spots component (window.v1FanSpots; the token SPOTG is its global, v1 in Experimental), marked in pink */
  function fanCards(city) {
    var SPOTS = window.v1FanSpots || [], KIND = window.v1FanKinds || {};
    var ms = SPOTS.filter(function (s) { return (s.kind === 'fan_zone' || s.kind === 'fan_village') && s.city === city; });
    return ms.length ? '<div class="ex-art-fz-list">' + ms.map(function (s) {
      return '<article class="ex-art-fz-card"><h4 class="ex-art-fz-name">' + esc(s.name) + '</h4>' +
        '<p class="ex-art-fz-meta"><span class="ex-art-fz-kind">' + esc(KIND[s.kind] || '') + '</span><span>' + esc(s.suburb) + '</span></p>' +
        '<dl class="ex-art-fz-dl"><div><dt>Getting there</dt><dd class="provenance-gap">' + esc(s.transport) + '</dd></div>' +
        '<div><dt>Open</dt><dd class="provenance-gap">' + esc(s.opens) + '</dd></div>' +
        '<div><dt>What is there</dt><dd class="provenance-gap"><ul class="ex-art-fz-has">' + (s.has || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul></dd></div></dl></article>';
    }).join('') + '</div>' : '';
  }
  window.exArticles = { tile: tile, grid: grid, tbc: tbc, fanCards: fanCards };
})();
