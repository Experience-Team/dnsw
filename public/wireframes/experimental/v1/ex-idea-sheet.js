/* COPY of masters/idea-sheet/idea-sheet.js for Experimental (ex-), made 2026-12-04 by npm run component:copy. Don't edit: change the master and copy again. master:da950621e82c copy:95721d71cd67 */
/* An idea's details sheet (2 Dec 2026, from Phase 2's sheet for an idea: v1/v1-third-half.js ideaDetail and the #tp-pm bar).
   One master, in masters/idea-sheet/, which no page loads. Each prototype has its own copy, made with
     npm run component:copy -- idea-sheet <prototype>
   and npm run component:check reports where copies differ. Change the master, then copy it into every prototype that has it.
   Tokens: ex- the prototype's class prefix, ex its global prefix, and this component's own (prototypes.json):
   true and true, true or false, whether the kind line (Half-day idea · Sydney) and the fit line (Fits Sat 2 Oct: …)
   show. Phase 1 has neither: it has no days or plan to work them out from. false: the name level with Add (where there is no
   kind line) and each Practical details label above its text; true in Phase 1 only (3 Dec 2026). 16px: the room under the
   links at the foot of the sheet: 40px in Phase 1 (3 Dec 2026, asked for), 16px in Phase 2 and Experimental.

   window.exIdeaSheet:
   - bar(o): the sheet's top bar: a back arrow (o.back, its attribute; left out when none), the kind of sheet (o.kindId, the
     element the page writes it into) and the close cross (o.close, its attribute). Phase 2 and Experimental's every sheet
     uses it, as their #tp-pm; Phase 1's map pins' sheet too.
   - body(o): what an idea's sheet holds, in this order: the picture (o.img, the name its picture is filed under, or the title; and o.imgLabel), the kind line
     (o.kind) with Add on the right (o.add, the page's own button: each prototype's plan works its own way), the name (o.title,
     o.titleGap when it is a placeholder), the fit line (o.fit), Practical details (o.getting, the Getting there answer, and
     o.facts, rows after it), the description (o.desc, o.descTbc when it is still to come) and the links out (o.out, below).
   - out(o): See more on sydney.com (visitnsw.com outside Sydney) and Get directions, both in a new tab. o.title, o.where,
     o.url (its real page; without one, the site's front page, marked with o.sample), o.outside, o.from (where they stay, the
     start of the directions; left out, the map app starts from wherever they are). Where the prototype has maps-links
     (Phase 1 and Experimental), o.ll is the place's coordinates and o.fromLL where they stay's: directions go by coordinates,
     never by name, and a place with no coordinates has no Get directions. */
(function () {
  'use strict';
  var SHOW_KIND = true, SHOW_FIT = true;
  /* STACK (3 Dec 2026, asked for; Phase 1): each Practical details label sits above its text rather than beside it. Where
     there is no kind line (Phase 1), the name takes its place, level with Add, rather than a line of its own */
  var STACK = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // The picture's key: the name, in lower case with dashes (assets/images by that name)
  function slug(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  var NEWTAB = '<span class="visually-hidden"> (opens in a new tab)</span>';
  var I_BACK = '<svg class="cn-x" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M9 2L4 7l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var I_X = '<svg class="cn-x" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  function bar(o) {
    return '<div class="cn-bar ex-is-bar">' +
      (o.back ? '<button type="button" class="cn-close ex-is-back ' + (o.backCls || '') + '" ' + o.back + ' aria-label="Back" hidden>' + I_BACK + '</button>' : '') +
      '<p class="cn-bar-title ex-is-kind" id="' + o.kindId + '"></p>' +
      '<button type="button" class="cn-close ex-is-x" ' + o.close + ' aria-label="Close">' + I_X + '</button></div>';
  }
  function out(o) {
    if (!o || !o.title) return '';
    var url = o.url, site = url ? (/visitnsw\.com/.test(url) ? 'visitnsw.com' : 'sydney.com') : (o.outside ? 'visitnsw.com' : 'sydney.com');
    var sample = !url; if (sample) url = 'https://www.' + site + '/';
    // With the maps-links component (Phase 1 and Experimental, 3 Dec 2026) directions go by coordinates: o.ll, the place, and
    // o.fromLL, where they stay; a place with no coordinates gets no directions link. Phase 2 has no copy and keeps its text link
    var M = window.exMaps, from = o.from || '', dir;
    if (M) { dir = M.directions(o.fromLL, o.ll); if (!o.fromLL) from = ''; }
    else dir = 'https://www.google.com/maps/dir/?api=1' + (from ? '&origin=' + encodeURIComponent(from + ', NSW, Australia') : '') + '&destination=' + encodeURIComponent(o.title + (o.where ? ', ' + o.where : '') + ', NSW, Australia');
    return '<p class="tp-pm-links tp-pm-out"><span class="tp-pm-lk"><a class="tp-link" href="' + esc(url) + '" target="_blank" rel="noopener">See more on ' + site + NEWTAB + '</a>' + (sample && o.sample ? ' ' + o.sample : '') + '</span>' +
      (dir ? '<a class="tp-link" href="' + esc(dir) + '" target="_blank" rel="noopener">Get directions<span class="visually-hidden">' + (from ? ' from ' + esc(from) : '') + ' to ' + esc(o.title) + ' (opens in a new tab)</span></a>' : '') + '</p>';
  }
  function body(o) {
    var h = '<div class="plan-modal-img ph-img tp-idea-img ex-is-img" data-img="' + esc(slug(o.img || o.title)) + '" role="img" aria-label="' + esc(o.imgLabel || 'Picture: ' + o.title) + '"></div>';
    // The kind and Add in one row under the picture, Add on the right (30 Nov 2026), so Add is in view without scrolling
    var title = '<h2 class="cn-pp-title' + (o.titleGap ? ' provenance-gap' : '') + '" id="' + (o.titleId || 'tp-pm-title') + '" tabindex="-1">' + esc(o.title) + '</h2>';
    var inRow = !SHOW_KIND && STACK;   // the name level with Add (Phase 1)
    h += '<div class="tp-pm-typerow ex-is-row' + (SHOW_KIND ? '' : inRow ? ' is-named' : ' is-bare') + '">' + (SHOW_KIND ? '<p class="tp-pm-type">' + esc(o.kind) + '</p>' : inRow ? title : '') + (o.add || '') + '</div>';
    if (!inRow) h += title;
    if (SHOW_FIT && o.fit) h += '<p class="tp-pm-why provenance-gap">' + esc(o.fit) + '</p>';
    h += '<h3 class="cn-pp-h">Practical details</h3><dl class="pl-option-facts cn-pp-facts' + (STACK ? ' is-stacked' : '') + '">' +
      '<div><dt>Getting there</dt><dd>' + o.getting + '</dd></div>' + (o.facts || '') + '</dl>';
    h += o.desc ? '<p class="cn-pp-text provenance-gap tp-idea-desc' + (o.descTbc ? ' tp-placeholder' : '') + '">' + esc(o.desc) + '</p>' : '';
    return h + (o.acts || '') + out(o.out);
  }
  window.exIdeaSheet = { bar: bar, body: body, out: out, kind: SHOW_KIND, fit: SHOW_FIT };
})();
