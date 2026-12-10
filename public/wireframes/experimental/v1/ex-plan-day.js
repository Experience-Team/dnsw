/* COPY of masters/plan-day/plan-day.js for Phase 2 (ex-), made 2026-12-10 by npm run component:copy. Don't edit: change the master and copy again. master:6d7bd4e13fc3 copy:88ccdc32bbad */
/* PLAN DAY (master, 10 Dec 2026, asked for): one day of the plan, as the Your plan sheet's List view draws it in a row and
   the day's own sheet draws it under its date. It draws from plain data only: the page works out what is on the day and
   hands it over as a day (below); the component knows nothing of the plan, the fixtures or what was clicked. Every action
   it draws is a button with the page's own data attributes, so the page keeps handling the clicks.

   window.exPlanDay
     row(day)     the List view's row: the date in its circle, then body(day)
     body(day)    what the day holds, in order: what kind of day it is, a clash, the matches and things planned, where to
                  watch an interstate match, then its morning, afternoon or evening blocks
     offer(o)     one "Watch it at [fan zone]" line with Add (the plan page draws it too)
     blocks(bs)   the day's blocks; stay(s) the Staying longer stepper under the last day
     WARN         the clash panel's warning mark, which the calendar's clash cell wears too

   A day:
     d          its number (0 is Fri 1 Oct); date { n: 2, wd: 'Sat', label: 'Sat 2 Oct' }
     has        anything on it (a day with nothing has a dotted circle and says Nothing planned yet)
     sel        the day open in its sheet (the row is tinted)
     sheet      drawn in the day's sheet, not a row: the sheet says the kind of day under its own title
     kinds      ['Arrival day', 'Watch day']: what kind of day it is, said above everything
     clash      { id, title, text, cards: [card], d, chosen } or null: two matches they picked and can't both be at
                card { key, time, teams: [{ name, flag }] or [], name, where, on }
     things     [thing]: the matches and anything planned that the blocks don't hold
                { k: 'match', name, open: [attr, value], when, where, ko, watch, away, go: 'yes' | '', flags: [html, html], dist }
                { k: 'not', name, open, when, place, far }: a match on the day they are not going to
                { k: 'tbd', name, ko, when, where, dist }: a later round they have not picked
                { k: 'item', id, name, img, open, sub, time, dist, clash, move: { can, open, moves: [{ day, label }] }, flash }
                { k: 'night', name, img, sub }: a night of a longer trip
                dist { gap, from }: how far from where they stay, the sample part (gap) marked in pink
     watch      { line, offers: [offer] } or null: where to watch an interstate match or a later round
                offer { id, name, match, on, label }: label names it for screen readers
     blocks     [block] or null; stay: the Staying longer stepper or null
                block { lab, s: 'free' | 'used' | 'match' | 'off', pre, taken, text, idea, fill }
                  free   Nothing planned yet, and fill { key, open, when, head, rows } (Show more ideas; rows are the
                         ideas' own rows, drawn by the page)
                  used   idea { id, at, name, img, open, part, tt, move: { open, moves } } or, taken, text (Taken by…)
                  match  text (the match, or Watching it at a fan zone)
                  off    text (Arriving, Heading home, Travel, Away, In Brisbane for…, Not available)
                stay { room, n, last }
   The classes are Phase 2's (rb-, v1-bd-, v1-fo), which its page, styles and tests use. Placeholder copy. */
