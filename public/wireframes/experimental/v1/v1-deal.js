'use strict';
// Phase 2 team and match cards. Provisional visual cues and motion for design review.
window.createDealPicker = function ({
  tp, phone, pick, teamTitle, teamIntro, teams, names, FX, NAMES, plays, byDate, sidesOf,
  nswOf, kick, VN, cityOf, countHTML, officialHTML, doneFoot, viewTop, scrollByY, isFolded, unfold
}) {
  var state = tp.state, esc = tp.esc, reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = id => document.getElementById(id);
  var scroller = phone.querySelector('.cn-body');
  if (window.dealReview) {
    var label = document.createElement('p');
    label.className = 'deal-review';
    label.textContent = 'Phase 2 · Provisional UX exploration';
    teamTitle.before(label);
  }

  // Use the same tournament day indices as the planner, including the review clock.
  var now = Date.parse(new URLSearchParams(location.search).get('tp-now'));
  var offset = isNaN(now) ? 0 : now - Date.now();
  var sydney = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Australia/Sydney' });
  function daysTo(f) {
    return tp.dayOf(f.d) - tp.isoDay(sydney.format(Date.now() + offset));
  }
  var wideDeal = matchMedia('(min-width: 1024px)');
  var deck = window.TeamFan;
  var dealKey = f => f.d + '|' + f.t;
  var localFixtures = ts => FX.filter(f => !f.a && plays(f,ts)).sort(byDate);
  var faceSelector = '.deal-choice';
  var choiceKey = el => el.dataset.fixture;
  var dealIntro = 'Pick your teams to see where they play. Add matches to your plan or find somewhere to watch in NSW.';
  var instructions = document.createElement('span');
  instructions.id = 'deal-keys';
  instructions.className = 'visually-hidden';
  instructions.textContent = 'Use left and right arrows to browse teams. Press Space to select or deselect. Tab moves to results.';
  pick.before(instructions);
  var lastFanLeft = 0;

  function eligibility(f) {
    var trip = state.trip || {};
    var day = tp.dayOf(f.d);
    if (daysTo(f) < 0) return 'Played';
    if (trip.from && trip.to && (day < tp.isoDay(trip.from) || day > tp.isoDay(trip.to))) return 'Outside trip dates';
    return '';
  }
  function cardFace(f,ts) {
    var sides = sidesOf(f), key = dealKey(f), days = daysTo(f);
    var when = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : 'In ' + days + ' days';
    var codes = sides.map(n => '<span class="deal-side">' + tp.flag(n) +
      '<span class="' + (ts.includes(n) ? 'tf-code' : 'deal-other') + '">' + esc(deck.code(n)) + '</span></span>');
    var blocked = eligibility(f);
    var venue = VN(f.v), city = cityOf(f);
    var watch = f.a && days >= 0 ? '<button type="button" class="tp-link deal-watch" data-open="match:' + esc(key) +
      '" aria-haspopup="dialog" aria-label="Watch in NSW, ' + esc(f.t) + '">Watch in NSW</button>' : '';
    return '<li class="' + (f.a ? 'deal-away' : 'deal-local') + '"><button type="button" class="deal-choice" data-fixture="' + esc(key) + '"' +
      (blocked ? ' aria-disabled="true"' : '') + '>' +
      '<span class="deal-turn"><span class="tf-card deal-face">' +
        '<span class="deal-codes" aria-hidden="true">' + codes.join('<span>v</span>') + '</span>' +
        '<span class="deal-title">' + esc(f.t) + '</span>' +
        '<span class="deal-date">' + esc(f.d) + '</span>' +
        '<span class="deal-time">' + esc(f.k || 'Time TBC') + '</span>' +
        (f.a ? '<span class="deal-host">' + esc(city) + '</span>' : '') +
        '<span class="deal-venue">' + esc(venue) + '</span>' +
        (f.a || venue.includes(city) ? '' : '<span class="deal-city">' + esc(city) + '</span>') +
        (days >= 0 ? '<span class="deal-days">' + esc(when) + '</span>' : '') +
      '</span></span><span class="deal-action">' + esc(blocked) + '</span></button>' + watch + '</li>';
  }
  function syncChoices() {
    pick.querySelectorAll(faceSelector).forEach(function (button) {
      var m = tp.match(choiceKey(button));
      if (!m) return;
      var on = tp.goingTo(m), reason = eligibility(m.f);
      var action = m.f.a ? (on ? 'Going' : 'I’m going') : (on ? 'In your plan' : 'Add to plan');
      var label = reason || action;
      button.querySelector('.deal-action').textContent = reason || (on ? '✓ ' : '+ ') + action;
      button.setAttribute('aria-label', [label, m.f.t, m.f.d, kick(m.f), VN(m.f.v), cityOf(m.f), on && !reason ? 'Select to remove' : ''].filter(Boolean).join(', '));
      if (reason) {
        button.setAttribute('aria-disabled','true');
        button.removeAttribute('aria-pressed');
      } else {
        button.removeAttribute('aria-disabled');
        button.setAttribute('aria-pressed',String(on));
      }
    });
  }
  phone.addEventListener('tp:state', syncChoices);
  pick.addEventListener('click', function (event) {
    if (event.target.closest('.deal-jump')) {
      var heading = $('deal-inter');
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'start',behavior:reduce.matches ? 'instant' : 'smooth'});
      return;
    }
    var choice = event.target.closest(faceSelector);
    if (!choice || choice.getAttribute('aria-disabled')) return;
    var m = tp.match(choiceKey(choice));
    if (!m) return;
    tp.setGoing(m, !tp.goingTo(m));
    syncChoices();
    var message = m.f.a ? ' added as a day away in ' + m.f.a + '.' : ' added to your plan.';
    tp.say(m.f.t + (tp.goingTo(m) ? message : ' removed from your plan.'));
  });

  function followHTML(ts, folded) {
    var nsw = localFixtures(ts), inter = FX.filter(f => f.a && plays(f,ts)).sort(byDate);
    var compact = nsw.length && inter.length && nsw.length + inter.length <= 3;
    function group(fixtures, id, title) {
      if (!fixtures.length) return '';
      return '<section class="deal-group" aria-labelledby="' + id + '"><h4 id="' + id + '" tabindex="-1">' + title + '</h4>' +
        '<ol class="deal-hand">' + fixtures.map(f => cardFace(f,ts)).join('') + '</ol></section>';
    }
    var h = '<div class="v1-p-follow" id="v1-p-follow">';
    if (folded) h += '<div class="v1-p-hand"><p class="v1-p-who">' + esc(names(ts)) + '</p>' +
      '<button type="button" class="tp-link v1-p-change" data-v1-change="1">Change teams</button></div>';
    var hint = !nsw.length ? esc(names(ts)) + ' play interstate only. ' : '';
    var jump = nsw.length && inter.length && !compact ?
      ' <button type="button" class="tp-link deal-jump">See ' + inter.length + ' interstate</button>' : '';
    h += '<div class="deal-heading"><p>' + hint + 'All times are Sydney time.' + jump + '</p></div>';
    h += '<div class="deal-groups' + (compact ? ' deal-pair' : '') + '">' +
      group(nsw,'deal-nsw','Playing in NSW') + group(inter,'deal-inter','Playing interstate') + '</div>';
    h += '<div class="deal-summary">' + countHTML(nsw.length,inter.length) +
      (!folded && wideDeal.matches && ts.length > 1 ? '<button type="button" class="tp-link" data-v1-clear="1">Clear teams</button>' : '') + '</div>';
    if (inter.length) h += officialHTML();
    if (!nsw.length) h += '<p class="v1-p-faqlink"><a class="tp-link" href="#tp-home-faq-title" data-v1-p-faq="fan">See the fan festivals FAQ</a></p>';
    h += '<p class="v1-p-another"><button type="button" class="tp-home-cta tp-home-cta--line" data-open="team" aria-haspopup="dialog">Pick another team</button></p>';
    return h + '<p class="v1-p-plan"><button type="button" class="tp-home-cta" data-v1-plan="1">Plan around your matches →</button></p></div>';
  }
  function renderTeam() {
    var ts = teams();
    if (!ts.length || wideDeal.matches) unfold();
    var folded = isFolded();
    teamIntro.textContent = ts.length ? 'You’re following ' + names(ts) : dealIntro;
    pick.classList.toggle('is-folded', !!folded);
    var foot = ts.length ? '<div class="v1-p-done">' +
      (!wideDeal.matches && ts.length > 1 ? '<button type="button" class="tp-link" data-v1-clear="1">Clear teams</button>' : '') +
      '<button class="tp-home-cta v1-p-done-b" type="button" data-v1-done="1">Done, see their matches</button></div>' : '';
    pick.innerHTML = (folded ? '' : deck.html({ teams:NAMES, picked:ts, attr:'data-v1-team', foot:foot })) +
      (ts.length ? followHTML(ts, folded) : '');
    deck.after(pick);
    rove();
    var fan = pick.querySelector('.tf-fan');
    if (fan) {
      fan.scrollLeft = lastFanLeft;
      // Keep the shared fan intact. Its code is also cloned onto the card in flight.
      fan.querySelectorAll('[data-v1-team]').forEach(function (el) {
        var team = el.dataset.v1Team;
        var country = document.createElement('span');
        country.className = 'deal-country';
        country.textContent = team === 'USA' ? 'United States' : team;
        el.querySelector('.tf-code').append(country);
        if (team === 'USA') el.setAttribute('aria-label', 'USA, United States');
        el.setAttribute('aria-describedby','deal-keys');
      });
    }
    $('v1-p-quiet').hidden = !!ts.length;
    syncChoices();
    doneFoot();
  }
  wideDeal.addEventListener('change', renderTeam);

  function beforePick(el,n) {
    var fan = el.closest('.tf-fan'), box = el.getBoundingClientRect();
    var transform = getComputedStyle(el).transform;
    var m = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
    var positions = new Map();
    pick.querySelectorAll(faceSelector).forEach(b => positions.set(choiceKey(b), b.getBoundingClientRect()));
    lastFanLeft = fan.scrollLeft;
    var search = pick.querySelector('.tf-find-in');
    if (search.value) {
      search.value = '';
      search.dispatchEvent(new Event('input',{ bubbles:true }));
    }
    return { n, box, old:teams(), angle:Math.atan2(m.b,m.a), positions };
  }
  // The first desktop pick scrolls the tab out of view. Let the fan settle,
  // then reuse the badge's temporary header reveal without moving the page.
  var showTimer, hideTimer, tuck;
  function showBadge() {
    clearTimeout(showTimer);
    scroller.removeEventListener('scrollend', showBadge);
    var badge = phone.querySelector('#tp-cap .v1-nb');
    if (!badge || badge.hidden || !window.tpCapPeek) return;
    if (badge.getBoundingClientRect().top < 0) tuck = window.tpCapPeek();
    clearTimeout(hideTimer);
    if (tuck) hideTimer = setTimeout(function () { tuck(); tuck = null; }, 2400);
  }
  function afterPick(origin, tile, adding) {
    if (!tile) return;
    if (nswOf(origin.n).length) {
      clearTimeout(showTimer);
      var framing = wideDeal.matches && !origin.old.length && !reduce.matches;
      // The first smooth scroll can start several frames after the pick. Wait
      // for its end, with a fallback for older browsers or an already aligned fan.
      if (framing) scroller.addEventListener('scrollend', showBadge, { once:true });
      showTimer = setTimeout(showBadge, framing ? 1200 : 160);
    }
    var fan = tile.closest('.tf-fan');
    if (!wideDeal.matches) {
      var r = tile.getBoundingClientRect(), rail = fan.getBoundingClientRect();
      if (r.left < rail.left || r.right > rail.right) fan.scrollLeft += r.left - rail.left - (rail.width - r.width)/2;
      lastFanLeft = fan.scrollLeft;
    }
    // Hold the scroll anchor on subsequent picks. Only limit the extra lift
    // when the arc is already touching the top of the viewport.
    if (wideDeal.matches && origin.old.length && fan.getBoundingClientRect().top > viewTop()-60) {
      fan.querySelectorAll('.tf-card.is-on').forEach(function (card) {
        var over = viewTop() - card.getBoundingClientRect().top;
        if (over > 0) card.style.translate = '0 ' + Math.ceil(over / (fan.getBoundingClientRect().width / fan.offsetWidth)) + 'px';
      });
    }
    var cards = Array.from(pick.querySelectorAll(faceSelector));
    var fresh = cards.filter(b => !origin.positions.has(choiceKey(b)));
    var msg = origin.n + (adding ? ' selected. ' : ' deselected. ');
    if (adding && !nswOf(origin.n).length) msg += 'All their matches are interstate. ';
    if (adding && !fresh.length) msg += 'Their matches are already shown. ';
    var local = pick.querySelectorAll('.deal-local').length;
    tp.say(msg + (teams().length ? local + ' in NSW, ' + (cards.length - local) + ' interstate.' : 'No teams selected.'));
    if (reduce.matches || !tile.animate) return;
    // Existing fixtures keep their identity as the chronological list reflows.
    cards.forEach(function (button) {
      var from = origin.positions.get(choiceKey(button));
      if (!from) return;
      var to = button.getBoundingClientRect();
      var dx = from.left - to.left, dy = from.top - to.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) button.animate([
        { transform:'translate(' + dx + 'px,' + dy + 'px)' }, { transform:'none' }
      ], {duration:260, easing:'ease-out'});
    });
    fresh.forEach(function (button,i) { deal(button, tile, origin, i); });
  }
  function deal(button, tile, origin, i) {
    // The front is an inert duplicate. The actual toggle stays put in the fan.
    // Both ends travel inside the page's scrolling box, including the first scroll.
    var turn = button.querySelector('.deal-turn'), to = turn.getBoundingClientRect();
    var zoom = to.width / turn.offsetWidth;
    var from = origin.box, dx = (from.left + from.width/2 - to.left - to.width/2) / zoom;
    var dy = (from.top + from.height/2 - to.top - to.height/2) / zoom;
    var front = document.createElement('span');
    front.className = 'tf-card deal-front';
    front.setAttribute('aria-hidden','true');
    front.append(tile.querySelector('.tf-art').cloneNode(true),tile.querySelector('.tf-code').cloneNode(true));
    turn.append(front);
    var delay = i * 130;
    turn.style.zIndex = 1;
    var flip = turn.animate([
      {transform:'perspective(950px) translate(' + dx + 'px,' + dy + 'px) rotate(' + origin.angle + 'rad) rotateY(-180deg)'},
      {transform:'perspective(950px) translate(' + dx*.48 + 'px,' + (dy*.5-26) + 'px) rotate(' + origin.angle*.4 + 'rad) rotateY(-96deg)', offset:.46},
      {transform:'perspective(950px) translate(0,0) rotate(0rad) rotateY(0deg)'}
    ],{ duration:680, delay, easing:'cubic-bezier(.32,.06,.2,1)', fill:'backwards' });
    button.parentElement.querySelectorAll('.deal-action,.deal-watch').forEach(function (el) {
      el.animate([{opacity:0},{opacity:1}],{duration:140,delay:delay+550,fill:'backwards'});
    });
    flip.onfinish = flip.oncancel = function () { front.remove(); turn.style.zIndex = ''; };
  }
  // Arrow navigation avoids 24 Tab stops between search and match selection.
  function rove(target) {
    var list = [...pick.querySelectorAll('.tf-fan .tf-card:not(.is-out)')];
    var current = list.includes(target) ? target : list.find(el => el.classList.contains('is-on')) || list[0];
    list.forEach(el => el.tabIndex = el === current ? 0 : -1);
    return list;
  }
  pick.addEventListener('focusin', e => rove(e.target));
  pick.addEventListener('input', () => rove());
  pick.addEventListener('keydown', function (e) {
    if (!e.target.matches('[data-v1-team]')) return;
    var list = rove(e.target), index = list.indexOf(e.target);
    var dest = { ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:list.length-1 }[e.key];
    if (dest == null) return;
    e.preventDefault();
    var next = list[(dest+list.length)%list.length];
    next.focus({preventScroll:true});
    next.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  });
  // Open this review at the picker, without moving a visitor who already started scrolling.
  if (window.dealReview) window.addEventListener('load', function () {
    if (location.hash || !$('v1-p-team').offsetWidth) return;
    requestAnimationFrame(function () {
      if (scroller.scrollTop || window.scrollY || !teamTitle.offsetWidth) return;
      scrollByY(teamTitle.getBoundingClientRect().top - viewTop() - 104,false);
    });
  },{once:true});
  return { renderTeam, beforePick, afterPick };
};
