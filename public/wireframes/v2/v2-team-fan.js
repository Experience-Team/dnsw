/* COPY of masters/team-fan/team-fan.js for Phase 1 (v2-), made 2026-12-16 by npm run component:copy. Don't edit: change the master and copy again. master:4a2161b5c1b8 copy:4a2161b5c1b8 */
/* Team fan (16 Dec 2026, Mopo asked; Figma LwBKfIftpu8erI6WGOi4W1 651:2432): Pick a team as a fan of the 24 team cards (each
   team's pattern with its code on a Purple badge), the team's name very big and faint behind them, and a quiet search.
   - Desktop: the cards fan out in an arc. Pointing at a card lifts it and writes its name behind the fan. A picked card stands
     raised with a tick. With one team picked its name stays behind the fan; with two or more the name goes (Mopo), and comes
     back only while pointing at a card.
   - Phone (ours: Figma has desktop only): the cards in a row that scrolls sideways to the screen's edge; a tap picks.
   - Search: typing fades every card that doesn't match and writes the first match behind the fan; Enter picks it (and clears the search), Escape clears.
   The page keeps its own picking: each card is a button with the page's attribute (o.attr) set to the team's name, so the page's
   click handler does the rest, and anything else the page wants under the fan (its Done row) comes in as o.foot.
   window.TeamFan.html(o) gives the markup: o.teams (names, in fan order), o.picked (names), o.attr, o.foot.
   window.TeamFan.wire(el) once on the element the page draws into; TeamFan.after(el) each time it is drawn again. */
