/* The trip's two opening sentences, as one component (28 Nov 2026, sandbox only). "It looks like you're here between
   [first day] and [last day] to see [matches]." and "You're staying in [place]." Each bracketed part is a button: the dates
   open Your days, a match opens its sheet, the place opens Where you're staying. The plan page's opening and the Your plan
   sheet both draw them from here, so a change to the wording or to what opens shows in both. Hosts register their two
   elements (and an id prefix, so ids stay unique); refresh() redraws every host, and runs on every state change. */
(function () {
  var tp = window.tpPicker, K = tp && tp.narKit; if (!K) return;
  var esc = tp.esc, hosts = [];
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function isoLabel(iso) { return K.dayLabel(tp.isoDay(iso)); }
  function nswMatches() { return tp.userMatches().filter(function (m) { return !m.f.a; }); }
  function pinBtn(label, key, mkey) { return mkey ? '<button type="button" class="v1-nar-b" data-open="match:' + esc(mkey) + '" aria-haspopup="dialog">' + esc(label) + '</button>' : '<button type="button" class="v1-nar-b" data-nar-pin="' + esc(key) + '">' + esc(label) + '</button>'; }
  /* Where they are going: their NSW matches, and the later rounds inside their days (not assumed) */
  function going() {
    var out = [];
    nswMatches().forEach(function (m) { out.push({ label: K.matchName(m.f), venue: m.f.v, maybe: false, mkey: m.key }); });
    K.koOnDays().forEach(function (m) { out.push({ label: K.koName(m.f), venue: m.f.v, maybe: true, mkey: m.key }); });
    return out;
  }
  function noNswTeams() {
    if (nswMatches().length) return [];
    return tp.state.picked.filter(function (n) { return tp.teams[n]; });
  }
  /* The two sentences' markup, or null before there are days. p is the id prefix. */
  function markup(p) {
    var t = tp.state.trip || {};
    if (!(t.from && t.to)) return null;
    // Only matches they are assumed to go to, or have added, go after "to see"; the later rounds on in their days have a clause of their own
    var g = going(), items = g.filter(function (x) { return !x.maybe; }).map(function (x) { return pinBtn(x.label, x.venue, x.mkey); }), later = g.filter(function (x) { return x.maybe; }).map(function (x) { return pinBtn(x.label, x.venue, x.mkey); });
    var tail = items.length ? ' to see ' + list(items) : (noNswTeams().length && !later.length ? ' to follow ' + esc(tp.list(noNswTeams())) : ''), plural = later.length > 1, more = '';
    if (later.length) { if (tail) more = ' ' + list(later) + (plural ? ' are' : ' is') + ' also on while you’re here.'; else tail = ', while ' + list(later) + (plural ? ' are' : ' is') + ' on'; }
    var s1 = 'It looks like you’re here between <button type="button" class="v1-nar-b" data-nar-days id="' + p + 'd1">' + esc(isoLabel(t.from)) + '</button> and <button type="button" class="v1-nar-b" data-nar-days id="' + p + 'd2">' + esc(isoLabel(t.to)) + '</button>' + tail + '.' + more, s2;
    if (t.base === 'outside') s2 = 'You’re <button type="button" class="v1-nar-b" data-go-stay id="' + p + 'p1">staying outside NSW</button>.';
    else if (t.base) s2 = 'You’re staying in <button type="button" class="v1-nar-b" data-go-stay id="' + p + 'p1">' + esc(t.base) + '</button>' + (t.base2 ? ' and <button type="button" class="v1-nar-b" data-go-stay id="' + p + 'p2">' + esc(t.base2) + '</button>' : '') + '.';
    else s2 = '<button type="button" class="v1-nar-b" data-go-stay id="' + p + 'p1">Add where you’re staying</button>.';
    return { s1: s1, s2: s2 };
  }
  function paint(h) {
    var m = markup(h.p), a = h.a, b = h.b, focus = document.activeElement && (a.contains(document.activeElement) || b.contains(document.activeElement)) ? document.activeElement.id : '';
    if (!m) { a.innerHTML = ''; b.innerHTML = ''; return; }
    if (a.innerHTML !== m.s1) a.innerHTML = m.s1;
    if (b.innerHTML !== m.s2) b.innerHTML = m.s2;
    if (focus && !document.activeElement.isConnected) { var f = document.getElementById(focus); if (f) f.focus({ preventScroll: true }); }
  }
  function refresh() { hosts.forEach(paint); }
  window.tpTripLines = {
    register: function (a, b, prefix) { hosts.push({ a: a, b: b, p: prefix }); paint(hosts[hosts.length - 1]); },
    refresh: refresh, markup: markup, going: going, nswMatches: nswMatches, noNswTeams: noNswTeams, list: list, isoLabel: isoLabel
  };
  // The dates open Your days, wherever the sentence is shown (the match and the stay open through the page's own handlers)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nar-days]');
    if (b && hosts.some(function (h) { return h.a.contains(b); })) tp.openDays(b);
  });
  document.getElementById('tp-phone').addEventListener('tp:state', refresh);
})();
