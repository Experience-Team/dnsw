/* Phase 1: the browser's Back closes what is open over the page (handoff step 5, 9 Dec 2026).
   On a phone, Back (the button or the swipe) is how people close things. Without this, Back with a sheet open left the
   page altogether. Now, while any sheet or layer is open over the page (an element with role="dialog" that is showing),
   or the map is full screen (#v2-wm-map.is-full, which isn't a dialog), the page keeps one entry of its own in the
   browser's history:
   - Back takes that entry, and the open sheet gets an Escape, so Back does exactly what Escape does there: it goes back
     one step (a drill-down level first, then the sheet), as CLAUDE.md check 10 sets out for Escape. If something is
     still open after that, the entry goes back on, so the next Back steps again.
   - When the last sheet closes another way (its cross, Save, a tap outside), the entry is taken off again quietly, so
     Back after that goes where it would have gone before the sheet opened.
   - These pops are the page's own: they are stopped here before the other Back handlers see them (the article reader in
     v2-home.js and Drop goal in v2-view.js), which keep their own history entries and work as before. Drop goal's layer
     (#v2-play) is left to v2-view.js for that reason; a sheet opened over it is handled here.
   The address never changes, so a refresh or a copied link is unaffected. Loaded in the head, before the scripts whose
   popstate handlers it must run ahead of.
   Real code: the router or the dialog component owns this; the rule to keep is "Back does what Escape does". */
(function () {
  'use strict';
  var MARK = 'v2sheet', SKIP = '#v2-play';
  var OVER = '[role="dialog"], [role="alertdialog"], #v2-wm-map.is-full';   // what counts as open over the page
  var pushed = false;     // our entry is on top of the history
  var swallow = 0;        // pops we caused ourselves (taking our entry off), not to be handled
  var raf = 0;

  function showing(el) {
    if (el.hidden || el.inert || el.closest('[hidden]') || !el.getClientRects().length) return false;
    var cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return false;
    var r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }
  function open() {
    return [].filter.call(document.querySelectorAll(OVER), function (el) {
      return !el.matches(SKIP) && showing(el);
    });
  }
  // The sheet Back acts on: the one holding focus, else the last one open (a stacked sheet comes after its layer)
  function top(list) {
    var a = document.activeElement;
    for (var i = list.length - 1; i >= 0; i--) if (a && list[i].contains(a)) return { el: list[i], at: a };
    return { el: list[list.length - 1], at: list[list.length - 1] };
  }
  function push() {
    if (pushed) return;
    try { history.pushState({ v2sheet: true, under: history.state }, ''); pushed = true; } catch (e) {}
  }
  function sync() {
    raf = 0;
    var any = open().length > 0;
    if (any && !pushed) push();
    else if (!any && pushed && history.state && history.state[MARK]) { pushed = false; swallow++; history.back(); }
    else if (!any && pushed) pushed = false;   // someone else moved the history under us; nothing of ours to take off
  }
  function later() { if (!raf) raf = requestAnimationFrame(sync); }

  window.addEventListener('popstate', function (e) {
    if (swallow) { swallow--; e.stopImmediatePropagation(); later(); return; }
    if (!pushed) return;
    // Back while a sheet was open: our entry has gone. Do what Escape does in the sheet on top, and keep the others out
    pushed = false;
    var list = open();
    if (!list.length) return;   // it closed in the meantime: let the page's own handlers have this Back
    e.stopImmediatePropagation();
    var t = top(list);
    t.at.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
    setTimeout(later, 0);   // still something open (a drill level, a stacked sheet): put the entry back on
  });

  function start() {
    // Straight away, not on the next frame: Back pressed the moment a sheet shows must already find the entry
    new MutationObserver(function () { if (raf) { cancelAnimationFrame(raf); } sync(); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'inert', 'aria-hidden'] });
    later();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
