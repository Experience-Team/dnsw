/* COPY of masters/plan-day/plan-day.js for Phase 2 (ex-), made 2026-12-15 by npm run component:copy. Don't edit: change the master and copy again. master:8be63e9fb044 copy:a6b6f075178f */
/* PLAN DAY (master, 10 Dec 2026, asked for): one day of the plan, as the Your plan sheet's List view draws it in a row and
   the day's own sheet draws it under its date. It draws from plain data only: the page works out what is on the day and
   hands it over as a day (below); the component knows nothing of the plan, the fixtures or what was clicked. Every action
   it draws is a button with the page's own data attributes, so the page keeps handling the clicks.

   window.exPlanDay
     cRow(day)    the List view's row, compact (13 Dec 2026): one line a day that opens to show it (see The compact list)
     body(day)    what the day holds, in order: a clash, the things planned outside its parts, then its parts (Morning,
                  Daytime, Night: 12 Dec 2026), each a quiet label over what is in it. A match is said once, in the part it kicks
                  off in, with where to watch it under it (11 Dec 2026, Mopo: the clean-up mock, built)
     offer(o)     one "Watch it at [fan zone]" line with Add (the plan page draws it too)
     blocks(bs)   the day's blocks; stay(s) the Staying longer stepper under the last day
     clash(c)     the clash panel on its own, for a page that shows a clash outside a day (the plan page's match day)
     WARN         the clash panel's warning mark, which the calendar's clash cell wears too

   A day:
     d          its number (0 is Fri 1 Oct); date { n: 2, wd: 'Sat', label: 'Sat 2 Oct' }
     has        anything on it (a day with nothing has a dotted circle and says Nothing planned yet)
     sel        the day open in its sheet (the row is tinted)
     sheet      drawn in the day's sheet, not a row: the sheet says the kind of day under its own title
     kinds      ['Arrival day', 'Watch day']: what kind of day it is (the sheet's title says it; the row no longer does)
     clash      { id, title, text, cards: [card], d, chosen } or null: two matches they picked and can't both be at
                card { key, time, teams: [{ name, flag }] or [], name, where, on }
     things     [thing]: the matches and anything planned that the blocks don't hold
                { k: 'match', name, open: [attr, value], when, where, ko, watch, away, go: 'yes' | '', flags: [html, html], dist,
                  instead: the match's key when they are going to it interstate (Watching in NSW instead?, round 2, 14 Dec 2026),
                  part: 'Morning' | 'Daytime' | 'Night' | '' (the part it kicks off in) }
                { k: 'not', name, open, when, place, far, part, flags }: a match on the day they are not going to, listed quietly in
                  the part it kicks off in, so time order holds (11 Dec 2026, gestalt review)
                { k: 'tbd', name, ko, when, where, dist }: a later round they have not picked
                { k: 'item', id, name, img, open, sub, time, dist, clash, move: { can }, flash, card }: Change day opens the
                  page's move:<id> sheet, a calendar of the days it can go on (11 Dec 2026); card, in the day's sheet: the
                  ideas' card, its Change day and Remove in the one menu (12 Dec 2026)
                { k: 'night', name, img, sub }: a night of a longer trip
                dist { gap, from }: how far from where they stay, the sample part (gap) marked in pink
     watch      { line, offers: [offer] } or null: where to watch an interstate match or a later round
                offer { id, name, match, on, label }: label names it for screen readers
     blocks     [block] or null; stay: the Staying longer stepper or null
                block { lab, s: 'free' | 'used' | 'match' | 'off', pre, taken, text, idea, fill, at }
                  at     in a split day, the part's key ('14ev'): a free part is a place to drop an idea (is-drop)
                  free   Nothing planned yet, and fill { key, open, when, head, rows } (Show more ideas; rows are the
                         ideas' own rows, drawn by the page)
                  used   idea { id, at, name, img, open, part, tt, day, card, drag, tgt, to: [{ key, lab }], lift } (its Change
                         day opens move:<id>; card, drawn in the day's sheet: a compact card whose actions are in one menu
                         (data-bd-more, the page opens it); drag, it can go to another time or date in the sheet: a handle
                         strip on its left, tgt the keys it can be dropped on (data-bd-tgt: '14ev' a part, '15d13' its day 13
                         to day 15), to the same for the menu's Move to, data-bd-to="<id>|<key>"; lift, it has just arrived
                         there) or, taken, text (Taken by…)
                  match  text (the match, or Watching it at a fan zone)
                  off    text (Arriving, Heading home, Travel, Away, In Brisbane for…, Not available)
                stay { room, n, last, open }: closed, a quiet Stay longer beside Heading home; open, the stepper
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
  var CHEV = '<svg class="v1-bd-chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- The things on a day ---------- */
  function thing(x) {
    if (x.k === 'night') return '<li class="rb-it"><span class="ph-img rb-img"' + img(x.img) + ' aria-hidden="true"></span><div class="rb-it-b"><span class="rb-nm">' + esc(x.name) + '</span><span class="rb-m2">' + esc(x.sub) + '</span></div></li>';
    if (x.k === 'item' && x.card) {
      // In the day's sheet, the same card as an idea's (12 Dec 2026, asked for): its picture, name and lines, and one menu
      var mv2 = x.move || {};
      return '<li class="rb-it rb-it--c' + (x.flash ? ' is-flash' : '') + '" data-id="' + esc(x.id) + '"><span class="v1-bd-card"><span class="ph-img rb-img v1-bd-img"' + img(x.img) + ' aria-hidden="true"></span><span class="v1-bd-ib">' +
        '<button type="button" class="rb-nm rb-nm--b" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' +
        '<span class="v1-bd-tt">' + esc([x.sub, x.time].filter(Boolean).join(' \u00b7 ')) + '</span>' + dist(x.dist) + (x.clash ? '<span class="rb-m2 rb-clash">' + esc(x.clash) + '</span>' : '') +
        // Change day in view, as on an idea's card (14 Dec 2026, round 2 testing); Remove stays in the menu
        (mv2.can ? '<span class="rb-acts v1-bd-acts"><button type="button" class="rb-act" data-open="move:' + esc(x.id) + '" aria-haspopup="dialog"><span>Change day</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button></span>' : '') + '</span>' +
        menuHtml('it-' + x.id, x.name, '', '<button type="button" ' + MI + ' data-dc-remove="' + esc(x.id) + '">Remove</button>') + '</span></li>';
    }
    if (x.k === 'item') {
      var mv = x.move || {}, h = '<li class="rb-it' + (x.flash ? ' is-flash' : '') + '" data-id="' + esc(x.id) + '"><span class="ph-img rb-img"' + img(x.img) + ' aria-hidden="true"></span><div class="rb-it-b">' +
        '<button type="button" class="rb-nm rb-nm--b" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' +
        '<span class="rb-m2">' + esc(x.sub) + '</span>' + (x.time ? '<span class="rb-m2">' + esc(x.time) + '</span>' : '') + dist(x.dist) + (x.clash ? '<span class="rb-m2 rb-clash">' + esc(x.clash) + '</span>' : '');
      // Change day opens a calendar of the days it can go on (11 Dec 2026, asked for: the row of day pills was hard to choose
      // from; named Change day on 12 Dec 2026, asked for, so Move to is only about the time of day)
      h += '<div class="rb-acts">' + (mv.can ? '<button type="button" class="rb-act" data-open="move:' + esc(x.id) + '" aria-haspopup="dialog"><span>Change day</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button>' : '') +
        '<button type="button" class="rb-act" data-dc-remove="' + esc(x.id) + '"><span>Remove</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button></div>';
      return h + '</div></li>';
    }
    // A later round they have not picked: its name, who could be in it, when and where. Going is changed on Your matches
    if (x.k === 'tbd') return '<li class="rb-it rb-it--ko">' + tbd(x) + '</li>';
    // A match on a day they are at another: one quiet line, no flags
    // No eyebrow (11 Dec 2026, gestalt review): grey and regular weight say it is not theirs, and the line says Not going in words
    if (x.k === 'not') return '<li class="rb-it rb-it--m rb-it--not"><div class="rb-it-b"><button type="button" class="rb-nm rb-nm--b" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' +
      '<span class="rb-m2">Not going · ' + esc(x.when) + ' · ' + esc(x.place) + (x.far ? '' : ' · to watch in NSW') + '</span></div></li>';
    return '<li class="rb-it rb-it--m' + (x.away ? ' is-away' : '') + '">' + match(x) + '</li>';
  }
  function tbd(x) { return '<div class="rb-it-b"><span class="rb-nm">' + esc(x.name) + '</span>' + ko(x.ko) + '<span class="rb-m2">' + esc(x.when) + ' · ' + esc(x.where) + '</span>' + dist(x.dist) + '</div>'; }
  // A match: the flags beside its name, then one line for when and where (11 Dec 2026, the clean-up)
  function match(x) {
    var fl = x.flags && x.flags[0] && x.flags[1] ? '<span class="tp-dc-flags" aria-hidden="true">' + x.flags[0] + x.flags[1] + '</span>' : '';
    return (x.go === 'yes' ? '<span class="visually-hidden">You’re going: </span>' : '') + '<span class="rb-mt">' + fl + '<button type="button" class="rb-nm rb-nm--b" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button></span>' +
      '<div class="rb-it-b">' + ko(x.ko) + '<span class="rb-m2">' + esc(x.when) + ' · ' + esc(x.where) + '</span>' + (x.away ? '' : dist(x.dist)) +
      // At a match interstate: the day is away, and the match sheet's own way out is offered on the day (round 2 testing, 14 Dec 2026)
      (x.instead ? '<button type="button" class="rb-act rb-instead" data-instead="' + esc(x.instead) + '">Watching in NSW instead?<span class="visually-hidden"> ' + esc(x.name) + '</span></button>' : '') + '</div>';
  }

  /* ---------- A clash: the matches as the Your matches cards, one chosen, saved by Done. One level deep (11 Dec 2026, gestalt
     review): a red line says what is wrong, the cards sit straight on the day, and Done shows once a card is picked ---------- */
  function clash(c) {
    return '<div class="rb-cl" role="group" aria-labelledby="' + esc(c.id) + '"><p class="rb-cl-h" id="' + esc(c.id) + '">' + WARN + '<span>' + esc(c.title) + '</span></p>' +
      '<p class="rb-cl-p">' + esc(c.text) + '</p><ul class="tp-ms-l rb-cl-l">' +
      c.cards.map(function (m) {
        function fl(t) { return t.flag ? '<span class="tp-ms-flag" aria-hidden="true">' + t.flag + '</span>' : ''; }
        return '<li><button type="button" class="tp-ms-c" data-cl-pick="' + esc(m.key) + '" data-cl-day="' + c.d + '" aria-pressed="' + !!m.on + '">' +
          '<span class="tp-ms-top"><span class="tp-ms-d">' + esc(m.time) + '</span><span class="tp-ms-tick" aria-hidden="true">' + TICK + '</span></span>' +
          '<span class="tp-ms-n">' + (m.teams.length === 2 ? fl(m.teams[0]) + esc(m.teams[0].name) + ' <span class="tp-ms-v">v</span> ' + fl(m.teams[1]) + esc(m.teams[1].name) : esc(m.name)) + '</span>' +
          '<span class="tp-ms-w">' + esc(m.where) + '</span></button></li>';
      }).join('') + '</ul>' + (c.chosen ? '<button type="button" class="tp-pill rb-cl-done" data-cl-done="' + c.d + '">Done</button>' : '') + '</div>';
  }

  /* ---------- Where to watch: "Watch it at [fan zone]" with Add (no time: the match line has it) ---------- */
  function add(o) {
    var on = !!o.on;
    return '<button type="button" class="tp-add" data-item="' + esc(o.id) + '" aria-pressed="' + on + '">' +
      '<span aria-hidden="true">' + (on ? I.added : I.add) + '<span class="tp-add-t">' + (on ? 'Added' : 'Add') + '</span></span><span class="visually-hidden">' + (on ? 'Added: ' : 'Add ') + esc(o.label) + (on ? '. Press to remove' : ' to your plan') + '</span></button>';
  }
  function offer(o) { return '<div class="v1-fo"><p class="v1-fo-l">Watch it at <b>' + esc(o.name) + '</b><span class="visually-hidden">: ' + esc(o.match) + '</span></p>' + add(o) + '</div>'; }
  function watchBox(w) { return w && w.offers.length ? '<div class="rb-watch">' + w.offers.map(offer).join('') + '</div>' : ''; }

  /* ---------- The blocks: Morning, Daytime or Night ---------- */
  var GRIP = '<svg viewBox="0 0 10 16" aria-hidden="true" focusable="false"><g fill="currentColor"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></g></svg>';
  var MORE = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><g fill="currentColor"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></g></svg>';
  /* The one quiet menu button and its menu (12 Dec 2026, asked for): on the ideas' cards and on everything else planned in the
     day's sheet, so every card's actions read alike. key names it (unique on the page); items is the menu's buttons */
  var MI = 'role="menuitem" tabindex="-1" class="v1-bd-mi"';
  function menuHtml(key, name, pre, items) {
    var mid = 'bdm-' + String(key).replace(/[^a-z0-9]+/gi, '-');
    return '<span class="v1-bd-mn"><button type="button" class="v1-bd-more" data-bd-more aria-haspopup="menu" aria-expanded="false" aria-controls="' + mid + '">' + MORE + '<span class="visually-hidden">Options for ' + esc(name) + '</span></button>' +
      '<span class="v1-bd-menu" id="' + mid + '" role="menu" aria-label="' + esc(name) + '" hidden>' + pre + items + '</span></span>';
  }
  function idea(x) {
    var nm = '<button type="button" class="rb-nm rb-nm--b" data-bd-it="' + esc(x.at) + '" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' +
      (x.part ? ' <span class="v1-bd-part">' + esc(x.part) + '</span>' : '') + (x.tt ? '<span class="v1-bd-tt">' + esc(x.tt) + '</span>' : '');
    var pic = '<span class="ph-img rb-img v1-bd-img"' + img(x.img) + ' aria-hidden="true"></span>';
    // On the card, which day of several it is and how far it is share one quiet line under the name
    var meta = [x.part, x.tt].filter(Boolean).join(' \u00b7 '), nmC = '<button type="button" class="rb-nm rb-nm--b" data-bd-it="' + esc(x.at) + '" ' + open(x.open) + ' aria-haspopup="dialog">' + esc(x.name) + '</button>' + (meta ? '<span class="v1-bd-tt">' + esc(meta) + '</span>' : '');
    if (!x.card) return pic + '<span class="v1-bd-ib">' + nm + '<div class="rb-acts"><button type="button" class="rb-act" data-open="move:' + esc(x.id) + '" aria-haspopup="dialog"><span>Change day</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button>' +
      '<button type="button" class="rb-act" data-bd-rm="' + esc(x.id) + '"><span>Remove</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button></div></span>';
    /* In the day's sheet (12 Dec 2026, asked for, a gestalt review): one compact card, its handle a strip inside its left edge,
       then the picture, the name with its day and how far. The actions are one quiet button that opens a small menu: the other
       times and dates it can go to (Move to) and Remove, so nothing needs a drag (WCAG 2.5.7) and the actions
       don't look like the name. Arriving from Change day, it is lifted for a moment with a line saying so */
    var menu = menuHtml(x.at, x.name, x.to && x.to.length ? '<span class="v1-bd-menu-h" role="presentation">Move to</span>' + x.to.map(function (t) { return '<button type="button" ' + MI + ' data-bd-to="' + esc(x.id + '|' + t.key) + '"><span class="visually-hidden">Move to </span>' + esc(t.lab) + '</button>'; }).join('') + '<span class="v1-bd-menu-sep" role="separator"></span>' : '',
      '<button type="button" ' + MI + ' data-bd-rm="' + esc(x.id) + '">Remove</button>');
    // Change day in view on the card (14 Dec 2026, round 2 testing: it was behind the menu, and Kenji couldn't find how to move his item)
    var chg = '<span class="rb-acts v1-bd-acts"><button type="button" class="rb-act" data-open="move:' + esc(x.id) + '" aria-haspopup="dialog"><span>Change day</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button></span>';
    return '<span class="v1-bd-card' + (x.drag ? ' has-hdl' : '') + '">' + (x.drag ? '<span class="v1-bd-hdl" data-bd-hdl aria-hidden="true">' + GRIP + '</span>' : '') + pic +
      '<span class="v1-bd-ib">' + nmC + chg + (x.lift ? '<span class="v1-bd-hint">Drag it by the handle, or use the menu, to move it to another time or day.</span>' : '') + '</span>' + menu + '</span>';
  }
  function fill(f) {
    if (!f) return '';
    var h = ' <button type="button" class="rb-act v1-bd-add" data-bd-fill="' + esc(f.key) + '" aria-expanded="' + !!f.open + '"><span>Show more ideas</span><span class="visually-hidden"> for ' + esc(f.when) + '</span>' + CHEV + '</button>';
    return f.open ? h + '<div class="v1-bd-fl" role="group" aria-label="Ideas for ' + esc(f.when) + '"><p class="rb-move-h">' + esc(f.head) + '</p><ul class="v1-ir-list">' + f.rows + '</ul></div>' : h;
  }
  // The matches they are not going to that kick off in this part, quiet, after what the part holds
  function nots(b) { return b.not && b.not.length ? '<ul class="rb-things rb-things--in">' + b.not.map(thing).join('') + '</ul>' : ''; }
  function block(b) {
    var body;
    // A part can hold more than one match (two to watch in the same Daytime): each with where to watch it, under one label
    if (b.m) return '<li class="v1-bd-b is-match"><span class="v1-bd-l">' + esc(b.lab) + '</span><span class="v1-bd-c">' + (b.ms || [{ m: b.m, w: b.w }]).map(function (e) {
      return (e.m.k === 'tbd' ? '<span class="rb-it rb-it--ko">' + tbd(e.m) + '</span>' : '<span class="rb-it rb-it--m' + (e.m.away ? ' is-away' : '') + '">' + match(e.m) + '</span>') + watchBox(e.w);
    }).join('') + nots(b) + '</span></li>';
    if (b.s === 'used' && b.taken) body = '<span class="v1-bd-tk">' + esc(b.text) + '</span>';
    else if (b.s === 'used') body = b.idea ? idea(b.idea) : '';   // a draggable idea: its block holds the drag handle (data-bd-drag)
    else if (b.s === 'match') body = '<span class="v1-bd-m">' + esc(b.text) + '</span>';
    else if (b.s === 'off') body = '<span class="v1-bd-off">' + esc(b.text) + '</span>' + (b.stay || '');
    else body = '<span class="v1-bd-free">Nothing planned yet</span>' + fill(b.fill);
    var dr = b.s === 'used' && b.idea && b.idea.drag;
    return '<li class="v1-bd-b is-' + b.s + (b.pre ? ' is-pre' : '') + (b.s === 'used' && !b.taken ? ' has-img' : '') + (b.at && b.s === 'free' ? ' is-drop' : '') + (dr ? ' is-drag' + (b.idea.lift ? ' is-lift' : '') : '') + '"' +
      (b.at ? ' data-bd-part="' + esc(b.at) + '"' : '') + (dr ? ' data-bd-drag="' + esc(b.idea.id) + '" data-bd-tgt="' + esc((b.idea.tgt || []).join(' ')) + '"' : '') + '><span class="v1-bd-l">' + esc(b.lab) + '</span><span class="v1-bd-c">' + body + nots(b) + '</span></li>';
  }
  function blocks(bs) { return bs && bs.length ? '<ul class="v1-bd-blocks">' + bs.map(block).join('') + '</ul>' : ''; }
  /* Staying longer? Under the last day, a stepper adds days after it; nothing changes until Add */
  function stayLink(s) { return '<button type="button" class="rb-act v1-bd-stay-o" data-bd-stay-open aria-expanded="' + !!s.open + '">Stay longer</button>'; }
  function stay(s) {
    if (!s || s.room < 1 || !s.open) return '';
    var n = Math.min(s.n, s.room), lab = n + (n === 1 ? ' day' : ' days');
    return '<div class="v1-bd-stay" role="group" aria-labelledby="v1-bd-stay-h"><p class="visually-hidden" id="v1-bd-stay-h">Staying longer?</p><div class="v1-bd-stay-row">' +
      '<div class="v1-stp"><button type="button" class="v1-stp-b" data-bd-stay="-1" aria-label="One day fewer"' + (n ? '' : ' disabled') + '>' + I.remove + '</button>' +
      '<output class="v1-stp-v" aria-live="polite">' + esc(lab) + '</output>' +
      '<button type="button" class="v1-stp-b" data-bd-stay="1" aria-label="One more day"' + (n < s.room ? '' : ' disabled') + '>' + I.add + '</button></div>' +
      (n ? '<button type="button" class="v1-bd-stay-go" data-bd-stay-go="' + n + '">Add ' + esc(lab) + '</button>' : '') + '</div>' +
      (n ? '<p class="v1-bd-stay-n">Your last day becomes ' + esc(s.last) + '.</p>' : '') + '</div>';
  }

  /* ---------- A day ---------- */
  /* The parts of a day, with each match it is going to or watching in the part it kicks off in: the part the match already
     takes, or a part of its own in order (a watch day's match before a fan zone is added). Where to watch it sits under it. */
  var ORDER = { 'Morning': 0, 'Before the match': 0, 'All day': 0.5, 'Morning and daytime': 0.5, 'Daytime': 1, 'Night': 2 };
  function parts(v) {
    var bs = (v.blocks || []).map(function (b) { return Object.assign({}, b); }), left = [], w = v.watch, wUsed = false, wGot = [];
    // A place already on the day (added from its own sheet or the map) is not offered again with Add (round 2 testing, 14 Dec 2026:
    // the added fan zone showed as a card and, lower down, its "Watch it at" row still offered Add)
    if (w) {
      var got = (v.things || []).filter(function (x) { return x.k === 'item'; }).map(function (x) { return x.name; })
        .concat(bs.filter(function (b) { return b.idea; }).map(function (b) { return b.idea.name; }));
      var ow = w.offers.filter(function (o) { return o.on || got.indexOf(o.name) < 0; });
      if (ow.length !== w.offers.length) w = ow.length ? Object.assign({}, w, { offers: ow }) : null;
    }
    (v.things || []).forEach(function (x) {
      if (!(x.k === 'match' || x.k === 'tbd') || (x.away && x.go === 'yes')) { left.push(x); return; }   // at a match interstate, the day is away: it stays above
      var t = bs.filter(function (b) { return b.s === 'match' && !b.m; })[0];
      // A whole free day before a match of its own part says so: Before the match, not All day
      /* A match to watch fills the part it kicks off in (12 Dec 2026, asked for: an empty Night, then the match under a second
         Night). A free part of that name takes it; a part that already holds a match to watch takes a second one under the
         same label. Only otherwise does it get a part of its own */
      var watch = x.away || x.k === 'tbd', lab = x.part || 'Match';
      if (!t && watch) {
        t = bs.filter(function (b) { return b.lab === lab && (b.s === 'free' || b.ms); })[0];
        if (t && t.s === 'free') { t.s = 'match'; delete t.at; delete t.fill; delete t.pre; }
      }
      if (!t) { bs.forEach(function (b) { if (b.lab === 'All day' && b.s === 'free') b.lab = 'Before the match'; }); t = { lab: lab, s: 'match' }; var at = bs.length; while (at > 0 && (ORDER[bs[at - 1].lab] || 0) > (ORDER[t.lab] || 0)) at--; bs.splice(at, 0, t); }
      var en = { m: x }; (t.ms = t.ms || []).push(en); if (!t.m) t.m = x;
      /* Each match gets the offers for it alone (12 Dec 2026, asked for: with two matches to watch on a day, both offers sat
         under the first, so "Watch it at Moore Park Fan Zone" read twice under one match). An offer names its match (o.match) */
      if ((x.away || x.k === 'tbd') && w) {
        var mine = w.offers.filter(function (o) { return o.match === x.name && wGot.indexOf(o) < 0; });
        if (mine.length) { en.w = { line: w.line, offers: mine }; wGot = wGot.concat(mine); }
        wUsed = true;   // the watch belongs to the matches, not after the parts
      }
    });
    // Offers that name no match on the day (or none matched by name) go with the first match to watch, as before
    if (w) {
      var rest = w.offers.filter(function (o) { return wGot.indexOf(o) < 0; });
      var first = bs.filter(function (b) { return b.m && (b.m.away || b.m.k === 'tbd'); })[0];
      var fe = first && (first.ms || []).filter(function (e) { return e.m.away || e.m.k === 'tbd'; })[0];
      if (rest.length && fe) { fe.w = { line: w.line, offers: (fe.w ? fe.w.offers : []).concat(rest) }; wGot = wGot.concat(rest); wUsed = true; }
    }
    // A screening already added says so on its Add (Added), so it is not listed again above the parts
    var on = w ? w.offers.filter(function (o) { return o.on; }).map(function (o) { return o.id; }) : [];
    if (wUsed) left = left.filter(function (x) { return !(x.k === 'item' && on.indexOf(x.id) > -1); });
    if (v.stay && v.stay.room > 0) { var hb = bs.filter(function (b) { return b.s === 'off'; }).pop(); if (hb) hb.stay = stayLink(v.stay); }
    // A match they are not at sits, quietly, in the part it kicks off in, so time order and meaning agree (11 Dec 2026, gestalt
    // review: a 4:10pm match was listed under Night). Without a part of that name it stays after the parts.
    var PART = { 'Morning': ['Morning', 'Before the match', 'All day', 'Morning and daytime'], 'Daytime': ['Daytime', 'All day', 'Morning and daytime'], 'Night': ['Night', 'All day'] };
    var after = left.filter(function (x) {
      if (x.k !== 'not') return false;
      var t = x.part && bs.filter(function (b) { return (PART[x.part] || []).indexOf(b.lab) > -1; })[0];
      if (t) { (t.not = t.not || []).push(x); return false; }
      return true;
    });
    left = left.filter(function (x) { return x.k !== 'not' || after.indexOf(x) > -1; });
    // Free parts in a row are one part, "Daytime and night" (11 Dec 2026, gestalt review: an empty part took as much room
    // as a full one). It keeps the first part's Show more ideas; once that part is used the other shows on its own again.
    bs = bs.reduce(function (out, b) {
      var p = out[out.length - 1];
      // In a split day (b.at) each part is a place to drop an idea, so they stay apart. Three free parts read "Morning, daytime and night", and Show more ideas keeps its date ("Thu 14 Oct, daytime and night")
      if (p && p.s === 'free' && b.s === 'free' && !p.stay && !b.stay && !b.at) { p.lab = (p.lab.indexOf(' and ') > -1 ? p.lab.replace(' and ', ', ') : p.lab) + ' and ' + b.lab.toLowerCase(); if (b.not) p.not = (p.not || []).concat(b.not); if (p.fill) p.fill = Object.assign({}, p.fill, { when: /, /.test(p.fill.when) ? p.fill.when.replace(/, .*$/, ', ' + p.lab.toLowerCase()) : p.lab.toLowerCase() }); }
      else out.push(b);
      return out;
    }, []);
    return { blocks: bs, things: left.filter(function (x) { return after.indexOf(x) < 0; }), after: after, watch: wUsed ? null : w };
  }
  function body(v) {
    var h = '', P = parts(v), st = v.stay && v.stay.open ? stay(v.stay) : '';
    var blk = blocks(P.blocks) + (v.stay && v.stay.room > 0 && !P.blocks.some(function (b) { return b.stay; }) ? stayLink(v.stay) : '') + st;
    if (v.clash) h += clash(v.clash);
    if (P.things.length) h += '<ul class="rb-things">' + P.things.map(thing).join('') + '</ul>';
    if (P.watch) h += '<div class="rb-watch">' + (P.watch.line ? '<p class="rb-m2">' + esc(P.watch.line) + '</p>' : '') + P.watch.offers.map(offer).join('') + '</div>';
    if (!v.has && !blk) return h + '<p class="rb-r-free">Nothing planned yet</p>';
    return h + blk + (P.after.length ? '<ul class="rb-things rb-things--after">' + P.after.map(thing).join('') + '</ul>' : '');
  }
  /* ---------- The compact list (13 Dec 2026, asked for): a quick overview of the trip ----------
     cRow(day) draws a List view row closed to one line a day: the date, the match and its kick-off, and how full the day is
     (a mark for each of Morning, Daytime and Night, and a count). Opened, the day lists each thing by name under its part;
     a name opens to the rest (picture, travel time, price, what it is, its menu). Prices and travel times are only ever in
     an opened thing. The day carries compact { open, its: { key: true } }: which day and things are open (the page keeps
     them); an idea adds price, blurb, span (the days a longer idea takes, said where the idea is opened). The days a two-day idea takes are one row (v.days, see cRow). Buttons: data-rbc-day="<d>" and data-rbc-it="<key>" toggle; aria-expanded says which. */
  function covers(lab) {
    var l = String(lab || '').toLowerCase(), o = [];
    if (l === 'all day') return ['am', 'pm', 'ev'];   // a whole free day is one part
    if (l === 'before the match') return ['am', 'pm'];   // the match's own part, when it is Daytime, outranks it
    if (/morning/.test(l)) o.push('am'); if (/daytime/.test(l)) o.push('pm'); if (/night/.test(l)) o.push('ev');
    return o;
  }
  var RANK = { on: 3, free: 2, off: 1 };
  function marks(bs) {
    var m = {};
    bs.forEach(function (b) {
      var st = b.s === 'free' ? 'free' : b.s === 'off' ? 'off' : 'on';
      covers(b.lab).forEach(function (k) { if (!m[k] || RANK[st] > RANK[m[k]]) m[k] = st; });
    });
    return m;
  }
  var PNAME = { am: 'Morning', pm: 'Daytime', ev: 'Night' }, SAY = { on: 'planned', free: 'free', off: 'not available' };
  function marker(m, pre) {
    var ks = ['am', 'pm', 'ev'].filter(function (k) { return m[k]; }); if (!ks.length) return '';
    return '<span class="rb-c-mk" aria-hidden="true">' + ['am', 'pm', 'ev'].map(function (k) { return '<i class="is-' + (m[k] || 'none') + '"></i>'; }).join('') + '</span>' +
      '<span class="visually-hidden">' + (pre || '') + ks.map(function (k) { return PNAME[k] + ' ' + SAY[m[k]]; }).join(', ') + '.</span>';
  }
  function cIt(v, key, label, detail, cls) {
    var on = !!(v.compact.its || {})[key], id = 'rbc-' + String(key).replace(/[^a-z0-9]+/gi, '-');
    return '<div class="rb-ci' + (cls ? ' ' + cls : '') + (on ? ' is-open' : '') + '"><button type="button" class="rb-ci-h" id="' + id + '-h" data-rbc-it="' + esc(key) + '" aria-expanded="' + on + '" aria-controls="' + id + '">' + label + CHEV + '</button>' +
      '<div class="rb-ci-d" id="' + id + '"' + (on ? '' : ' hidden') + '>' + detail + '</div></div>';
  }
  function flagsOf(x) { return x.flags && x.flags[0] && x.flags[1] ? '<span class="tp-dc-flags" aria-hidden="true">' + x.flags[0] + x.flags[1] + '</span>' : ''; }
  /* A knockout round has no flags yet: the diamond the calendars give the later rounds sits beside its name instead (14 Dec 2026,
     round 2 testing) */
  var KO_D = '<svg class="rb-c-ko" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M6 1l5 5-5 5-5-5z" fill="currentColor"/></svg>';
  function markOf(x) { return flagsOf(x) || (x.k === 'tbd' || x.ko ? KO_D : ''); }
  function kickOf(x) { return String(x.when || '').replace(/ \([^)]*Sydney time\)$/, '').replace(/ Sydney time$/, ''); }   // compact: an interstate match keeps its local time only
  function cMatch(v, e) {
    var x = e.m;
    if (x.k === 'tbd') return cIt(v, 'm-' + v.d + '-' + x.name, '<span class="rb-ci-n">' + esc(x.name) + '</span>', '<div class="rb-it-b">' + ko(x.ko) + '<span class="rb-m2">' + esc(x.when) + ' · ' + esc(x.where) + '</span>' + dist(x.dist) + '</div>' + watchBox(e.w));
    return cIt(v, 'm-' + v.d + '-' + x.name, flagsOf(x) + '<span class="rb-ci-n">' + esc(x.name) + '</span>',
      '<div class="rb-it-b">' + ko(x.ko) + '<span class="rb-m2">' + esc(x.when) + ' · ' + esc(x.where) + '</span>' + (x.away ? '' : dist(x.dist)) +
      '<button type="button" class="rb-act rb-ci-more" ' + open(x.open) + ' aria-haspopup="dialog">Match details<span class="visually-hidden">: ' + esc(x.name) + '</span></button></div>' + watchBox(e.w), 'rb-ci--m');
  }
  function chgDay(x) { return '<button type="button" class="rb-act" data-open="move:' + esc(x.id) + '" aria-haspopup="dialog"><span>Change day</span><span class="visually-hidden">: ' + esc(x.name) + '</span></button>'; }
  function cIdea(v, x) {
    var lines = [x.span, x.tt, x.price].filter(Boolean);
    return cIt(v, x.at, '<span class="rb-ci-n">' + esc(x.name) + '</span>',
      '<span class="v1-bd-card rb-ci-card"><span class="ph-img rb-img v1-bd-img"' + img(x.img) + ' aria-hidden="true"></span><span class="v1-bd-ib">' +
      (lines.length ? '<span class="v1-bd-tt">' + esc(lines.join(' · ')) + '</span>' : '') + (x.blurb ? '<span class="rb-ci-p">' + esc(x.blurb) + '</span>' : '') +
      // Details and Change day in view (14 Dec 2026, round 2 testing); Remove in the menu
      '<span class="rb-acts"><button type="button" class="rb-act rb-ci-more" ' + open(x.open) + ' aria-haspopup="dialog">Details<span class="visually-hidden">: ' + esc(x.name) + '</span></button>' + chgDay(x) + '</span></span>' +
      menuHtml('c-' + x.at, x.name, '', '<button type="button" ' + MI + ' data-bd-rm="' + esc(x.id) + '">Remove</button>') + '</span>');
  }
  function cThing(v, x) {
    if (x.k === 'item') {
      var mv = x.move || {};
      return cIt(v, 'i-' + v.d + '-' + x.id, '<span class="rb-ci-n">' + esc(x.name) + '</span>',
        '<span class="v1-bd-card rb-ci-card"><span class="ph-img rb-img v1-bd-img"' + img(x.img) + ' aria-hidden="true"></span><span class="v1-bd-ib">' +
        '<span class="v1-bd-tt">' + esc([x.sub, x.time].filter(Boolean).join(' · ')) + '</span>' + dist(x.dist) + (x.clash ? '<span class="rb-m2 rb-clash">' + esc(x.clash) + '</span>' : '') +
        '<span class="rb-acts"><button type="button" class="rb-act rb-ci-more" ' + open(x.open) + ' aria-haspopup="dialog">Details<span class="visually-hidden">: ' + esc(x.name) + '</span></button>' + (mv.can ? chgDay(x) : '') + '</span></span>' +
        menuHtml('c-' + v.d + '-' + x.id, x.name, '', '<button type="button" ' + MI + ' data-dc-remove="' + esc(x.id) + '">Remove</button>') + '</span>',
        x.clash ? 'is-clash' : '');
    }
    if (x.k === 'match' || x.k === 'tbd') return cMatch(v, { m: x });
    return thing(x).replace(/^<li[^>]*>|<\/li>$/g, '');   // a night of a longer trip, or a match they are not going to: one quiet line already
  }
  function cBlock(v, b) {
    var c;
    if (b.m) c = (b.ms || [{ m: b.m, w: b.w }]).map(function (e) { return cMatch(v, e); }).join('');
    else if (b.s === 'used' && b.taken) c = '<span class="v1-bd-tk">' + esc(b.text) + '</span>';
    else if (b.s === 'used') c = b.idea ? cIdea(v, b.idea) : '';
    else if (b.s === 'match') c = '<span class="v1-bd-m">' + esc(b.text) + '</span>';
    else if (b.s === 'off') c = '<span class="v1-bd-off">' + esc(b.text) + '</span>' + (b.stay || '');
    else c = '<span class="v1-bd-free">Nothing planned yet</span>' + fill(b.fill);
    return '<li class="v1-bd-b rb-c-b is-' + (b.m ? 'match' : b.s) + '"><span class="v1-bd-l">' + esc(b.lab) + '</span><span class="v1-bd-c">' + c + nots(b) + '</span></li>';
  }
  function cInner(v, P, bs) {
    var inner = '';
    if (v.clash) inner += clash(v.clash);
    if (P.things.length) inner += '<div class="rb-c-things">' + P.things.map(function (x) { return cThing(v, x); }).join('') + '</div>';
    if (P.watch) inner += '<div class="rb-watch">' + (P.watch.line ? '<p class="rb-m2">' + esc(P.watch.line) + '</p>' : '') + P.watch.offers.map(offer).join('') + '</div>';
    if (bs.length) inner += '<ul class="v1-bd-blocks rb-c-blocks">' + bs.map(function (b) { return cBlock(v, b); }).join('') + '</ul>';
    if (v.stay && v.stay.room > 0 && !bs.some(function (b) { return b.stay; })) inner += stayLink(v.stay);
    inner += v.stay && v.stay.open ? stay(v.stay) : '';
    if (P.after.length) inner += '<div class="rb-c-things">' + P.after.map(function (x) { return cThing(v, x); }).join('') + '</div>';
    return inner;
  }
  /* A row is one day, or the days a two-day idea (or a longer trip) takes (13 Dec 2026, asked for: merge them into one row).
     Then v.days holds each day's data and v.z the last day: the head names the run and shows each day's marks; opened, the
     idea is said once under Both days, then each day under its date with what else it holds */
  function cRow(v) {
    var vs = v.days || [v], Ps = vs.map(parts), on = !!v.compact.open, id = 'rbc-d-' + v.d, many = vs.length > 1;
    var ms = [], nots = [], seen = {}, n = 0;
    Ps.forEach(function (P) {
      P.blocks.forEach(function (b) { (b.ms || (b.m ? [{ m: b.m }] : [])).forEach(function (e) { if (e.m.k === 'match') ms.push(e.m); else if (e.m.k === 'not' || e.m.k === 'tbd') nots.push(e.m); }); });
      P.things.forEach(function (x) { if (x.k === 'match') ms.push(x); else if (x.k === 'not' || x.k === 'tbd') nots.push(x); });
      P.blocks.forEach(function (b) { if (b.s === 'used' && b.idea && !seen[b.idea.id]) { seen[b.idea.id] = 1; n++; } });
      P.things.concat(P.after).forEach(function (x) { if ((x.k === 'item' || x.k === 'night') && !seen[x.id || x.name]) { seen[x.id || x.name] = 1; n++; } });
    });
    var P0 = Ps[0], off = P0.blocks.filter(function (b) { return b.s === 'off'; })[0];
    var mt = ms.length ? '<span class="rb-c-m">' + markOf(ms[0]) + '<span>' + esc(ms[0].name) + (kickOf(ms[0]) ? ' · ' + esc(kickOf(ms[0])) : '') + '</span>' + (ms.length > 1 ? '<span class="rb-c-x">+' + (ms.length - 1) + '</span>' : '') + '</span>' : '';
    /* Round 2 testing (14 Dec 2026): a day with a match they are watching, not going to, says so ("Match to watch", placeholder) rather
       than Nothing planned yet; a day with nothing on it shows its date only, no marks and no line */
    if (!ms.length && nots.length) mt = '<span class="rb-c-m rb-c-m--w">' + markOf(nots[0]) + '<span>Match to watch: ' + esc(nots[0].name) + (kickOf(nots[0]) ? ',\u00a0' + esc(kickOf(nots[0])) : '') + '</span>' + (nots.length > 1 ? '<span class="rb-c-x">+' + (nots.length - 1) + '</span>' : '') + '</span>';
    var bare = !n && !ms.length && !nots.length && !v.clash && !(off && !P0.blocks.some(function (b) { return b.s === 'free'; }));
    var cnt = n ? n + (n === 1 ? ' thing planned' : ' things planned') : ms.length || nots.length || bare ? '' : !many && off ? off.text : '';
    var cl = v.clash ? '<span class="rb-c-cl">' + WARN + '<span>' + esc(v.clash.title) + '</span></span>' : '';
    var mk = bare && !many ? '' : vs.map(function (x, k) { return marker(marks(Ps[k].blocks), many ? x.date.label + ': ' : ''); }).join('');
    var head = '<button type="button" class="rb-c-h" id="rb-r-' + v.d + '" data-rbc-day="' + v.d + '" aria-expanded="' + on + '" aria-controls="' + id + '">' +
      '<span class="rb-c-date">' + esc(v.date.label) + '</span>' + mt + cl +
      // A run's dates and each day's marks fill the line, so its count has a line of its own under them
      '<span class="rb-c-f">' + (mk ? '<span class="rb-c-mks">' + mk + '</span>' : '') + (cnt && !many ? '<span class="rb-c-n">' + esc(cnt) + '</span>' : '') + '</span>' +
      (cnt && many ? '<span class="rb-c-n rb-c-n--l">' + esc(cnt) + '</span>' : '') + CHEV + '</button>';
    var inner = '';
    if (on && !many) inner = cInner(v, P0, P0.blocks);
    if (on && many) {
      // What runs over the days, said once; the parts it takes on each day are left out of that day
      var long = [], ids = {}, names = [];
      Ps.forEach(function (P) { P.blocks.forEach(function (b) { if (b.s === 'used' && b.idea && b.idea.span && !ids[b.idea.id]) { ids[b.idea.id] = 1; names.push(b.idea.name); long.push(b); } }); });
      if (long.length) inner += '<ul class="v1-bd-blocks rb-c-blocks rb-c-long">' + long.map(function (b) { return cBlock(vs[0], Object.assign({}, b, { lab: vs.length === 2 ? 'Both days' : 'Every day' })); }).join('') + '</ul>';
      vs.forEach(function (x, k) {
        var bs = Ps[k].blocks.filter(function (b) { return !(b.idea && ids[b.idea.id]) && !(b.taken && names.some(function (nm) { return String(b.text || '').indexOf(nm) > -1; })); });
        var di = cInner(x, Ps[k], bs);
        if (di) inner += '<section class="rb-c-day"><h3 class="rb-c-dh">' + esc(x.date.label) + '</h3>' + di + '</section>';
      });
    }
    if (on && !inner) inner = '<p class="rb-r-free">Nothing planned yet</p>';
    return '<li class="rb-row rb-row--c' + (v.sel ? ' is-sel' : '') + (on ? ' is-open' : '') + (v.has ? '' : ' is-free') + (v.clash ? ' is-clash' : '') + (many ? ' is-run' : '') + '" data-d="' + v.d + '"' + (many ? ' data-dz="' + v.z + '"' : '') + '>' + head +
      '<div class="rb-c-body" id="' + id + '"' + (on ? '' : ' hidden') + '>' + inner + '</div></li>';
  }
  window.exPlanDay = { cRow: cRow, body: body, clash: clash, offer: offer, blocks: blocks, stay: stay, WARN: WARN };
})();
