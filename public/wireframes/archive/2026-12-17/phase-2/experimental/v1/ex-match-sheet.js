/* COPY of masters/match-sheet/match-sheet.js for Phase 2 (ex-), made 2026-12-15 by npm run component:copy. Don't edit: change the master and copy again. master:8b1169ff7824 copy:61d60829863b */
/* MATCH SHEET (master, 14 Dec 2026, asked for after round 2 of testing): what a match's sheet holds, wherever the match is
   tapped: its round, the two teams with their flags, where it is played, where to watch it in NSW when it is interstate or
   one they are not going to, the facts (date, kick-off, venue, city), a clash, Add to my plan (or the line saying it is on the
   plan already), Show on map, Remove or Tickets, and Add [team] to my teams. It draws from plain data only: the page works out
   the match's state and hands it over (below); the component knows nothing of the plan or the fixtures. Every action is a
   button with the page's own data attributes, so the page keeps handling the clicks. The sheet frame (masters/sheet-frame)
   draws the panel round it.

   Until 14 Dec 2026 the sheet was Phase 2's own (pmMatch in v1-third-half.js) and could only be opened from the planner, so
   the match cards on Home could not be added (round 2, P2). Now the same sheet opens from the cards in Where the matches are.

   window.exMatchSheet
     body(m)    the sheet's contents, inside its frame
     ICON       the page's icons (Add, Added), as window.tpIcons fills it

   A match:
     type       'Pool C' or 'Teams to be decided' (a later round), the line over the title
     teams      [{ name, flag }]: the two sides (flag is the page's flag image, or ''); [] for a later round, when
                place names the round instead ('Quarter-final 1')
     place      the round's own name, for a later round
     away       the city it is played in when it is interstate ('Perth'), or ''
     watch      null, or where to watch it in NSW (an interstate match, or one they are not going to):
                { going: true when they said they are going (then only the line saying so and Watching in NSW instead?),
                  canGo: one of their matches they are not going to (Going to it after all?),
                  rows: the venues' rows, drawn by the page (its own Add buttons), or '' when none are listed }
     facts      { date, kick, venue, city }: kick is 'Kick-off to be confirmed' when not known; city says (interstate) or , NSW
     clash      a line when another match of theirs kicks off at the same time, or ''
     onPlan     a line saying why it is on their plan already ('On your plan: Wales is one of your teams'), or ''
     add        { key, on, name, date } when it can be added on its own (onPlan is '')
     onMap      the venue to show on the trip map, or ''
     drop       { key, name } when it can be taken off the plan, or null
     tickets    the official tickets page when it is not on the plan, or ''
     picks      [{ name, on }]: the teams, each with Add [team] to my teams
     said       the page's last change, read by screen readers (the sheet's Save bar line)
   The classes are Phase 2's (tp-pm-, cn-pp-), which its page, styles and tests use. Placeholder copy. */
