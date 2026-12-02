/* Experimental's own article: Fan zones and fan villages (30 Nov 2026), opened by Home's "Fan zones and fan villages" card
   (?a=fan-zones) and built like the other articles; its list of fan zones comes from v1/v1-fanzones.js. Since 2 Dec 2026 the
   other articles are the articles component (v1/concepts-articles.js, a copy of masters/articles), the same in every
   prototype; this one is Experimental's alone and stays out of the grid (grid: false). */
window.TP_ARTICLES.push(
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
);
window.TP_ARTICLES.forEach(function (a) { ['body', 'facts', 'faqs', 'places'].forEach(function (k) { if (!a[k]) a[k] = []; }); a.mins = window.TP_ARTICLES.readTime(a); });
