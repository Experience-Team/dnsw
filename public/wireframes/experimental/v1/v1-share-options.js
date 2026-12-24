/* COPY of masters/share-options/share-options.js for Phase 2 (tp-), made 2026-12-24 by npm run component:copy. Don't edit: change the master and copy again. master:64cc3b94c2e5 copy:756c52174a7f */
/* Share and export options (3 Dec 2026, from Phase 2's Save & share sheet: the #tp-ss markup in its page and the Save & share
   block of v1/v1-third-half.js). One master, in masters/share-options/, which no page loads. Each prototype has its own copy,
   made with
     npm run component:copy -- share-options <prototype>
   and npm run component:check reports where copies differ. Change the master, then copy it into every prototype that has it.
   Tokens: tp- the class and id prefix (Experimental keeps tp-, the names its page and tests already use), tp
   the global prefix.

   What it holds: the options in one list (no group headings since 14 Dec 2026), the same on every device but one row. Share (the phone's own share options) is
   for phones only: on the desktop layout (html.pv-device, 1024px or wider, as the desktop styles use) it is left out by the
   stylesheet, so a window resized across the line follows it. The viewer's phone frame on a desktop screen is a phone, so
   keeps it.
     Share: Share, Copy link
     Keep a copy: Email (the send is pretend), Copy plan (a choice of formats, the text and Copy). The format marked
       links (the full plan) carries the calendar and map links, in place of the two options that used to list them
       (9 Dec 2026, asked for): on screen each line that names a match or a thing has a quiet line of links under it
       (Calendar: Google, Outlook; Map: Google, Apple), and the copied text has one Google Maps link per place and no
       calendar links, which run to some 300 characters each
     Open in your apps: Download table (not on a phone, 10 Dec 2026), Copy for a spreadsheet
   Email and the rows with a peek open in place under themselves, one at a time; the same row closes it. A copy or download
   ticks its row and says so in a toast that stays with the sheet (sticky at its foot). Where copying is blocked, the text
   shows selected under the options.

   What each page keeps: the sheet the options open in (Phase 1 drills down inside Your plan; Experimental stacks a
   sheet over the open plan), and what the plan holds, as each plan works its own way. It hands that over as `src`:
     formats: [{ id, chip, label, text(), msg, links }]  Copy plan's formats, the first the default; links: true on the
                                                  full plan, whose lines get the links below
     share(): { title, text, url }                what the phone's share options get
     groupShortcut: expose the group format as a one-tap copy action when available
     link(): string                               Copy link: an address that opens this plan as it is now
     table(): [[...header], [...row], ...]        Download table and Copy for a spreadsheet
     fileName(ext): string                        the table's file name
     cal(): [{ what, when, google, outlook }]     the calendar links; what is the name the full plan's line uses, which is
                                                  how a link finds its line
     places(): [{ what, when, google, apple }]    the map links: each place's own, by coordinates (maps-links); or
               [{ what, when, q }]               q, a search, place and region. route(): the whole route in Google
                                                  Maps, or null, offered under the full plan
     scroller: the element that scrolls the options, so what opens is brought into view
     toast: optional, the page's own toast element to use instead of the one drawn here (Experimental keeps
                                                  its own, outside the options at the sheet's foot, 3 Dec 2026, so it sits
                                                  exactly where it always has)

   window.tpShare.create(src) returns { el, reset(), refresh() }: the page puts el in its sheet once, calls reset() each time
   the sheet opens (everything closed, the first format, no fallback or toast) and refresh() when the plan changes while it
   shows (an open list or text is drawn again). */
