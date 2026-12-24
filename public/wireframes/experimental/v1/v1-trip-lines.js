/* The trip's opening sentences, as one component (28 Nov 2026, sandbox only; restructured 9 Dec 2026). "You're here between
   [first day and last day] to cheer on [teams]. You're off to [city] to see [match] around [day]." and "You're staying in
   [place], and you're here at the same time as the [knockout rounds]." The bracketed parts that are buttons: the dates open
   Your days, the teams open Your teams, the place opens Where you're staying, and the knockout rounds open Your matches (the
   question's list, in a sheet). Match names are plain text. The plan page's opening draws them from here (3 Dec 2026: the
   Your plan sheet dropped them, and has them back, quietly, since 9 Dec 2026). Hosts register their two elements (and an id prefix, so ids stay unique);
   refresh() redraws every host, and runs on every state change. */
(function () {
  var tp = window.tpPicker, K = tp && tp.narKit; if (!K) return;
  var esc = tp.esc, hosts = [];
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function isoLabel(iso) { return K.dayLabel(tp.isoDay(iso)); }
  function nswMatches() { return tp.userMatches().filter(function (m) { return !m.f.a; }); }
  // stop: the full stop after a control at the end of a sentence. It sits in the button, outside the underline, so it never
  // starts a line of its own when the text fills the line (24 Dec 2026)
  function ctl(attrs, text, stop) { return '<button type="button" class="v1-nar-b" ' + attrs + '>' + (stop ? '<span class="v1-nar-u">' + text + '</span>' + stop : text) + '</button>'; }
  function day3(d) { return d.split(' ').slice(0, 3).join(' '); }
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
    var t = tp.state.trip || {}, has = !!(t.from && t.to);
    if (!has) return null;
    var s1, s2, K = tp.narKit;
    // Who they are here for: their teams, as one control that opens Your teams. With no team, the rugby, which opens the same list
    var teams = tp.state.picked.filter(function (n) { return tp.teams[n]; });
    s1 = 'You\u2019re here between ' + ctl('data-nar-days aria-haspopup="dialog" id="' + p + 'd1"', esc(isoLabel(t.from)) + ' and ' + esc(isoLabel(t.to))) +
      // A team with no NSW match inside the days is followed, not cheered on here (14 Dec 2026, round 2 testing)
      (teams.length ? (teams.every(function (n) { return !tp.userMatches().some(function (m) { return !m.f.a && !!m.f.t && m.f.t.split(' v ').indexOf(n) > -1; }); }) ? ' to follow ' : ' to cheer on ') : ' for ') + ctl('data-nar-teams aria-haspopup="dialog" id="' + p + 't1"', teams.length ? esc(tp.list(teams)) : 'the rugby', '.');
    // Their matches interstate that they're going to (the Your matches question): said after, as a trip out of NSW, in plain text
    var gone = K && K.hasTicket ? tp.userMatches().filter(function (m) { return m.f.a && K.hasTicket(m); }) : [];
    if (gone.length) s1 += ' You\u2019re off to ' + list(gone.map(function (m) { return esc(m.f.a) + ' to see ' + esc(m.f.t) + ' around ' + esc(day3(m.f.d)); })) + '.';
    if (t.base === 'outside') s2 = 'You\u2019re ' + ctl('data-go-stay id="' + p + 'p1"', 'staying outside NSW');
    else if (t.base) s2 = 'You\u2019re staying in ' + list(tp.staysOf(t).map(function (n, i) { return ctl('data-go-stay id="' + p + 'p' + (i + 1) + '"', esc(n) + (t.moves ? ' (' + esc(tp.isoRange(t.moves[i - 1] || t.from, t.moves[i] || t.to)) + ')' : '')); }));
    else s2 = '<button type="button" class="v1-nar-b" data-go-stay id="' + p + 'p1">Add where you\u2019re staying</button>';
    // The later rounds on in their days close the sentence, as one control that opens Your matches, where they are listed to pick
    if ((tp.stepLater ? tp.stepLater() : K.koOnDays()).length) s2 += (t.base ? ', and you\u2019re' : '. You\u2019re') + ' here at the same time as the ' + ctl('data-open="matches" aria-haspopup="dialog" id="' + p + 'k1"', 'knockout rounds');
    s2 += '.';
    if (tp.canDateStays(t)) s2 += ' ' + ctl('data-go-stay data-plan-moves aria-haspopup="dialog" id="' + p + 'moves"', t.moves ? 'Edit stay dates' : 'Add dates to your stays');
    if (t.moves) {
      var warnings = tp.stayWarnings();
      if (warnings.length) s2 += '<span class="v1-stay-warning">Check travel times. ' + esc(warnings.join(' ')) + '</span>';
    }
    return { s1: s1, s2: s2 };
  }
  function paint(h) {
    var m = markup(h.p), a = h.a, b = h.b, focus = document.activeElement && (a.contains(document.activeElement) || b.contains(document.activeElement)) ? document.activeElement.id : '';
    if (!m) { a.innerHTML = ''; b.innerHTML = ''; h.s1 = h.s2 = ''; return; }
    // Redrawn only when the words change (compared with what was last drawn, as the browser writes attributes its own way),
    // and focus stays on the control that had it
    if (h.s1 !== m.s1) { a.innerHTML = m.s1; h.s1 = m.s1; }
    if (h.s2 !== m.s2) { b.innerHTML = m.s2; h.s2 = m.s2; }
    if (focus && document.activeElement.id !== focus) { var f = document.getElementById(focus); if (f) f.focus({ preventScroll: true }); }
  }
  function refresh() { hosts.forEach(paint); }
  window.tpTripLines = {
    register: function (a, b, prefix) { hosts = hosts.filter(function (h) { return h.a.isConnected; }); hosts.push({ a: a, b: b, p: prefix }); paint(hosts[hosts.length - 1]); },
    refresh: refresh, markup: markup, going: going, nswMatches: nswMatches, noNswTeams: noNswTeams, list: list, isoLabel: isoLabel
  };
  // The dates open Your days and the teams open Your teams, wherever the sentence is shown (the stay and the knockout
  // rounds open through the page's own handlers)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nar-days], [data-nar-teams]');
    if (!b || !hosts.some(function (h) { return h.a.contains(b); })) return;
    if (b.hasAttribute('data-nar-days')) tp.openDays(b); else tp.openTeams(b);
  });
  document.getElementById('tp-phone').addEventListener('tp:state', refresh);
})();
