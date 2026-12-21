/* Home's badge on the 3rd half tab (17 Dec 2026, Mopo; mock-up https://claude.ai/artifact/46keA4ehJw8UutHP2qhGKN).
   Home has no plan bar. Something added on Home (a place in an article, an idea from a map pin, a match) flies up on an
   arc into the 3rd half tab: it lifts off what was tapped, curves over and drops in, shrinking as it goes. The bar dips a
   few pixels as it catches it, and a badge on the tab counts what is new: what was added on Home and not looked at yet,
   and the shortlist's ideas still to sort. Tapping the badge opens What's new (v1-third-half.js, openPm 'new').
   - The bar scrolled away: it comes down to catch, then tucks away again.
   - Over a sheet: the 3rd half tab lights up above the sheet's backdrop to catch.
   - What flies: the sheet's picture when there is one, a date for a match or event, otherwise a small orange +.
   - The badge hides on the 3rd half tab, which keeps its plan bar. Opening the plan counts as looking at what is new.
   - Reduced motion: nothing flies and the bar stays still; the number changes in place.
   The list of what is new is kept in this browser (localStorage), as the plan is. */
(function () {
  var phone = document.getElementById('tp-phone'), cap = document.getElementById('tp-cap'), tp = window.tpPicker;
  if (!phone || !cap || !tp) return;
  var tab = cap.querySelector('.tp-cap-i[data-view="plan"]'), wrap = cap.parentNode, tl = document.getElementById('tp-tl');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var KEY = 'v1-new:' + location.pathname, news = [];
  try { news = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { news = []; }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(news)); } catch (e) {} }

  var badge = document.createElement('span');
  badge.className = 'v1-nb'; badge.setAttribute('data-open', 'new'); badge.hidden = true;
  badge.innerHTML = '<span class="v1-nb-n" aria-hidden="true"></span><span class="visually-hidden"></span>';
  tab.appendChild(badge);
  var num = badge.querySelector('.v1-nb-n'), sr = badge.querySelector('.visually-hidden');

  function ids() { return tp.state.added.filter(function (x) { return !x.unplaced; }).map(function (x) { return x.id; }); }
  // A team already counts once, even when several of its matches are saved.
  function teamFixture(id) {
    if (!window.phase2Deal || !id.startsWith('m:')) return false;
    var m = tp.match(id.slice(2));
    return m && m.f.t && m.f.t.split(' v ').some(function (name) { return tp.state.picked.includes(name); });
  }
  // A team counts until the plan has been seen (the 3rd half tab, or the plan opened), then the badge clears (19 Dec 2026, Mopo:
  // "Clear the one after seen"). A team taken off and picked again counts again.
  var SEEN = KEY + ':teams-seen', seen = [];
  try { seen = JSON.parse(localStorage.getItem(SEEN) || '[]') || []; } catch (e) { seen = []; }
  function nswTeams() { return tp.state.picked.filter(function (name) { return tp.teams[name] && tp.teams[name].nsw; }); }
  function keepSeen(list) { if (list.join('|') === seen.join('|')) return; seen = list; try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {} }
  function markSeen() { keepSeen(nswTeams()); }
  function teamCount() {
    if (!window.phase2Deal) return 0;
    var mine = nswTeams();
    keepSeen(seen.filter(function (name) { return mine.indexOf(name) > -1; }));
    return mine.filter(function (name) { return seen.indexOf(name) < 0; }).length;
  }
  function prune() { var have = ids(), n = news.length; news = news.filter(function (id) { return have.indexOf(id) > -1 && !teamFixture(id); }); if (n !== news.length) keep(); }
  function count() { prune(); return teamCount() + news.length + (window.v1Deck ? window.v1Deck.pileN() : 0); }
  function onPlanTab() { return !!(window.tpView && window.tpView.get() === 'plan'); }
  var held = 0;   // while something is in the air the badge keeps the number from before it landed
  function paint(n) {
    if (held && n == null) return;
    if (onPlanTab()) markSeen();
    n = n == null ? count() : n;
    badge.hidden = !n || onPlanTab();
    num.textContent = n;
    var teams = teamCount();
    if (teams) {
      var extras = Math.max(0, n - teams);
      // Team-only badges open the planner with those teams, never an empty shortlist.
      if (extras) badge.dataset.open = 'new';
      else badge.removeAttribute('data-open');
      sr.textContent = ', ' + teams + (teams === 1 ? ' team' : ' teams') + ' playing in NSW' +
        (extras ? ', ' + extras + ' new. Open What’s new' : '. Open your plan');
      return;
    }
    badge.dataset.open = 'new';
    sr.textContent = ', ' + n + ' new. Open What\u2019s new';
  }
  window.v1Badge = {
    news: function () { prune(); return news.slice(); },
    drop: function (id) { news = news.filter(function (x) { return x !== id; }); keep(); paint(); }
  };

  /* An add on Home: what was tapped is compared before and after the page has handled the tap */
  phone.addEventListener('click', function (e) {
    if (!phone.classList.contains('is-home') || (tl && tl.classList.contains('is-open'))) return;
    if (e.target.closest('.tp-pm-sort, .v1-nb, #tp-tl')) return;   // the deck's own Put, and the badge itself
    var before = ids(), pile0 = window.v1Deck ? window.v1Deck.piled() : 0, btn = e.target.closest('button, a') || e.target;
    // Where it starts is taken now: the page often draws the button again as it handles the tap
    var dlg = btn.closest('.tp-pm, .cn-pp, .ex-wm-sheet'), pic = dlg && [].filter.call(dlg.querySelectorAll('.ph-img, .ex-wm-sh-img, .ex-wm-sh-pic img'), shown)[0];
    var src = { rect: rectIn(pic || btn), btn: rectIn(btn), pic: !pic ? '' : pic.tagName === 'IMG' ? 'url("' + pic.currentSrc + '")' : getComputedStyle(pic).backgroundImage, ok: shown(btn) };
    held++;   // the plan redraws during the add: the badge waits for the flight
    setTimeout(function () {
      held--;
      var after = ids(), inc = after.filter(function (id) { return before.indexOf(id) < 0 && !teamFixture(id); });
      // An idea into the shortlist (17 Dec 2026: ideas from anywhere go there) flies in too; the shortlist is counted by the badge already
      if (!inc.length) { if (window.v1Deck && window.v1Deck.piled() > pile0) fly(src, null, count()); else paint(); return; }
      inc.forEach(function (id) { if (news.indexOf(id) < 0) news.push(id); });
      keep();
      var it = tp.state.added.filter(function (x) { return x.id === inc[inc.length - 1]; })[0];
      fly(src, it, count());
    }, 0);
  }, true);

  function rectIn(el) { var r = el.getBoundingClientRect(), p = phone.getBoundingClientRect(); return { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height }; }
  function shown(el) { if (!el || !el.isConnected) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function sheetOpen() { return [].some.call(phone.querySelectorAll('.tp-pm-scrim, .ex-wm-scrim'), function (s) { return !s.hidden && shown(s); }); }
  function out3(x) { return 1 - Math.pow(1 - x, 3); }
  function inOut(x) { return -(Math.cos(Math.PI * x) - 1) / 2; }
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function dayNum(it) { var m = /(\d{1,2})\b/.exec(it && it.day || ''); return m ? m[1] : ''; }

  function fly(src, it, n) {
    if (reduce.matches || !document.body.animate || !src.ok || onPlanTab()) { held = 0; paint(n); return; }
    held++;
    paint(n - 1 > 0 ? n - 1 : 0); if (n - 1 <= 0) badge.hidden = true;
    // The bar comes down to catch if it has scrolled away
    var m = /translateY\((-?[\d.]+)px\)/.exec(wrap.style.transform || ''), off = m ? -parseFloat(m[1]) : 0;
    var tuck = off > 0 && window.tpCapPeek ? window.tpCapPeek() : null;
    // What flies: the sheet's picture, a date, or an orange +
    var dated = it && (it.kind === 'match' || /^e:/.test(it.id)) && dayNum(it), pic = !dated && !!src.pic;
    var from = src.rect, g = document.createElement('span');
    if (dated) from = src.btn;
    g.className = 'v1-nb-fly' + (pic ? ' is-pic' : dated ? ' is-date' : ' is-tok');
    if (pic) { if (src.pic !== 'none') g.style.backgroundImage = src.pic; } else g.innerHTML = dated ? '<b>' + dated + '</b>' : '+';
    var w0 = pic ? from.w : dated ? 40 : 30, h0 = pic ? from.h : dated ? 40 : 30, w1 = 22;
    var s = { x: from.x + from.w / 2, y: from.y + from.h / 2 };
    phone.appendChild(g);
    // Over a sheet, the tab lights up above the backdrop to catch
    var lit = null;
    if (sheetOpen()) {
      lit = tab.cloneNode(true); lit.removeAttribute('data-view'); lit.setAttribute('aria-hidden', 'true'); lit.tabIndex = -1;
      lit.className += ' v1-nb-lit'; var lb = lit.querySelector('.v1-nb'); if (lb) lb.removeAttribute('data-open');
      var tr = rectIn(tab); lit.style.left = tr.x + 'px'; lit.style.top = (tr.y + off) + 'px'; lit.style.width = tr.w + 'px'; lit.style.height = tr.h + 'px';
      phone.appendChild(lit);
    }
    var LIFT = 150, FLY = 460, t0 = performance.now(), landed = false;
    function target() { var b = badge.hidden ? null : badge, r = rectIn(b || tab); return b ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : { x: r.x + r.w - 16, y: r.y + 14 }; }
    function frame(now) {
      var t = now - t0, e = target(), lift = out3(clamp(t / LIFT)), q = inOut(clamp((t - LIFT) / FLY));
      var dx = s.x - e.x, c = { x: s.x + (dx >= 0 ? 1 : -1) * Math.max(Math.abs(dx) * .3, 56), y: e.y - 40 };
      var x = (1 - q) * (1 - q) * s.x + 2 * (1 - q) * q * c.x + q * q * e.x, y = (1 - q) * (1 - q) * s.y + 2 * (1 - q) * q * c.y + q * q * e.y;
      var k = out3(q), w = w0 + (w1 - w0) * k, h = h0 + (w1 - h0) * k, sc = 1 + (pic ? .06 : .3) * lift * (1 - q);
      g.style.width = w + 'px'; g.style.height = h + 'px';
      g.style.transform = 'translate(' + (x - w / 2) + 'px,' + (y - h / 2 - 8 * lift * (1 - q)) + 'px) scale(' + sc + ')';
      g.style.boxShadow = '0 ' + (10 * lift) + 'px ' + (22 * lift) + 'px rgba(0,0,0,' + (.3 * lift) + ')';
      if (lit) lit.style.opacity = clamp((t - 100) / 200);
      if (t < LIFT + FLY) { requestAnimationFrame(frame); return; }
      if (landed) return; landed = true;
      g.remove(); catchIt();
    }
    function catchIt() {
      held = Math.max(0, held - 1); paint(n);
      [cap, lit].forEach(function (el) { if (el) el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(6px)' }, { transform: 'translateY(0)' }], { duration: 260, easing: 'ease-in-out' }); });
      [badge, lit && lit.querySelector('.v1-nb')].forEach(function (b) { if (b) { if (b !== badge) { b.hidden = false; b.querySelector('.v1-nb-n').textContent = n; } b.animate([{ transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2, .8, .2, 1)' }); } });
      if (lit) setTimeout(function () { var a = lit.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); a.onfinish = function () { lit.remove(); }; }, 520);
      if (tuck) setTimeout(tuck, 650);
    }
    requestAnimationFrame(frame);
  }

  // Keep the badge right: on every change to the plan, a change of tab, and the plan opening (which counts as seeing what is new)
  phone.addEventListener('tp:state', function () { paint(); });
  new MutationObserver(function () { paint(); }).observe(phone, { attributes: true, attributeFilter: ['class'] });
  if (tl) new MutationObserver(function () { if (tl.classList.contains('is-open')) { markSeen(); if (news.length) { news = []; keep(); } } paint(); }).observe(tl, { attributes: true, attributeFilter: ['class'] });
  paint();
})();
