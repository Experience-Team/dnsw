/* COPY of masters/fixtures/concepts-fixtures.js for Phase 2 (ex-), made 2026-12-22 by npm run component:copy. Don't edit: change the master and copy again. master:c8c5e6e3b70c copy:c8c5e6e3b70c */
/* Placeholder fixtures for the Concepts timeline: the 44 matches in the RWC page's fixture list
   (pages/rugby-world-cup.html, #rwc-fixtures), trimmed. d date, t teams (null for knockout matches not yet drawn),
   s stage, v venue, p precinct, k kick-off (Sydney time), a city when the match is outside NSW.
   ticket: the fan has a ticket (prototype: New Zealand v Australia, Sat 9 Oct). Prototype data only. */
window.cnFixtures = [
  {"d": "Sun 3 Oct", "t": "Japan v Samoa", "s": "Pool E", "v": "Newcastle Stadium", "p": "Broadmeadow", "k": "12:15pm"},
  {"d": "Mon 4 Oct", "t": "Fiji v Spain", "s": "Pool C", "v": "Newcastle Stadium", "p": "Broadmeadow", "k": "2:15pm"},
  {"d": "Mon 4 Oct", "t": "Ireland v Portugal", "s": "Pool D", "v": "Sydney Football Stadium", "p": "Moore Park", "k": "5:15pm"},
  {"d": "Sat 9 Oct", "t": "New Zealand v Australia", "s": "Pool A", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "5:10pm", "ticket": true},
  {"d": "Mon 11 Oct", "t": "Uruguay v Portugal", "s": "Pool D", "v": "Newcastle Stadium", "p": "Broadmeadow", "k": "5:15pm"},
  {"d": "Mon 11 Oct", "t": "Italy v Romania", "s": "Pool B", "v": "Sydney Football Stadium", "p": "Moore Park", "k": "7:45pm"},
  {"d": "Sat 16 Oct", "t": "England v Wales", "s": "Pool F", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "7:45pm"},
  {"d": "Sun 17 Oct", "t": "Italy v Georgia", "s": "Pool B", "v": "Newcastle Stadium", "p": "Broadmeadow", "k": "12:15pm"},
  {"d": "Sun 17 Oct", "t": "France v Samoa", "s": "Pool E", "v": "Sydney Football Stadium", "p": "Moore Park", "k": "7:45pm"},
  {"d": "Sat 23 Oct", "t": "2nd Pool C v 2nd Pool F", "s": "Round of 16 (1)", "v": "Sydney Football Stadium", "p": "Moore Park", "k": "2:15pm"},
  {"d": "Sun 24 Oct", "t": null, "s": "Round of 16 (5)", "v": "Sydney Football Stadium", "p": "Moore Park", "k": "2:15pm"},
  {"d": "Sat 30 Oct", "t": null, "s": "Quarter-final 1", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "4:45pm"},
  {"d": "Sun 31 Oct", "t": null, "s": "Quarter-final 4", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "8:00pm"},
  {"d": "Fri 5 Nov", "t": null, "s": "Semi-final 1", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "8:00pm"},
  {"d": "Sat 6 Nov", "t": null, "s": "Semi-final 2", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "8:00pm"},
  {"d": "Fri 12 Nov", "t": null, "s": "Bronze Final", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "7:45pm"},
  {"d": "Sat 13 Nov", "t": null, "s": "Final", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "8:00pm"},
  {"d": "Sat 23 Oct", "t": null, "s": "Round of 16 (2)", "v": "Brisbane Stadium", "p": "Brisbane", "k": "4:45pm", "a": "Brisbane"},
  {"d": "Sat 23 Oct", "t": null, "s": "Round of 16 (3)", "v": "Docklands Stadium", "p": "Melbourne", "k": "7:15pm", "a": "Melbourne"},
  {"d": "Sat 23 Oct", "t": null, "s": "Round of 16 (4)", "v": "Perth Stadium", "p": "Perth", "k": "9:45pm", "a": "Perth"},
  {"d": "Sun 24 Oct", "t": null, "s": "Round of 16 (6)", "v": "Docklands Stadium", "p": "Melbourne", "k": "4:45pm", "a": "Melbourne"},
  {"d": "Sun 24 Oct", "t": null, "s": "Round of 16 (7)", "v": "Brisbane Stadium", "p": "Brisbane", "k": "7:15pm", "a": "Brisbane"},
  {"d": "Sun 24 Oct", "t": null, "s": "Round of 16 (8)", "v": "Perth Stadium", "p": "Perth", "k": "9:45pm", "a": "Perth"},
  {"d": "Sat 30 Oct", "t": null, "s": "Quarter-final 2", "v": "Brisbane Stadium", "p": "Brisbane", "k": "7:45pm", "a": "Brisbane"},
  {"d": "Sun 31 Oct", "t": null, "s": "Quarter-final 3", "v": "Brisbane Stadium", "p": "Brisbane", "k": "5:00pm", "a": "Brisbane"},
  {"d": "Fri 1 Oct", "t": "Australia v Hong Kong China", "s": "Pool A", "v": "Perth Stadium", "p": "Perth", "k": "8:45pm", "a": "Perth"},
  {"d": "Sun 3 Oct", "t": "Scotland v Uruguay", "s": "Pool D", "v": "Docklands Stadium", "p": "Melbourne", "k": "5:15pm", "a": "Melbourne"},
  {"d": "Mon 4 Oct", "t": "Argentina v Canada", "s": "Pool C", "v": "Brisbane Stadium", "p": "Brisbane", "k": "7:45pm", "a": "Brisbane"},
  {"d": "Sat 2 Oct", "t": "New Zealand v Chile", "s": "Pool A", "v": "Perth Stadium", "p": "Perth", "k": "3:15pm", "a": "Perth"},
  {"d": "Sat 2 Oct", "t": "France v USA", "s": "Pool E", "v": "Docklands Stadium", "p": "Melbourne", "k": "5:45pm", "a": "Melbourne"},
  {"d": "Sat 2 Oct", "t": "Wales v Zimbabwe", "s": "Pool F", "v": "Adelaide Oval", "p": "Adelaide", "k": "12:45pm", "a": "Adelaide"},
  {"d": "Sun 3 Oct", "t": "South Africa v Italy", "s": "Pool B", "v": "Adelaide Oval", "p": "Adelaide", "k": "2:45pm", "a": "Adelaide"},
  {"d": "Sat 2 Oct", "t": "England v Tonga", "s": "Pool F", "v": "Brisbane Stadium", "p": "Brisbane", "k": "8:15pm", "a": "Brisbane"},
  {"d": "Sun 3 Oct", "t": "Georgia v Romania", "s": "Pool B", "v": "North Queensland Stadium", "p": "Townsville", "k": "9:15pm", "a": "Townsville"},
  {"d": "Sat 9 Oct", "t": "Chile v Hong Kong China", "s": "Pool A", "v": "North Queensland Stadium", "p": "Townsville", "k": "9:15pm", "a": "Townsville"},
  {"d": "Sat 16 Oct", "t": "Spain v Canada", "s": "Pool C", "v": "North Queensland Stadium", "p": "Townsville", "k": "9:15pm", "a": "Townsville"},
  {"d": "Fri 8 Oct", "t": "Wales v Tonga", "s": "Pool F", "v": "Docklands Stadium", "p": "Melbourne", "k": "6:15pm", "a": "Melbourne"},
  {"d": "Fri 8 Oct", "t": "England v Zimbabwe", "s": "Pool F", "v": "Adelaide Oval", "p": "Adelaide", "k": "8:45pm", "a": "Adelaide"},
  {"d": "Sun 10 Oct", "t": "Ireland v Scotland", "s": "Pool D", "v": "Perth Stadium", "p": "Perth", "k": "8:45pm", "a": "Perth"},
  {"d": "Sat 9 Oct", "t": "France v Japan", "s": "Pool E", "v": "Brisbane Stadium", "p": "Brisbane", "k": "7:45pm", "a": "Brisbane"},
  {"d": "Sun 10 Oct", "t": "South Africa v Georgia", "s": "Pool B", "v": "Brisbane Stadium", "p": "Brisbane", "k": "5:45pm", "a": "Brisbane"},
  {"d": "Sat 9 Oct", "t": "USA v Samoa", "s": "Pool E", "v": "Perth Stadium", "p": "Perth", "k": "3:15pm", "a": "Perth"},
  {"d": "Sat 16 Oct", "t": "Argentina v Fiji", "s": "Pool C", "v": "Adelaide Oval", "p": "Adelaide", "k": "1:45pm", "a": "Adelaide"},
  {"d": "Fri 15 Oct", "t": "Tonga v Zimbabwe", "s": "Pool F", "v": "North Queensland Stadium", "p": "Townsville", "k": "9:15pm", "a": "Townsville"},
  {"d": "Sun 10 Oct", "t": "Fiji v Canada", "s": "Pool C", "v": "Adelaide Oval", "p": "Adelaide", "k": "12:45pm", "a": "Adelaide"},
  {"d": "Fri 15 Oct", "t": "Japan v USA", "s": "Pool E", "v": "Adelaide Oval", "p": "Adelaide", "k": "8:30pm", "a": "Adelaide"},
  {"d": "Fri 15 Oct", "t": "New Zealand v Hong Kong China", "s": "Pool A", "v": "Docklands Stadium", "p": "Melbourne", "k": "5:15pm", "a": "Melbourne"},
  {"d": "Sun 17 Oct", "t": "South Africa v Romania", "s": "Pool B", "v": "Perth Stadium", "p": "Perth", "k": "10:15pm", "a": "Perth"},
  {"d": "Sun 17 Oct", "t": "Ireland v Uruguay", "s": "Pool D", "v": "Docklands Stadium", "p": "Melbourne", "k": "2:45pm", "a": "Melbourne"},
  {"d": "Sat 16 Oct", "t": "Australia v Chile", "s": "Pool A", "v": "Brisbane Stadium", "p": "Brisbane", "k": "4:10pm", "a": "Brisbane"},
  {"d": "Sun 10 Oct", "t": "Argentina v Spain", "s": "Pool C", "v": "Docklands Stadium", "p": "Melbourne", "k": "3:15pm", "a": "Melbourne"},
  {"d": "Sun 17 Oct", "t": "Scotland v Portugal", "s": "Pool D", "v": "Brisbane Stadium", "p": "Brisbane", "k": "5:15pm", "a": "Brisbane"},
];
/* The city each NSW stadium is in (20 Nov), for the match clash rule: interstate matches name their city in `a`; NSW
   matches take it from their venue here. Proposed `gap` field `city` on a match (docs/product-data-contract.md §17). */
