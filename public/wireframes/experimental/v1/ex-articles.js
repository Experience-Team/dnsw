/* COPY of masters/articles/articles.js for Experimental (ex-), made 2026-12-02 by npm run component:copy. Don't edit: change the master and copy again. master:59dfe99dd5c4 copy:395f98cf4638 */
/* The article grid, Some Post-Match Highlights on Home (2 Dec 2026). One master, in masters/articles/, which no page loads; each
   prototype has its own copy (npm run component:copy -- articles <prototype>). Change the master, then copy it.
   Tokens: ex the prototype's global prefix.

   window.exArticles:
   - tile(a, after): one tile, a link to its article (?a=<slug>): the picture (an empty frame where none is supplied yet), the
     category, the title, the sell and the read time (left out while the article is to come). after: anything the page puts
     after the link, in the tile (Phase 1's Add).
   - grid(): the articles in the grid, in order. An article a page keeps for itself (grid: false, such as Experimental's fan
     zones page, opened from its own card) is left out, so the grid is the same in every prototype.
   - tbc(a): true while an article is to come (no body yet); its page shows the title, the sell and the picture, and says so. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ARTS = window.TP_ARTICLES || [];
  function tbc(a) { return !a.body || !a.body.length; }
  function tile(a, after) {
    var pic = a.img ? '<span class="ph-img tp-read-img" data-img="' + esc(a.img) + '" style="aspect-ratio:' + a.r + '" aria-hidden="true"></span>'
      : '<span class="tp-read-img tp-read-img--none" style="aspect-ratio:' + a.r + '" aria-hidden="true"></span>';
    return '<li class="tp-read"><a class="tp-read-a" href="?a=' + esc(a.slug) + '" data-read="' + esc(a.slug) + '">' + pic +
      '<span class="tp-read-cat">' + esc(a.cat) + '</span><span class="tp-read-t">' + esc(a.title) + '</span>' +
      '<span class="tp-read-s">' + esc(a.dek) + '</span>' +
      (a.mins ? '<span class="tp-read-m">' + a.mins + ' min read</span>' : '') + '</a>' + (after || '') + '</li>';
  }
  function grid() { return ARTS.filter(function (a) { return a.grid !== false; }); }
  window.exArticles = { tile: tile, grid: grid, tbc: tbc };
})();
