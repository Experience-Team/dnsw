/* Phase 2: things in the open plan travel when they change place (12 Dec 2026, from the review of gestalt in motion).

   Until now an add, a remove, a move or a settled clash redrew the day's sheet in one frame: an idea left the list and
   was in the day above it, with nothing in between, so it read as one thing going and another arriving. This file
   measures what is on show just before such a change and, once the page has redrawn, lets every piece that is still
   there glide from where it was to where it is now. Nothing in the page's own scripts changes: it reads their markup.

   The rules (gestalt in motion):
   - Continuity. Anything that is there before and after moves; it never fades out here and in there. A planned thing and
     the idea it came from are the same thing (their picture, data-img, joins them), and so are a calendar picture and
     the row it stands for.
   - Common fate, then proximity in time. The thing acted on leads (0ms) and is lifted while it travels; what has to make
     room follows 60ms later on the same curve, and anything new fades in once the lead is under way.
   - Direction is time. A thing moved to an earlier day leaves to the left, to a later day to the right, as the day's
     previous and next do.
   - Out of view. A day changed under a stacked sheet plays when it is seen again: the day's sheet when a drill-down
     comes back to it (Move here, Going to it after all), the calendar when the day's sheet closes over it.

   Where: the day's sheet (.pd, on a phone stacked over the plan, on desktop the sidebar), the plan's calendar (#pc) and
   its List view (.rb-list). Reduced motion is on hold (CLAUDE.md, 2 Dec 2026): nothing here runs when it is on. */