window.cnVenueCity = { 'Sydney Football Stadium': 'Sydney', 'Stadium Australia': 'Sydney', 'Newcastle Stadium': 'Newcastle' };
/* The one name each NSW stadium goes by (3 Dec 2026, asked for), wherever a venue is named: cards, pins, lists, maps
   labels and copied text. The key is the venue as the data stores it (a match's `v`), which never changes; the value is
   the name people see. The default is the non-sponsor name, as tournament venues often drop sponsor names (Stadium
   Australia, not Accor Stadium; Sydney Football Stadium, not Allianz Stadium; Newcastle Stadium, not McDonald Jones
   Stadium). To be confirmed with the team: changing a value here renames the venue everywhere in Phase 1 and
   Experimental. cnVenue(v) gives the name for a venue key, or the key
   itself for one not listed (an interstate stadium). */
window.cnVenueName = { 'Stadium Australia': 'Stadium Australia', 'Sydney Football Stadium': 'Sydney Football Stadium', 'Newcastle Stadium': 'Newcastle Stadium' };
window.cnVenue = function (v) { return (window.cnVenueName && window.cnVenueName[v]) || v; };

/* GAP DATA: real places, indicative details. Pub screenings, fan zones and the Rugby World Cup village are not in
   the live data. Per CLAUDE.md they render from fixtures only, with the pink gap marker (shown with Annotations on).
   Each spot has a name, a type (pub, fan_zone or village), a place and the matches it shows (key: date|teams, as in
   cnFixtures). A match no spot lists has no "where to watch" line: that is the empty state. The pubs and sites are
   real places, but which matches they screen, the fan zone and village sites and their dates are invented for the
   prototype and not confirmed with anyone. NOT IN THE PRODUCT DATA CONTRACT: the spot type and the screening link (which spot shows which
   match) have no contract field; fixture-only for now, as agreed on 13 November 2026. The village has open_from and
   open_to (also fixture-only), assumed open every day between them. Real data is still needed. */
