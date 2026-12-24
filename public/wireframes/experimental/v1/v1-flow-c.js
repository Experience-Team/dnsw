/* Option C (?flow=c, 23 Nov): the questions up front, one step at a time, a test from team feedback.
   The Plan tab asks four things in turn before it shows the plan: your teams, your days in NSW, which of the matches in
   those days you're going to (9 Dec 2026), and where you're staying. Who's coming is left out until it changes anything (the user's call). Teams and where you're
   staying are required; your days can be skipped.
   Each step borrows the planner's own controls, so an answer is the same answer as in Options A and B:
     1 Teams: the hand of cards with Find your team and Clear all (#tp-util, #tp-picker). Show every NSW match means
       no team: nothing is inferred, and the NSW matches inside the days are listed to add.
     2 Your days: the range calendar (#tp-ask), starting from a day before your first NSW match to a day after your last.
     3 Your matches (9 Dec 2026): "Which of [teams]' matches are you going to?", each match inside the days a card that is
       one toggle button (#tp-fc-ms, drawn here; what a pick means is tp.setGoing in v1-teams.js). Optional: Next always works.
     4 Where are you staying, or thinking of staying?: the quick answers and the NSW place search (#tp-ask), a place always
       required, with one more place optional (each with Remove).
   The plan bar stays in view the whole time and fills as answers come in, but does not open until the flow is
   finished (the user's call). Once finished, the planner is Option A's, under a Your answers block; each answer's
   Change opens its step again in place, and Done comes back to the answer.
   The flow's own place (step, whether the days were started for them) is kept in this browser with Option C's other
   saves (flow-c:, the storage script in the page's <head>). Reset prototype starts it again. */
