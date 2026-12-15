/* COPY of masters/glance/glance.js for Phase 1 (v2-), made 2026-12-15 by npm run component:copy. Don't edit: change the master and copy again. master:cf60021c4a6e copy:95d670e94929 */
/* Rugby World Cup 2027 at a glance (15 Dec 2026, Mopo asked; Figma Home desktop 332:4325): three feature rows on Purple,
   each a Takeover card (The Third Half logo, the fact in big Bold type, its link) beside a big picture, and under each row a
   Ticker band (masters/ticker). Cards alternate: Yellow on the left, Orange on the right, Yellow on the left. No visible
   heading (Mopo: leave it out); the section is named for screen readers. Ends with See all FAQs, which jumps to the FAQs just
   below. Figma's pictures are its own (426 by 240, the size Figma gives them out at). The phone is ours: each row stacks,
   picture then card. Draws into the page's <section class="tp-home-sec" id="tp-home-glance"> and runs straight after it.
   Settings: WM (the id of the page's Where the matches are), H and HC (the heading levels of the section and of its cards), FANS (the fan zones row: false in
   Phase 1 until it has fan zone data). window.tpFeatureRow(o) gives one row's markup, for anywhere else that wants one. */
(function () {
  var sec = document.getElementById('tp-home-glance');
  if (!sec) return;
  var ARR = '<svg class="tp-fr-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5"/></svg>';
  // One feature row: o.tone (yellow or orange), o.side (left or right: where the card sits on a desktop), o.img (a picture
  // name the phone paints, pv-device.js), o.h, o.p (markup), o.link ({ label, href, attrs }), o.tk ("Lead|Coloured" for the
  // Ticker under it, if any)
  function row(o) {
    return '<div class="tp-fr tp-fr--' + o.tone + ' tp-fr--' + (o.side || 'left') + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' +
        '<div class="tp-fr-card">' +
          '<img class="tp-fr-logo" src="assets/images/tth-stacked.svg" alt="" width="57" height="48">' +
          '<h3 class="tp-fr-h">' + o.h + '</h3>' +
          '<p class="tp-fr-p">' + o.p + '</p>' +
          '<a class="tp-fr-link" href="' + o.link.href + '" ' + (o.link.attrs || '') + '>' + o.link.label + ARR + '</a>' +
        '</div>' +
        '<span class="ph-img tp-fr-img" data-img="' + o.img + '" aria-hidden="true"></span>' +
      '</div>' +
      (o.tk ? '<div data-tk="' + o.tk + '" data-tk-tone="' + o.tone + '"></div>' : '');
  }
  window.tpFeatureRow = row;
  var rows = [
    { tone: 'yellow', side: 'left', img: 'glance-outback', tk: 'Rugby World Cup 2027|At a glance',
      h: 'Six weeks. Two host cities.',
      p: 'Matches run from 1 October to 13 November 2027 in Sydney and Newcastle, with <span id="tp-glance-n">9 pool matches</span> and <span id="tp-glance-ko">the knockouts</span> in NSW.',
      link: { label: 'See where the matches are', href: '#v2-wm-title', attrs: 'data-home-jump="v2-wm"' } },
    { tone: 'orange', side: 'right', img: 'glance-beach', tk: 'Adventure|starts here', fans: true,
      h: 'Fan zones and fan villages.',
      p: 'Watch the matches with a crowd, whichever team you follow. See every fan zone and fan village in Sydney and Newcastle, how to get there and when they are open.',
      link: { label: 'See the fan zones', href: '?a=fan-zones', attrs: 'data-read="fan-zones"' } },
    { tone: 'yellow', side: 'left', img: 'glance-dusk', tk: 'Take off|into the sun',
      h: 'Leave the car at home.',
      p: 'Trains run from Central to Olympic Park in about 30 minutes, and Moore Park is a walk from Central through Surry Hills. Sydney to Newcastle is just under three hours by train.',
      link: { label: 'Read the match day guide', href: '?a=match-day-sydney', attrs: 'data-read="match-day-sydney"' } }
  ].filter(function (r) { return !r.fans || (window.v2Fans === true); });
  sec.classList.add('tp-glance');
  sec.setAttribute('aria-labelledby', 'tp-home-glance-title');
  sec.innerHTML = '<h2 class="visually-hidden" id="tp-home-glance-title">Rugby World Cup 2027 at a glance</h2>' +
    rows.map(row).join('') +
    '<a class="tp-glance-more" href="#tp-home-faq-title" data-home-jump="tp-home-faq">See all FAQs<svg class="tp-glance-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 3v10M4 9l4 4 4-4"/></svg></a>';
  if (window.tpTicker) window.tpTicker(sec);
})();
