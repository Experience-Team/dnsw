/* The trip's two opening sentences, as one component (28 Nov 2026, sandbox only). "You're here between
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
  /* A control, or while the questions are still being asked (plain) a quiet filled-in word: the question itself is on the page */
  function ctl(plain, attrs, text) { return plain ? '<span class="rb-fill">' + text + '</span>' : '<button type="button" class="v1-nar-b" ' + attrs + '>' + text + '</button>'; }
  function slot(text) { return '<span class="rb-slot">' + text + '</span>'; }
  function pinBtn(label, key, mkey, plain) { return mkey ? ctl(plain, 'data-open="match:' + esc(mkey) + '" aria-haspopup="dialog"', esc(label)) : ctl(plain, 'data-nar-pin="' + esc(key) + '"', esc(label)); }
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
  /* The two sentences' markup, or null before there are days (unless plain). p is the id prefix. plain: the questions are
     being asked, so the sentences build out as each is answered: what is not answered yet is a dotted gap, what is is
     filled in and is not a control (the answer is on the page beside it). */
  function markup(p, plain) {
    var t = tp.state.trip || {}, has = !!(t.from && t.to);
    if (!has && !plain) return null;
    var s1, s2, laterLine = '';
    if (!has) {
      var teams = tp.state.picked.filter(function (n) { return tp.teams[n]; });
      s1 = 'You\u2019re here between ' + slot('your first day') + ' and ' + slot('your last day') + ' to see ' + (teams.length ? '<span class="rb-fill">' + esc(teams.length === 1 ? teams[0] + '\u2019s matches' : tp.list(teams) + ' matches') + '</span>' : slot('your matches')) + '.';
    } else {
      // Only matches they are assumed to go to, or have added, go after "to see"; the later rounds on in their days have a clause of their own
      var g = going(), items = g.filter(function (x) { return !x.maybe; }).map(function (x) { return pinBtn(x.label, x.venue, x.mkey, plain); }), later = g.filter(function (x) { return x.maybe; }).map(function (x) { return pinBtn(x.label, x.venue, x.mkey, plain); });
      // No team: one or two matches are named, more are counted, so the opening stays short (30 Nov 2026)
      if (tp.rugby() && items.length > 2) items = [items.length + ' NSW matches'];
      var tail = items.length ? ' to see ' + list(items) : (noNswTeams().length ? ' to follow ' + esc(tp.list(noNswTeams())) : '');
      s1 = 'You\u2019re here between ' + ctl(plain, 'data-nar-days aria-haspopup="dialog" id="' + p + 'd1"', esc(isoLabel(t.from)) + ' and ' + esc(isoLabel(t.to))) + tail + '.';
      // The later rounds are not the fan's own plan, so they have a quiet line of their own under the sentences (30 Nov 2026):
      // one or two are named, more are counted, so the opening stays short however many are on
      if (later.length) laterLine = '<span class="rb-later-line">' + (later.length <= 2 ? list(later) + (later.length > 1 ? ' are' : ' is') : later.length + ' knockout matches are') + ' also on while you\u2019re here, teams to be decided.</span>';
    }
    if (t.base === 'outside') s2 = 'You\u2019re ' + ctl(plain, 'data-go-stay id="' + p + 'p1"', 'staying outside NSW') + '.';
    else if (t.base) s2 = 'You\u2019re staying in ' + ctl(plain, 'data-go-stay id="' + p + 'p1"', esc(t.base)) + (t.base2 ? ' and ' + ctl(plain, 'data-go-stay id="' + p + 'p2"', esc(t.base2)) : '') + '.';
    else s2 = plain ? '' : '<button type="button" class="v1-nar-b" data-go-stay id="' + p + 'p1">Add where you\u2019re staying</button>.';
    return { s1: s1, s2: s2 + laterLine };
  }
  function paint(h) {
    var m = markup(h.p, h.prog && !!(window.tpFlowC && window.tpFlowC.step())), a = h.a, b = h.b, focus = document.activeElement && (a.contains(document.activeElement) || b.contains(document.activeElement)) ? document.activeElement.id : '';
    if (!m) { a.innerHTML = ''; b.innerHTML = ''; return; }
    if (a.innerHTML !== m.s1) a.innerHTML = m.s1;
    if (b.innerHTML !== m.s2) b.innerHTML = m.s2;
    if (focus && !document.activeElement.isConnected) { var f = document.getElementById(focus); if (f) f.focus({ preventScroll: true }); }
  }
  function refresh() { hosts.forEach(paint); }
  window.tpTripLines = {
    register: function (a, b, prefix, progressive) { hosts.push({ a: a, b: b, p: prefix, prog: !!progressive }); paint(hosts[hosts.length - 1]); },
    refresh: refresh, markup: markup, going: going, nswMatches: nswMatches, noNswTeams: noNswTeams, list: list, isoLabel: isoLabel
  };
  // The dates open Your days, wherever the sentence is shown (the match and the stay open through the page's own handlers)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nar-days]');
    if (b && hosts.some(function (h) { return h.a.contains(b); })) tp.openDays(b);
  });
  document.getElementById('tp-phone').addEventListener('tp:state', refresh);
})();
