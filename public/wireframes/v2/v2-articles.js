/* COPY of masters/articles/articles.js for Phase 1 (v2-), made 2026-12-09 by npm run component:copy. Don't edit: change the master and copy again. master:f25b12247ab5 copy:3e9f2d9d4339 */
/* The article grid, Some Post-Match Highlights on Home (2 Dec 2026). One master, in masters/articles/, which no page loads; each
   prototype has its own copy (npm run component:copy -- articles <prototype>). Change the master, then copy it.
   Tokens: v2 the prototype's global prefix, v2- its class prefix, and this component's own (prototypes.json): SPOTG, the
   fan-spots component's global; and FANS.

   window.v2Articles:
   - tile(a, after): one tile, a link to its article (?a=<slug>): the picture (an empty frame where none is supplied yet), the
     category, the title, the sell and the read time (left out while the article is to come). after: anything the page puts
     after the link, in the tile (Phase 1's Add).
   - grid(): the articles in the grid, in order. An article a page keeps for itself (grid: false, such as Experimental's fan
     zones page, opened from its own card) is left out, so the grid is the same in every prototype.
   - fanCards(city): the fan zone and fan village cards of a city, for an article's ['fz', city] block (the fan zones article).
   - tbc(a): true while an article is to come (no body yet); its page shows the title, the sell and the picture, and says so.
   - plannable(a): the article's places that can go in a plan (objects with an id).
   - placesHtml(a, add): Places in this article, the list of them, each with the page's Add (add(place, article): its markup).
   - placeBy(slug, id): { place, article } for one plannable place, or null. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ARTS = window.TP_ARTICLES || [];
  /* FANS (3 Dec 2026, asked for): false in Phase 1, which has no data yet for fan zones and villages, so the fan zones article is
     taken out of the page's list (the grid, ?a= links and the plan all read it) until it has (prototypes.json). Best Newcastle
     pubs to watch the match stays: it is an article, not watch data (put back 4 Dec 2026, asked for) */
  if (!(window.v2Fans === true)) window.TP_ARTICLES = ARTS = ARTS.filter(function (a) { return a.slug !== 'fan-zones'; });
  /* Every sell is the official copy in full, in every prototype (4 Dec 2026, asked for) */
  function tbc(a) { return !a.body || !a.body.length; }
  /* A tile with no picture yet is text only, with a rule above it, rather than an empty "To be sourced" frame (4 Dec 2026,
     asked for) */
  function tile(a, after) {
    var text = !a.img;
    var pic = a.img ? '<span class="ph-img tp-read-img" data-img="' + esc(a.img) + '" style="aspect-ratio:' + a.r + '" aria-hidden="true"></span>' : '';
    return '<li class="tp-read' + (text ? ' tp-read--text' : '') + '"><a class="tp-read-a" href="?a=' + esc(a.slug) + '" data-read="' + esc(a.slug) + '">' + pic +
      '<span class="tp-read-cat">' + esc(a.cat) + '</span><span class="tp-read-t">' + esc(a.title) + '</span>' +
      '<span class="tp-read-s">' + esc(a.dek) + '</span>' +
      (a.mins ? '<span class="tp-read-m">' + a.mins + ' min read</span>' : '') + '</a>' + (after || '') + '</li>';
  }
  function grid() { return ARTS.filter(function (a) { return a.grid !== false; }); }
  /* The fan zone and fan village cards of one city, for an article's ['fz', city] block (the fan zones article). Sample data, from
     the fan-spots component (window.v2FanSpots; the token SPOTG is its global, v1 in Experimental), marked in pink */
  function fanCards(city) {
    var SPOTS = window.v2FanSpots || [], KIND = window.v2FanKinds || {};
    var ms = SPOTS.filter(function (s) { return (s.kind === 'fan_zone' || s.kind === 'fan_village') && s.city === city; });
    return ms.length ? '<div class="v2-art-fz-list">' + ms.map(function (s) {
      return '<article class="v2-art-fz-card"><h4 class="v2-art-fz-name">' + esc(s.name) + '</h4>' +
        '<p class="v2-art-fz-meta"><span class="v2-art-fz-kind">' + esc(KIND[s.kind] || '') + '</span><span>' + esc(s.suburb) + '</span></p>' +
        '<dl class="v2-art-fz-dl"><div><dt>Getting there</dt><dd class="provenance-gap">' + esc(s.transport) + '</dd></div>' +
        '<div><dt>Open</dt><dd class="provenance-gap">' + esc(s.opens) + '</dd></div>' +
        '<div><dt>What is there</dt><dd class="provenance-gap"><ul class="v2-art-fz-has">' + (s.has || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul></dd></div></dl></article>';
    }).join('') + '</div>' : '';
  }
  /* Places in this article (8 Dec 2026, asked for): every location and attraction the article names, in its order, each with the
     page's own Add (add(place, article) returns the button's markup; each prototype wires it to its own plan). Only places with
     an id are plannable (the fan zones article's places are names only, and stay in its Quick answers). A made-up name (sample:
     true) is marked in pink, as other sample data is. Empty ('') when the article has none */
  function plannable(a) { return (a.places || []).filter(function (p) { return p && typeof p === 'object' && p.id; }); }
  function placesHtml(a, add) {
    var ps = plannable(a); if (!ps.length) return '';
    var sample = ps.some(function (p) { return p.sample; });
    return '<section class="tp-art-pl" aria-labelledby="tp-art-pl-h"><h3 class="tp-sec-title" id="tp-art-pl-h">Places in this article</h3>' +
      '<p class="tp-art-pl-lede">' + ps.length + ' place' + (ps.length === 1 ? '' : 's') + ' to add to your plan.' +
      (sample ? ' <span class="provenance-gap">Names of bars, restaurants, pubs and caf\u00e9s are made up for this prototype.</span>' : '') + '</p>' +
      '<ol class="tp-art-pl-list">' + ps.map(function (p) {
        return '<li class="tp-art-pl-row" data-place="' + esc(p.id) + '"><div class="tp-art-pl-txt"><h4 class="tp-art-pl-name' + (p.sample ? ' provenance-gap' : '') + '">' + esc(p.name) + '</h4>' +
          '<p class="tp-art-pl-meta">' + esc(p.kind) + ' <span aria-hidden="true">\u00b7</span> ' + esc(p.area) + '</p></div>' + (add ? add(p, a) : '') + '</li>';
      }).join('') + '</ol></section>';
  }
  function placeBy(slug, id) {
    var a = ARTS.filter(function (x) { return x.slug === slug; })[0];
    var p = a && plannable(a).filter(function (x) { return x.id === id; })[0];
    return p ? { place: p, article: a } : null;
  }
  window.v2Articles = { tile: tile, grid: grid, tbc: tbc, fanCards: fanCards, plannable: plannable, placesHtml: placesHtml, placeBy: placeBy };
})();
