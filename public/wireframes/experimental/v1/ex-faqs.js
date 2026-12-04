/* COPY of masters/faqs/faqs.js for Experimental (ex-), made 2026-12-04 by npm run component:copy. Don't edit: change the master and copy again. master:5461eb4299f1 copy:2ddf0ab366a8 */
/* Rugby World Cup 2027 FAQs (answers supplied 22 Nov 2026; the master since 2 Dec 2026, from Phase 1's copy). Draws the questions into
   the page's #tp-faq, each opening and closing on its own. The page's own script runs after it and can open one (the fan
   festivals link). Needs nothing from the page but #tp-faq. */
(function () {
  'use strict';
  var faq = document.getElementById('tp-faq');
  if (!faq) return;
  function esc(x) { return String(x).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

  /* The questions and answers as the user gave them, links included. An answer is a list of paragraphs; [text](url)
     marks a link, which opens in a new tab and says so to screen readers. */
  /* The stadiums, by the one name each goes by (3 Dec 2026, asked for): VENUE is the page's venue-name lookup
     (window.cnVenue, concepts-fixtures.js) in Phase 1 and Experimental; null in Phase 2, which keeps the answer as supplied
     (prototypes.json). */
  var VN = window.cnVenue;
  var STADIUMS = VN ? VN('Sydney Football Stadium') + ', ' + VN('Stadium Australia') + ' and ' + VN('Newcastle Stadium') :
    'Sydney Football Stadium, Accor Stadium (Stadium Australia) and Newcastle Stadium';
  var FAQ = [
    ['How can I buy Rugby World Cup 2027 tickets?', [
      'Tickets are on sale now, subject to availability, and only through official [Rugby World Cup 2027](https://rwc2027.rugbyworldcup.com/) ticketing channels.']],
    ['Will there be fan festivals?', [
      'Fan festivals are planned across the host cities, including Sydney and [Newcastle](https://www.visitnsw.com/destinations/north-coast/newcastle-area). Locations, dates and programming will be announced closer to the tournament on the official website.']],
    ['What can I do before or after a match?', [
      'Make match day part of a bigger NSW trip: Sydney’s [harbour](https://www.sydney.com/destinations/sydney/sydney-city/sydney-harbour), [beaches](https://www.sydney.com/things-to-do/beaches-and-water-activities), [dining](https://www.sydney.com/things-to-do/food-and-drink) and [neighbourhoods](https://www.sydney.com/destinations), or Newcastle’s [best beaches](https://www.visitnsw.com/articles/different-ways-to-play-at-newcastles-best-beaches), [hikes](https://www.visitnsw.com/articles/best-hikes-and-walks-in-newcastle) and [food and drink](https://www.visitnsw.com/articles/food-and-drink-experiences-in-newcastle). There is also time for a [day trip](https://www.sydney.com/articles/best-day-trips-from-sydney).']],
    ['How do I get to Rugby World Cup 2027 matches in NSW?', [
      'Public transport is the easy way to get to matches in Sydney and Newcastle. Plan your journey to ' + STADIUMS + ' with the Transport for NSW [Trip Planner](https://transportnsw.info/trip-planner); event transport details come closer to the tournament. Hiring a car? See [car hire and driving in NSW](https://www.sydney.com/travel-information/car-rentals-and-driving).']],
    ['Can I visit both Sydney and Newcastle during the tournament?', [
      'Yes. They are around 160km apart, by train or on a road trip through the [Central Coast](https://www.visitnsw.com/destinations/central-coast) and [Hunter Valley](https://www.visitnsw.com/destinations/hunter/hunter-valley).']],
    ['What else can I see and do in NSW during Rugby World Cup 2027?', [
      'Plenty beyond the host cities: a coastal [road trip](https://www.visitnsw.com/things-to-do/drives-and-road-trips), the [wineries of the Hunter Valley](https://www.visitnsw.com/articles/sip-through-hunter-valleys-best-wineries-and-cellar-doors), the [Blue Mountains](https://www.visitnsw.com/destinations/blue-mountains) or [regional NSW](https://www.visitnsw.com/destinations/country-nsw). Our [travel inspiration articles](https://www.visitnsw.com/articles) help you start planning.']]
  ];
  // Plain text with [text](url) links: the text is escaped, each link opens in a new tab and says so
  function linked(t) {
    var out = '', re = /\[([^\]]+)\]\((https?:[^)\s]+)\)/g, last = 0, m;
    while ((m = re.exec(t))) {
      out += esc(t.slice(last, m.index)) + '<a class="tp-faq-link" href="' + esc(m[2]) + '" target="_blank" rel="noopener">' + esc(m[1]) + '<span class="visually-hidden"> (opens in a new tab)</span></a>';
      last = re.lastIndex;
    }
    return out + esc(t.slice(last));
  }
  /* FANS (3 Dec 2026, asked for): false in Phase 1, which has no data yet for fan zones, villages or places to watch the
     matches, so the fan festivals question is left out there until it has (prototypes.json) */
  if (!true) FAQ = FAQ.filter(function (f) { return !/fan festival/i.test(f[0]); });
  faq.innerHTML = FAQ.map(function (f, i) {
    return '<div class="tp-faq-i"><h4 class="tp-faq-h"><button type="button" class="tp-faq-q" id="tp-faq-q' + i + '" aria-expanded="false" aria-controls="tp-faq-a' + i + '"><span>' + esc(f[0]) + '</span>' +
      '<svg class="tp-faq-chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg></button></h4>' +
      '<div class="tp-faq-a" id="tp-faq-a' + i + '" role="region" aria-labelledby="tp-faq-q' + i + '"><div class="tp-faq-in">' + f[1].map(function (p) { return '<p>' + linked(p) + '</p>'; }).join('') + '</div></div></div>';
  }).join('');
  faq.addEventListener('click', function (e) {
    var b = e.target.closest('.tp-faq-q'); if (!b) return;
    var open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    b.closest('.tp-faq-i').classList.toggle('is-open', open);
  });
})();
