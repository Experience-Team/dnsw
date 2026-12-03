/* COPY of masters/section-links/section-links.js for Phase 1 (v2-), made 2026-12-03 by npm run component:copy. Don't edit: change the master and copy again. master:20db42c8f5c6 copy:db62619b9194 */
/* Section links (3 Dec 2026, asked for; first in Phase 1): a row of links to the page's sections, pinned to the top of the
   screen once the person scrolls into the page.
   - The page marks each section to link with data-v2-sl="Label" (in page order). A hidden section's link is left out.
   - Not there at the top of the page. Once the first linked section reaches the top half of the screen, the bar comes down
     from the top in step with the scroll (it moves by as much as the page does, CLAUDE.md check 1), and goes back up the
     same way above that point. If scrolling stops part way it settles fully shown or fully hidden.
   - The row scrolls sideways (it runs to the screen's edges; the first link lines up with the page's margin). As the page
     scrolls, the link of the section being read is marked, the dark pill glides to it and the row scrolls to keep it in
     the middle.
   - A link glides the page to its section, under the bar, and focuses the section's heading (the label says where it goes:
     check 8). While it glides, the pill stays on the link tapped rather than passing over every section on the way.
   - window.v2SectionLinks: inset() is the room to leave at the top of the screen when the page goes to a section (the
     bar's height), refresh() re-reads the sections (after one is shown or hidden).
   Draws into #tp-phone, over its scroller (.cn-body). Styles: section-links.css. */
(function () {
  var phone = document.getElementById('tp-phone'), body = phone && phone.querySelector('.cn-body');
  if (!phone || !body) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var nav = document.createElement('nav'), row = document.createElement('div'), pill = document.createElement('span');
  nav.className = 'v2-sl'; nav.id = 'v2-sl'; nav.setAttribute('aria-label', 'Sections on this page');
  row.className = 'v2-sl-row'; pill.className = 'v2-sl-pill'; pill.setAttribute('aria-hidden', 'true');
  nav.appendChild(row); phone.appendChild(nav);
  var items = [], active = null, lockTo = null, lockT = 0, H = 0, shown = 0, bias = 0, startY = 0, raf = 0, settleT = 0, lastW = 0;

  function build() {
    row.innerHTML = ''; row.appendChild(pill); items = [];
    [].slice.call(document.querySelectorAll('[data-v2-sl]')).forEach(function (sec) {
      if (!sec.id) return;
      var a = document.createElement('a');
      a.className = 'v2-sl-a'; a.href = '#' + sec.id; a.textContent = sec.getAttribute('data-v2-sl');
      row.appendChild(a); items.push({ sec: sec, a: a });
    });
    active = null; fit(); update(true);
  }
  function live() { return items.filter(function (it) { var hid = it.sec.hidden || !it.sec.offsetParent; it.a.hidden = hid; return !hid; }); }
  function topOf(el) { return el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop; }

  // The row's side margins line up with the page's own (the first linked section's heading), and the bar stops short of the
  // scroller's scrollbar. Measured only when the width changes (CLAUDE.md build notes)
  function fit() {
    var w = body.clientWidth; if (!w || w === lastW) return; lastW = w;
    nav.style.width = w + 'px';
    var first = items[0], h = first && (first.sec.querySelector('h2, h3') || first.sec);
    var pad = h ? Math.round(h.getBoundingClientRect().left - body.getBoundingClientRect().left) : 24;
    nav.style.setProperty('--v2-sl-pad', Math.max(16, pad) + 'px');
  }

  // How much of the bar shows: in step with the scroll from startY, plus any settling (bias) once a scroll stopped part way
  function place() {
    H = nav.offsetHeight;
    var on = live(), y = body.scrollTop;
    startY = on.length ? topOf(on[0].sec) - body.clientHeight / 2 : Infinity;
    var mapped = y - startY;
    if (mapped <= 0 || mapped >= H) bias = 0;
    shown = Math.max(0, Math.min(H, mapped + bias));
    nav.style.transform = 'translateY(' + (shown - H) + 'px)';
    nav.classList.toggle('is-off', shown <= 0);   // hidden, so out of reach of taps and the keyboard. Not inert: a layer over the page (Sydney on social's viewer) sets that
  }

  // The section being read: the last one whose top has passed a line a third of the way down the screen, under the bar
  function current() {
    var on = live(); if (!on.length) return null;
    if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2) return on[on.length - 1];
    var line = body.getBoundingClientRect().top + H + (body.clientHeight - H) / 3, pick = null;
    on.forEach(function (it) { if (it.sec.getBoundingClientRect().top <= line) pick = it; });
    return pick;
  }
  function mark(it, instant) {
    if (it === active) return;
    active = it;
    items.forEach(function (x) { if (x === it) x.a.setAttribute('aria-current', 'location'); else x.a.removeAttribute('aria-current'); x.a.classList.toggle('is-on', x === it); });
    if (!it) { pill.style.opacity = '0'; return; }
    pill.classList.toggle('is-instant', !!instant || pill.style.opacity !== '1');
    pill.style.width = it.a.offsetWidth + 'px'; pill.style.transform = 'translateX(' + it.a.offsetLeft + 'px)'; pill.style.opacity = '1';
    // keep the marked link in the middle of the row
    var left = it.a.offsetLeft - (row.clientWidth - it.a.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: instant || reduce.matches ? 'auto' : 'smooth' });
  }
  function update(instant) {
    raf = 0; place();
    mark(lockTo || current(), instant || shown <= 0);
  }
  body.addEventListener('scroll', function () {
    if (!raf) raf = requestAnimationFrame(function () { update(false); });
    clearTimeout(settleT); settleT = setTimeout(settle, 140);
  }, { passive: true });
  // Scrolling stopped with the bar part way: it settles fully shown or hidden, whichever is nearer
  function settle() {
    if (lockTo && Date.now() > lockT) lockTo = null;
    if (shown > 0 && shown < H) {
      var mapped = body.scrollTop - startY, to = shown >= H / 2 ? H : 0;
      bias = to - mapped; nav.classList.add('is-settling'); place();
      setTimeout(function () { nav.classList.remove('is-settling'); }, 220);
    }
    if (!lockTo) mark(current(), false);
  }

  // A link: the page glides to its section, under the bar, and its heading takes focus
  row.addEventListener('click', function (e) {
    var a = e.target.closest('.v2-sl-a'); if (!a) return;
    var it = items.filter(function (x) { return x.a === a; })[0]; if (!it) return;
    e.preventDefault();
    lockTo = it; lockT = Date.now() + 1200; mark(it, false);
    body.scrollTo({ top: topOf(it.sec) - api.inset(), behavior: reduce.matches ? 'auto' : 'smooth' });
    var h = it.sec.querySelector('h2, h3');
    if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });
  body.addEventListener('scrollend', function () { if (lockTo) { lockTo = null; mark(current(), false); } });

  window.addEventListener('resize', function () { lastW = 0; fit(); if (active) { var a = active; active = null; mark(a, true); } update(true); });
  var api = window.v2SectionLinks = {
    inset: function () { return (nav.offsetHeight || 52) + 24; },
    refresh: build
  };
  if (document.readyState === 'complete') build(); else window.addEventListener('load', build);
  build();
})();