(function () {
  var CODE = { 'Argentina': 'ARG', 'France': 'FRA', 'Italy': 'ITA', 'Scotland': 'SCO', 'Georgia': 'GEO', 'Samoa': 'SAM', 'Canada': 'CAN',
    'Romania': 'ROU', 'Tonga': 'TGA', 'Spain': 'ESP', 'New Zealand': 'NZL', 'Australia': 'AUS', 'Fiji': 'FIJ', 'Ireland': 'IRE',
    'South Africa': 'RSA', 'Japan': 'JPN', 'Chile': 'CHI', 'Portugal': 'POR', 'Hong Kong China': 'HKG', 'Uruguay': 'URU',
    'USA': 'USA', 'Wales': 'WAL', 'England': 'ENG', 'Zimbabwe': 'ZIM' };
  // Figma's order: Australia in the middle
  var ORDER = Object.keys(CODE);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function code(n) { return CODE[n] || n.slice(0, 3).toUpperCase(); }
  var state = new WeakMap();   // per element drawn into: the search typed
  function html(o) {
    var names = ORDER.filter(function (n) { return o.teams.indexOf(n) > -1; }).concat(o.teams.filter(function (n) { return !CODE[n]; }));
    var N = names.length, picked = o.picked || [];
    return '<div class="tf" data-tf-n="' + picked.length + '">' +
      '<p class="tf-bg" aria-hidden="true"><span class="tf-bg-t"></span></p>' +
      '<label class="tf-find"><span class="visually-hidden">Find a team</span>' +
        '<svg class="tf-find-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/></svg>' +
        '<input class="tf-find-in" type="search" placeholder="Find a team" autocomplete="off" spellcheck="false"></label>' +
      '<p class="tf-said visually-hidden" role="status" aria-live="polite"></p>' +
      '<ul class="tf-fan" style="--tf-n:' + N + '">' + names.map(function (n, i) {
        var on = picked.indexOf(n) > -1;
        return '<li class="tf-li" style="--tf-i:' + i + '"><button type="button" class="tf-card' + (on ? ' is-on' : '') + '" ' + o.attr + '="' + esc(n) + '" data-tf-name="' + esc(n) + '" aria-pressed="' + on + '" aria-label="' + esc(n) + '">' +
          '<span class="tf-art" style="background-image:url(assets/images/team-card-' + code(n).toLowerCase() + '.webp)" aria-hidden="true"></span>' +
          '<span class="tf-code" aria-hidden="true"><span>' + esc(n) + '</span></span>' +
          '<span class="tf-tick" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M3.5 8.5l3 3 6-7"/></svg></span>' +
        '</button></li>';
      }).join('') + '</ul>' + (o.foot || '') + '</div>';
  }
  // The name behind the fan: what is pointed at or found, else the one team picked (none with two or more)
  function bg(el, name) {
    var f = el.querySelector('.tf'); if (!f) return;
    if (name == null) {
      var on = f.querySelectorAll('.tf-card.is-on');
      name = on.length === 1 ? on[0].getAttribute('data-tf-name') : '';
    }
    var t = f.querySelector('.tf-bg-t'), b = f.querySelector('.tf-bg');
    if (t.textContent === name) return;
    t.textContent = name;
    // Fit the name to the width: Mono capitals are about .55em each with Figma's tight tracking
    var w = b.clientWidth || f.clientWidth;
    b.style.setProperty('--tf-bg', Math.min(parseFloat(getComputedStyle(b).getPropertyValue('--tf-bg-max')) || 374, w / Math.max(1, name.length * .56)) + 'px');
  }
  function find(el) {
    var st = state.get(el), f = el.querySelector('.tf'); if (!f) return;
    var q = (st.q || '').trim().toLowerCase(), first = null, n = 0;
    [].forEach.call(f.querySelectorAll('.tf-card'), function (c) {
      var name = c.getAttribute('data-tf-name'), hit = !q || name.toLowerCase().indexOf(q) > -1 || code(name).toLowerCase() === q;
      c.classList.toggle('is-out', !hit);
      c.tabIndex = hit ? 0 : -1;
      if (hit) { n++; if (!first) first = c; }
    });
    f.classList.toggle('is-finding', !!q);
    [].forEach.call(f.querySelectorAll('.tf-card.is-first'), function (c) { c.classList.remove('is-first'); });
    if (q && first) first.classList.add('is-first');
    bg(el, q ? (first ? first.getAttribute('data-tf-name') : '') : null);
    var said = f.querySelector('.tf-said');
    if (said) said.textContent = q ? (n ? n + (n === 1 ? ' team: ' + first.getAttribute('data-tf-name') + '. Press Enter to pick it.' : ' teams') : 'No team called that') : '';
    return first;
  }
  function wire(el) {
    if (state.has(el)) return;
    state.set(el, { q: '' });
    el.addEventListener('pointerover', function (e) {
      if (e.pointerType === 'touch') return;
      var c = e.target.closest('.tf-card'); if (c && !c.classList.contains('is-out')) bg(el, c.getAttribute('data-tf-name'));
    });
    el.addEventListener('pointerout', function (e) {
      if (!e.target.closest('.tf-card') || (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.tf-card'))) return;
      find(el);
    });
    el.addEventListener('focusin', function (e) { var c = e.target.closest('.tf-card'); if (c && c.matches(':focus-visible')) bg(el, c.getAttribute('data-tf-name')); });
    el.addEventListener('focusout', function (e) { if (e.target.closest('.tf-card')) find(el); });
    el.addEventListener('input', function (e) {
      if (!e.target.classList.contains('tf-find-in')) return;
      state.get(el).q = e.target.value; find(el);
    });
    el.addEventListener('keydown', function (e) {
      if (!e.target.classList.contains('tf-find-in')) return;
      if (e.key === 'Escape' && e.target.value) { e.preventDefault(); e.target.value = ''; state.get(el).q = ''; find(el); }
      if (e.key === 'Enter') {
        e.preventDefault();
        var first = find(el); if (!first) return;
        state.get(el).q = '';   // the search has done its job: the fan comes back whole, focus on the team picked
        first.click();
      }
    });
    after(el);
  }
  // After the page draws the fan again: the search keeps what was typed, and the name behind is redrawn
  function after(el) {
    var st = state.get(el), f = el.querySelector('.tf'); if (!st || !f) return;
    f.querySelector('.tf-find-in').value = st.q || '';
    find(el);
  }
  window.TeamFan = { html: html, wire: wire, after: after, code: code };
})();
