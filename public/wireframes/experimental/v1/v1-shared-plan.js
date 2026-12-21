// Resolve links before the planner reads its state. Short codes are local to this
// browser. Older links carry the snapshot itself. Never render link data as HTML.
(function () {
  'use strict';
  const url = new URL(location.href);
  const code = url.searchParams.get('p'), legacy = url.searchParams.get('plan');
  if (code === null && legacy === null) return;
  for (const key of ['p', 'plan', 'reset']) url.searchParams.delete(key);
  history.replaceState(history.state, '', url);

  function read(key) { return JSON.parse(localStorage.getItem(key) || 'null'); }
  let snapshot, current, shortlist;
  try {
    current = read('tp-pick-v1') || {};
    shortlist = read('tp-liked-v1') || [];
  } catch {
    // Never import over an unreadable local plan.
    current = null;
  }
  try {
    if (code) {
      const hit = (read('tp-links-v1') || []).find(entry => entry && entry.c === code);
      snapshot = hit && hit.r;
    } else {
      const bytes = atob(legacy.replace(/-/g, '+').replace(/_/g, '/'));
      snapshot = JSON.parse(new TextDecoder().decode(Uint8Array.from(bytes, c => c.charCodeAt(0))));
    }
  } catch { snapshot = null; }
  const plan = snapshot && snapshot.p;
  const unavailable = !current || !plan || !Array.isArray(plan.picked) || !Array.isArray(plan.added || []);

  function apply() {
    localStorage.setItem('tp-pick-v1', JSON.stringify(plan));
    if (snapshot.f) localStorage.setItem('tp-fc-v1', JSON.stringify(snapshot.f));
    else localStorage.removeItem('tp-fc-v1');
  }
  const existing = !current || current.trip || [current.picked, current.added, current.tickets, shortlist].some(a => a && a.length);
  if (!unavailable && !existing) {
    apply();
    return;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const dialog = document.createElement('dialog');
    dialog.id = 'shared-plan';
    dialog.setAttribute('aria-labelledby', 'shared-title');
    dialog.setAttribute('aria-describedby', 'shared-note');
    dialog.innerHTML = `
      <h2 class="cn-sheet-title" id="shared-title" tabindex="-1">Shared plan</h2>
      <p id="shared-note">You’re previewing a shared plan. Your plan is still saved on this device.</p>
      <div id="shared-details" tabindex="0" role="region" aria-label="Shared itinerary"></div>
      <div class="tp-cc-acts">
        <button type="button" class="tp-plan-btn" id="shared-keep">Keep my plan</button>
        <button type="button" class="tp-pill" id="shared-use">Use this plan</button>
      </div>`;
    document.body.append(dialog);
    const title = dialog.querySelector('h2'), note = dialog.querySelector('p');
    const details = dialog.querySelector('#shared-details');
    const keep = dialog.querySelector('#shared-keep'), use = dialog.querySelector('#shared-use');
    if (unavailable) {
      title.textContent = 'We couldn’t open this plan';
      note.textContent = current && existing
        ? 'Ask the person who shared it to send you a copy of their itinerary. Your own plan is still saved.'
        : 'Ask the person who shared it to send you a copy of their itinerary, or start planning your own trip.';
      details.remove();
      keep.textContent = 'Go to Home';
      use.textContent = existing ? 'Open my plan' : 'Start my own plan';
      function go(view) {
        dialog.close();
        dialog.remove();
        window.tpView.go(view);
      }
      keep.onclick = () => go('event');
      use.onclick = () => go('plan');
      dialog.onclose = () => dialog.remove();
      dialog.showModal();
      use.focus();
      return;
    }

    function line(text, tag = 'p') {
      const el = document.createElement(tag);
      el.textContent = text;
      details.append(el);
    }
    const trip = plan.trip || {};
    const format = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const dates = [trip.from, trip.to].filter(d => d && Number.isFinite(Date.parse(d)));
    if (dates.length) line(dates.map(d => format.format(new Date(d))).join(' – '), 'h3');
    if (plan.picked.length) line(plan.picked.join(', '));
    if (trip.base) line(trip.base === 'outside' ? 'Staying outside NSW' : [trip.base, trip.base2].filter(Boolean).join(', ').replaceAll('|', ', '));
    const day = item => item.day ? window.tpPicker.dayOf(item.day) : Infinity;
    const items = (plan.added || []).filter(item => item && typeof item.title === 'string' && (!item.day || typeof item.day === 'string'));
    let heading;
    for (const item of items.sort((a, b) => day(a) - day(b))) {
      const when = item.when || item.day || 'Saved, not placed yet';
      if (heading !== when) line(heading = when, 'h3');
      line([item.title, item.place].filter(Boolean).join(' · '));
    }
    if (!items.length) line('No matches or activities added yet.');

    function leave() {
      dialog.close();
      window.tpView.go('plan');
      dialog.remove();
    }
    keep.onclick = leave;
    dialog.oncancel = e => { e.preventDefault(); leave(); };
    dialog.onclick = e => {
      const r = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) leave();
    };
    use.onclick = () => {
      title.textContent = 'Replace your plan?';
      note.textContent = 'This will replace your saved trip, teams, matches and activities on this device and clear your shortlist. You can’t undo this.';
      details.hidden = true;
      use.textContent = 'Replace my plan';
      keep.focus();
      use.onclick = event => {
        if (event.detail > 1) return;
        apply();
        const badge = 'v1-new:' + location.pathname;
        for (const key of ['tp-liked-v1', 'tp-away-v1', badge, badge + ':teams-seen']) localStorage.removeItem(key);
        url.searchParams.set('view', 'plan');
        location.replace(url);
      };
    };
    dialog.showModal();
    keep.focus();
  });
})();