(function () {
  'use strict';
  var P = 'tp-ss-';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var reduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var TICK = '<svg class="cn-tile-tick" width="12" height="10" viewBox="0 0 12 10" aria-hidden="true"><path d="M1 5l3.5 3.5L11 1.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  var CHEV = '<svg class="' + P + 'chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 6l4 4 4-4"/></svg>';
  var ICON = {
    share: '<circle cx="12" cy="3.5" r="1.8"/><circle cx="4" cy="8" r="1.8"/><circle cx="12" cy="12.5" r="1.8"/><path d="M5.6 7.1l4.8-2.7M5.6 8.9l4.8 2.7"/>',
    link: '<path d="M6.8 9.2a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-.9.9M9.2 6.8a3 3 0 0 0-4.2 0L2.7 9.1a3 3 0 0 0 4.2 4.2l.9-.9"/>',
    mail: '<rect x="1.5" y="3" width="13" height="10" rx="1.5"/><path d="M2 4l6 5 6-5"/>',
    copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 5.5v-3h-8v8h3"/>',
    chat: '<path d="M2 2.5h12v9H7l-4 3v-3H2zM5 6h6M5 8.5h4"/>',
    csv: '<rect x="1.5" y="2.5" width="13" height="11" rx="1"/><path d="M1.5 6.5h13M6 2.5v11M10.5 8.5v3.5M9 10.5l1.5 1.5 1.5-1.5"/>',
    sheet: '<rect x="1.5" y="2.5" width="13" height="11" rx="1"/><path d="M1.5 6.5h13M1.5 10h13M6 2.5v11"/>'
  };
  // A row: one button with its icon, name and caption; a tick for the ones that copy or download (Copy plan's when its text is
  // copied), a chevron for the ones that open under themselves
  function row(id, icon, name, cap, opens, ctl) {
    return '<button type="button" class="' + P + 'row" id="' + P + id + '"' + (opens ? ' aria-expanded="false" aria-controls="' + P + ctl + '"' : '') + '>' +
      '<span class="cn-tile-icon" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false">' + ICON[icon] + '</svg></span>' +
      '<span class="' + P + 'row-text"><span class="' + P + 'row-name">' + name + '</span><span class="' + P + 'row-cap">' + cap + '</span></span>' +
      (!opens || id === 'copy' ? TICK : '') + (opens ? CHEV : '') + '</button>';
  }
  var NOTE_SENT = function (to) { return 'Sent to ' + to + ' as a PDF. Check your inbox. It is still saved on this device too.'; };

  function create(src) {
    var formats = src.formats || [], fmt = formats.length ? formats[0].id : '';
    var group = src.groupShortcut && formats.find(function (f) { return f.id === 'group'; });
    var el = document.createElement('div');
    el.className = P + 'opts';
    el.innerHTML =
      '<div class="cn-note" role="status"><span class="cn-note-dot" aria-hidden="true"></span><span id="' + P + 'note"></span></div>' +
      // One list, no group headings (round 2 testing, 14 Dec 2026: Copy plan, for sending to friends, sat under "Keep a copy",
      // and the first heading "Share" read the same as the first row): five rows read as a list on their own
      '<ul class="' + P + 'list" id="' + P + 'share-list">' +
        '<li class="' + P + 'li--phone">' + row('share', 'share', 'Share', 'Opens your phone&rsquo;s own share options.') + '</li>' +
        '<li>' + row('link', 'link', 'Copy link', 'A link that opens this plan as it is now.') + '</li>' +
        (group ? '<li>' + row('group', 'chat', 'Copy for group chat', 'A short summary with a link to your plan.') + '</li>' : '') +
        '<li>' + row('mailrow', 'mail', 'Email', 'Your plan comes as a PDF attachment.', true, 'mail') + '</li>' +
        '<li class="' + P + 'mail-li"><div class="' + P + 'mail" id="' + P + 'mail" hidden>' +
          '<label class="visually-hidden" for="' + P + 'email">Email address</label>' +
          '<input class="cn-field" id="' + P + 'email" type="email" autocomplete="email" placeholder="name@example.com" aria-describedby="' + P + 'email-error" />' +
          '<p class="cn-error" id="' + P + 'email-error" role="alert" hidden>Enter an email like name@example.com</p>' +
          '<button type="button" class="cn-pill cn-pill--dark" id="' + P + 'send">Send my plan</button>' +
          '<button type="button" class="cn-pill cn-pill--sent" id="' + P + 'sent" tabindex="-1" aria-disabled="true"><svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true"><path d="M1 5l3.5 3.5L11 1.5" fill="none" stroke="currentColor" stroke-width="2"/></svg><span class="cn-sent-text" id="' + P + 'sent-text">Sent</span></button>' +
          '<button type="button" class="cn-again" id="' + P + 'again">Send again</button>' +
          '<p class="cn-legal">We will use your email only to send this plan. <a href="#" class="cn-legal-link">Privacy policy</a></p>' +
          '<label class="cn-check cn-check--optin"><input type="checkbox" id="' + P + 'news" /><span>Optional: also send me travel ideas and news from Destination NSW</span></label>' +
        '</div></li>' +
        '<li>' + row('copy', 'copy', 'Copy plan', 'Your plan as text, with calendar and map links.', true, 'peek') + '</li>' +
        '<li class="' + P + 'li--wide">' + row('csv', 'csv', 'Download table', 'A .csv for Excel, Sheets or Numbers') + '</li>' +
        '<li>' + row('sheet', 'sheet', 'Copy for a spreadsheet', 'Paste straight into cells') + '</li></ul>' +
      // The peek: one panel, moved under whichever row opened it
      '<div class="' + P + 'peek" id="' + P + 'peek" hidden>' +
        '<div class="' + P + 'fmt" id="' + P + 'fmt" role="group" aria-label="Format">' + formats.map(function (f) { return '<button type="button" class="tp-chip" data-fmt="' + esc(f.id) + '" aria-pressed="false">' + esc(f.chip) + '</button>'; }).join('') + '</div>' +
        '<div class="' + P + 'peek-head"><span class="' + P + 'peek-label" id="' + P + 'peek-label"></span><button type="button" class="' + P + 'mini" id="' + P + 'peek-copy"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' + ICON.copy + '</svg><span class="' + P + 'peek-copy-l">Copy</span></button></div>' +
        '<pre class="' + P + 'peek-text" id="' + P + 'peek-text" tabindex="0" role="region" aria-labelledby="' + P + 'peek-label"></pre>' +
        '<p class="' + P + 'route" id="' + P + 'route" hidden><a href="#" target="_blank" rel="noopener">Open the whole route in Google Maps</a></p>' +
      '</div>' +
      '<div class="cn-fallback" id="' + P + 'fallback" hidden><label for="' + P + 'fallback-text" class="cn-fallback-label">This browser blocked copying. The text below is selected: choose Copy to keep it.</label><textarea id="' + P + 'fallback-text" class="cn-fallback-text" readonly rows="8"></textarea></div>' +
      (src.toast ? '' : '<p class="cn-toast ' + P + 'toast" id="' + P + 'toast" role="status" hidden></p>');

    var $ = function (id) { return el.querySelector('#' + P + id); };
    var note = $('note'), toast = src.toast || $('toast'), fb = $('fallback'), fbText = $('fallback-text'), toastT = 0;
    var peek = $('peek'), peekLabel = $('peek-label'), peekText = $('peek-text'), peekCopy = $('peek-copy'), peekCopyL = peekCopy.querySelector('.' + P + 'peek-copy-l');
    var fmtBox = $('fmt'), route = $('route'), mailRow = $('mailrow'), mailPanel = $('mail'), email = $('email'), emailErr = $('email-error');
    var peekLi = document.createElement('li'); peekLi.className = P + 'peek-li'; peekLi.appendChild(peek);
    var peekOn = null;

    function say(msg) {
      toast.hidden = true; void toast.offsetWidth; toast.textContent = msg; toast.hidden = false;
      clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 2600);
    }
    function mark(tile) {
      unmark();
      tile.classList.add('is-copied');
      clearTimeout(tile._t); tile._t = setTimeout(function () { tile.classList.remove('is-copied'); }, 2400);
    }
    // Says it copied only once the browser has (24 Dec 2026); done is anything else to show then. Of two copies in quick
    // succession only the latest is reported, and a blocked one takes away what an earlier copy still says
    var copyN = 0;
    function unmark() { el.querySelectorAll('.is-copied').forEach(function (t) { t.classList.remove('is-copied'); }); }
    function copy(text, tile, msg, done) {
      var n = ++copyN;
      fb.hidden = true;
      function ok() { if (n !== copyN) return; mark(tile); say(msg); if (done) done(); }
      function fallback() { if (n !== copyN) return; unmark(); toast.hidden = true; fb.hidden = false; fbText.value = text; fbText.focus(); fbText.select(); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    }
    function cells(sep) {
      return (src.table ? src.table() : []).map(function (r) {
        return r.map(function (v) {
          v = String(v == null ? '' : v);
          return sep === ',' ? (/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v) : v.replace(/[\t\n]/g, ' ');
        }).join(sep);
      });
    }
    function download() {
      var name = src.fileName ? src.fileName('csv') : 'your-plan.csv';
      try {
        var a = document.createElement('a'), url = URL.createObjectURL(new Blob(['﻿' + cells(',').join('\r\n')], { type: 'text/csv;charset=utf-8' }));
        a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        mark($('csv')); say('Downloaded ' + name);
      } catch (x) { say('This browser blocked the download.'); }
    }
    // Opens where the person is: the sheet scrolls only as far as needed to show the top of what opened
    function into(x) {
      var sc = src.scroller; if (!sc) return;
      var sr = sc.getBoundingClientRect(), pr = x.getBoundingClientRect(), room = sr.bottom - 80;
      if (pr.top + Math.min(pr.height, 160) > room) sc.scrollTo({ top: sc.scrollTop + (pr.top + Math.min(pr.height, 160) - room), behavior: reduce.matches ? 'auto' : 'smooth' });
    }
    function format() { return formats.filter(function (f) { return f.id === fmt; })[0] || formats[0]; }
    /* The links a line of the full plan carries: the calendar and map item the line names. Where a line holds several names
       ("Cabramatta: before or after England v Wales") the one it starts with is its own, and of two that start together
       the longer. An item no line names is listed after the text, so nothing loses its links. */
    function lineLinks(line, cal, places, used) {
      function hit(list) {
        return list.filter(function (x) { return x.what && line.indexOf(x.what) > -1; })
          .sort(function (a, b) { return line.indexOf(a.what) - line.indexOf(b.what) || b.what.length - a.what.length; })[0] || null;
      }
      if (!/^\s*[-•]/.test(line)) return null;
      var c = hit(cal), m = hit(places); if (!c && !m) return null;
      // a line is one thing: a calendar item and a place that are named apart on it are not both its own
      if (c && m && c.what !== m.what) { if (line.indexOf(c.what) <= line.indexOf(m.what)) m = null; else c = null; }
      if (c) used.push(c); if (m) used.push(m);
      return { c: c, m: m ? mapOf(m) : null };
    }
    function mapOf(m) {
      if (m.google) return m;
      var q = encodeURIComponent(m.q || ''); return { what: m.what, google: 'https://www.google.com/maps/search/?api=1&query=' + q, apple: 'https://maps.apple.com/?q=' + q };
    }
    function a(href, label, say) { return '<a href="' + esc(href) + '" target="_blank" rel="noopener" aria-label="' + say + ', opens in a new tab">' + label + '</a>'; }
    function linked(f) {
      var out = f.text().split('\n').map(function (line) { return { line: line, l: null }; });
      if (!f.links) return out;
      var cal = src.cal ? src.cal() : [], places = src.places ? src.places() : [], used = [], rest = {}, order = [];
      out.forEach(function (x) { x.l = lineLinks(x.line, cal, places, used); });
      cal.forEach(function (c) { if (used.indexOf(c) < 0) { rest[c.what] = { c: c, m: null, when: c.when }; order.push(c.what); } });
      places.forEach(function (m) { if (used.indexOf(m) > -1) return; if (rest[m.what]) rest[m.what].m = mapOf(m); else { rest[m.what] = { c: null, m: mapOf(m), when: m.when }; order.push(m.what); } });
      if (order.length) { out.push({ line: '', l: null }, { line: 'Also in your plan', l: null }); order.forEach(function (w) { out.push({ line: '- ' + w + (rest[w].when ? ': ' + rest[w].when : ''), l: rest[w] }); }); }
      return out;
    }
    // What Copy copies: the text, with one Google Maps link under each line that has a place
    function fmtText(f) {
      return linked(f).map(function (x) { return x.line + (x.l && x.l.m ? '\n  Map: ' + x.l.m.google : ''); }).join('\n');
    }
    function fmtShow() {
      var f = format(); if (!f) return;
      fmtBox.querySelectorAll('[data-fmt]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.fmt === fmt ? 'true' : 'false'); });
      peekLabel.textContent = f.label; peekCopyL.textContent = 'Copy';
      // One block a line, so a line's links sit straight under it
      peekText.innerHTML = linked(f).map(function (x) {
        var h = '<span class="' + P + 'l">' + esc(x.line) + '\n</span>'; if (!x.l) return h;   // the line break stays in the text, for anyone who selects it
        var nm = esc((x.l.c || x.l.m).what), g = '';
        if (x.l.c) g += '<span class="' + P + 'ln-g">Calendar: ' + a(x.l.c.google, 'Google', 'Add ' + nm + ' to Google Calendar') + a(x.l.c.outlook, 'Outlook', 'Add ' + nm + ' to Outlook') + '</span>';
        if (x.l.m) g += '<span class="' + P + 'ln-g">Map: ' + a(x.l.m.google, 'Google', 'Open ' + nm + ' in Google Maps') + a(x.l.m.apple, 'Apple', 'Open ' + nm + ' in Apple Maps') + '</span>';
        return h + '<span class="' + P + 'ln">' + g + '</span>';
      }).join('');
      peekText.scrollTop = 0;
      var u = f.links && src.route && (src.places ? src.places() : []).length > 1 ? src.route() : null;
      route.hidden = !u; if (u) route.firstChild.href = u;
    }
    function peekFill() { fmtShow(); }
    function peekClose() {
      peek.hidden = true; peekOn = null; if (peekLi.parentNode) peekLi.remove();
      el.querySelectorAll('[aria-controls="' + P + 'peek"]').forEach(function (t) { t.setAttribute('aria-expanded', 'false'); });
    }
    function mailSet(open) {
      mailPanel.hidden = !open; mailRow.setAttribute('aria-expanded', open ? 'true' : 'false');
      mailPanel.parentNode.classList.toggle('is-open', open);
    }
    function peekOpen(r) {
      if (peekOn === r) { peekClose(); return; }
      peekClose(); mailSet(false); fb.hidden = true;
      peekOn = r; r.setAttribute('aria-expanded', 'true');
      r.parentNode.after(peekLi);
      peekFill();
      peek.hidden = false;
      into(peek);
    }
    function send() {
      var to = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) { email.setAttribute('aria-invalid', 'true'); emailErr.hidden = false; email.focus(); return; }
      email.removeAttribute('aria-invalid'); emailErr.hidden = true;
      $('sent-text').textContent = 'Sent to ' + to;
      note.textContent = NOTE_SENT(to);
      el.classList.add('is-sent');
      $('again').focus({ preventScroll: true });
    }

    fmtBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fmt]'); if (!b || b.dataset.fmt === fmt) return;
      fmt = b.dataset.fmt; fb.hidden = true; fmtShow();
    });
    peekCopy.addEventListener('click', function () {
      if (!peekOn || peekOn.id !== P + 'copy') return;
      var f = format();
      clearTimeout(peekCopy._t); peekCopyL.textContent = 'Copy';
      copy(fmtText(f), peekOn, f.msg, function () {
        if (format() !== f) return;   // another format is showing by now: its button has copied nothing
        peekCopyL.textContent = 'Copied'; peekCopy._t = setTimeout(function () { peekCopyL.textContent = 'Copy'; }, 2400);
      });
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      switch (b.id.slice(P.length)) {
        case 'mailrow':
          var open = mailPanel.hidden; peekClose(); mailSet(open);
          if (open) { into(mailPanel); setTimeout(function () { (el.classList.contains('is-sent') ? $('again') : email).focus({ preventScroll: true }); }, 0); }
          break;
        case 'share':
          // The phone's own share options; where there are none, the plan is copied instead
          var d = src.share ? src.share() : {};
          if (navigator.share) navigator.share(d).then(function () { mark(b); }, function () { /* closed without sharing: nothing to say */ });
          else copy(d.text || '', b, 'Sharing is not available here, so your plan is copied.');
          break;
        case 'group': if (group) copy(fmtText(group), b, group.msg); break;
        case 'link': copy(src.link ? src.link() : location.href, b, 'Link copied. It opens this plan as it is now.'); break;
        case 'csv': download(); break;
        case 'sheet': copy(cells('\t').join('\n'), b, 'Copied for your spreadsheet. Paste into cells.'); break;
        case 'copy': peekOpen(b); break;
        case 'send': send(); break;
        case 'again': el.classList.remove('is-sent'); note.textContent = ''; email.focus(); break;
      }
    });
    email.addEventListener('input', function () { if (email.getAttribute('aria-invalid')) { email.removeAttribute('aria-invalid'); emailErr.hidden = true; } });
    email.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });

    return {
      el: el,
      reset: function () { copyN++; fb.hidden = true; toast.hidden = true; peekClose(); mailSet(false); fmt = formats.length ? formats[0].id : ''; },
      refresh: function () { if (peekOn) peekFill(); }
    };
  }
  window.tpShare = { create: create };
})();
