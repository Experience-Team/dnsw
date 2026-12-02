/* COPY of masters/sheet-frame/sheet-frame.js for Experimental (ex-), made 2026-12-02 by npm run component:copy. Don't edit: change the master and copy again. master:1694d2d6b2b1 copy:ec1e2e2ec32d */
/* The sheet frame (master, 2 Dec 2026; from Phase 2's planner, where it was the same in Experimental). One sheet element
   for every sheet in the planner: the panel, its scrim, the bar (cross, back arrow, kind line), the grabber, the Save bar,
   drilling down and back, the stacked form over the plan, and closing with focus back to what opened it. What goes inside
   (a match, a host city, your days and the rest) is each prototype's own: the page draws a level's content and hands it
   here through o.render.

   window.exSheetFrame(o) makes it and returns F. o:
     tp          the picker (tp.say, tp.stackRegister, tp.stackOpen, tp.stackClose)
     phone       the element the sheet and its scrim go in
     reduce      a matchMedia for reduced motion
     bar         the bar's markup (the idea-sheet component's bar)
     render(id, opener, stacked, swap)  draws a level (the page's openPm); false when there is nothing to show
     refresh()   after anything opens or closes (the page's notes)
     noSave(root) true for a sheet whose one change is said on its own button, so no Save bar
     behind()    the elements that wait (inert) while a sheet is open over the page
     layer       the full-screen layer a sheet steps back (a selector)
     stackClosing() before a stacked sheet closes: may return a function to run once it has
     refocus(el, openerEl, back)  the element focus goes back to on closing, where the page knows better
   F: el, body, kind, scrim, save, back; open ({ id, opener }), openerEl, stacked, history, saidText, root;
   said(t), saveOff(), push(id, link), pop(), close(), clearHistory(), backSync(), layerBack(on), wide(),
   showStacked(opener, tall), show(asSheet, tall), took(e).

   Drilling down (17 Nov, CLAUDE.md check 10): a link inside a sheet to more detail never opens a second sheet; the
   sheet drills down. The new level pushes in from the right over the old one, which eases a little to the left; a back
   arrow appears top left (only below the first level). The back arrow, Escape and dragging the grabber go back one
   level: the level slides out to the right and the one before comes back as it is now, at the scroll it had, with focus
   on the link that opened the level just closed. The cross and the dark area close the whole sheet, and focus goes back
   to what opened it. Stacking is only for a sheet over a full-screen layer (the plan, a full-screen map). A level is
   drawn again from its id on the way back. Reduced motion: the levels swap in place.
   Styles: sheet-frame.css. */
