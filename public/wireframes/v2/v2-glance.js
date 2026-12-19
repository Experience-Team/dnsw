/* COPY of masters/glance/glance.js for Phase 1 (v2-), made 2026-12-19 by npm run component:copy. Don't edit: change the master and copy again. master:61d78bb65b8f copy:402f066ff975 */
/* Rugby World Cup 2027 at a glance (15 Dec 2026, Mopo asked; Figma Home desktop 332:4325): three feature rows on Purple,
   each a Takeover card (The Third Half logo, the fact in big Bold type, its link) beside a big picture, and under each row a
   Ticker band (masters/ticker). Cards alternate: Yellow on the left, Orange on the right, Yellow on the left. No visible
   heading (Mopo: leave it out); the section is named for screen readers. Ends with See all FAQs, which jumps to the FAQs just
   below. The phone is ours: each row stacks,
   picture then card. Draws into the page's <section class="tp-home-sec" id="tp-home-glance"> and runs straight after it.
   Settings: H and HC (the heading levels of the section and of its cards), FANS (the fan zones row: false in
   Phase 1 until it has fan zone data). window.tpFeatureRow(o) gives one row's markup, for anywhere else that wants one. */
(function () {
  var sec = document.getElementById('tp-home-glance');
  if (!sec) return;
  var ARR = '<svg class="tp-fr-arr" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5"/></svg>';
  // One feature row: o.tone (yellow or orange), o.side (left or right: where the card sits on a desktop), o.img (a picture
  // name the phone paints, pv-device.js), o.h, o.p (markup), o.link ({ label, href, attrs }), o.tk ("Lead|Coloured" for the
  // Ticker under it, if any)
  // The arrow keeps to the label's last word, so a label that wraps never leaves it alone on a line (19 Dec 2026)
  function linkLabel(l) { var m = /^([^<]*?)(\S+)(<[\s\S]*)?$/.exec(l); return m ? m[1] + '<span class="tp-fr-end">' + m[2] + ARR + '</span>' + (m[3] || '') : l + ARR; }
  function row(o) {
    return '<div class="tp-fr tp-fr--' + o.tone + ' tp-fr--' + (o.side || 'left') + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' +
        '<div class="tp-fr-card">' +
          '<img class="tp-fr-logo" src="assets/images/tth-stacked.svg" alt="" width="57" height="48">' +
          '<h3 class="tp-fr-h">' + o.h + '</h3>' +
          '<p class="tp-fr-p">' + o.p + '</p>' +
          '<a class="tp-fr-link" href="' + o.link.href + '" ' + (o.link.attrs || '') + '>' + linkLabel(o.link.label) + '</a>' +
        '</div>' +
        '<span class="ph-img tp-fr-img" data-img="' + o.img + '" aria-hidden="true"></span>' +
      '</div>' +
      (o.tk ? '<div data-tk="' + o.tk + '" data-tk-tone="' + o.tone + '"></div>' : '');
  }
  window.tpFeatureRow = row;
  var rows = [
    { tone: 'yellow', side: 'left', img: 'sydneycom_outdoor-cinemas-sydney_2', tk: 'Rugby World Cup 2027|At a glance',
      h: 'Events',
      p: 'Festivals, concerts, markets and shows on in Sydney, Newcastle and across NSW while you are here.',
      link: { label: 'Events on visitnsw.com<span class="visually-hidden"> (opens in a new tab)</span>', href: 'https://www.visitnsw.com/events', attrs: 'target="_blank" rel="noopener"' } },
    { tone: 'orange', side: 'right', img: 'glance-beach', tk: 'Adventure|starts here', fans: true,
      h: 'Fan zones and fan villages.',
      p: 'Watch the matches with a crowd, whichever team you follow. See every fan zone and fan village in Sydney and Newcastle, how to get there and when they are open.',
      link: { label: 'See the fan zones', href: '?a=fan-zones', attrs: 'data-read="fan-zones"' } },
    { tone: 'yellow', side: 'left', img: 'sydneycom_new-sydney-and-nsw-hotels_1', tk: 'Take off|into the sun',
      h: 'Accommodation',
      p: 'Hotels, apartments and places to stay near the stadiums in Sydney and Newcastle.',
      link: { label: 'Accommodation on visitnsw.com<span class="visually-hidden"> (opens in a new tab)</span>', href: 'https://www.visitnsw.com/accommodation', attrs: 'target="_blank" rel="noopener"' } }
  ].filter(function (r) { return !r.fans || (window.v2Fans === true); });
  sec.classList.add('tp-glance');
  sec.setAttribute('aria-labelledby', 'tp-home-glance-title');
  sec.innerHTML = '<h2 class="visually-hidden" id="tp-home-glance-title">Rugby World Cup 2027 at a glance</h2>' +
    rows.map(row).join('');   // See all FAQs, which jumped to the FAQs straight below, removed (19 Dec 2026, Mopo)
  if (window.tpTicker) window.tpTicker(sec);
})();
