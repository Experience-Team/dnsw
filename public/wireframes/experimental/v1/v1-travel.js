/* Travel time helper (Experimental, 30 Nov 2026). Replaces every km distance from a stay with a time.
   Rules (the brief):
   - Walking from the stay under 40 min: "25 min walk".
   - Otherwise a range from the faster to the slower of public transport and car: "40 min – 1.5 hr away". Cycling is ignored.
   - Rounding: under 1 hr in 5 minute steps, 1 hr and over in half hours. If both modes round to the same value, one value.
   Times come from an idea's own table (cnSampleIdeas) where it has one for that stay; anything else (a stadium, a fan zone,
   a product) is estimated from the straight-line distance. SAMPLE ESTIMATES: not in the product data contract. */
(function () {
  var WALK_MAX = 40;
  function r5(m) { return Math.max(5, Math.round(m / 5) * 5); }
  function rHalf(m) { return Math.max(60, Math.round(m / 30) * 30); }
  function round(m) { return m < 57.5 ? r5(m) : rHalf(m); }   // 57.5 and over reads as an hour
  function fmt(m) {
    if (m < 60) return m + ' min';
    var h = m / 60; return (h % 1 ? h.toFixed(1) : h) + ' hr';
  }
  // t: { walk, pt, car } in minutes (walk may be missing or null); returns the display string, or '' with no usable time
  function label(t) {
    if (!t) return '';
    var w = typeof t.walk === 'number' ? round(t.walk) : null;
    if (w !== null && w < WALK_MAX) return w + ' min walk';
    var v = [t.pt, t.car].filter(function (x) { return typeof x === 'number' && isFinite(x); }).map(round).sort(function (a, b) { return a - b; });
    if (!v.length) return w !== null ? w + ' min walk' : '';
    return v[0] === v[v.length - 1] ? fmt(v[0]) + ' away' : (v[v.length - 1] < 60 ? v[0] + ' to ' + fmt(v[v.length - 1]) : fmt(v[0]) + ' to ' + fmt(v[v.length - 1])) + ' away'; // "10 to 25 min away", the unit once (30 Nov 2026)
  }
  function km(a, b) {
    var r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 12742 * Math.asin(Math.sqrt(x));
  }
  // Estimated minutes between two points (straight line, so road and rail are longer: factors folded into the speeds)
  function estimate(a, b) {
    var d = km(a, b);
    return {
      walk: d * 13,
      pt: d <= 30 ? 10 + d * 2.4 : 82 + (d - 30) * 1.2,
      car: d <= 30 ? 5 + d * 1.8 : 59 + (d - 30) * 0.9
    };
  }
  function placeLL(n) { var g = window.cnGeo; return g && g.places && g.places[n] || null; }
  // Times for a stay (a place name) to an idea ({ ll, times }) or a point ([lat, lng]); null when there is nothing to go on
  function times(stay, to) {
    var ll = Array.isArray(to) ? to : to && to.ll;
    if (!Array.isArray(to) && to && to.times && to.times[stay]) return to.times[stay];
    var a = placeLL(stay); return a && ll ? estimate(a, ll) : null;
  }
  function from(stay, to) { return label(times(stay, to)); }
  // The stay that gets there soonest (walking counts only under the walk limit); { stay, label }
  function soonest(stays, to) {
    var best = null;
    (stays || []).forEach(function (s) {
      var t = times(s, to); if (!t) return;
      var m = Math.min(typeof t.walk === 'number' && round(t.walk) < WALK_MAX ? t.walk : 1e9, t.pt == null ? 1e9 : t.pt, t.car == null ? 1e9 : t.car);
      if (!best || m < best.m) best = { stay: s, m: m, label: label(t) };
    });
    return best && { stay: best.stay, label: best.label, mins: best.m };
  }
  // Between two points (a stadium and a fan zone, say): the same rules
  function between(a, b) { return a && b ? label(estimate(a, b)) : ''; }
  window.v1Travel = { label: label, from: from, soonest: soonest, between: between, times: times, round: round, fmt: fmt };
})();