(function () {
  'use strict';
  window.exSheetFrame = function (o) {
    var tp = o.tp, phone = o.phone, reduce = o.reduce;
    var F = { open: null, openerEl: null, stacked: false, history: [], saidText: '', root: '' };
    var behind = [], unstackT = 0, layer = null, took = null;
    var pm = document.createElement('div');
    pm.className = 'cn-pp tp-pm'; pm.id = 'tp-pm'; pm.hidden = true;
    pm.setAttribute('role', 'dialog'); pm.setAttribute('aria-modal', 'true'); pm.setAttribute('aria-labelledby', 'tp-pm-title');
    pm.innerHTML = o.bar + '<div class="cn-pp-body" id="tp-pm-body" tabindex="-1"></div>';
    /* Save (20 Nov; CLAUDE.md check 10, Changes say they're kept): every change in a sheet is applied at once, but on a
       phone the line saying so sits below the fold, and the cross reads as cancel. Once something changes, a bar pins to
       the sheet's foot with what changed and Save, which does exactly what the cross does: closes the sheet. It stays
       while drilling down, and goes when the sheet next opens. Not a sheet that holds its changes until its own button
       (the days sheet's Use these dates), nor one whose one change its button says (o.noSave) */
    var save = document.createElement('div');
    save.className = 'tp-pm-save'; save.hidden = true;
    save.innerHTML = '<p class="tp-pm-save-said" aria-hidden="true"></p><button type="button" class="tp-pill tp-pill--dark" data-pm-save>Save</button>';
    pm.appendChild(save);
    phone.appendChild(pm);
    // A sheet comes up from the bottom over a scrim; the dark area closes the whole sheet, every level
    var scrim = document.createElement('div');
    scrim.className = 'tp-pm-scrim'; scrim.hidden = true;
    phone.insertBefore(scrim, pm);
    scrim.addEventListener('click', function () { clearHistory(); close(); });
    var body = pm.querySelector('#tp-pm-body'), kind = pm.querySelector('#tp-pm-kind'), back = pm.querySelector('[data-pm-back]');
    // The grabber: tap or drag it (over the page here; over the plan the stack's own drag does it)
    var grab = document.createElement('span'); grab.className = 'cn-grabber tp-pm-grab'; grab.setAttribute('aria-hidden', 'true');
    pm.insertBefore(grab, pm.firstChild);
    pm.tabIndex = -1;
    if (typeof tp.stackRegister === 'function') tp.stackRegister(pm);
    F.el = pm; F.body = body; F.kind = kind; F.scrim = scrim; F.save = save; F.back = back;

    function said(t) {
      F.saidText = t;
      if (!F.open || !t || (o.noSave && o.noSave(F.root))) return;
      save.querySelector('p').textContent = t;
      if (save.hidden) {
        save.hidden = false; pm.classList.add('has-save');
        if (!reduce.matches && save.animate) save.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, 0, 0, 1)' });
      }
    }
    function saveOff() { save.hidden = true; pm.classList.remove('has-save'); }

    pm.addEventListener('tp:stackclose', function () {
      var after = o.stackClosing ? o.stackClosing() : null;
      clearHistory();
      if (!F.stacked) return;
      F.stacked = false; F.open = null;
      if (after) after();
      clearTimeout(unstackT);
      unstackT = setTimeout(function () { if (!F.stacked) { pm.hidden = true; pm.classList.remove('tp-stack', 'is-stacked'); } refresh(); }, reduce.matches ? 0 : 340);
    });
    function refresh() { if (o.refresh) o.refresh(); }

    function backSync() {
      var prev = F.history[F.history.length - 1];
      back.hidden = !prev;
      back.setAttribute('aria-label', prev ? 'Back to ' + prev.title : 'Back');
    }
    function clearHistory() {
      // Closing the whole sheet: focus goes back to what opened it, not to a link inside one of its levels
      if (F.history.length && F.open) { F.open.opener = F.history[0].opener; F.openerEl = F.history[0].openerEl; }
      F.history = []; backSync();
    }
    function title() { var t = pm.querySelector('#tp-pm-title'); return (t ? t.textContent : kind.textContent).trim(); }
    // The link's own attribute, to find it again once its level is drawn afresh
    function sel(el) {
      for (var i = 0; el && i < el.attributes.length; i++) { var a = el.attributes[i]; if (/^data-/.test(a.name)) return '[' + a.name + '="' + CSS.escape(a.value) + '"]'; }
      return null;
    }
    // The level being left, as a still picture over the body while the new one slides in
    function snapshot() {
      if (reduce.matches || !pm.animate) return null;
      var snap = body.cloneNode(true);
      snap.removeAttribute('id'); Array.prototype.forEach.call(snap.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
      snap.classList.add('tp-pm-snap'); snap.setAttribute('aria-hidden', 'true'); snap.inert = true;
      snap.style.top = body.offsetTop + 'px'; snap.style.height = body.offsetHeight + 'px';
      pm.appendChild(snap); snap.scrollTop = body.scrollTop;
      return snap;
    }
    // An even glide the eye can follow across (no front-loaded curve)
    function move(snap, dir) {
      if (!snap) return;
      var a = { duration: 320, easing: 'cubic-bezier(.3, .2, .25, 1)' };
      snap.style.zIndex = dir > 0 ? 0 : 2; // forward: the new level comes over the old; back: the old one leaves over it
      snap.animate([{ transform: 'none' }, { transform: 'translateX(' + (dir > 0 ? -30 : 100) + '%)' }], a).onfinish = function () { snap.remove(); };
      body.animate([{ transform: 'translateX(' + (dir > 0 ? 100 : -30) + '%)' }, { transform: 'none' }], a);
    }
    function push(id, link) {
      if (!F.open) return;
      var prev = { id: F.open.id, opener: F.open.opener, openerEl: F.openerEl, scroll: body.scrollTop, sel: sel(link), title: title() };
      // The sheet holds the height it opened at for every level: only the content moves, never its edge (a taller level
      // scrolls inside it). Over the plan its top is pinned already. Released when it closes.
      if (!F.stacked && !pm.style.height) pm.style.height = pm.offsetHeight + 'px';
      var snap = snapshot(); // before anything lent to the sheet goes home, so the picture shows it
      if (o.render(id, link, false, true) === false) { if (snap) snap.remove(); if (o.redrawOnFail && o.redrawOnFail(prev.id)) o.render(prev.id, null, false, true); return; }
      F.history.push(prev); backSync();
      F.openerEl = link;
      body.scrollTop = 0;
      move(snap, 1);
      back.focus({ preventScroll: true });
      tp.say(title() + ', details opened.');
      refresh();
    }
    function pop() {
      var prev = F.history.pop(); if (!prev) return;
      // A drag let go part way down: the sheet springs back up while the level slides away
      var from = pm.style.transform; pm.style.transform = '';
      if (from && !reduce.matches && pm.animate) pm.animate([{ transform: from }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      var snap = snapshot();
      o.render(prev.id, null, false, true);
      F.open.opener = prev.opener; F.openerEl = prev.openerEl;
      backSync();
      body.scrollTop = prev.scroll;
      move(snap, -1);
      var l = prev.sel && body.querySelector(prev.sel);
      (l || (F.history.length ? back : pm.querySelector('[data-pm-close]'))).focus({ preventScroll: true });
      tp.say('Back to ' + prev.title + '.');
      refresh();
    }
    back.addEventListener('click', function () { pop(); });
    /* Dragging the grabber of a sheet over the page: past a third of its height, or a flick, goes back one level, or
       closes it at the first; earlier it springs back. (Over the plan the stack's own drag does the same.) */
    (function () {
      var y0 = null, dy = 0, t0 = 0;
      grab.addEventListener('pointerdown', function (e) { if (F.stacked || !F.open) return; y0 = e.clientY; dy = 0; t0 = e.timeStamp; grab.setPointerCapture(e.pointerId); pm.classList.add('is-dragging'); });
      grab.addEventListener('pointermove', function (e) { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); pm.style.transform = 'translateY(' + dy + 'px)'; });
      function letGo(e) {
        if (y0 == null) return;
        var v = dy / Math.max(1, e.timeStamp - t0); y0 = null;
        pm.classList.remove('is-dragging');
        // A tap on the grabber (no drag) does the same as a full drag
        if (dy < 6 || dy > pm.offsetHeight / 3 || (v > .6 && dy > 24)) { if (F.history.length) pop(); else close(); return; }
        var from = pm.style.transform; pm.style.transform = '';
        if (from && !reduce.matches && pm.animate) pm.animate([{ transform: from }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      }
      grab.addEventListener('pointerup', letGo); grab.addEventListener('pointercancel', letGo);
    })();
    /* Over a full-screen layer (a map in full screen), a sheet stacks: the layer steps back behind it, as the plan does
       under its stacked sheets, and comes forward again when the sheet closes */
    function layerBack(on) {
      if (on) { layer = o.layer ? phone.querySelector(o.layer) : null; if (layer) layer.classList.add('tp-layer-back'); }
      else if (layer) { layer.classList.remove('tp-layer-back'); layer = null; }
    }
    // Dragging the grabber down over the plan goes back one level when there is one
    pm.addEventListener('tp:stackdismiss', function (e) { if (F.history.length) { e.preventDefault(); pop(); } });

    // Over the open plan: the stacked-sheet pattern does the motion, scrim, Tab, Escape, drag and focus return
    function showStacked(opener, tall) {
      clearTimeout(unstackT);
      F.stacked = true;
      pm.classList.remove('is-sheet', 'is-open', 'is-closing');
      pm.classList.add('tp-stack', 'is-stacked');
      pm.classList.toggle('is-match', !!tall);
      pm.hidden = false;
      void pm.offsetWidth;
      tp.stackOpen(pm, opener);
      pm.querySelector('[data-pm-close]').focus({ preventScroll: true });
    }
    // Over the page: a sheet from the bottom (asSheet), or a full page; on desktop a modal in the middle of the window
    function show(asSheet, tall) {
      pm.classList.remove('tp-stack', 'is-stacked');
      // A stacked sheet that closed earlier leaves the element inert and offset; on its own over the page it must take taps
      pm.inert = false; pm.style.transform = ''; pm.style.height = ''; pm.style.removeProperty('--stack-top');
      pm.classList.toggle('is-match', !!tall);
      pm.classList.toggle('is-sheet', !!asSheet);
      scrim.hidden = !asSheet && !wide(); // a full page is a modal over the dimmed page on desktop too
      // Everything behind waits; remember what was already inert so closing puts it back as it was
      layerBack(true);
      behind = (o.behind ? o.behind() : []).filter(Boolean).map(function (el) { var was = el.inert; el.inert = true; return [el, was]; });
      pm.hidden = false;
      pm.classList.remove('is-open', 'is-closing'); void pm.offsetWidth; pm.classList.add('is-open');
      pm.querySelector('[data-pm-close]').focus({ preventScroll: true });
    }
    // Desktop website (the page on its own, 1024px and wider): sheets are modals centred in the window
    function wide() { return matchMedia('(min-width: 1024px)').matches && document.documentElement.classList.contains('pv-device'); }
    function close() {
      if (!F.open) return;
      if (F.history.length) { pop(); return; } // a sheet opened from inside a sheet closes back to the one under it
      if (F.stacked) { tp.stackClose(); return; } // the stack closes it, and puts focus back on the marker
      var was = F.open.opener; F.open = null;
      behind.forEach(function (pair) { pair[0].inert = pair[1]; });
      layerBack(false);
      var sheet = pm.classList.contains('is-sheet');
      function done() { pm.hidden = true; scrim.hidden = true; pm.style.height = ''; pm.classList.remove('is-open', 'is-closing'); refresh(); }
      if (reduce.matches || !pm.animate) done();
      else if (sheet && !wide()) {
        // The sheet slides back down the way it came; the scrim fades with it
        pm.classList.add('is-closing');
        scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in' });
        var from = pm.style.transform || 'none'; pm.style.transform = ''; // a drag let go part way down: on from there
        pm.animate([{ transform: from }, { transform: 'translateY(100%)' }], { duration: 240, easing: 'cubic-bezier(.4, 0, 1, 1)' }).onfinish = done;
      }
      else { pm.classList.add('is-closing'); if (wide() && !scrim.hidden) scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-in' }); pm.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }], { duration: 180, easing: 'cubic-bezier(.4, 0, 1, 1)' }).onfinish = done; }
      // The control that was tapped, if it is still there (the same id can appear twice: a map card and its row on the page)
      var el = F.openerEl && document.contains(F.openerEl) && !F.openerEl.closest('[inert]') ? F.openerEl : was && phone.querySelector('[data-open="' + CSS.escape(was) + '"]');
      if (o.refocus) el = o.refocus(el, F.openerEl, was);
      if (el) el.focus({ preventScroll: true });
    }

    pm.addEventListener('click', function (e) {
      // A link inside the sheet to something with details of its own (a venue, a place, a match): the sheet drills down
      var ol = e.target.closest('[data-open]');
      if (ol && body.contains(ol)) { took = e; e.preventDefault(); push(ol.dataset.open, ol); return; }
      if (e.target.closest('[data-pm-close]') || e.target.closest('[data-pm-save]')) { took = e; clearHistory(); close(); } // the cross, or Save, closes the whole sheet
    });
    pm.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(pm.querySelectorAll('button, [href], input'), function (n) { return n.offsetParent !== null; });
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });

    F.said = said; F.saveOff = saveOff; F.push = push; F.pop = pop; F.close = close; F.clearHistory = clearHistory;
    F.backSync = backSync; F.layerBack = layerBack; F.wide = wide; F.showStacked = showStacked; F.show = show;
    // The page's own click handling on the sheet skips a click the frame has already acted on
    F.took = function (e) { return took === e; };
    return F;
  };
})();