(function () {
  'use strict';
  var phone = document.getElementById('tp-phone');
  if (!phone || !document.body.animate) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TRAVEL = 'cubic-bezier(.45, .05, .25, 1)', ARRIVE = 'cubic-bezier(.2, .8, .2, 1)', LEAVE = 'cubic-bezier(.4, 0, 1, 1)';
  var FOLLOW = 60;                // what makes room follows the lead by this much (ms)
  var CHANGES = '[data-pd-add],[data-bd-put],[data-bd-rm],[data-dc-remove],[data-cl-pick],[data-cl-done],[data-bd-fill],[data-pd-away]';

  /* ---------- What is measured ---------- */
  function shown(el) { var r = el.getBoundingClientRect(); return r.width || r.height ? r : null; }
  function scopes() {
    var out = [];
    days().forEach(function (el) { if (shown(el)) out.push({ k: 'pd:' + el.dataset.pd, el: el }); });
    var pc = document.getElementById('pc'); if (pc && shown(pc)) out.push({ k: 'pc', el: pc });
    var rl = document.querySelector('#tp-phone .rb-list'); if (rl && shown(rl)) out.push({ k: 'rl', el: rl });
    return out;
  }
  function find(k) {
    if (k === 'pc') return document.getElementById('pc');
    if (k === 'rl') return document.querySelector('#tp-phone .rb-list');
    return days().filter(function (el) { return el.dataset.pd === k.slice(3); })[0] || null;
  }
  // The day's sheet, never the still of it the sheet slides out when it drills down (.tp-pm-snap)
  function days() { return Array.prototype.filter.call(document.querySelectorAll('.pd'), function (el) { return !el.closest('.tp-pm-snap'); }); }
  // The pieces of a scope: its own parts, every row, and in the calendar each picture
  function pieces(sc) {
    if (sc.k === 'pc') return sc.el.querySelectorAll('.pc-th[data-img]');
    return Array.prototype.filter.call(sc.el.querySelectorAll(':scope > *, li, .rb-row, .pd-day'), function (el) { return !el.closest('.tp-mo-ghost'); });
  }
  // A piece's name, the same before and after: a row by its picture or what it opens, anything else by its words
  function nameOf(el, cal) {
    if (cal) return 'pic:' + String(el.dataset.k || el.dataset.img).replace(/^\d+:/, '').replace(/^i:/, '').replace(/@\d+$/, '');   // the item it stands for, whatever day it is on
    var img = el.tagName === 'LI' && el.querySelector('[data-img]');
    if (img) return 'pic:' + img.dataset.img;
    var o = el.tagName === 'LI' && el.querySelector('[data-open],[data-dc-match],[data-cl-pick],[data-dc-open]');
    if (o) return 'o:' + String(o.dataset.open || o.dataset.dcMatch || o.dataset.clPick || o.dataset.dcOpen).replace(/^[a-z]+:/, '').replace(/@\d+$/, '');
    if (el.classList.contains('rb-row')) return 'row:' + el.dataset.d;
    // A day in the sheet is the same day whatever is in it: named by the date over it
    if (el.classList.contains('pd-day')) { var lab = el.previousElementSibling; return 'day:' + (lab ? lab.textContent.trim() : ''); }
    return 't:' + (el.className.split(' ')[0] || el.tagName) + ':' + el.textContent.trim().replace(/\s+/g, ' ').slice(0, 48);
  }
  function snapScope(sc) {
    var base = sc.el.getBoundingClientRect(), seen = {}, list = [];
    pieces(sc).forEach(function (el) {
      var r = shown(el); if (!r) return;
      var n = nameOf(el, sc.k === 'pc'); seen[n] = (seen[n] || 0) + 1; if (seen[n] > 1) n += '#' + seen[n];
      var pic = sc.k === 'pc' ? el : el.querySelector('[data-img]');
      list.push({ n: n, el: el, cls: el.className.split(' ')[0], x: r.left - base.left, y: r.top - base.top, ax: r.left, ay: r.top, w: r.width, h: r.height,
        pic: pic && shown(pic) ? rel(pic.getBoundingClientRect(), r) : null });
    });
    return { k: sc.k, list: list, covered: covered(sc.el) };
  }
  function rel(a, b) { return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; }
  function covered(el) { return !!el.closest('[inert]'); }
  function snapshot() { return scopes().map(snapScope); }

  /* ---------- How it moves ---------- */
  function inView(r) { return r.bottom > -40 && r.top < innerHeight + 40; }
  function play(old, sc, opt) {
    opt = opt || {};
    var base = sc.el.getBoundingClientRect(), byName = {}, used = {}, seen = {}, cal = sc.k === 'pc', moving = [], fresh = [], lead = null;
    old.list.forEach(function (p) { byName[p.n] = p; });
    var wait = opt.delay || 0;
    // Match every piece now on show with the one it was
    pieces(sc).forEach(function (el) {
      var r = shown(el); if (!r) return;
      var n = nameOf(el, cal); seen[n] = (seen[n] || 0) + 1; if (seen[n] > 1) n += '#' + seen[n];
      var p = byName[n];
      if (!p && opt.from && cal) p = opt.from[n];   // a calendar picture that is new here, but was a row in the day's sheet
      if (!p) { fresh.push({ el: el, r: r }); return; }
      used[n] = true;
      // In place, where it was on screen; coming back to a day after a drill-down, where it was in the day
      var ox = p.abs ? p.abs.left : opt.rel ? base.left + p.x : p.ax, oy = p.abs ? p.abs.top : opt.rel ? base.top + p.y : p.ay;
      var dx = ox - r.left, dy = oy - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      if (!inView(r) && !inView({ top: oy, bottom: oy + p.h })) return;
      var m = { el: el, p: p, dx: dx, dy: dy, r: r, d: Math.hypot(dx, dy) };
      m.lead = cal || p.cls !== el.className.split(' ')[0] || !!p.abs;   // it changed what it is (an idea became a planned thing)
      moving.push(m);
    });
    // Only the outermost of what moves animates: a row inside a day that moves goes with its day
    var mv = moving.filter(function (m) { return !moving.some(function (o) { return o !== m && o.el.contains(m.el); }); });
    mv.forEach(function (m) { if (m.lead && (!lead || m.d > lead.d)) lead = m; });
    var lt = lead ? Math.round(Math.min(560, Math.max(360, 300 + lead.d * .35))) : 0;
    mv.forEach(function (m) {
      var isLead = m.lead, dur = isLead ? lt : 320, delay = wait + (isLead || !lead ? 0 : FOLLOW);
      var pic = isLead && !cal ? m.el.querySelector('[data-img]') : null, pr = pic && shown(pic);   // measured before it moves
      // An idea that becomes a planned thing (or back) changes how it looks on the way: the old look travels with it and
      // gives way to the new one by half way, so it reads as one card changing, not two
      var turns = isLead && !cal && !m.p.abs && m.p.cls !== m.el.className.split(' ')[0];
      var from = { transform: 'translate(' + m.dx + 'px,' + m.dy + 'px)' };
      var a = m.el.animate(turns ? [Object.assign({ opacity: 0 }, from), { opacity: 1, offset: .5 }, { transform: 'none', opacity: 1 }] : [from, { transform: 'none' }],
        { duration: dur, delay: delay, easing: TRAVEL, fill: 'backwards' });
      if (turns) ghost(m.p, sc.el, base, opt, delay, false, { dx: -m.dx, dy: -m.dy, dur: dur });
      if (!isLead) return;
      // The lead is singled out: above its neighbours while it travels, its picture lifting and settling at its new size
      m.el.classList.add('tp-mo-lead'); a.onfinish = a.oncancel = function () { m.el.classList.remove('tp-mo-lead'); };
      if (pic && pr && m.p.pic) {
        var now = rel(pr, m.r), s = m.p.pic.w / (pr.width || 1), ix = m.p.pic.x - now.x, iy = m.p.pic.y - now.y;
        pic.animate([{ transform: 'translate(' + ix + 'px,' + iy + 'px) scale(' + s + ')', boxShadow: '0 0 0 rgba(0,0,0,0)' },
          { transform: 'translate(' + ix * .5 + 'px,' + iy * .5 + 'px) scale(' + (s + 1) * .55 + ')', boxShadow: '0 10px 24px rgba(0,0,0,.22)', offset: .5 },
          { transform: 'none', boxShadow: '0 0 0 rgba(0,0,0,0)' }], { duration: dur, delay: delay, easing: TRAVEL, fill: 'backwards' }).onfinish = null;
        pic.style.transformOrigin = '0 0';
      } else if (cal) {
        m.el.dataset.fl = '1';   // the calendar's own pop-in (is-new) is for things that are new, not for this
        m.el.animate([{ scale: '1' }, { scale: '1.6', offset: .45 }, { scale: '1' }], { duration: dur, delay: delay, easing: TRAVEL, fill: 'backwards' });
      }
    });
    // What has gone folds away where it was (or leaves the way it went), and what was under it closes up
    var gone = cal ? [] : old.list.filter(function (p) {
      return !used[p.n] && !old.list.some(function (o) { return o !== p && !used[o.n] && o.el.contains(p.el); });   // its container goes with it
    });
    // One or two go on their own; more than that (a list that is replaced) clear together and quickly, so nothing new is
    // drawn over them
    var many = gone.length > 2;
    gone.forEach(function (p) { ghost(p, sc.el, base, opt, wait, many); });
    // What is new fades in once the lead is under way (or one after another, as Show more's ideas do)
    // A new container that holds something travelling (the day an idea lands in) never fades itself: its other contents do
    var movers = mv.map(function (m) { return m.el; });
    function holds(el) { return movers.some(function (x) { return el === x || el.contains(x); }); }
    var outer = [];
    if (!cal) fresh.filter(function (f) { return !fresh.some(function (o) { return o !== f && o.el.contains(f.el); }); }).forEach(function split(f) {
      if (!holds(f.el)) { if (inView(f.r)) outer.push(f); return; }
      Array.prototype.forEach.call(f.el.children, function (c) { if (c !== f.el && !movers.some(function (x) { return x === c; })) { var r = shown(c); if (r) split({ el: c, r: r }); } });
    });
    outer.forEach(function (f, k) {
      var delay = wait + (lead ? Math.max(many ? 160 : 0, Math.round(lt * .45)) : (many ? 160 : FOLLOW) + Math.min(k, 6) * 35);
      f.el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: delay, easing: ARRIVE, fill: 'backwards' });
    });
  }
  function ghost(p, root, base, opt, wait, many, go) {
    if (!p.el.parentElement) return;
    var dir = opt.dir, gx = opt.rel ? p.x : p.ax - base.left, gy = opt.rel ? p.y : p.ay - base.top;
    var r = { top: base.top + gy, bottom: base.top + gy + p.h }; if (!inView(r)) return;
    var box = p.el.parentElement.cloneNode(false); box.removeAttribute('id'); box.removeAttribute('aria-labelledby');
    box.className += ' tp-mo-ghost'; box.setAttribute('aria-hidden', 'true'); box.inert = true;
    box.style.left = gx + 'px'; box.style.top = gy + 'px'; box.style.width = p.w + 'px';
    // A still, not a copy: no ids or data- names, so nothing the page looks up (a button, a day) ever finds it
    var c = p.el.cloneNode(true);
    [c].concat(Array.prototype.slice.call(c.querySelectorAll('*'))).forEach(function (x) {
      Array.prototype.slice.call(x.attributes).forEach(function (a) { if (a.name === 'id' || a.name === 'for' || a.name === 'aria-labelledby' || (a.name.indexOf('data-') === 0 && a.name !== 'data-img')) x.removeAttribute(a.name); });
      if (/^(BUTTON|A|INPUT)$/.test(x.tagName)) x.tabIndex = -1;
    });
    Array.prototype.slice.call(box.attributes).forEach(function (a) { if (a.name.indexOf('data-') === 0) box.removeAttribute(a.name); });
    box.appendChild(c); root.appendChild(box);
    var far = dir ? (dir > 0 ? 60 : -60) : 0, a;
    if (go) {   // the old look of something that travels: it goes along with it and gives way by half way
      box.style.zIndex = 3;
      a = box.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, offset: .5 }, { transform: 'translate(' + go.dx + 'px,' + go.dy + 'px)', opacity: 0 }], { duration: go.dur, delay: wait, easing: TRAVEL, fill: 'both' });
      a.onfinish = a.oncancel = function () { box.remove(); };
      return;
    }
    a = box.animate(far ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + far + '%)' }]
      : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: many ? 'none' : 'scale(.96)' }], { duration: far ? 340 : many ? 150 : 220, delay: wait, easing: LEAVE, fill: 'both' });
    a.onfinish = a.oncancel = function () { box.remove(); };
  }

  /* ---------- When ---------- */
  // A change made where it can be seen: measured as the press arrives, played once the page has redrawn (before it paints)
  window.addEventListener('click', function (e) {
    if (reduce.matches) return;
    var b = e.target.closest && e.target.closest(CHANGES); if (!b || !phone.contains(b)) return;
    var before = snapshot(), from = picsOf(before);
    requestAnimationFrame(function () { run(before, from, {}); });
  }, true);
  function run(before, from, opt) {
    before.forEach(function (old) {
      var el = find(old.k); if (!el || !shown(el)) return;
      if (old.covered || covered(el)) { if (old.k === 'pc' && !calWait) calWait = old; return; }
      play(old, { k: old.k, el: el }, Object.assign({ from: old.k === 'pc' ? from : null }, opt));
    });
  }
  // Where each picture was on screen, so a calendar picture can come from the row it stands for (the desktop sidebar)
  function picsOf(snap) {
    var out = {};
    snap.forEach(function (s) {
      if (s.k === 'pc') return; var el = find(s.k); if (!el) return; var base = el.getBoundingClientRect();
      s.list.forEach(function (p) { if (p.n.indexOf('pic:') === 0 && p.pic && !out[p.n]) out[p.n] = { n: p.n, h: p.pic.h, w: p.pic.w, abs: { left: base.left + p.x + p.pic.x, top: base.top + p.y + p.pic.y }, x: 0, y: 0 }; });
    });
    return out;
  }

  // The calendar under the day's sheet (a phone): measured before anything planned in the sheet changes it
  var calWait = null;
  window.addEventListener('click', function (e) {
    if (reduce.matches || calWait) return;
    var b = e.target.closest && e.target.closest(CHANGES + ',[data-mv-ok],.tp-pm-going,.tp-pm-instead'); if (!b) return;
    var pc = document.getElementById('pc'); if (!pc || !shown(pc) || !covered(pc)) return;
    calWait = snapScope({ k: 'pc', el: pc });
  }, true);
  window.addEventListener('tp:stackclose', function () {
    var old = calWait; calWait = null; if (!old || reduce.matches) return;
    var pc = document.getElementById('pc'); if (!pc || !shown(pc) || covered(pc)) return;
    play(old, { k: 'pc', el: pc }, { delay: 200 });   // once the sheet has gone down
  }, true);

  // A drill-down from the day's sheet (Move, a planned thing's details, a match): the day is measured as it is left, and
  // when the sheet comes back to it whatever changed travels once the day has slid back in
  var away = null, moveDir = 0;
  window.addEventListener('click', function (e) {
    if (reduce.matches) return;
    var t = e.target.closest && e.target.closest('[data-open], [data-mv-ok]'); if (!t) return;
    if (t.matches('[data-mv-ok]')) {
      var now = document.querySelector('.tp-pm-move .v1-pc-d.is-now'), to = document.querySelector('.tp-pm-move [data-mv-day].is-sel');
      moveDir = now && to ? Math.sign(+to.dataset.mvDay - +now.dataset.mvDay) : 0;
      return;
    }
    var pd = t.closest('.pd'); if (!pd) return;
    away = snapScope({ k: 'pd:' + pd.dataset.pd, el: pd }); moveDir = 0;
  }, true);
  new MutationObserver(function () {
    if (!away) return;
    var el = find(away.k); if (!el || !el.isConnected || !shown(el)) return;
    var old = away; away = null;
    // The day slides back in (the sheet's drill back): hold what changed until it has arrived
    var left = 0;
    for (var n = el; n && n !== document.body; n = n.parentElement) n.getAnimations().forEach(function (a) {
      var t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) left = Math.max(left, t.endTime - (t.localTime || 0));
    });
    var dir = moveDir; moveDir = 0;
    play(old, { k: old.k, el: el }, { delay: Math.min(320, Math.round(left)), dir: dir, rel: true });
  }).observe(phone, { childList: true, subtree: true });
  // Moving between days, or closing the sheet, leaves nothing to come back to
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-pd-go]')) away = null; }, true);
  window.addEventListener('tp:stackclose', function () { away = null; });
})();
