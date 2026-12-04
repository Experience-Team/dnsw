/* COPY of masters/articles/concepts-articles.js for Experimental (ex-), made 2026-12-04 by npm run component:copy. Don't edit: change the master and copy again. master:c7bfe71af586 copy:538d5e66e11d */
/* ARTICLES for Some Post-Match Highlights on Home (the article grid). One master, in masters/articles/, which no page loads; each
   prototype has its own copy (npm run component:copy -- articles <prototype>). Change the master, then copy it.

   2 Dec 2026: the heads and sells supplied by the user (Article heads sells for wireframes.xlsx), with the pictures supplied the
   same day. The categories are written for the prototype. Articles are editorial pages, not products, so they are not in the
   product data contract.

   Each article: slug, cat, title, dek (the sell: under the title on the tile, and the standfirst when the article opens), img
   (the picture's key in assets/images; null where none has been supplied yet, and the tile shows an empty frame) and r (the
   tile picture's shape). The full article is to come for all of them: body, facts, faqs and places are empty, and the article
   page says so. When an article is written, body is its prose ([kind, text], kind h = a heading, p = a paragraph, i = a
   picture as [i, key, what it shows]), and q and answer, facts, faqs and places its reading, SEO and AEO block. */
window.TP_ARTICLES = [
  { slug: 'sydney-opera-house-any-budget', cat: 'Culture', img: 'art-sydney-opera-house-foyer', r: '4 / 3',
    title: '10 ways to experience the Sydney Opera House on any budget',
    dek: 'Order a glass of crisp chardonnay and take in the architectural sails, chug past on the Manly ferry or splash out on tickets to a show in the iconic Joan Sutherland theatre.' },
  { slug: 'newcastle-pubs-watch-the-match', cat: 'Match day', img: null, r: '4 / 5',
    title: 'Best Newcastle pubs to watch the match when you don’t have tickets',
    dek: 'A 100-year-old watering hole, a revamped Art Deco institution with water views, plus cracking steaks and schnitties. Here’s where to join the Newy locals to cheer on your team.' },
  { slug: '72-hours-george-gregan', cat: 'Insider guide', img: 'art-bacon-and-egg-roll', r: '3 / 2',
    title: '72 hours in Sydney with George Gregan',
    dek: 'The Rugby legend reveals his favourite spot for a bacon-and-egg roll, the sports pub with the best view and a far-from-the-crowds beach.' },
  { slug: 'carless-day-trips', cat: 'Day trips', img: 'art-blue-mountains-three-sisters', r: '4 / 3',
    title: '4 carless day trips within hours of your next match',
    dek: 'Hop on the train to see the eucalypt forests of the Blue Mountains, or head south for sleepy beaches and charming coastal villages.' },
  { slug: 'food-cultures-rugby-world-cup-teams', cat: 'Food and drink', img: 'art-hong-kong-french-toast', r: '3 / 2',
    title: 'Where to experience the food cultures of the Rugby World Cup teams',
    dek: 'Try condensed-milk-soaked Hong Kong French toast at a cha chaan teng, Chilean pastries at a bush bakery or join a Fijian dinner party.' },
  { slug: 'sydney-steak-restaurants', cat: 'Food and drink', img: 'art-vitos-sydney-entrance', r: '3 / 2',
    title: '6 restaurants in Sydney to have an outstanding steak',
    dek: 'T-bones with beef fat potatoes, an intimate fine diner where the only cut is bistecca alla Fiorentina, and a swanky New York Italian spot where you half expect to see Sinatra at the next table.' },
  { slug: 'secret-sydney-beaches', cat: 'Coast', img: 'art-boat-clear-water', r: '3 / 4',
    title: 'Secret Sydney beaches only the locals know about',
    dek: 'Some are only accessible on foot, some offer a rare quiet spot for views of Sydney’s icons, one you’ll share with water dragons sunning themselves on the rocks.' },
  { slug: 'newcastle-fish-and-chips', cat: 'Food and drink', img: 'art-newcastle-fish-and-chips', r: '3 / 2',
    title: 'Newcastle’s 5 best fish and chips spots',
    dek: 'Pair natural wines with this Aussie takeaway classic at a locals-favourite spot or perch on the edge of a dock, your family feast wrapped in newspaper and take in golden hour.' },
  { slug: '10-questions-roy-and-hg', cat: 'Interview', img: null, r: '1 / 1',
    title: '10 questions with Roy and HG',
    dek: 'Turning the mic on the minds behind Bludging on the Blindside.' },
  // Fan zones and fan villages (30 Nov 2026 in Experimental; in every prototype since 2 Dec 2026): opened from At a glance's card
  // (?a=fan-zones), not in the grid (grid: false). Its ['fz', city] blocks are the fan zone and fan village cards of that city,
  // drawn by the articles component (window.exArticles.fanCards) from the sample fan spots
  {
    slug: 'fan-zones', grid: false, cat: 'Fan zones', img: 'fan-zone', r: '4 / 5',
    title: 'Fan zones and fan villages',
    dek: 'Every fan zone and fan village in Sydney and Newcastle, whichever team you follow: how to get there, when each is open and what is there.',
    body: [
      ['p', 'You do not need a ticket, or a team, to be part of the tournament. Fan zones and fan villages show the matches on big screens, with food, music and other fans, and they are open to everyone. Match days draw the biggest crowds, but the villages open every day of the tournament.'],
      ['p', 'Sample details: the names, places, transport, opening times and what is there are made up for this prototype.'],
      ['h', 'Sydney'],
      ['fz', 'sydney'],
      ['h', 'Newcastle'],
      ['fz', 'newcastle'],
      ['h', 'Before you go'],
      ['p', 'Fan zones near a stadium open on match days only, so check the day before you set out. The villages open daily across the tournament. Opening times and what is on can change, so check the official tournament website for the latest.']
    ],
    q: 'Where can I watch the Rugby World Cup with other fans in NSW?',
    answer: 'Rugby World Cup 2027 fan zones and fan villages in Sydney and Newcastle show the matches on big screens with food, music and other fans, whichever team you follow. The villages open daily from 1 October to 13 November, and the fan zones near each stadium open on match days.',
    facts: [
      ['Where', 'Sydney and Newcastle'],
      ['Villages', 'Darling Harbour in Sydney and Broadmeadow in Newcastle, open daily'],
      ['Fan zones', 'Circular Quay, Sydney Olympic Park, Moore Park and Newcastle East'],
      ['Cost', 'Free entry'],
      ['Who for', 'Everyone, whichever team you follow']
    ],
    faqs: [
      ['Do I need a ticket to go to a fan zone?', 'No. Fan zones and fan villages are free to enter, and you do not need a match ticket.'],
      ['Which fan zone is nearest each stadium?', 'Sydney Olympic Park has a fan zone for Stadium Australia and Moore Park has one for Sydney Football Stadium. In Newcastle, the village is at Broadmeadow.'],
      ['Can I take children?', 'Yes. The fan zones are family friendly, and the villages have food, music and events for all ages.']
    ],
    places: ['Sydney', 'Circular Quay', 'Darling Harbour', 'Sydney Olympic Park', 'Moore Park', 'Newcastle East', 'Broadmeadow']
  }
];

/* Every article has the same fields: the full article's parts start empty (its page says it is to come) */
window.TP_ARTICLES.forEach(function (a) { ['body', 'facts', 'faqs', 'places'].forEach(function (k) { if (!a[k]) a[k] = []; }); });

/* Read time from everything on the page that is read (about 200 words a minute, at least one), so the tile matches it. An article
   still to come has none (0), and its tile shows no read time */
window.TP_ARTICLES.readTime = function (a) {
  if (!a.body.length) return 0;
  var w = function (t) { return String(t || '').split(/\s+/).filter(Boolean).length; };
  var words = [a.dek, a.q, a.answer].concat(a.body.filter(function (b) { return b[0] === 'h' || b[0] === 'p'; }).map(function (b) { return b[1]; }), a.facts.map(function (f) { return f.join(' '); }),
    a.faqs.map(function (f) { return f.join(' '); })).reduce(function (n, t) { return n + w(t); }, 0);
  return Math.max(1, Math.round(words / 200));
};
window.TP_ARTICLES.forEach(function (a) { a.mins = window.TP_ARTICLES.readTime(a); });