/* FREE-DAY IDEAS for Your days, in order. Since 22 November 2026 they are real places: 35 towns and suburbs from
   concepts-destinations.js (data contract §19, from the town pages on sydney.com and visitnsw.com), in place of the
   invented names of 15 November. Each carries its summary, a travel line and, where the page gives one from that city,
   how to get there; travel times the pages do not state show as to be confirmed. Sydney Opera House is the one idea
   with no row in the spreadsheet: it keeps its placeholder details. kind: half (a half day) or day (a day trip);
   party: who it suits best, from the sheet's Best for (for ordering). No idea is car only (car: false), so the
   invented guided tour line no longer shows. */
(function () {
  var out = [], opera = /* catalogue:opera */{"id":"syd-opera-house","title":"Sydney Opera House","kind":"half","city":"sydney","how":{"mode":"Walk","from":"Circular Quay","mins":null},"party":["solo","couple","friends","family"]}/* end catalogue */;
  (window.cnDestinations || []).forEach(function (d, k) {
    if (k === 2) out.push(opera);   // the user's four keep their order: Manly ferry, Bondi to Coogee walk, Sydney Opera House, The Rocks
    out.push({ id: d.id, title: d.title, kind: d.kind, city: d.city, dest: d, how: { mode: '', from: d.city === 'sydney' ? 'Sydney' : 'Newcastle', mins: null }, party: d.party });
  });
  if (out.indexOf(opera) < 0) out.push(opera);
  window.cnFreeIdeas = out;
})();

/* DUMMY VENUES for Where to watch, until real ones are supplied (dummy names asked for on 15 November 2026, in place of
   Pub A, Club A and so on; they are invented, any likeness to a real venue is chance): no real business
   is named. Spread across areas and three kinds (fan zones, pubs, clubs). Which matches each one screens follows a
   simple rule so the prototype has a realistic mix (fan zones show every match; pubs about two in three; clubs about
   one in two), not real programming. The rule is in cnWatchVenues below. */
(function () {
  var V = /* catalogue:watch */[
  ["Harbour Square Fan Zone","fan_zone","Sydney CBD","sydney"],
  ["Foreshore Park Fan Zone","fan_zone","Newcastle","newcastle"],
  ["The Tanner's Arms","pub","Inner West, Sydney","sydney"],
  ["The Breakwater Hotel","pub","Eastern Suburbs, Sydney","sydney"],
  ["The River Oak Hotel","pub","Parramatta","sydney"],
  ["The Wattle Tree Inn","pub","North Shore, Sydney","sydney"],
  ["The Coal Wharf Hotel","pub","Newcastle","newcastle"],
  ["Westvale Rugby Club","club","Western Sydney","sydney"],
  ["Headland Surf Life Saving Club","club","Northern Beaches, Sydney","sydney"],
  ["Lakeside Leagues Club","club","Lake Macquarie","newcastle"],
  ["Escarpment Bowls Club","club","Wollongong","sydney"]
]/* end catalogue */;
  var F = window.cnFixtures || [];
  window.cnWatchVenues = V.map(function (v, j) {
    var shows = [];
    F.forEach(function (f, i) {
      if (!f.t) return; // teams to be decided: no screening listed yet
      var on = v[1] === 'fan_zone' || (v[1] === 'pub' ? (i + j) % 3 !== 0 : (i + j) % 2 === 0);
      if (on) shows.push(f.d + '|' + f.t);
    });
    return { name: v[0], type: v[1], place: v[2], city: v[3], placeholder: true, shows: shows };
  });
})();

/* Earlier screening data (real places, invented screenings), no longer used by Where to watch: kept for reference */
window.cnWatchSpots = [
  { name: 'Darling Harbour fan zone', type: 'fan_zone', place: 'Tumbalong Park, Sydney', shows: ['Fri 1 Oct|Australia v Hong Kong China', 'Sat 2 Oct|New Zealand v Chile', 'Sat 2 Oct|Argentina v Canada', 'Sun 3 Oct|England v Tonga', 'Sat 9 Oct|Ireland v Scotland', 'Sat 16 Oct|Australia v Chile'] },
  { name: 'Rugby village, Foreshore Park', type: 'village', place: 'Foreshore Park, Newcastle', open_from: '2027-10-01', open_to: '2027-11-13', shows: ['Fri 1 Oct|Australia v Hong Kong China', 'Sat 16 Oct|Australia v Chile', 'Sat 9 Oct|France v Japan'] },
  { name: 'Golden Barley Hotel', type: 'pub', place: 'Enmore, Sydney', shows: ['Fri 1 Oct|Australia v Hong Kong China', 'Sat 2 Oct|Scotland v Uruguay', 'Sat 9 Oct|New Zealand v Australia', 'Sat 9 Oct|England v Zimbabwe', 'Sat 16 Oct|England v Wales', 'Sat 16 Oct|Australia v Chile'] },
  { name: 'Lord Nelson Brewery Hotel', type: 'pub', place: 'The Rocks, Sydney', shows: ['Sun 3 Oct|Wales v Zimbabwe', 'Fri 8 Oct|Wales v Tonga', 'Sat 9 Oct|Ireland v Scotland', 'Mon 4 Oct|Ireland v Portugal', 'Sat 30 Oct|Quarter-final 1', 'Sat 13 Nov|Final'] },
  { name: 'Marrickville Tavern', type: 'pub', place: 'Marrickville, Sydney', shows: ['Sun 3 Oct|Japan v Samoa', 'Sat 9 Oct|France v Japan', 'Sun 17 Oct|France v Samoa', 'Thu 14 Oct|Fiji v Canada', 'Sun 10 Oct|Argentina v Fiji'] }
];

/* GAP DATA: real places with indicative details, for "Suits your 3rd half". Shaped like the product data contract's shared record
   (§1: id, type, title, address.suburb, links) plus availability (§4, gap), pricing (§5, gap) and distance_to_venue
   (§7, gap, derived). venue_ref names the stadium, as cnFixtures does (v). Titles are real places; their opening hours, prices
   and distances are indicative, not confirmed; links go nowhere and nothing is booked (links.booking is null on every record). distance_to_venue also carries walking_minutes and
   transit_minutes: NOT IN THE CONTRACT (it has km only, and notes that a walking or transit time can replace it later),
   fixture-only, preferred over km on the cards as agreed on 13 November 2026. Real listings, opening hours on the
   dates, distances and travel times are still needed. */
