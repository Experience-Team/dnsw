/* COPY of masters/articles/articles.js for Phase 1 (v2-), made 2026-12-18 by npm run component:copy. Don't edit: change the master and copy again. master:350b92f68a54 copy:86b535d552ac */
/* The articles (2 Dec 2026): the tile on Home's grid and, since 18 Dec 2026, the article page itself, drawn to the Figma
   article (Rugby World Cup file, node 660:839, desktop the source of truth). One master, in masters/articles/, which no page
   loads; each prototype has its own copy (npm run component:copy -- articles <prototype>). Change the master, then copy it.
   Tokens: v2 the prototype's global prefix, v2- its class prefix, and this component's own (prototypes.json): SPOTG, the
   fan-spots component's global; and FANS.

   window.v2Articles:
   - tile(a, after): one tile, a link to its article (?a=<slug>): the picture (left out where none is supplied yet), the
     category, the title, the sell and the read time (left out while the article is to come). after: anything the page puts
     after the link, in the tile (Phase 1's Add).
   - grid(): the articles in the grid, in order. An article a page keeps for itself (grid: false, such as the fan zones page,
     opened from At a glance's card) is left out, so the grid is the same in every prototype.
   - page(a, o): the article page (18 Dec 2026). The masthead (the category on Purple, the title, the sell, the date and read
     time), the lead picture and its caption, then two columns on desktop: In this article (a link to each section) and In
     short (the short answer and key facts) at the left, the prose at the right with its pictures and captions. Under them,
     Mentioned in this article (every place it names, each with a picture, opening its details, and the page's own Add), the
     FAQs (an accordion) and Read before you go (the other articles' tiles). On a phone it is one column, In short after the
     prose. o: { back (the back link's label), updated ('22 Nov 2026'), add(place, article) (the page's own Add for a place),
     addTo ('your shortlist' or 'your plan'), artAdd (anything for the article itself, beside its date: Phase 1's Add),
     tile(a) (a tile for Read before you go), cta (markup after the tiles) }.
   - sheet(ref, titleId): a place's details (ref '<article>/<place>'), for the details sheet the map's pins open
     (where-the-matches-layers, window.v2MatchesSheet): the idea-sheet component's layout, with the place's picture, kind,
     Add (the page's, from page()), name, Getting there, what it is, and links out. '' when the place is not found.
   - fanCards(city): the fan zone and fan village cards of a city, for an article's ['fz', city] block (the fan zones article).
   - tbc(a): true while an article is to come (no body yet); its page shows the title, the sell and the picture, and says so.
   - plannable(a): the article's places that can go in a plan (objects with an id).
   - placeBy(slug, id): { place, article } for one plannable place, or null. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ARTS = window.TP_ARTICLES || [];
  /* FANS (3 Dec 2026, asked for): false in Phase 1, which has no data yet for fan zones and villages, so the fan zones article is
     taken out of the page's list (the grid, ?a= links and the plan all read it) until it has (prototypes.json). Best Newcastle
     pubs to watch the match stays: it is an article, not watch data (put back 4 Dec 2026, asked for) */
  if (!(window.v2Fans === true)) window.TP_ARTICLES = ARTS = ARTS.filter(function (a) { return a.slug !== 'fan-zones'; });
  var W = window.TP_WORDS || {}, imgOf = W.imageOf || function (s) { return 'Image of ' + s; };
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
  function plannable(a) { return (a.places || []).filter(function (p) { return p && typeof p === 'object' && p.id; }); }
  function placeBy(slug, id) {
    var a = ARTS.filter(function (x) { return x.slug === slug; })[0];
    var p = a && plannable(a).filter(function (x) { return x.id === id; })[0];
    return p ? { place: p, article: a } : null;
  }

  /* ---------- The article page (18 Dec 2026, Figma 660:839) ---------- */
  var I_DOWN = '<svg class="tp-art-toc-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.5v11M3.5 9L8 13.5 12.5 9"/></svg>';
  var I_BACK = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M13 8H3M7 4L3 8l4 4"/></svg>';
  var I_CHEV = '<svg class="tp-faq-chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg>';
  // A picture is filed under its place's name, in lower case with dashes, as the idea sheet files it (phone-frame's IMG_ALIAS)
  function slug(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  var curAdd = null;   // the page's Add for a place, from the last page drawn: the details sheet uses the same button
  // A picture, named for screen readers as the picture it stands for, with its caption under it
  function fig(key, what, cls) {
    return '<figure class="tp-art-fig' + (cls ? ' ' + cls : '') + '"><div class="ph-img tp-art-img" data-img="' + esc(key) + '" role="img" aria-label="' + esc(imgOf(what)) + '"></div>' +
      '<figcaption class="tp-art-cap">' + esc(what) + '</figcaption></figure>';
  }
  /* The prose: paragraphs before the first heading are the opening; each heading starts a section the contents link to. A note
     (['n', text]) is placeholder copy, marked in pink like other sample data */
  function prose(a) {
    var secs = [], out = '', open = false, n = 0;
    a.body.forEach(function (b) {
      if (b[0] === 'h') {
        if (open) out += '</section>';
        n++; secs.push({ id: 'tp-art-s' + n, t: b[1] });
        out += '<section class="tp-art-sec" aria-labelledby="tp-art-s' + n + '"><h3 class="tp-art-sec-h" id="tp-art-s' + n + '" tabindex="-1">' + esc(b[1]) + '</h3>';
        open = true; return;
      }
      if (b[0] === 'fz') { out += fanCards(b[1]); return; }
      if (b[0] === 'i') { out += fig(b[1], b[2]); return; }
      out += '<p' + (b[0] === 'n' ? ' class="provenance-gap"' : '') + '>' + esc(b[1]) + '</p>';
    });
    if (open) out += '</section>';
    return { html: out, secs: secs };
  }
  /* Mentioned in this article (designed 18 Dec 2026; Places in this article from 8 Dec 2026): every place it names, in its order.
     Each is its picture, name, kind and area, which open its details (sheet()), with the page's own Add under them. A made-up
     name (sample: true) is marked in pink, as other sample data is. Empty ('') when the article has none */
  function mentioned(a, o) {
    var ps = plannable(a); if (!ps.length) return '';
    var sample = ps.some(function (p) { return p.sample; });
    return '<section class="tp-art-pl" aria-labelledby="tp-art-pl-h"><div class="tp-art-pl-in"><h3 class="tp-art-band-h" id="tp-art-pl-h">Mentioned in this article</h3>' +
      '<p class="tp-art-band-sub">' + ps.length + ' place' + (ps.length === 1 ? '' : 's') + '. Open one for its details, or add it to ' + esc(o.addTo || 'your plan') + '.' +
      (sample ? ' <span class="provenance-gap">Names of bars, restaurants, pubs and caf\u00e9s are made up for this prototype.</span>' : '') + '</p>' +
      '<ul class="tp-art-pl-list">' + ps.map(function (p) {
        // The picture opens the details too, for a pointer; the name is the one control a keyboard or screen reader meets
        var ref = esc(a.slug + '/' + p.id);
        return '<li class="tp-art-pl-row" data-place="' + esc(p.id) + '"><span class="ph-img tp-art-pl-img" data-img="' + esc(slug(p.name)) + '" data-art-place="' + ref + '" aria-hidden="true"></span>' +
          '<div class="tp-art-pl-txt"><h4 class="tp-art-pl-h"><button type="button" class="tp-art-pl-name' + (p.sample ? ' provenance-gap' : '') + '" data-art-place="' + ref + '" aria-haspopup="dialog">' + esc(p.name) + '</button></h4>' +
          '<p class="tp-art-pl-meta">' + esc(p.kind) + ' <span aria-hidden="true">\u00b7</span> ' + esc(p.area) + '</p>' +
          (o.add ? '<div class="tp-art-pl-add">' + o.add(p, a) + '</div>' : '') + '</div></li>';
      }).join('') + '</ul></div></section>';
  }
  function page(a, o) {
    o = o || {}; curAdd = o.add || null;
    var h = '<article class="tp-art" aria-labelledby="tp-art-title">';
    h += '<header class="tp-art-mast">' + (o.back ? '<a class="tp-art-back" href="?" data-art-back>' + I_BACK + esc(o.back) + '</a>' : '') +
      '<div class="tp-art-mast-in"><div class="tp-art-head"><p class="tp-art-cat">' + esc(a.cat) + '</p><h2 class="tp-art-h" id="tp-art-title" tabindex="-1">' + esc(a.title) + '</h2>' +
      '<p class="tp-art-dek">' + esc(a.dek) + '</p></div>' +
      '<div class="tp-art-meta"><p class="tp-art-by">' + esc(o.updated || '') + (a.mins ? '<span class="tp-art-by-sep" aria-hidden="true"> \u00b7 </span><br class="tp-art-by-br">' + a.mins + ' min read' : '') + '</p>' + (o.artAdd || '') + '</div></div></header>';
    if (a.img) h += fig(a.img, a.cap || a.title, 'tp-art-lead');
    if (tbc(a)) h += '<p class="tp-art-tbc provenance-gap">[The full article is to come.]</p>';
    else {
      var p = prose(a);
      h += '<div class="tp-art-cols">';
      if (p.secs.length > 1) h += '<nav class="tp-art-toc" aria-labelledby="tp-art-toc-h"><h3 class="tp-art-side-h" id="tp-art-toc-h">In this article</h3><ol class="tp-art-toc-l">' +
        p.secs.map(function (s) { return '<li><a class="tp-art-toc-a" href="#' + s.id + '" data-art-toc="' + s.id + '"><span>' + esc(s.t) + '</span>' + I_DOWN + '</a></li>'; }).join('') + '</ol></nav>';
      h += '<div class="tp-art-body">' + p.html + '</div>';
      // In short: one answer that stands alone, then the key facts, for reading, search and answer engines
      h += '<section class="tp-art-short" aria-labelledby="tp-art-short-h"><h3 class="tp-art-side-h" id="tp-art-short-h">In short</h3>' +
        '<p class="tp-art-short-q">' + esc(a.q) + '</p><p class="tp-art-short-a">' + esc(a.answer) + '</p>' +
        (a.facts.length ? '<dl class="tp-art-facts">' + a.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' : '') + '</section>';
      h += '</div>';
    }
    h += mentioned(a, o);
    if (!tbc(a) && a.faqs.length) {
      var named = a.places.filter(function (x) { return typeof x === 'string'; });
      h += '<section class="tp-art-aeo" aria-labelledby="tp-art-aeo-h"><div class="tp-art-aeo-in"><h3 class="tp-art-band-h" id="tp-art-aeo-h">FAQs</h3><div class="tp-faq tp-art-faqs">' +
        a.faqs.map(function (f, i) {
          return '<div class="tp-faq-i"><h4 class="tp-faq-h"><button type="button" class="tp-faq-q" id="tp-art-fq' + i + '" aria-expanded="false" aria-controls="tp-art-fa' + i + '"><span>' + esc(f[0]) + '</span>' + I_CHEV + '</button></h4>' +
            '<div class="tp-faq-a" id="tp-art-fa' + i + '" role="region" aria-labelledby="tp-art-fq' + i + '"><div class="tp-faq-in"><p>' + esc(f[1]) + '</p></div></div></div>';
        }).join('') + '</div>' +
        // Where an article's places are names only (the fan zones article), they are listed under the questions
        (named.length ? '<h4 class="tp-art-named-h">Places in this article</h4><ul class="tp-art-places">' + named.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div></section>';
    }
    var more = grid().filter(function (x) { return x.slug !== a.slug; });
    if (o.tile && more.length) h += '<section class="tp-art-more" aria-labelledby="tp-art-more-h"><h3 class="tp-art-band-h" id="tp-art-more-h">Read before you go</h3>' +
      '<p class="tp-art-band-sub">Match-day tips and ideas for the days around your matches.</p><ul class="tp-reads">' + more.map(o.tile).join('') + '</ul>' + (o.cta || '') + '</section>';
    return h + '</article>';
  }
  /* A place's details, for the sheet the map's pins open (18 Dec 2026, asked for: each place links to a detail page). The same
     layout as an idea's details (masters/idea-sheet), so a place reads the same wherever it opens */
  function sheet(ref, titleId) {
    var i = String(ref).indexOf('/'), pb = placeBy(String(ref).slice(0, i), String(ref).slice(i + 1)), IS = window.v2IdeaSheet;
    if (!pb || !IS) return '';
    var p = pb.place;
    return '<div class="plan-modal-body tp-pm-idea">' + IS.body({
      img: p.name, imgLabel: 'Picture: ' + p.name, title: p.name, titleId: titleId, titleGap: !!p.sample,
      kind: p.kind + ' \u00b7 ' + p.area,
      add: curAdd ? curAdd(p, pb.article) : '',
      getting: '<span class="provenance-gap">' + esc(p.getting || 'Getting there to be confirmed') + '</span>',
      facts: '<div><dt>In the article</dt><dd>' + esc(pb.article.title) + '</dd></div>',
      desc: p.about,
      out: { title: p.name, where: p.area, url: p.url, sample: !!p.sample, outside: p.city !== 'sydney', ll: p.ll }
    }) + '</div>';
  }
  /* The page's controls, wherever an article is drawn: a contents link glides to its section (its label says where it goes,
     check 8) and moves focus to the heading; an FAQ opens and closes on its own; a place opens its details over the page */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-art-toc]');
    if (t) {
      var s = document.getElementById(t.getAttribute('data-art-toc')); if (!s) return;
      e.preventDefault();
      s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      s.focus({ preventScroll: true });
      return;
    }
    var q = e.target.closest('.tp-art-faqs .tp-faq-q');
    if (q) { var on = q.getAttribute('aria-expanded') !== 'true'; q.setAttribute('aria-expanded', on); q.closest('.tp-faq-i').classList.toggle('is-open', on); return; }
    var pl = e.target.closest('[data-art-place]');
    if (pl && window.v2MatchesSheet) { e.preventDefault(); var row = pl.closest('.tp-art-pl-row'); window.v2MatchesSheet.open('art:' + pl.getAttribute('data-art-place'), (row && row.querySelector('.tp-art-pl-name')) || pl); }
  });
  window.v2Articles = { tile: tile, grid: grid, page: page, sheet: sheet, tbc: tbc, fanCards: fanCards, plannable: plannable, placeBy: placeBy };
})();