(function () {
  'use strict';
  if (document.documentElement.getAttribute('data-flow') !== 'c') return;
  var tp = window.tpPicker; if (!tp) return;
  var phone = document.getElementById('tp-phone'), body = tp.body, state = tp.state, esc = tp.esc;
  var pick = document.getElementById('tp-pick'), ask = document.getElementById('tp-ask');
  if (!phone || !pick || !ask) return;

  // Four steps since 9 Dec 2026: your teams, your days, your matches (which of their matches they are going to) and where
  // you're staying (required, as the base of the plan)
  var STEPS = ['teams', 'days', 'matches', 'stay'];
  var NAME = { teams: 'Your teams', days: 'Your days', matches: 'Your matches', stay: 'Where you’re staying' };
  var NEXT = { teams: 'Next: your dates', days: 'Next: your matches', matches: 'Next: your stay', stay: 'See your plan' };
  var KEY = 'tp-fc-v1';
  var fc = { step: 'teams', filled: false };
  try { if (/[?&]reset\b/.test(location.search)) localStorage.removeItem(KEY); } catch (e) {} // ?reset starts the flow again too
  try { var rec = JSON.parse(localStorage.getItem(KEY) || 'null');
    // Saved before 26 Nov 2026 (v < 3): a place on the old tickets step moves to the days; the old stay step (gone since
    // 24 Nov) means the flow was finished, the answer kept
    if (rec && (rec.v || 1) < 3) { if (rec.step === 'tickets') rec.step = 'days'; else if (rec.step === 'stay') rec.step = 'done'; }
    // Saved before 9 Dec 2026 (v < 4) on the stay step: the new Your matches step comes first
    if (rec && (rec.v || 1) < 4 && rec.step === 'stay') rec.step = 'matches';
    if (rec && (STEPS.indexOf(rec.step) > -1 || rec.step === 'done')) fc = { step: rec.step, filled: !!rec.filled, pre: rec.pre || null, introSeen: !!rec.introSeen, v: rec.v || 1 }; } catch (e) {}
  // Step 1 is the one required answer since 24 Nov. A place saved before then that got past it with nothing picked
  // goes back to step 1; saves since carry v: 2 or more, so a card left with no team after the flow stays as it is
  if ((fc.v || 1) < 2 && fc.step !== 'teams' && !state.picked.length) fc.step = 'teams';
  // Where you're staying needs a place (27 Nov 2026): a finished flow saved with none (an old Still deciding, or nothing) goes back to step 3
  if (fc.step === 'done' && !(state.trip && state.trip.from && state.trip.to)) fc.step = 'days'; // Your days is required too (27 Nov 2026)
  else if (fc.step === 'done' && !(state.trip && state.trip.base)) fc.step = 'stay';
  fc.v = 4;
  var edit = ''; // was a step reopened from Your answers; no longer set since the answers became a card (24 Nov)
  function keep() { fc.v = 4; try { localStorage.setItem(KEY, JSON.stringify(fc)); } catch (e) {} }
  // The step showing, or '' once the flow is finished and nothing is reopened
  function step() { return edit || (fc.step === 'done' ? '' : fc.step); }
  // The form is also drawn behind Home. Only a real planner visit counts.
  var showIntro = false;
  window.tpFlowC = {
    enterPlanner: function () {
      showIntro = !fc.introSeen && step() === 'teams';
      if (!fc.introSeen) { fc.introSeen = true; keep(); }
      draw();
      // On a phone the question takes the tab bar away, and focus with it: it goes to the question (24 Dec 2026)
      if (step()) requestAnimationFrame(function () { var a = document.activeElement; if (!a || a === document.body || !a.getClientRects().length) focusHead(); });
    },
    step: step,
    ticketsAnswered: function () { return ticketsAnswered(); }, // answered or skipped: nothing prompts for tickets again
    inCard: function () { return !step(); }, // finished: Your days and Where you're staying sit in the card
    inLevel: function () { return cardOpen; }, // the Your answers level is open in the plan: its Save bar says what changed
    // Home's Plan around your matches: the step showing, or, once the questions are done, the plan with the card
    focusStep: function () { requestAnimationFrame(function () { if (step()) { toTop(); focusHead(); } else if (tp.openTimeline) tp.openTimeline('#tp-fc-h'); }); }
  };

  var reduce = tp.reduce;
  var TICK = '<svg class="tp-fc-tick" width="14" height="12" viewBox="0 0 12 10" aria-hidden="true" focusable="false"><path d="M1 5l3.5 3.5L11 1.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  var ARR = '<svg class="tp-home-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  var BACK = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M13 8H3M7 4L3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- What has been answered ---------- */
  function baseLabel(b) { return b === 'outside' ? 'Outside NSW' : b; }
  function teamsText() { return state.picked.length ? tp.list(state.picked.slice()) : 'None picked'; }
  function daysText() { var t = state.trip; return t && t.from && t.to ? tp.isoRange(t.from, t.to) : 'Not set'; }
  function stayText() { var t = state.trip; return t && t.base ? tp.stayLine(t, true) : 'Not set'; }
  // Where you're staying is answered by a place (or Staying outside NSW); more places are optional. No place is not an answer (27 Nov 2026)
  function hasBase() { var t = state.trip; return !!(t && t.base); }
  function hasDays() { var t = state.trip; return !!(t && t.from && t.to); }
  /* ---------- The step's head and foot, around the borrowed controls ---------- */
  var head = document.createElement('section');
  head.className = 'tp-fc'; head.id = 'tp-fc';
  head.setAttribute('aria-labelledby', 'tp-fc-h');
  pick.insertBefore(head, pick.firstChild);
  /* Once the questions are done (24 Nov), Your answers is one condensed card: the teams, then days and where
     you're staying in a line. Change opens it, and inside are all the answers' own controls: the hand of cards (with
     Find and Every NSW match), Your days and Where you're staying. They are the same controls the
     steps borrow, moved into the card's body by id; Home and the Add team sheet still borrow the hand from wherever it
     is, and put it back there. Done (at the top or the foot of the card) closes it. Closed again on every visit. */
  var headTop = document.createElement('div'); headTop.className = 'tp-fc-head';
  var cardBody = document.createElement('div'); cardBody.className = 'tp-fc-body'; cardBody.id = 'tp-fc-body';
  cardBody.setAttribute('role', 'region'); cardBody.setAttribute('aria-label', 'Your answers');
  cardBody.innerHTML = '<h4 class="tp-fc-bh">Your teams</h4><div class="tp-fc-slot" id="tp-fc-slot-teams"></div>' +
    '<div class="tp-fc-slot" id="tp-fc-slot-ask"></div><h4 class="tp-fc-bh">Your matches</h4><div class="tp-fc-slot" id="tp-fc-slot-ms"></div>';
  head.appendChild(headTop);
  /* The step's top on a phone (30 Nov 2026): Back, "Step N of 3" and the progress bar sit in a bar of their own, pinned to the
     top of the scrolling page while the step scrolls. It is outside the stage the push slides (#tp-pick), so it holds still
     while the steps move and only the progress changes. On desktop it stays empty and the step's head keeps them. */
  var fcBar = document.createElement('div'); fcBar.className = 'tp-fc-bar'; fcBar.id = 'tp-fc-bar'; fcBar.hidden = true;
  pick.parentNode.insertBefore(fcBar, pick);
  body.addEventListener('scroll', function () { fcBar.classList.toggle('is-stuck', body.scrollTop > 0); }, { passive: true });
  /* Since 24 Nov the card lives in the open plan (the timeline sheet), at its top under the title, and Change drills
     down inside the plan to a Your answers level (CLAUDE.md check 10): it slides in from the right over the plan's
     content, holding the sheet's height, with a back arrow top left. Back, Escape and the grabber's one step go back;
     the plan's close closes it all. Its changes apply at once, so the first one pins a bar to the level's foot naming
     the latest change, with Save (which closes the plan, as the close does). */
  var tlPanel = document.getElementById('tp-tl-panel');
  var level = document.createElement('div');
  level.className = 'tp-fc-level'; level.id = 'tp-fc-level'; level.hidden = true;
  level.setAttribute('role', 'region'); level.setAttribute('aria-labelledby', 'tp-fc-lh');
  level.innerHTML = '<div class="tp-fc-lhead"><button type="button" class="tp-fc-backbtn tp-fc-lback" data-fc-card="back" aria-label="Back to Your plan">' +
    '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M13 8H3M7 4L3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<h3 class="tp-fc-lh" id="tp-fc-lh" tabindex="-1">Your answers</h3>' +
    '<button type="button" class="cn-close tp-fc-lclose" data-fc-card="close" aria-label="Close your plan"><svg class="cn-x" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>';
  level.appendChild(cardBody);
  var saveBar = document.createElement('div');
  saveBar.className = 'tp-fc-save'; saveBar.hidden = true;
  saveBar.innerHTML = '<p class="tp-fc-save-t" role="status"></p><button type="button" class="tp-home-cta" data-fc-card="save">Save</button>';
  level.appendChild(saveBar);
  if (tlPanel) tlPanel.appendChild(level);
  var slotTeams = cardBody.querySelector('#tp-fc-slot-teams'), slotAsk = cardBody.querySelector('#tp-fc-slot-ask'), slotMs = cardBody.querySelector('#tp-fc-slot-ms');

  /* ---------- Your matches (9 Dec 2026) ----------
     "Which of [teams]' matches are you going to?" Each match of their teams inside their days is one card, and the whole
     card is the control: a toggle button (aria-pressed) with a tick, so there is no checkbox to aim for. Date order.
     A picked match is one they are at, wherever it is played; one they leave is one they watch (tp.setGoing, v1-teams.js).
     Only explicit choices start picked. The archived classic picker defaults to attending team NSW matches.
     No team: nothing starts picked, every NSW match inside the days is listed, and the interstate ones wait behind Show
     interstate matches. Clear all shows once two or more are picked (check 3). The step is optional: Next always works.
     The same list sits in the Your answers card once the questions are done. */
  var msEl = document.createElement('div');
  msEl.className = 'tp-ms'; msEl.id = 'tp-fc-ms'; msEl.hidden = true;
  var GM = (window.TP_WORDS || {}).groupMatches || 'pool matches';
  var TICKI = '<svg width="14" height="12" viewBox="0 0 12 10" aria-hidden="true" focusable="false"><path d="M1 5l3.5 3.5L11 1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function teamNames() { return state.picked.filter(function (n) { return tp.teams[n]; }); }
  function poss(n) { return /s$/.test(n) ? n + '’' : n + '’s'; }
  function possList(t) { return tp.list(t.slice(0, -1).concat(poss(t[t.length - 1]))); }
  function msTitle() {
    var t = teamNames();
    if (tp.rugby() || !t.length) return 'Which matches are you going to?';
    return 'Which of ' + possList(t) + ' matches are you going to?';
  }
  function msNote() {
    if (!tp.stepMatches().length && !(tp.stepOthers && tp.stepOthers().length) && !(tp.stepLater && tp.stepLater().length)) return '';
    return tp.rugby() || !tp.stepMatches().length ? 'Tap each match you’re going to.' : 'Tap each match you’re going to. Any you leave, we’ll find you somewhere in NSW to watch.';
  }
  function msDay(m) { var p = m.f.d.split(' '); return p[0] + ' ' + p[1] + ' ' + p[2]; }
  function msFlag(n) { var f = tp.flag ? tp.flag(n) : ''; return f ? '<span class="tp-ms-flag" aria-hidden="true">' + f + '</span>' : ''; }
  /* A later round a picked team could reach (14 Dec 2026, round 2 testing): "Japan could be here if 2nd in Group C", from the
     pool each team plays in and the round's "2nd Group C v 2nd Group F". Placeholder copy */
  function couldBe(f) {
    var pools = {}, out = [], re = /(1st|2nd|Winner|Runner-up) (Pool|Group) ([A-F])/g, x;
    (window.cnFixtures || []).forEach(function (g) { var p = /^Pool ([A-F])$/.exec(g.s || ''); if (p && g.t) g.t.split(' v ').forEach(function (n) { pools[n] = p[1]; }); });
    while ((x = re.exec(f.t || ''))) (state.picked || []).forEach(function (n) { if (pools[n] === x[3]) out.push(n + ' could be here if ' + x[1] + ' in ' + x[2] + ' ' + x[3]); });
    return out.join('. ');
  }
  function msCard(m) {
    var f = m.f, on = tp.goingTo(m);
    if (!/^Pool /.test(f.s || '')) { // a later round: its name, no teams yet
      var kn = tp.koName(f), kw = f.v + (f.p ? ', ' + f.p : ''), cb = couldBe(f);
      return '<li><button type="button" class="tp-ms-c is-ko" data-ms="' + esc(m.key) + '" aria-pressed="' + on + '" aria-label="' + esc(msDay(m) + ', ' + kn + (f.k ? ', ' + tp.kickAt(f) : '') + '. ' + kw + '. ' + tp.koLine(f) + '.' + (cb ? ' ' + cb + '.' : '')) + '">' +
        '<span class="tp-ms-top"><span class="tp-ms-d">' + esc(msDay(m)) + (f.k ? ' · ' + esc(tp.kickAt(f)) : '') + '</span><span class="tp-ms-tick" aria-hidden="true">' + TICKI + '</span></span>' +
        '<span class="tp-ms-n">' + esc(kn) + '</span><span class="tp-ms-w">' + esc(kw) + '</span><span class="tp-ms-w">' + esc(tp.koLine(f)) + '</span>' +
        (cb ? '<span class="tp-ms-cb">' + esc(cb) + '</span>' : '') + '</button></li>';
    }
    var teams = f.t.split(' v ');
    var where = f.a ? 'Played in ' + f.a : f.v + (f.p ? ', ' + f.p : '');
    var label = msDay(m) + ', ' + f.t + (f.k ? ', ' + tp.kickAt(f) : '') + '. ' + where + '.';
    return '<li><button type="button" class="tp-ms-c' + (f.a ? ' is-away' : '') + '" data-ms="' + esc(m.key) + '" aria-pressed="' + on + '" aria-label="' + esc(label) + '">' +
      '<span class="tp-ms-top"><span class="tp-ms-d">' + esc(msDay(m)) + (f.k ? ' · ' + esc(tp.kickAt(f)) : '') + '</span><span class="tp-ms-tick" aria-hidden="true">' + TICKI + '</span></span>' +
      '<span class="tp-ms-n">' + msFlag(teams[0]) + esc(teams[0]) + ' <span class="tp-ms-v">v</span> ' + msFlag(teams[1]) + esc(teams[1]) + '</span>' +
      '<span class="tp-ms-w">' + esc(where) + '' + '</span></button></li>';
  }
  function msPicked(list) { return list.filter(function (m) { return tp.goingTo(m); }).length; }
  /* The list is drawn in two places (9 Dec 2026, from testing: nothing led back to it once the plan was open): the step and the
     Your answers card (msEl), and a sheet the matches in the plan's opening sentence open (msSheet, v1-third-half.js
     openPm('matches')). Each has its own element and its own place (st: what was last drawn, whether interstate shows). */
  var msSt = { sig: '', inter: false };
  function msDraw(el, st, inSheet) {
    var all = tp.stepMatches(), later = tp.stepLater ? tp.stepLater() : [], rugby = tp.rugby(), msInter = st.inter;
    var others = tp.stepOthers ? tp.stepOthers() : []; // other teams' NSW matches on their days (14 Dec 2026)
    var nsw = rugby ? all.filter(function (m) { return !m.f.a; }) : all, away = rugby ? all.filter(function (m) { return m.f.a; }) : [];
    var shown = nsw.concat(msInter ? away : [], others, later), n = msPicked(all.concat(others, later));
    var sig = [rugby, msInter, all.concat(others, later).map(function (m) { return m.key; }).join(','), n >= 2].join('|');
    if (sig === st.sig) { shown.forEach(function (m) { var b = el.querySelector('[data-ms="' + CSS.escape(m.key) + '"]'); if (b) b.setAttribute('aria-pressed', String(tp.goingTo(m))); }); return; }
    st.sig = sig;
    var a = document.activeElement, keepK = a && el.contains(a) ? (a.dataset.ms ? '[data-ms="' + CSS.escape(a.dataset.ms) + '"]' : a.dataset.msAct ? '[data-ms-act="' + a.dataset.msAct + '"]' : null) : null;
    var h = '', kh = inSheet ? 'tp-ms-kh2' : 'tp-ms-kh', ih = inSheet ? 'tp-ms-ih2' : 'tp-ms-ih';
    var oh = inSheet ? 'tp-ms-oh2' : 'tp-ms-oh';
    var othersH = others.length ? '<h4 class="tp-ms-h" id="' + oh + '">Other NSW matches on your days</h4><ul class="tp-ms-l" aria-labelledby="' + oh + '">' + others.map(msCard).join('') + '</ul>' : '';
    var laterH = later.length ? '<h4 class="tp-ms-h" id="' + kh + '">Later rounds</h4><p class="tp-ms-kn">Tickets are on sale, though the teams are still to be decided.</p><ul class="tp-ms-l" aria-labelledby="' + kh + '">' + later.map(msCard).join('') + '</ul>' : '';
    if (!all.length) {
      var t = teamNames();
      h = '<p class="tp-ms-none">' + (rugby || !t.length ? 'No ' + GM + ' are played inside your days.' : 'None of ' + esc(possList(t)) + ' ' + GM + ' fall inside your days.') +
        // With later rounds listed under it, the line no longer says there is nothing here (9 Dec 2026, from testing)
        (others.length ? '' : later.length ? ' These later rounds do.' : inSheet ? ' Change your days to see more.' : ' You can go back and change your days, or carry on.') + '</p>' + othersH + laterH;
      if (n >= 2) h += '<button type="button" class="tp-link tp-ms-clear" data-ms-act="clear">Clear all</button>';
    } else {
      h = (nsw.length ? '<ul class="tp-ms-l" aria-label="' + (rugby ? 'Matches in NSW' : 'Your matches') + '">' + nsw.map(msCard).join('') + '</ul>' : rugby ? '<p class="tp-ms-none">No ' + GM + ' are played in NSW inside your days.</p>' : '');
      if (rugby && away.length) {
        // The full draw is on the official site (14 Dec 2026, round 2 testing): NSW stays the focus here. Placeholder copy
        if (msInter) h += '<h4 class="tp-ms-h" id="' + ih + '">Played interstate</h4><ul class="tp-ms-l" aria-labelledby="' + ih + '">' + away.map(msCard).join('') + '</ul>' +
          '<p class="tp-ms-off"><a class="tp-out" href="https://rwc2027.rugbyworldcup.com/" target="_blank" rel="noopener">Full draw on the official site<span class="visually-hidden"> (opens in a new tab)</span></a></p>';
        h += '<button type="button" class="tp-link tp-ms-more" data-ms-act="inter" aria-expanded="' + msInter + '">' + (msInter ? 'Hide interstate matches' : 'Show interstate matches (' + away.length + ')') + '</button>';
      }
      h += othersH + laterH;
      if (n >= 2) h += '<button type="button" class="tp-link tp-ms-clear" data-ms-act="clear">Clear all</button>';
    }
    el.innerHTML = h;
    var f2 = keepK && el.querySelector(keepK);
    if (keepK && !f2) f2 = el.querySelector('.tp-ms-c') || document.getElementById('tp-fc-h');
    if (f2) f2.focus({ preventScroll: true });
  }
  function renderMs() {
    var show = step() === 'matches' || (!step() && cardOpen);
    msEl.hidden = !show; if (!show) return;
    msDraw(msEl, msSt, false);
  }
  // after(line): what just changed, for a sheet's Save bar (check 10)
  function msBind(el, st, inSheet, after) {
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      if (b.dataset.ms) {
        var m = tp.match(b.dataset.ms); if (!m) return;
        var on = !tp.goingTo(m);
        tp.setGoing(m, on);
        b.setAttribute('aria-pressed', String(tp.goingTo(m)));
        msDraw(el, st, inSheet);
        if (after) after((/^Pool /.test(m.f.s || '') ? m.f.t : tp.koName(m.f)) + (on ? ' added to your matches.' : ' taken off your matches.'));
        return;
      }
      if (b.dataset.msAct === 'inter') { st.inter = !st.inter; msDraw(el, st, inSheet); return; }
      if (b.dataset.msAct === 'clear') {
        tp.stepMatches().concat(tp.stepOthers ? tp.stepOthers() : [], tp.stepLater ? tp.stepLater() : []).forEach(function (m) { if (tp.goingTo(m)) tp.setGoing(m, false); });
        msDraw(el, st, inSheet);
        if (after) after('All matches cleared.'); else tp.say('All matches cleared.');
        var first = el.querySelector('.tp-ms-c'); if (first) first.focus({ preventScroll: true });
      }
    });
  }
  msBind(msEl, msSt, false, null);
  var msSheet = document.createElement('div'), msSheetSt = { sig: '', inter: false };
  msSheet.className = 'tp-ms tp-ms--sheet'; msSheet.id = 'tp-pm-ms';
  msBind(msSheet, msSheetSt, true, function (line) { if (tp.sheetSaid) tp.sheetSaid(line); });
  // The sheet's title, note and list, drawn fresh each time it opens
  window.tpFlowC.matchesSheet = function () {
    msSheetSt.sig = ''; msSheetSt.inter = false; msDraw(msSheet, msSheetSt, true);
    return { title: msTitle(), note: msNote(), el: msSheet };
  };
  var cardOpen = false;
  // The planner's own controls the card holds, in order. The hand's place marker (a comment the tab script leaves so
  // the hand comes back from Home) moves with it, so Home returns the hand to the card
  function pickMark() {
    var w = document.createTreeWalker(document.getElementById('tp-phone'), NodeFilter.SHOW_COMMENT);
    while (w.nextNode()) if (/hand of cards lives here/.test(w.currentNode.nodeValue)) return w.currentNode;
    return null;
  }
  function borrowed(id) {
    var el = document.getElementById(id);
    // Lent elsewhere right now (Home, the Add team sheet, Drop goal's team screen): left where it is; it comes back to its marker or placeholder
    return el && !el.closest('#tp-home, #tp-at, #sb-ob-teams') ? el : null;   // #sb-ob-teams: Drop goal's team screen (v1/sb-play.js, 27 Nov 2026)
  }
  function place() {
    var inCard = !step(), mark = pickMark(), tabs = document.getElementById('tp-tabs');
    // The card: in the open plan once finished (under its title row), at the top of the planner while a step shows
    var tlHead = tlPanel && tlPanel.querySelector('.tp-tl-head');
    if (inCard && tlHead) { if (head.parentNode !== tlHead) tlHead.appendChild(head); } // an Edit button at the far right of the Your plan heading (27 Nov 2026)
    else if (head.parentNode !== pick || pick.firstChild !== head) pick.insertBefore(head, pick.firstChild);
    var teamBits = [borrowed('tp-util'), mark, borrowed('tp-picker'), borrowed('tp-fc-rugby')];
    var ask = borrowed('tp-ask');
    if (inCard) {
      teamBits.forEach(function (el) { if (el && el.parentNode !== slotTeams) slotTeams.appendChild(el); });
      if (ask && ask.parentNode !== slotAsk) slotAsk.appendChild(ask);
      if (msEl.parentNode !== slotMs) slotMs.appendChild(msEl);
    } else {
      teamBits.concat([ask, msEl]).forEach(function (el) { if (el && el.parentNode !== pick) pick.insertBefore(el, tabs); });
    }
    renderMs();
  }
  // The foot floats at the bottom of the screen, out of the scrolling page (24 Nov): it sits just before the plan bar,
  // so when the bar rises into view the foot rises with it, on the same curve (shared.css, "Option C")
  var foot = document.createElement('div');
  foot.className = 'tp-fc-foot'; foot.id = 'tp-fc-foot';
  foot.setAttribute('role', 'group'); foot.setAttribute('aria-label', 'Steps');
  var tlEl = document.getElementById('tp-tl');
  phone.insertBefore(foot, document.getElementById('tp-tl-scrim') || tlEl);
  // The page keeps room under the step for the floating foot
  function footRoom() { if (foot.offsetHeight) phone.style.setProperty('--fc-foot-h', foot.offsetHeight + 'px'); }
  if (window.ResizeObserver) new ResizeObserver(footRoom).observe(foot);
  // The page's scrollbar, so the foot ends where the column ends on a wide screen (v1-flow-desk.css)
  function sbw() { phone.style.setProperty('--sbw', (body.offsetWidth - body.clientWidth) + 'px'); }
  sbw(); window.addEventListener('resize', sbw);
  if (window.ResizeObserver) new ResizeObserver(sbw).observe(body);

  function stepNote(s) {
    if (s === 'teams') return 'Pick one or more teams to see their matches.' + (isWide() ? ' Teams marked NSW play a match in NSW.' : ''); // on a phone the grid is grouped by where they play (11 Dec 2026), so there is no mark to explain; the wide hand keeps it
    if (s === 'days') {
      // On a phone the calendar's own line ("Tap your first day, then your last.") and the foot's line already say this,
      // so the note goes and the calendar sits higher (30 Nov 2026)
      if (!isWide()) return '';
      var t = state.trip;
      if (tp.rugby()) return 'Tap a first day and a last day. Next, you pick the matches inside them you’re going to.'; // 9 Dec 2026: no team, nothing is assumed
      if (t && t.from && fc.filled) return '';   // the line that said we had started with a day either side was taken out (30 Nov 2026): it pushed the calendar below the fold on a phone
      return tp.own() ? 'Tap a first day and a last day. Next, you pick the matches inside them you’re going to.' : 'Tap a first day and a last day to see ideas for your time in NSW.';
    }
    if (s === 'matches') return msNote();
    return 'Pick each place you’re staying, or search for one.';
  }
  function stepTitle(s) {
    return { teams: 'Which teams are you following?', days: 'When will you be in NSW?', matches: msTitle(), stay: 'Where are you staying, or thinking of staying?' }[s];
  }
  var PENCIL = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10.5 2.8l2.7 2.7M2.5 13.5l.6-2.9 7.4-7.4 2.3 2.3-7.4 7.4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NEXTI = '<svg class="tp-fc-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M4.5 2.5L8 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV = '<svg class="tp-fc-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // The condensed card: the teams on one line, then days and where you're staying, each only once answered
  function answersHtml() {
    var t = state.trip || {}, bits = [];
    bits.push(t.from && t.to ? tp.isoRange(t.from, t.to) : 'No days set');
    if (t.base) bits.push(tp.stayLine(t, true));
    var line = (state.picked.length ? tp.list(state.picked.slice()) : 'No team picked') + '. ' + bits.filter(Boolean).join(' · ');
    return '<button type="button" class="tp-fc-edit" id="tp-fc-h" data-fc-card="open" aria-label="Edit your answers: ' + esc(line) + '">' + PENCIL + '<span>Edit</span></button>';
  }
  function headHtml(s) {
    if (!s) return answersHtml();
    // Provisional UX placeholder for the content writer to replace.
    var intro = showIntro && s === 'teams' && !edit;
    var questionTag = intro ? 'h2' : 'h3';
    var i = STEPS.indexOf(s);
    // From step 2, a back arrow beside the count goes back one step (the foot's left button is Skip now, 24 Nov)
    // On a phone every question is full screen (30 Nov 2026) and Back is always there: the first step goes back to Home (data-fc-home)
    var back = i > 0 ? '<button type="button" class="tp-fc-backbtn" data-fc-go="-1" aria-label="Back to ' + esc(NAME[STEPS[i - 1]].toLowerCase()) + '">' + BACK + '</button>' : '<button type="button" class="tp-fc-backbtn" data-fc-home aria-label="Back to Home">' + BACK + '</button>';
    return (edit ? '<p class="tp-fc-count">Change your answer</p>' : '<div class="tp-fc-top">' + back + '<p class="tp-fc-count" id="tp-fc-count">Step ' + (i + 1) + ' of ' + STEPS.length + '<span class="visually-hidden">: ' + NAME[s] + '</span></p></div>' +
      '<ol class="tp-fc-prog" aria-hidden="true">' + STEPS.map(function (x, j) { return '<li class="' + (j < i ? 'is-done' : j === i ? 'is-on' : '') + '"></li>'; }).join('') + '</ol>') +
      (intro ? '<h1 id="tp-fc-intro">Answer four questions to get<br>a day-by-day plan for your trip.</h1>' : '') +
      '<' + questionTag + ' class="tp-fc-h" id="tp-fc-h" tabindex="-1"' + (edit ? '' : ' aria-describedby="tp-fc-count' + (intro ? ' tp-fc-intro' : '') + '"') + '>' + stepTitle(s) + '</' + questionTag + '>' +
      (stepNote(s) ? '<p class="tp-fc-note">' + esc(stepNote(s)) + '</p>' : '');
  }
  /* Clear all on a phone's step 1 (24 Dec 2026): the hand's caption, which carries it on desktop, isn't shown there, so from two
     teams it sits above Next. Then Undo takes its place for the caption's six seconds, or until another team is picked */
  var undoT = 0;
  function clearLine() {
    if (isWide()) return '';
    var n = teamNames().length;
    if (state.picked.length) { clearTimeout(undoT); undoT = 0; }
    return n > 1 ? '<p class="tp-fc-why">' + n + ' teams picked. <button type="button" class="tp-link" data-fc-clear="all">Clear all</button></p>' :
      undoT ? '<p class="tp-fc-why">All teams cleared. <button type="button" class="tp-link" data-fc-clear="undo">Undo</button></p>' : '';
  }
  foot.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fc-clear]'); if (!b) return;
    var undo = b.dataset.fcClear === 'undo', real = document.getElementById(undo ? 'tp-undo' : 'tp-clear');
    if (!undo) undoT = setTimeout(function () { undoT = 0; draw(); }, 6000);
    if (real) real.click();
    draw();
    var next = foot.querySelector('[data-fc-clear]'); if (next) next.focus({ preventScroll: true });
  });
  function footHtml(s) {
    if (!s) return '';
    if (edit) return '<div class="tp-fc-nav"><button type="button" class="tp-home-cta" data-fc-done>Done</button></div>';
    // Skip on the left moves on to the next screen without this answer; Next on the right (24 Nov). The plan bar under
    // the foot already says what is on the plan, so the foot carries the buttons only.
    // Step 1 is required (24 Nov): until a team or Every NSW match is picked, Next is unavailable (aria-disabled, so it
    // stays in place and in the Tab order) with a line saying why, and the left button is Show every NSW match.
    // Step 3, where you're staying, is required too (26 Nov 2026): Next, See your plan, is unavailable until a place is
    // chosen, and there is no Skip
    // Your days is required too (27 Nov 2026): a day before the first NSW match to a day after the last is the starting answer, and where there is
    // nothing to start from (Show every NSW match, a team with no NSW match) a first and a last day are tapped before
    // Next turns on. No Skip on days or on the stay step.
    var noTeam = s === 'teams' && !state.picked.length, need = s === 'days' ? !hasDays() : s === 'stay' ? !hasBase() : false;
    var why = s === 'stay' ? 'Pick a place to see your plan.' : s === 'days' ? 'Tap a first day and a last day to carry on.' : 'Pick a team to carry on, or show every NSW match.';
    // No Skip on any step (30 Nov 2026): on Your teams it only showed once a team was picked, and then did what Next does
    var left = '';
    // Step 4: Staying outside of NSW is a centred checkbox above See your plan (12 Dec 2026), under the line saying why it is
    // off; ticked, it is the answer and See your plan turns on; a place picked unticks it, and a second tap takes it back
    if (s === 'stay') {
      // Staying outside of NSW moved up under the search (14 Dec 2026, v1-third-half.js stayChoicesHtml)
      return (need ? '<p class="tp-fc-why" id="tp-fc-why">' + why + '</p>' : '') +
        '<div class="tp-fc-nav tp-fc-nav--one"><button type="button" class="tp-home-cta tp-fc-next" data-fc-go="1"' + (need ? ' aria-disabled="true" aria-describedby="tp-fc-why"' : '') + '>' + NEXT[s] + ARR + '</button></div>';
    }
    return (need ? '<p class="tp-fc-why" id="tp-fc-why">' + why + '</p>' : s === 'teams' && clearLine() ? clearLine() : noTeam ? '<p class="tp-fc-why" id="tp-fc-why">No team picked? You can pick from every NSW match after your dates.</p>' : '') +
      '<div class="tp-fc-nav tp-fc-nav--one">' + left +
      '<button type="button" class="tp-home-cta tp-fc-next" data-fc-go="1"' + (need ? ' aria-disabled="true" aria-describedby="tp-fc-why"' : '') + '>' + NEXT[s] + ARR + '</button></div>';
  }

  /* ---------- Drawing ---------- */
  // Redrawn whenever the answers change; the control with focus is found again by what it does
  function focusKey(el) {
    if (!el || !el.dataset) return null;
    var ks = ['fcDone', 'fcSkip', 'fcAll'];
    for (var i = 0; i < ks.length; i++) if (el.dataset[ks[i]] !== undefined) return '[data-' + ks[i].replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + ']';
    if (el.dataset.fcClear) return '[data-fc-clear]';
    if (el.dataset.fcGo) return '[data-fc-go="' + el.dataset.fcGo + '"]';
    if (el.dataset.fcCard) return '[data-fc-card="' + el.dataset.fcCard + '"]';
    return null;
  }
  var lastH = '', lastF = '', lastB = '';
  // The wide layout is the desktop website (a device 1024 or more across); everything else, the framed phone included, is the phone layout
  var wideMq = window.matchMedia('(min-width: 1024px)');
  function isWide() { return document.documentElement.classList.contains('pv-device') && wideMq.matches; }
  wideMq.addEventListener('change', function () { draw(); });
  function draw() {
    var s = step(), a = document.activeElement, k = (headTop.contains(a) || fcBar.contains(a) || foot.contains(a) || saveBar.contains(a)) ? focusKey(a) : null;
    if (s) phone.setAttribute('data-fc', s); else phone.removeAttribute('data-fc');
    phone.classList.toggle('fc-full', !!s && !edit && !isWide());
    if (window.tpPicker && window.tpPicker.relayout) window.tpPicker.relayout();
    if (s) phone.removeAttribute('data-fc-card'); else phone.setAttribute('data-fc-card', cardOpen ? 'open' : 'closed');
    place();
    var h = headHtml(s), f = footHtml(s), bh = '';
    // On a phone the step's top (Back, the count and the progress) moves into the pinned bar
    if (s && !edit && phone.classList.contains('fc-full')) { var cut = h.indexOf('</ol>'); if (h.indexOf('<div class="tp-fc-top">') === 0 && cut > 0) { bh = h.slice(0, cut + 5); h = h.slice(cut + 5); } }
    if (bh !== lastB) { fcBar.innerHTML = bh; lastB = bh; fcBar.hidden = !bh; }
    if (h !== lastH) { headTop.innerHTML = h; lastH = h; }
    if (f !== lastF) { foot.innerHTML = f; lastF = f; }
    if (k) { var el = phone.querySelector(k); if (el && el !== document.activeElement) el.focus({ preventScroll: true }); else if (!el) focusHead(); }
  }
  function focusHead() { var h = document.getElementById('tp-fc-h'); if (h) h.focus({ preventScroll: true }); }
  function barRoom() { return fcBar.hidden ? 0 : fcBar.offsetHeight; } // the pinned step bar covers the top of the page
  function toTopOf(el) {
    var nav = phone.querySelector('.tp-cap-wrap'), room = (nav ? nav.offsetHeight + 16 : 16) + barRoom();
    body.scrollTop = Math.max(0, body.scrollTop + el.getBoundingClientRect().top - body.getBoundingClientRect().top - room);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
  // A new step starts at its top, just under the floating capsule
  function toTop() {
    var nav = phone.querySelector('.tp-cap-wrap'), room = (nav ? nav.offsetHeight + 16 : 16) + barRoom();
    var y = body.scrollTop + head.getBoundingClientRect().top - body.getBoundingClientRect().top - room;
    if (y < body.scrollTop) body.scrollTop = Math.max(0, y);
    else if (head.getBoundingClientRect().top > body.getBoundingClientRect().top + body.clientHeight * .4) body.scrollTop = y;
  }
  // The step's controls glide in from the side they come from (next from the right, back from the left), so the
  // change reads as moving through the steps. Reduced motion swaps in place
  function slideIn(dir) {
    if (reduce.matches || !document.body.animate || !dir) return;
    [head].concat([].slice.call(pick.querySelectorAll(':scope > #tp-util, :scope > #tp-picker, :scope > #tp-ask, :scope > #tp-fc-ms'))).forEach(function (el) {
      if (!el.getClientRects().length) return;
      el.animate([{ transform: 'translateX(' + (dir > 0 ? 32 : -32) + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.25, .1, .25, 1)' });
    });
  }
  // Your days starts from a day before their first NSW match to a day after their last, once, the first time the step opens with none set
  tp.daysFilled = function () { return fc.pre || null; };   // the days filled in, for the line saying so (14 Dec 2026)
  function prefillDays() {
    if (fc.filled || (state.trip && state.trip.from) || tp.rugby()) return; // no team: nothing is inferred
    var r = tp.inferTrip(); if (!r) return;
    // One day either side of the first and last NSW match (27 Nov 2026), inside the days the calendar can pick (29 Sep to 15 Nov)
    function shift(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
    r = { from: shift(r.from, -1) < '2027-09-29' ? '2027-09-29' : shift(r.from, -1), to: shift(r.to, 1) > '2027-11-15' ? '2027-11-15' : shift(r.to, 1) };
    var t = state.trip || {};
    fc.filled = true; fc.pre = r; keep();
    tp.setTrip({ from: r.from, to: r.to, base: t.base, base2: t.base2, party: t.party });
  }
  function show(dir, focus) {
    var s = step();
    if (s === 'days' && !edit) prefillDays(); // only on the way through: Change never sets days on its own
    draw();
    if (tp.askRender) tp.askRender(); // Your days and Where you're staying draw for the step showing
    if (tp.syncBar) tp.syncBar();
    window.dispatchEvent(new Event('resize')); // the hand lays itself out again once it shows
    phone.dispatchEvent(new CustomEvent('tp:state'));
    if (focus) { toTop(); focusHead(); }
    slideIn(dir);
  }
  // What the answers are now, to name the latest change on the Save bar
  function snap() { var t = state.trip || {}; return { picked: state.picked.slice(), from: t.from || '', to: t.to || '', base: t.base || '', base2: t.base2 || '', going: tp.stepMatches().concat(tp.stepOthers ? tp.stepOthers() : [], tp.stepLater ? tp.stepLater() : []).filter(tp.goingTo).map(function (m) { return m.key; }) }; }
  var lastSnap = null;
  function changeLine(a, b) {
    var added = b.picked.filter(function (n) { return a.picked.indexOf(n) < 0; }), gone = a.picked.filter(function (n) { return b.picked.indexOf(n) < 0; });
    if (added.length) return added[added.length - 1] + ' added to your teams';
    if (gone.length) return gone[gone.length - 1] + ' removed from your teams';
    if (b.from !== a.from || b.to !== a.to) return b.from && b.to ? 'Your days are now ' + tp.isoRange(b.from, b.to) : 'Your days are cleared';
    var gIn = b.going.filter(function (k) { return a.going.indexOf(k) < 0; }), gOut = a.going.filter(function (k) { return b.going.indexOf(k) < 0; });
    if ((gIn.length || gOut.length) && b.picked.join() === a.picked.join() && b.from === a.from && b.to === a.to) {
      var gm = tp.match((gIn.length ? gIn : gOut).slice(-1)[0]);
      if (gm) return (/^Pool /.test(gm.f.s || '') ? gm.f.t : tp.koName(gm.f)) + (gIn.length ? ' added to your matches' : ' taken off your matches');
    }
    if (b.base !== a.base || b.base2 !== a.base2) return b.base ? tp.stayLine({ base: b.base, base2: b.base2 || undefined }) : 'Where you’re staying is cleared';
    return '';
  }
  function followChange() {
    if (!cardOpen) return;
    var now = snap(), line = lastSnap ? changeLine(lastSnap, now) : '';
    lastSnap = now;
    if (!line) return;
    saveBar.querySelector('.tp-fc-save-t').textContent = line;
    if (saveBar.hidden) {
      saveBar.hidden = false;
      if (!reduce.matches && saveBar.animate) saveBar.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.25, .1, .25, 1)' });
    }
  }
  function openLevel() {
    if (cardOpen || !tlPanel) return;
    cardOpen = true; lastSnap = snap(); saveBar.hidden = true;
    draw();
    if (tp.askRender) tp.askRender();
    // Over the plan's content where the plan is scrolled to, filling the sheet's height (check 10: it never resizes)
    level.style.top = tlPanel.scrollTop + 'px'; level.style.height = tlPanel.clientHeight + 'px';
    tlPanel.classList.add('is-drilled'); level.hidden = false; level.scrollTop = 0;
    window.dispatchEvent(new Event('resize')); // the hand measures again, now that it shows
    if (!reduce.matches && level.animate) level.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.25, .1, .25, 1)' });
    document.getElementById('tp-fc-lh').focus({ preventScroll: true });
    tp.say('Your answers, details opened.');
  }
  function closeLevel(focusBack, instant) {
    if (!cardOpen) return;
    cardOpen = false;
    function done() { level.hidden = true; tlPanel.classList.remove('is-drilled'); level.style.top = ''; level.style.height = ''; }
    if (!instant && !reduce.matches && level.animate) level.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 260, easing: 'cubic-bezier(.4, 0, .6, 1)' }).onfinish = done;
    else done();
    draw();
    if (focusBack) { var b = document.getElementById('tp-fc-h'); if (b) b.focus({ preventScroll: true }); tp.say('Back to Your plan.'); }
  }
  function go(to, dir) {
    if (to === 'done') closeLevel(false, true);
    if (fc.step === 'tickets' && to !== 'tickets' && dir > 0) fc.tix = true; // Next or Skip on Tickets: it has been answered or left
    showIntro = false;
    fc.step = to; keep(); show(dir, to !== 'done');
    // Finished: the card goes into the plan, so the page starts with Your matches
    // Finished: See your plan lands at the top of the plan page, the opening sentences (27 Nov 2026)
    if (to === 'done') { var nar = document.getElementById('v1-nar'), y = document.getElementById('tp-yours-title'), r = document.getElementById('tp-results'); toTopOf(nar && nar.offsetParent !== null ? nar : y && !r.hidden ? y : pick); }
    tp.say(to === 'done' ? 'Your plan, with your answers.' : '');
  }

  /* ---------- Controls ---------- */
  phone.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !(head.contains(b) || fcBar.contains(b) || foot.contains(b) || level.contains(b))) return;
    var s = step(), i = STEPS.indexOf(s);
    // Next on step 1 with nothing picked: it says why (the line is also its description) and stays where it is
    if (b.getAttribute('aria-disabled') === 'true') { tp.say(s === 'stay' ? 'Pick a place to see your plan.' : s === 'days' ? 'Tap a first day and a last day to carry on.' : 'Pick a team to carry on, or show every NSW match.'); return; }
    if (b.dataset.fcHome !== undefined) { if (window.tpView) window.tpView.go('event'); return; }
    if (b.dataset.fcAll !== undefined) { tp.addRugby(b); go('days', 1); return; }
    if (b.dataset.fcGo) { var d = +b.dataset.fcGo, j = i + d; if (s === 'teams' && d > 0 && !state.picked.length) tp.addRugby(b); // no team picked: every NSW match is assumed (27 Nov 2026)
      go(j >= STEPS.length ? 'done' : STEPS[Math.max(0, j)], d); return; }
    if (b.dataset.fcSkip !== undefined) {
      // Skipping Your days takes back the days started for them, if they were left as they were: a skip is not a yes
      var t = state.trip, pre = fc.pre;
      if (s === 'days' && t && pre && t.from === pre.from && t.to === pre.to) tp.setTrip({ base: t.base, base2: t.base2, party: t.party });
      go(i + 1 >= STEPS.length ? 'done' : STEPS[i + 1], 1); return;
    }
    if (b.dataset.fcCard === 'open') { openLevel(); return; }
    if (b.dataset.fcCard === 'back') { closeLevel(true); return; }
    if (b.dataset.fcCard === 'close') { closeLevel(false, true); if (tp.closeTimeline) tp.closeTimeline(); return; } // the cross closes the plan, the level with it
    if (b.dataset.fcCard === 'save') { closeLevel(false, true); if (tp.closeTimeline) tp.closeTimeline(); return; } // Save is the plan's close
  });
  // Escape on the Your answers level goes back one step, to the plan, before the plan's own Escape closes it (not while
  // a sheet is stacked over the plan, or Find is open: those close first)
  if (tlEl) tlEl.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !cardOpen || (tp.stackOn && tp.stackOn()) || document.querySelector('#tp-fc-level .tp-find:not([hidden])')) return;
    e.preventDefault(); e.stopPropagation(); closeLevel(true);
  }, true);
  // A tap on the plan's grabber bar goes back one step too (check 10), rather than closing the plan from the level
  var tlToggle = document.getElementById('tp-tl-toggle');
  if (tlToggle) tlToggle.addEventListener('click', function (e) {
    if (!cardOpen || (tp.stackOn && tp.stackOn())) return;
    e.preventDefault(); e.stopImmediatePropagation(); closeLevel(true);
  }, true);
  // The plan closing (its close, Save, a tap outside) closes the level with it, so the plan opens on itself next time
  phone.addEventListener('tp:tlclose', function () { closeLevel(false, true); });
  phone.addEventListener('tp:state', function () { draw(); followChange(); if (msSheet.isConnected) msDraw(msSheet, msSheetSt, true); });
  document.addEventListener('tp:resetplan', function () { fc = { step: 'teams', filled: false, v: 4 }; msSt.inter = false; edit = ''; closeLevel(false, true); keep(); show(0, false); });
  show(0, false);
})();
