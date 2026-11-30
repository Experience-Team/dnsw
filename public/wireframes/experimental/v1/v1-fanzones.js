/* Fan zones and fan villages (26 Nov 2026): the cards for every one, whatever team the person follows. Since 30 Nov 2026 they show
   on their own article page, not under Where to watch. The separate map of pubs and fan zones was removed on 28 Nov 2026 (sandbox): its pins are the trip map's Fan zones and
   pubs switch (v1-narrative.js). All details are sample data (v1-fanspots.js) and are marked Sample. */
(function () {
  var SPOTS = window.v1FanSpots, KIND = window.v1FanKinds, GEO = window.cnGeo;
  if (!SPOTS || !SPOTS.length || !GEO) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function isFan(s) { return s.kind === 'fan_zone' || s.kind === 'fan_village'; }

  /* ---- a card: the same wherever it shows ---- */
  function card(s, opt) {
    opt = opt || {};
    return '<article class="v1-fz-card' + (opt.sel ? ' is-sel' : '') + '" data-spot="' + esc(s.id) + '">' +
      '<header class="v1-fz-head"><div><h4 class="v1-fz-name">' + (opt.n ? '<span class="v1-fz-n" aria-hidden="true">' + opt.n + '</span>' : '') + esc(s.name) + '</h4>' +
      '<p class="v1-fz-meta"><span class="v1-fz-kind is-' + s.kind + '">' + esc(KIND[s.kind]) + '</span><span class="v1-fz-sub">' + esc(s.suburb) + '</span></p></div>' +
      '</header>' +
      '<dl class="v1-fz-dl"><div><dt>Getting there</dt><dd class="provenance-gap">' + esc(s.transport) + '</dd></div>' +
      '<div><dt>Open</dt><dd class="provenance-gap">' + esc(s.opens) + '</dd></div>' +
      '<div><dt>What is there</dt><dd class="provenance-gap"><ul class="v1-fz-has">' + s.has.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul></dd></div></dl></article>';
  }

  /* ---- The list moved to its own article page (30 Nov 2026): Home's "Fan zones and fan villages" card opens it (?a=fan-zones).
     concepts-articles.js holds the page; its renderer asks for the cards of one city here. ---- */
  window.v1FanCards = function (city) {
    var ms = SPOTS.filter(function (s) { return isFan(s) && s.city === city; });
    return ms.length ? '<div class="v1-fz-list">' + ms.map(function (s) { return card(s); }).join('') + '</div>' : '';
  };
})();