(function () {
  var I = window.tpIcons;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function img(slug) { return ' data-img="' + esc(slug) + '"'; }
  function open(o) { return o[0] + '="' + esc(o[1]) + '"'; }
  function dist(x) { return x ? '<span class="rb-m2"><span class="provenance-gap">' + esc(x.gap) + '</span> from ' + esc(x.from) + '</span>' : ''; }
  function ko(t) { return t ? '<span class="rb-m2">' + esc(t) + '</span>' : ''; }
  var WARN = '<svg class="rb-cl-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.2l6.3 11H1.7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6.5v3.2M8 11.6v.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var TICK = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CAL = '<svg class="tp-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var CHEV = '<svg class="v1-bd-chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- The things on a day ---------- */
  function thing(x) {
    if (x.k === 'night') return '<li class="rb-it"><span class="ph-img rb-img"' + img(x.img) + ' aria-hidden="true"></span><div class="rb-it-b"><span class="rb-nm">' + esc(x.name) + '</span><span class="rb-m2">' + esc(x.sub) + '</span></div></li>';
    if (x.k === 'item') {
      var mv = x.move || {}, h = '<li class="rb-it' + (x.flash ? ' is-flash' : '') + '" data-id="' + esc(x.id) + '"><span class="ph-img rb-img"' + img(x.img) + ' aria-hidden="true"></span><div class="rb-it-b">' +
        '<button type="button" class="rb-nm rb-nm--b" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' +
        '<span class="rb-m2">' + esc(x.sub) + '</span>' + (x.time ? '<span class="rb-m2">' + esc(x.time) + '</span>' : '') + dist(x.dist) + (x.clash ? '<span class="rb-m2 rb-clash">' + esc(x.clash) + '</span>' : '');
      h += '<div class="rb-acts">' + (mv.can ? '<button type="button" class="rb-act" data-dc-move="' + esc(x.id) + '" aria-expanded="' + !!mv.open + '">' + CAL + '<span>Change day</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button>' : '') +
        '<button type="button" class="rb-act" data-dc-remove="' + esc(x.id) + '">' + I.remove + '<span>Remove</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button></div>';
      if (mv.open) h += mv.moves.length ? '<div class="rb-move" role="group" aria-label="Move ' + esc(x.name) + ' to"><p class="rb-move-h">Move it to</p>' + mv.moves.map(function (m) { return '<button type="button" class="tp-chip" data-dc-to="' + m.day + '" data-dc-id="' + esc(x.id) + '">' + esc(m.label) + '</button>'; }).join('') + '</div>'
        : '<p class="rb-move-none">No other days fit it now. Remove it, or change your days.</p>';
      return h + '</div></li>';
    }
    // A later round they have not picked: its name, who could be in it, when and where. Going is changed on Your matches
    if (x.k === 'tbd') return '<li class="rb-it rb-it--ko"><div class="rb-it-b"><span class="rb-nm">' + esc(x.name) + '</span>' + ko(x.ko) + '<span class="rb-m2">' + esc(x.when) + ' · ' + esc(x.where) + '</span>' + dist(x.dist) + '</div></li>';
    // A match on a day they are at another: one quiet line, no flags
    if (x.k === 'not') return '<li class="rb-it rb-it--m rb-it--not"><div class="rb-it-b"><span class="rb-go">Not going</span><button type="button" class="rb-nm rb-nm--b" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' +
      '<span class="rb-m2">' + esc(x.when) + ' · ' + esc(x.place) + (x.far ? '' : ' · to watch in NSW') + '</span></div></li>';
    var fl = x.flags && x.flags[0] && x.flags[1] ? '<span class="tp-dc-flags" aria-hidden="true">' + x.flags[0] + x.flags[1] + '</span>' : '';
    return '<li class="rb-it rb-it--m' + (x.away ? ' is-away' : '') + '">' + (x.go === 'yes' ? '<span class="rb-go">You’re going</span>' : '') + fl + '<div class="rb-it-b"><button type="button" class="rb-nm rb-nm--b" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' + ko(x.ko) +
      '<span class="rb-m2">' + esc(x.when) + (x.watch ? ' · to watch in NSW' : '') + '</span><span class="rb-m2">' + esc(x.where) + '</span>' + (x.away ? '' : dist(x.dist)) + '</div></li>';
  }

  /* ---------- A clash: the matches as the Your matches cards, one chosen, saved by Done ---------- */
  function clash(c) {
    return '<div class="rb-cl" role="group" aria-labelledby="' + esc(c.id) + '"><p class="rb-cl-h" id="' + esc(c.id) + '">' + WARN + '<span>' + esc(c.title) + '</span></p>' +
      '<p class="rb-cl-p">' + esc(c.text) + '</p><ul class="tp-ms-l rb-cl-l">' +
      c.cards.map(function (m) {
        function fl(t) { return t.flag ? '<span class="tp-ms-flag" aria-hidden="true">' + t.flag + '</span>' : ''; }
        return '<li><button type="button" class="tp-ms-c" data-cl-pick="' + esc(m.key) + '" data-cl-day="' + c.d + '" aria-pressed="' + !!m.on + '">' +
          '<span class="tp-ms-top"><span class="tp-ms-d">' + esc(m.time) + '</span><span class="tp-ms-tick" aria-hidden="true">' + TICK + '</span></span>' +
          '<span class="tp-ms-n">' + (m.teams.length === 2 ? fl(m.teams[0]) + esc(m.teams[0].name) + ' <span class="tp-ms-v">v</span> ' + fl(m.teams[1]) + esc(m.teams[1].name) : esc(m.name)) + '</span>' +
          '<span class="tp-ms-w">' + esc(m.where) + '</span></button></li>';
      }).join('') + '</ul><button type="button" class="tp-pill rb-cl-done" data-cl-done="' + c.d + '"' + (c.chosen ? '' : ' disabled') + '>Done</button></div>';
  }

  /* ---------- Where to watch: "Watch it at [fan zone]" with Add (no time: the match line has it) ---------- */
  function add(o) {
    var on = !!o.on;
    return '<button type="button" class="tp-add" data-item="' + esc(o.id) + '" aria-pressed="' + on + '">' +
      '<span aria-hidden="true">' + (on ? I.added : I.add) + '<span class="tp-add-t">' + (on ? 'Added' : 'Add') + '</span></span><span class="visually-hidden">' + (on ? 'Added: ' : 'Add ') + esc(o.label) + (on ? '. Press to remove' : ' to your plan') + '</span></button>';
  }
  function offer(o) { return '<div class="v1-fo"><p class="v1-fo-l">Watch it at <b>' + esc(o.name) + '</b><span class="visually-hidden">: ' + esc(o.match) + '</span></p>' + add(o) + '</div>'; }

  /* ---------- The blocks: morning, afternoon or evening ---------- */
  function idea(x) {
    var mv = x.move || {};
    var h = '<span class="ph-img rb-img v1-bd-img"' + img(x.img) + ' aria-hidden="true"></span><span class="v1-bd-ib"><button type="button" class="rb-nm rb-nm--b" data-bd-it="' + esc(x.at) + '" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' +
      (x.part ? ' <span class="v1-bd-part">' + esc(x.part) + '</span>' : '') + (x.tt ? '<span class="v1-bd-tt">' + esc(x.tt) + '</span>' : '');
    h += '<div class="rb-acts"><button type="button" class="rb-act" data-bd-move="' + esc(x.id) + '" aria-expanded="' + !!mv.open + '"><span>Move to…</span></button>' +
      '<button type="button" class="rb-act" data-bd-rm="' + esc(x.id) + '">' + I.remove + '<span>Remove</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button></div>';
    if (mv.open) h += mv.moves.length ? '<div class="rb-move" role="group" aria-label="Move ' + esc(x.name) + ' to"><p class="rb-move-h">Move it to</p>' + mv.moves.map(function (m) { return '<button type="button" class="tp-chip" data-bd-to="' + m.day + '" data-bd-id="' + esc(x.id) + '">' + esc(m.label) + '</button>'; }).join('') + '</div>'
      : '<p class="rb-move-none">No other day has room for it. Remove it, or something else, to make space.</p>';
    return h + '</span>';
  }
  function fill(f) {
    if (!f) return '';
    var h = ' <button type="button" class="rb-act v1-bd-add" data-bd-fill="' + esc(f.key) + '" aria-expanded="' + !!f.open + '"><span>Show more ideas</span><span class="visually-hidden"> for ' + esc(f.when) + '</span>' + CHEV + '</button>';
    return f.open ? h + '<div class="v1-bd-fl" role="group" aria-label="Ideas for ' + esc(f.when) + '"><p class="rb-move-h">' + esc(f.head) + '</p><ul class="v1-ir-list">' + f.rows + '</ul></div>' : h;
  }
  function block(b) {
    var body;
    if (b.s === 'used' && b.taken) body = '<span class="v1-bd-tk">' + esc(b.text) + '</span>';
    else if (b.s === 'used') body = b.idea ? idea(b.idea) : '';
    else if (b.s === 'match') body = '<span class="v1-bd-m">' + esc(b.text) + '</span>';
    else if (b.s === 'off') body = '<span class="v1-bd-off">' + esc(b.text) + '</span>';
    else body = '<span class="v1-bd-free">Nothing planned yet</span>' + fill(b.fill);
    return '<li class="v1-bd-b is-' + b.s + (b.pre ? ' is-pre' : '') + (b.s === 'used' && !b.taken ? ' has-img' : '') + '"><span class="v1-bd-l">' + esc(b.lab) + '</span><span class="v1-bd-c">' + body + '</span></li>';
  }
  function blocks(bs) { return bs && bs.length ? '<ul class="v1-bd-blocks">' + bs.map(block).join('') + '</ul>' : ''; }
  /* Staying longer? Under the last day, a stepper adds days after it; nothing changes until Add */
  function stay(s) {
    if (!s || s.room < 1) return '';
    var n = Math.min(s.n, s.room), lab = n + (n === 1 ? ' day' : ' days');
    return '<div class="v1-bd-stay" role="group" aria-labelledby="v1-bd-stay-h"><p class="v1-bd-stay-h" id="v1-bd-stay-h">Staying longer?</p><div class="v1-bd-stay-row">' +
      '<div class="v1-stp"><button type="button" class="v1-stp-b" data-bd-stay="-1" aria-label="One day fewer"' + (n ? '' : ' disabled') + '>' + I.remove + '</button>' +
      '<output class="v1-stp-v" aria-live="polite">' + esc(lab) + '</output>' +
      '<button type="button" class="v1-stp-b" data-bd-stay="1" aria-label="One more day"' + (n < s.room ? '' : ' disabled') + '>' + I.add + '</button></div>' +
      (n ? '<button type="button" class="v1-bd-stay-go" data-bd-stay-go="' + n + '">Add ' + esc(lab) + '</button>' : '') + '</div>' +
      (n ? '<p class="v1-bd-stay-n">Your last day becomes ' + esc(s.last) + '.</p>' : '') + '</div>';
  }

  /* ---------- A day ---------- */
  function body(v) {
    var h = '', blk = blocks(v.blocks) + stay(v.stay);
    if (v.kinds && v.kinds.length && !v.sheet) h += '<p class="rb-r-k">' + esc(v.kinds.join(' · ')) + '</p>';
    if (!v.has) return h + (blk || '<p class="rb-r-free">Nothing planned yet</p>');
    if (v.clash) h += clash(v.clash);
    // The match first, then where to watch it
    if (v.things && v.things.length) h += '<ul class="rb-things">' + v.things.map(thing).join('') + '</ul>';
    if (v.watch) h += '<div class="rb-watch">' + (v.watch.line ? '<p class="rb-m2">' + esc(v.watch.line) + '</p>' : '') + v.watch.offers.map(offer).join('') + '</div>';
    return h + blk;
  }
  function row(v) {
    var sel = !!v.sel;
    return '<li class="rb-row' + (sel ? ' is-sel' : '') + (v.has ? '' : ' is-free') + '" data-d="' + v.d + '"' + (sel ? ' aria-current="true"' : '') + '>' +
      '<span class="rb-r-date" id="rb-r-' + v.d + '" tabindex="-1"><b>' + v.date.n + '</b><small>' + esc(v.date.wd) + '</small><span class="visually-hidden">' + esc(v.date.label) + '</span></span><div class="rb-r-b">' + body(v) + '</div></li>';
  }
  window.exPlanDay = { row: row, body: body, offer: offer, blocks: blocks, stay: stay, WARN: WARN };
})();