window.cnThirdHalf = /* catalogue:product */[
  {"id":"ph-sa-cafe","type":"food_and_drink","title":"Armory Wharf Cafe","address":{"suburb":"Sydney Olympic Park","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"mon","opens":"07:00","closes":"15:00"},{"day":"tue","opens":"07:00","closes":"15:00"},{"day":"wed","opens":"07:00","closes":"15:00"},{"day":"thu","opens":"07:00","closes":"15:00"},{"day":"fri","opens":"07:00","closes":"15:00"},{"day":"sat","opens":"07:00","closes":"15:00"},{"day":"sun","opens":"07:00","closes":"15:00"}]},"pricing":{"is_free":false,"band":"$"},"distance_to_venue":{"venue_ref":"Stadium Australia","km":2.2,"label":"the stadium","walking_minutes":26,"transit_minutes":8}},
  {"id":"ph-sa-park","type":"attraction","title":"Brickpit Ring Walk","address":{"suburb":"Sydney Olympic Park","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"mon","opens":"06:00","closes":"20:00"},{"day":"tue","opens":"06:00","closes":"20:00"},{"day":"wed","opens":"06:00","closes":"20:00"},{"day":"thu","opens":"06:00","closes":"20:00"},{"day":"fri","opens":"06:00","closes":"20:00"},{"day":"sat","opens":"06:00","closes":"20:00"},{"day":"sun","opens":"06:00","closes":"20:00"}]},"pricing":{"is_free":true,"band":""},"distance_to_venue":{"venue_ref":"Stadium Australia","km":0.9,"label":"the stadium","walking_minutes":11,"transit_minutes":null}},
  {"id":"ph-sa-bar","type":"food_and_drink","title":"Waterview in Bicentennial Park","address":{"suburb":"Sydney Olympic Park","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"thu","opens":"16:00","closes":"23:59"},{"day":"fri","opens":"16:00","closes":"23:59"},{"day":"sat","opens":"16:00","closes":"23:59"},{"day":"sun","opens":"16:00","closes":"23:59"}]},"pricing":{"is_free":false,"band":"$$"},"distance_to_venue":{"venue_ref":"Stadium Australia","km":1.6,"label":"the stadium","walking_minutes":19,"transit_minutes":null}},
  {"id":"ph-sfs-cafe","type":"food_and_drink","title":"Bourke Street Bakery","address":{"suburb":"Surry Hills","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"mon","opens":"06:30","closes":"14:00"},{"day":"tue","opens":"06:30","closes":"14:00"},{"day":"wed","opens":"06:30","closes":"14:00"},{"day":"thu","opens":"06:30","closes":"14:00"},{"day":"fri","opens":"06:30","closes":"14:00"},{"day":"sat","opens":"06:30","closes":"14:00"},{"day":"sun","opens":"06:30","closes":"14:00"}]},"pricing":{"is_free":false,"band":"$"},"distance_to_venue":{"venue_ref":"Sydney Football Stadium","km":1.5,"label":"the stadium","walking_minutes":18,"transit_minutes":null}},
  {"id":"ph-sfs-gallery","type":"attraction","title":"White Rabbit Gallery","address":{"suburb":"Chippendale","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"tue","opens":"10:00","closes":"17:00"},{"day":"wed","opens":"10:00","closes":"17:00"},{"day":"thu","opens":"10:00","closes":"17:00"},{"day":"fri","opens":"10:00","closes":"17:00"},{"day":"sat","opens":"10:00","closes":"17:00"},{"day":"sun","opens":"10:00","closes":"17:00"}]},"pricing":{"is_free":true,"band":""},"distance_to_venue":{"venue_ref":"Sydney Football Stadium","km":3.2,"label":"the stadium","walking_minutes":38,"transit_minutes":15}},
  {"id":"ph-sfs-dining","type":"food_and_drink","title":"Entertainment Quarter","address":{"suburb":"Moore Park","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"mon","opens":"11:30","closes":"23:00"},{"day":"tue","opens":"11:30","closes":"23:00"},{"day":"wed","opens":"11:30","closes":"23:00"},{"day":"thu","opens":"11:30","closes":"23:00"},{"day":"fri","opens":"11:30","closes":"23:00"},{"day":"sat","opens":"11:30","closes":"23:00"},{"day":"sun","opens":"11:30","closes":"23:00"}]},"pricing":{"is_free":false,"band":"$$"},"distance_to_venue":{"venue_ref":"Sydney Football Stadium","km":0.8,"label":"the stadium","walking_minutes":10,"transit_minutes":null}},
  {"id":"ph-ncl-cafe","type":"food_and_drink","title":"Darby Street cafés","address":{"suburb":"Cooks Hill","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"mon","opens":"07:00","closes":"14:30"},{"day":"tue","opens":"07:00","closes":"14:30"},{"day":"wed","opens":"07:00","closes":"14:30"},{"day":"thu","opens":"07:00","closes":"14:30"},{"day":"fri","opens":"07:00","closes":"14:30"},{"day":"sat","opens":"07:00","closes":"14:30"},{"day":"sun","opens":"07:00","closes":"14:30"}]},"pricing":{"is_free":false,"band":"$"},"distance_to_venue":{"venue_ref":"Newcastle Stadium","km":4.1,"label":"the stadium","walking_minutes":49,"transit_minutes":15}},
  {"id":"ph-ncl-beach","type":"attraction","title":"Bathers Way","address":{"suburb":"Newcastle","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"mon","opens":"06:00","closes":"19:00"},{"day":"tue","opens":"06:00","closes":"19:00"},{"day":"wed","opens":"06:00","closes":"19:00"},{"day":"thu","opens":"06:00","closes":"19:00"},{"day":"fri","opens":"06:00","closes":"19:00"},{"day":"sat","opens":"06:00","closes":"19:00"},{"day":"sun","opens":"06:00","closes":"19:00"}]},"pricing":{"is_free":true,"band":""},"distance_to_venue":{"venue_ref":"Newcastle Stadium","km":6,"label":"the stadium","walking_minutes":72,"transit_minutes":20}},
  {"id":"ph-ncl-bar","type":"food_and_drink","title":"Beaumont Street bars","address":{"suburb":"Hamilton","state":"NSW"},"links":{"website":"#","booking":null},"availability":{"kind":"opening_hours","opening_hours":[{"day":"wed","opens":"15:00","closes":"23:59"},{"day":"thu","opens":"15:00","closes":"23:59"},{"day":"fri","opens":"15:00","closes":"23:59"},{"day":"sat","opens":"15:00","closes":"23:59"},{"day":"sun","opens":"15:00","closes":"23:59"}]},"pricing":{"is_free":false,"band":"$$"},"distance_to_venue":{"venue_ref":"Newcastle Stadium","km":1.9,"label":"the stadium","walking_minutes":23,"transit_minutes":null}}
]/* end catalogue */;

/* GAP DATA, FIXTURE-ONLY: curated trips for "Around your matches" (free days between matches). A curated trip is NOT
   in the product data contract: it is a proposed record (docs/proposal-curated-trips.md), curated by the DNSW team
   from ATDW products and the team's own custom products. The regions, stops and places are real; the trips themselves
   (their grouping, open days, price bands and travel times) are indicative, not curated or confirmed by anyone. Links go nowhere and
   nothing is booked.
   Shape: id, kind ('day' | 'long'), nights (long only), title, summary, region, bases (where it starts from:
   'sydney' | 'newcastle'), on_the_way (suits a stretch between a Newcastle match and a Sydney match), travel (per
   base: mode and minutes, generalising travel_time_from_cbd_minutes to more than one origin), and stops. Each stop is
   either an ATDW product reference (source 'atdw') or a custom DNSW product (source 'custom'), with the fields a
   card needs: title, type, suburb, open days and a price band. The trip's open days and price band are worked out
   from its stops (concepts-third-half.js), not written by hand. */
window.cnTrips = /* catalogue:trips */[
  {"id":"trip-blue-mountains","kind":"day","title":"Blue Mountains day out","region":"Blue Mountains","summary":"Lookouts, a bushwalk and lunch in a mountain village, back by evening.","bases":["sydney"],"travel":{"sydney":{"mode":"train","minutes":120}},"stops":[{"source":"atdw","ref":"atdw:placeholder-echo-point-lookout","title":"Echo Point lookout","type":"attraction","suburb":"Katoomba","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"custom","ref":null,"title":"Prince Henry Cliff Walk","type":"attraction","suburb":"Leura","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":20},{"source":"atdw","ref":"atdw:placeholder-leura-mall-caf-s","title":"Leura Mall cafés","type":"food_and_drink","suburb":"Leura","days":["wed","thu","fri","sat","sun","mon"],"band":"$$","minutes_from_start":25}]},
  {"id":"trip-royal-np","kind":"day","title":"Royal National Park coast walk","region":"Royal National Park","summary":"A coastal track, a swim spot and fish and chips by the water.","bases":["sydney"],"travel":{"sydney":{"mode":"train","minutes":60}},"stops":[{"source":"custom","ref":null,"title":"The Coast Track","type":"attraction","suburb":"Royal National Park","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-bundeena-village-caf-s","title":"Bundeena village cafés","type":"food_and_drink","suburb":"Bundeena","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":30}]},
  {"id":"trip-port-stephens","kind":"day","title":"Port Stephens bay day","region":"Port Stephens","summary":"A dolphin cruise, the dunes and a beach lunch.","bases":["newcastle"],"travel":{"newcastle":{"mode":"car","minutes":50}},"stops":[{"source":"atdw","ref":"atdw:placeholder-nelson-bay-dolphin-cruise","title":"Nelson Bay dolphin cruise","type":"tour","suburb":"Nelson Bay","days":["thu","fri","sat","sun","mon"],"band":"$$","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-stockton-bight-sand-dunes-tour","title":"Stockton Bight sand dunes tour","type":"tour","suburb":"Anna Bay","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":25},{"source":"custom","ref":null,"title":"Shoal Bay beach","type":"attraction","suburb":"Shoal Bay","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":15}]},
  {"id":"trip-lake-macquarie","kind":"day","title":"Lake Macquarie by bike","region":"Lake Macquarie","summary":"A flat lakeside ride with a café at each end.","bases":["newcastle"],"travel":{"newcastle":{"mode":"car","minutes":30}},"stops":[{"source":"atdw","ref":"atdw:placeholder-warners-bay-bike-hire","title":"Warners Bay bike hire","type":"hire","suburb":"Warners Bay","days":["fri","sat","sun","mon","tue"],"band":"$","minutes_from_start":0},{"source":"custom","ref":null,"title":"Speers Point Park","type":"attraction","suburb":"Speers Point","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":10}]},
  {"id":"trip-seal-rocks-1n","kind":"long","nights":1,"title":"Seal Rocks overnight","region":"Seal Rocks","summary":"Wild beaches and a lighthouse walk.","bases":["newcastle"],"travel":{"newcastle":{"mode":"car","minutes":105}},"stops":[{"source":"atdw","ref":"atdw:placeholder-sugarloaf-point-lighthouse","title":"Sugarloaf Point Lighthouse","type":"attraction","suburb":"Seal Rocks","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-lighthouse-beach","title":"Lighthouse Beach","type":"attraction","suburb":"Seal Rocks","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":5},{"source":"atdw","ref":"atdw:placeholder-kembali-cafe","title":"Kembali Cafe","type":"food_and_drink","suburb":"Blueys Beach","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":35}]},
  {"id":"trip-seal-rocks-2n","kind":"long","nights":2,"title":"Seal Rocks, 2 nights","region":"Seal Rocks","summary":"Wild beaches and a lighthouse walk. No train or coach goes there, so drive.","bases":["sydney"],"travel":{"sydney":{"mode":"car","minutes":190}},"stops":[{"source":"atdw","ref":"atdw:placeholder-sugarloaf-point-lighthouse","title":"Sugarloaf Point Lighthouse","type":"attraction","suburb":"Seal Rocks","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-lighthouse-beach","title":"Lighthouse Beach","type":"attraction","suburb":"Seal Rocks","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":5},{"source":"atdw","ref":"atdw:placeholder-kembali-cafe","title":"Kembali Cafe","type":"food_and_drink","suburb":"Blueys Beach","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":35}]},
  {"id":"trip-hunter","kind":"long","nights":2,"title":"Hunter Valley, 2 nights","region":"Hunter Valley","summary":"Cellar doors, a long lunch and a hot-air balloon at dawn.","bases":["newcastle","sydney"],"on_the_way":true,"travel":{"newcastle":{"mode":"car","minutes":50},"sydney":{"mode":"car","minutes":120}},"stops":[{"source":"atdw","ref":"atdw:placeholder-pokolbin-cellar-doors","title":"Pokolbin cellar doors","type":"food_and_drink","suburb":"Pokolbin","days":["thu","fri","sat","sun","mon"],"band":"$$","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-hunter-valley-balloon-flight","title":"Hunter Valley balloon flight","type":"tour","suburb":"Pokolbin","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$$","minutes_from_start":5},{"source":"custom","ref":null,"title":"Hunter Valley Gardens","type":"attraction","suburb":"Pokolbin","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":15}]},
  {"id":"trip-south-coast","kind":"long","nights":3,"title":"South Coast, 3 nights","region":"South Coast","summary":"Blowholes, beaches and a whale-watching cruise, by train then car.","bases":["sydney"],"travel":{"sydney":{"mode":"train","minutes":120}},"stops":[{"source":"atdw","ref":"atdw:placeholder-kiama-blowhole","title":"Kiama Blowhole","type":"attraction","suburb":"Kiama","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"custom","ref":null,"title":"Kiama Coast Walk","type":"attraction","suburb":"Kiama","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":20},{"source":"atdw","ref":"atdw:placeholder-jervis-bay-whale-watching-cruise","title":"Jervis Bay whale-watching cruise","type":"tour","suburb":"Huskisson","days":["fri","sat","sun","mon","tue","wed"],"band":"$$","minutes_from_start":70}]},
  {"id":"trip-barrington","kind":"long","nights":1,"title":"Barrington Tops overnight","region":"Barrington Tops","summary":"Rainforest walks and a night in the hills, an hour and a half from Newcastle.","bases":["newcastle"],"travel":{"newcastle":{"mode":"car","minutes":95}},"stops":[{"source":"custom","ref":null,"title":"Barrington Tops rainforest walk","type":"attraction","suburb":"Barrington Tops","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-gloucester-country-pub","title":"Gloucester country pub","type":"food_and_drink","suburb":"Gloucester","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":30}]},
  {"id":"trip-port-stephens-1n","kind":"long","nights":1,"title":"Port Stephens overnight","region":"Port Stephens","summary":"Dolphins, dunes and a summit walk.","bases":["newcastle"],"travel":{"newcastle":{"mode":"car","minutes":60}},"stops":[{"source":"atdw","ref":"atdw:placeholder-tomaree-head-summit-walk","title":"Tomaree Head Summit Walk","type":"attraction","suburb":"Shoal Bay","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-imagine-cruises-dolphin-watch-","title":"Imagine Cruises (dolphin watch)","type":"tour","suburb":"Nelson Bay","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":10},{"source":"atdw","ref":"atdw:placeholder-little-beach-boathouse","title":"Little Beach Boathouse","type":"food_and_drink","suburb":"Nelson Bay","days":["tue","wed","thu","fri","sat","sun"],"band":"$$$","minutes_from_start":15}]},
  {"id":"trip-port-stephens-2n","kind":"long","nights":2,"title":"Port Stephens, 2 nights","region":"Port Stephens","summary":"Dolphins, dunes and a summit walk.","bases":["sydney"],"travel":{"sydney":{"mode":"car","minutes":150}},"stops":[{"source":"atdw","ref":"atdw:placeholder-tomaree-head-summit-walk","title":"Tomaree Head Summit Walk","type":"attraction","suburb":"Shoal Bay","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-imagine-cruises-dolphin-watch-","title":"Imagine Cruises (dolphin watch)","type":"tour","suburb":"Nelson Bay","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":10},{"source":"atdw","ref":"atdw:placeholder-little-beach-boathouse","title":"Little Beach Boathouse","type":"food_and_drink","suburb":"Nelson Bay","days":["tue","wed","thu","fri","sat","sun"],"band":"$$$","minutes_from_start":15}]},
  {"id":"trip-the-entrance-1n","kind":"long","nights":1,"title":"The Entrance overnight","region":"The Entrance","summary":"Ocean baths and a lakeside night out.","bases":["newcastle"],"on_the_way":true,"travel":{"newcastle":{"mode":"car","minutes":75}},"stops":[{"source":"atdw","ref":"atdw:placeholder-norah-head-lighthouse","title":"Norah Head Lighthouse","type":"tour","suburb":"Norah Head","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-the-grant-mcbride-baths","title":"The Grant McBride Baths","type":"attraction","suburb":"The Entrance","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":20},{"source":"atdw","ref":"atdw:placeholder-the-savoy","title":"The Savoy","type":"food_and_drink","suburb":"Long Jetty","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":25}]},
  {"id":"trip-the-entrance-2n","kind":"long","nights":2,"title":"The Entrance, 2 nights","region":"The Entrance","summary":"Ocean baths and a lakeside night out.","bases":["sydney"],"on_the_way":true,"travel":{"sydney":{"mode":"car","minutes":90}},"stops":[{"source":"atdw","ref":"atdw:placeholder-norah-head-lighthouse","title":"Norah Head Lighthouse","type":"tour","suburb":"Norah Head","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-the-grant-mcbride-baths","title":"The Grant McBride Baths","type":"attraction","suburb":"The Entrance","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":20},{"source":"atdw","ref":"atdw:placeholder-the-savoy","title":"The Savoy","type":"food_and_drink","suburb":"Long Jetty","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":25}]},
  {"id":"trip-hawkesbury-2n","kind":"long","nights":2,"title":"Hawkesbury, 2 nights","region":"Hawkesbury","summary":"Heritage towns, river views and cider.","bases":["sydney"],"travel":{"sydney":{"mode":"car","minutes":60}},"stops":[{"source":"atdw","ref":"atdw:placeholder-windsor-heritage-highlights-walk","title":"Windsor Heritage Highlights walk","type":"attraction","suburb":"Windsor","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-vale-of-avoca-lookout","title":"Vale of Avoca lookout","type":"attraction","suburb":"Grose Vale","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":30},{"source":"atdw","ref":"atdw:placeholder-bilpin-cider-co","title":"Bilpin Cider Co","type":"food_and_drink","suburb":"Bilpin","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":65}]},
  {"id":"trip-byron-bay-2n","kind":"long","nights":2,"title":"Byron Bay, 2 nights","region":"Byron Bay","summary":"Kayak with dolphins, then walk the cape. Best with a flight to Ballina Byron, 30 minutes from town.","bases":["sydney"],"travel":{"sydney":{"mode":"car","minutes":470}},"stops":[{"source":"atdw","ref":"atdw:placeholder-go-sea-kayak-byron-bay","title":"Go Sea Kayak Byron Bay","type":"tour","suburb":"Byron Bay","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-walgun-cape-byron-walking-track","title":"Walgun Cape Byron walking track","type":"attraction","suburb":"Byron Bay","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":10},{"source":"atdw","ref":"atdw:placeholder-three-blue-ducks-at-the-farm","title":"Three Blue Ducks at The Farm","type":"food_and_drink","suburb":"Ewingsdale","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":25}]},
  {"id":"trip-bellingen-2n","kind":"long","nights":2,"title":"Bellingen, 2 nights","region":"Bellingen","summary":"Rainforest walks and a night in the hills. Best with a flight to Coffs Harbour, then a 30-minute drive.","bases":["sydney"],"travel":{"sydney":{"mode":"car","minutes":320}},"stops":[{"source":"atdw","ref":"atdw:placeholder-bellingen-canoe-adventures","title":"Bellingen Canoe Adventures","type":"tour","suburb":"Fernmount","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-old-butter-factory-cafe","title":"Old Butter Factory Cafe","type":"food_and_drink","suburb":"Bellingen","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":10},{"source":"atdw","ref":"atdw:placeholder-skywalk-lookout-dorrigo-rainforest-centre-","title":"Skywalk lookout (Dorrigo Rainforest Centre)","type":"attraction","suburb":"Dorrigo Mountain","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"","minutes_from_start":55}]},
  {"id":"trip-bowral-2n","kind":"long","nights":2,"title":"Bowral, 2 nights","region":"Bowral","summary":"Cricket, cool-climate wine and waterfalls.","bases":["sydney"],"travel":{"sydney":{"mode":"car","minutes":90}},"stops":[{"source":"atdw","ref":"atdw:placeholder-bradman-museum","title":"Bradman Museum","type":"attraction","suburb":"Bowral","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":0},{"source":"atdw","ref":"atdw:placeholder-centennial-vineyards","title":"Centennial Vineyards","type":"food_and_drink","suburb":"Bowral","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$$","minutes_from_start":10},{"source":"atdw","ref":"atdw:placeholder-fitzroy-falls","title":"Fitzroy Falls","type":"attraction","suburb":"Fitzroy Falls","days":["mon","tue","wed","thu","fri","sat","sun"],"band":"$","minutes_from_start":40}]}
]/* end catalogue */;

/* RWC 2027 host venues: 7 cities, 8 stadiums, 1 Oct to 13 Nov 2027.
   Source: summary supplied 13 Nov 2027; verify against the official RWC 2027 matches page.
   city: plain English name used in chips and copy; cityTraditional: dual name as published.
   nsw: true for the NSW venues (drives In NSW and the city control). */
window.cnVenues = /* catalogue:stadium */[
  {"id":"adelaide-oval","stadium":"Adelaide Oval","city":"Adelaide","cityTraditional":"Adelaide | Tarntanya","state":"South Australia","stateCode":"SA","nsw":false,"matches":{"pool":6,"r16":0,"qf":0,"sf":0,"bronze":0,"final":0}},
  {"id":"brisbane-stadium","stadium":"Brisbane Stadium","city":"Brisbane","cityTraditional":"Brisbane | Meeanjin","state":"Queensland","stateCode":"QLD","nsw":false,"matches":{"pool":6,"r16":2,"qf":2,"sf":0,"bronze":0,"final":0}},
  {"id":"docklands-stadium","stadium":"Docklands Stadium","city":"Melbourne","cityTraditional":"Melbourne | Narrm","state":"Victoria","stateCode":"VIC","nsw":false,"matches":{"pool":6,"r16":2,"qf":0,"sf":0,"bronze":0,"final":0}},
  {"id":"newcastle-stadium","stadium":"Newcastle Stadium","city":"Newcastle","cityTraditional":"Newcastle | Awabakal-Worimi","state":"New South Wales","stateCode":"NSW","nsw":true,"matches":{"pool":4,"r16":0,"qf":0,"sf":0,"bronze":0,"final":0}},
  {"id":"perth-stadium","stadium":"Perth Stadium","city":"Perth","cityTraditional":"Perth | Boorloo","state":"Western Australia","stateCode":"WA","nsw":false,"matches":{"pool":5,"r16":2,"qf":0,"sf":0,"bronze":0,"final":0},"note":"Opening match"},
  {"id":"stadium-australia","stadium":"Stadium Australia","city":"Sydney","cityTraditional":"Sydney | Gadigal/Wangal","state":"New South Wales","stateCode":"NSW","nsw":true,"matches":{"pool":2,"r16":0,"qf":2,"sf":2,"bronze":1,"final":1},"note":"Final, Sat 13 Nov 2027"},
  {"id":"sydney-football-stadium","stadium":"Sydney Football Stadium","city":"Sydney","cityTraditional":"Sydney | Gadigal","state":"New South Wales","stateCode":"NSW","nsw":true,"matches":{"pool":3,"r16":2,"qf":0,"sf":0,"bronze":0,"final":0}},
  {"id":"north-queensland-stadium","stadium":"North Queensland Stadium","city":"Townsville","cityTraditional":"Townsville | Gurambilbarra","state":"Queensland","stateCode":"QLD","nsw":false,"matches":{"pool":4,"r16":0,"qf":0,"sf":0,"bronze":0,"final":0}}
]/* end catalogue */;

/* Getting there and back on a match day: PLACEHOLDER transport details, clearly marked, until real ones are supplied.
   Proposed contract field getting_there.event_day (gap, docs/product-data-contract.md §11), on the venue's record.
   Every stop name, mode and time below is a placeholder except the stadium names and the start point, which is the
   place the person said they are staying (or the venue's default start when they have not said).
   route(venue, start, startCity) gives the legs from that start: a walk to the nearest station unless the start is the
   default one, a train to an interchange, an event service to the stadium stop, and a walk to the gates. */
window.cnMatchTravel = (function () {
  var V = {
    'Stadium Australia':       { city: 'sydney',    default_start: 'Central', default_place: 'Sydney CBD', walk_mins: 8 },
    'Sydney Football Stadium': { city: 'sydney',    default_start: 'Central', default_place: 'Sydney CBD', walk_mins: 8 },
    'Newcastle Stadium':       { city: 'newcastle', default_start: 'Newcastle Interchange', default_place: 'Newcastle', walk_mins: 18 }
  };
  var EVENT_DAY = {
    placeholder: true,
    extra_services: 'Extra services after full time',
    return_note: 'Expect queues for up to 30 min after full time',
    last_service: null,
    ticket_includes_travel: null,
    accessibility: 'Accessible drop-off and entry details to come'
  };
  function h(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 997; return n; }
  function route(venue, start, startCity) {
    var v = V[venue]; if (!v) return null;
    var fromDefault = !start || start === v.default_place, from = fromDefault ? v.default_start : start;
    var cross = !fromDefault && startCity && startCity !== v.city, far = !fromDefault && !startCity;
    /* Real stop names (27 Nov 2026, sandbox; they were made-up junctions and halts). Checked against Transport for NSW and venue pages
       through search extracts: Olympic Park station, reached by the shuttle from Lidcombe outside event services (direct trains run
       from Central on major event days); the Moore Park light rail stop on the L2 Randwick and L3 Kingsford lines, boarded at Central
       Chalmers Street; Broadmeadow station on the Central Coast & Newcastle Line. Every time here is still a sample. */
    var legs = [], local = far ? null : 12 + h(from) % 26;
    // Staying in the ground's own precinct: it is a walk, not a train trip out and back
    var beside = { 'Stadium Australia': 'Sydney Olympic Park', 'Sydney Football Stadium': 'Moore Park' }[venue] === start;
    if (beside) return { venue: venue, from: from, fromDefault: false, mode: 'Walk', legs: [{ mode: 'walk', to: venue, mins: v.walk_mins + 4, gates: true }], mins: v.walk_mins + 4, cross: false, far: false, event_day: EVENT_DAY, placeholder: true };
    if (!fromDefault) legs.push({ mode: 'walk', to: 'Your nearest station', mins: far ? null : 6 + h(from) % 6 });
    if (venue === 'Newcastle Stadium') {
      legs.push({ mode: 'train', to: 'Broadmeadow station', mins: far ? null : cross ? 140 + h(from) % 30 : fromDefault ? 5 : local, intercity: cross || far });
    } else {
      if (cross || far) legs.push({ mode: 'train', to: 'Central station', mins: far ? null : 140 + h(from) % 30, intercity: true });
      if (venue === 'Stadium Australia') {
        legs.push({ mode: 'train', to: 'Lidcombe station', mins: far ? null : fromDefault || cross ? 18 : local });
        legs.push({ mode: 'train', label: 'Olympic Park line shuttle', to: 'Olympic Park station', mins: 8 });
      } else {
        if (!fromDefault && !cross && !far) legs.push({ mode: 'train', to: 'Central station', mins: local });
        legs.push({ mode: 'light', to: 'Moore Park light rail stop', mins: 8 });
      }
    }
    legs.push({ mode: 'walk', to: venue, mins: v.walk_mins, gates: true });
    var total = legs.every(function (l) { return l.mins != null; }) ? legs.reduce(function (s, l) { return s + l.mins; }, 0) : null;
    return { venue: venue, from: from, fromDefault: fromDefault, mode: far ? 'Travel' : 'Train', legs: legs, mins: total, cross: !!cross, far: !!far, event_day: EVENT_DAY, placeholder: true };
  }
  return { venues: V, event_day: EVENT_DAY, route: route, placeholder: true };
})();

/* Highlights of the area around each NSW stadium, for Home's host city sheets (19 Nov 2026). Copy supplied by the user
   and summarised; proposed contract field highlights (gap, docs/product-data-contract.md §16). Prototype data only.
   venue: true marks the stadium itself: Phase 1 and Experimental title it with cnVenue (its one name). */
window.cnHostHighlights = /* catalogue:highlights */{"Stadium Australia":[{"title":"Accor Stadium","venue":true,"text":"Built for the 2000 Olympics, with room for 82,500. Major sport and concerts, and where Cathy Freeman won gold."},{"title":"Sydney Olympic Park Aquatic Centre","text":"Swim in the pool where Ian Thorpe won gold. Four heated indoor pools, a rapid river ride, a giant slide and the Dive into History exhibition."},{"title":"URBNSURF Sydney","text":"Sydney’s first urban surf park: up to 200 waves an hour, from gentle whitewater to steep barrels. From $5."},{"title":"Bicentennial Park","text":"35 km of cycling paths, wetlands and free barbecues."}],"Sydney Football Stadium":[{"title":"Sydney Cricket Ground","text":"Cricket in summer, football in winter and music all year. The 90-minute tour takes in the dressing rooms and the museum, home to Don Bradman’s baggy green."},{"title":"The Entertainment Quarter","text":"Restaurants and bars around Fox Studios, with rooftop go-karting, bowling and a ski simulator. Markets on Wednesdays and Saturdays."},{"title":"Centennial Parklands","text":"Right next door: ponds, gardens, wildlife and picnic spots. Hire a bike from $10, go horse riding, or take the kids to the Wild Play Garden."}],"Newcastle Stadium":[{"title":"The Bathers Way and the ocean baths","text":"A 6 km coastal walk from Nobbys Beach to Merewether Ocean Baths, past the Art Deco Newcastle Ocean Baths. Whale cruises run May to November."},{"title":"Convict and military history","text":"Swim in the Bogey Hole, a rock pool convicts carved in 1819, then tour the tunnels of Fort Scratchley, which fired on Japanese submarines in 1942."},{"title":"Food, drink and markets","text":"Waterside dining along Honeysuckle, pubs full of character in Carrington, and the Olive Tree Market on the first Saturday of the month."}]}/* end catalogue */;