(function () {
  var I = window.tpIcons;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function label(on, text) { return (on ? I.added : I.add) + '<span class="tp-add-t">' + text + '</span>'; }
  function title(m) {
    if (!m.teams.length) return esc(m.place);
    return m.teams.map(function (t) { return (t.flag ? '<span aria-hidden="true">' + t.flag + '</span> ' : '') + esc(t.name); }).join(' <span class="tp-pm-v">v</span> ');
  }
  function name(m) { return m.teams.length ? m.teams.map(function (t) { return t.name; }).join(' v ') : m.place; }
  function watch(m) {
    var w = m.watch, f = m.facts;
    if (!w) return '';
    // Either at the match or watching it in NSW, never both (9 Dec 2026, from testing): Watching in NSW instead? unpicks
    // the match, and the sheet then lists where to watch it. The line says what they did: nobody was asked about a ticket
    if (w.going) return '<section class="tp-pm-watch" aria-labelledby="tp-pm-watch-h"><h3 class="cn-pp-h" id="tp-pm-watch-h" tabindex="-1">You’re in ' + esc(m.away) + ' for this one</h3>' +
      '<p class="tp-pm-note">You said you’re going to this match, so it’s a day away on your plan.</p>' +
      '<button type="button" class="tp-link tp-pm-instead">Watching in NSW instead?</button></section>';
    return '<section class="tp-pm-watch" aria-labelledby="tp-pm-watch-h">' +
      // One of their matches they are not going to (10 Dec 2026): say so, and let them say they are going after all
      (w.canGo ? '<p class="tp-pm-note tp-pm-not">You’re not going to this match.</p><button type="button" class="tp-link tp-pm-going">Going to it after all?</button>' : '') +
      '<h3 class="cn-pp-h" id="tp-pm-watch-h" tabindex="-1">Where to watch it in NSW</h3>' +
      (w.rows ? '<ul class="tp-wv tp-pm-watch-list">' + w.rows + '</ul>' : '<p class="tp-pm-note">No NSW screenings listed for this match yet.</p>') + '</section>';
  }
  function body(m) {
    var f = m.facts, h = '<div class="plan-modal-body tp-pm-match">';
    h += '<p class="tp-pm-type">' + esc(m.type) + '</p>';
    h += '<h2 class="cn-pp-title" id="tp-pm-title">' + title(m) + '</h2>';
    // Interstate said in plain words, not a dashed tag: the dash means an empty slot (round 2 testing, 14 Dec 2026)
    h += m.away ? '<p class="tp-pm-where">Played in ' + esc(m.away) + '</p>' : '<span class="tp-tag">In NSW</span>';
    h += watch(m);
    h += '<dl class="pl-option-facts cn-pp-facts tp-pm-summary">' +
      '<div><dt>Date</dt><dd>' + esc(f.date) + '</dd></div>' +
      '<div><dt>Kick-off</dt><dd>' + esc(f.kick) + '</dd></div>' +
      '<div><dt>Venue</dt><dd>' + esc(f.venue) + '</dd></div>' +
      '<div><dt>City</dt><dd>' + esc(f.city) + '</dd></div></dl>';
    if (m.clash) h += '<p class="tp-pm-clash">' + esc(m.clash) + '</p>';
    // On the plan already, through a team or Every NSW match: say so instead of offering to add it
    h += '<div class="tp-pm-acts tp-pm-acts--match">';
    if (m.onPlan) h += '<p class="tp-pm-on">' + I.added + '<span>' + esc(m.onPlan) + '</span></p>';
    else if (m.add) h += '<button type="button" class="tp-pill tp-pm-add" data-pm-match="' + esc(m.add.key) + '" aria-pressed="' + !!m.add.on + '"><span class="tp-pm-add-l">' + label(m.add.on, m.add.on ? 'Added' : 'Add') + '</span><span class="visually-hidden"> for ' + esc(name(m)) + ', ' + esc(f.date) + '</span></button>';
    var links = '';
    if (m.onMap) links += '<button type="button" class="tp-link" data-pm-onmap="' + esc(m.onMap) + '">Show on map</button>';
    if (m.drop) links += '<button type="button" class="tp-link" data-pm-mdrop="' + esc(m.drop.key) + '">Remove<span class="visually-hidden"> ' + esc(name(m)) + ' from your plan</span></button>';
    if (m.tickets) links += '<a class="tp-link tp-pm-tix" href="' + esc(m.tickets) + '" target="_blank" rel="noopener">Tickets on the official site<span class="visually-hidden"> (opens in a new tab)</span></a>';
    if (links) h += '<p class="tp-pm-links">' + links + '</p>';
    h += '</div>';
    if (m.picks && m.picks.length) {
      // The same toggle as Add to my plan: pressed reads Added, with a tick; pressing it again takes the team off
      h += '<h3 class="cn-pp-h">Your teams</h3><div class="tp-pm-teams">' + m.picks.map(function (t) {
        return '<button type="button" class="tp-pm-team" data-pm-team="' + esc(t.name) + '" aria-pressed="' + !!t.on + '">' + label(t.on, t.on ? esc(t.name) + ' added to my teams' : 'Add ' + esc(t.name) + ' to my teams') + '</button>';
      }).join('') + '</div><p class="tp-pm-note">Adding a team adds all its matches, as picking its card does. Press again to take it off.</p>';
    }
    h += '<p class="tp-pm-said" aria-hidden="true">' + esc(m.said) + '</p></div>';
    return h;
  }
  window.exMatchSheet = { body: body, ICON: I };
})();
