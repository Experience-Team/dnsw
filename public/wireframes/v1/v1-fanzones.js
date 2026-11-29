/* Fan zones and fan villages (26 Nov 2026): one section after Where to watch listing every one, whatever team the person
   follows. The separate map of pubs and fan zones was removed on 28 Nov 2026 (sandbox): its pins are the trip map's Fan zones and
   pubs switch (v1-narrative.js). All details are sample data (v1-fanspots.js) and are marked Sample. */
(function () {
  var SPOTS = window.v1FanSpots, KIND = window.v1FanKinds, GEO = window.cnGeo;
  var phone = document.getElementById('tp-phone'), watch = document.getElementById('tp-watch');
  if (!SPOTS || !SPOTS.length || !GEO || !phone || !watch) return;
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

  /* ---- 1. every fan zone and fan village ---- */
  var fz = document.createElement('section');
  fz.className = 'tp-sec v1-fz'; fz.id = 'v1-fz'; fz.setAttribute('aria-labelledby', 'v1-fz-h');
  var CITY = { sydney: 'Sydney', newcastle: 'Newcastle' };
  fz.innerHTML = '<h3 class="tp-sec-title" id="v1-fz-h" tabindex="-1">Fan zones and fan villages</h3>' +
    '<p class="tp-sec-note">All of them, whichever team you follow. <span class="v1-sample-note">Sample details: the names, places, transport, opening times and what is there are made up for this prototype.</span></p>' +
    ['sydney', 'newcastle'].map(function (c) {
      var ms = SPOTS.filter(function (s) { return isFan(s) && s.city === c; });
      return ms.length ? '<h4 class="v1-fz-city">' + CITY[c] + '</h4><div class="v1-fz-list">' + ms.map(function (s) { return card(s); }).join('') + '</div>' : '';
    }).join('');

  watch.parentNode.insertBefore(fz, watch.nextSibling);
})();
