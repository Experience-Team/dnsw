/* COPY of masters/articles/concepts-articles.js for Phase 2 (ex-), made 2026-12-18 by npm run component:copy. Don't edit: change the master and copy again. master:ffe3f7bbb8aa copy:a77c80deeb2f */
/* ARTICLES for Some Post-Match Highlights on Home (the article grid). One master, in masters/articles/, which no page loads; each
   prototype has its own copy (npm run component:copy -- articles <prototype>). Change the master, then copy it.

   2 Dec 2026: the heads and sells supplied by the user (Article heads sells for wireframes.xlsx), with the pictures supplied the
   same day. The categories are written for the prototype. Articles are editorial pages, not products, so they are not in the
   product data contract.

   Each article: slug, cat, title, dek (the sell: under the title on the tile, and the standfirst when the article opens), img
   (the picture's key in assets/images; null where none has been supplied yet, and the tile shows an empty frame), cap (the lead
   picture's caption) and r (the tile picture's shape). body is the prose ([kind, text], kind h = a heading, which starts a
   section the page's contents link to, p = a paragraph, n = a placeholder note, marked in pink, i = a picture as [i, key, its
   caption]), and q and answer, facts and faqs its reading, SEO and AEO block. An article with no body yet is to come, and its
   page says so.

   8 Dec 2026 (asked for): every article in the grid has dummy prose, written for the prototype, and places: every location and
   attraction it names, in the order it names them, each { id, name, kind, area, city (the nearest host city), ll ([lat, lng], for
   the maps links) }, with sample: true where the name is made up (bars, restaurants, pubs and cafés, so no real business is
   favoured or misdescribed). The article page lists them under Mentioned in this article, each with Add (each prototype draws
   its own). The fan zones article's places are names only (strings): they have no Add. The sells (dek) are the official copy and
   are never changed or trimmed.

   18 Dec 2026 (asked for: the copy made more realistic): longer prose in sections, captions, and for each place about (what it
   is) and getting (how to get there), shown in its details sheet. Facts about real places are kept to what is well known;
   made-up businesses stay sample. Each place's picture is filed under its name in the phone-frame component's IMG_ALIAS. */
window.TP_ARTICLES = [
  { slug: 'sydney-opera-house-any-budget', cat: 'Culture', img: 'art-sydney-opera-house-foyer', r: '4 / 3',
    cap: 'The northern foyer of the Sydney Opera House, looking out over the harbour.',
    title: '10 ways to experience the Sydney Opera House on any budget',
    dek: 'Order a glass of crisp chardonnay and take in the architectural sails, chug past on the Manly ferry or splash out on tickets to a show in the iconic Joan Sutherland theatre.',
    body: [
      ['p', 'You can spend nothing at all on the Sydney Opera House and still come away with the photo, the view and the story. You can also dress up for a night in one of its theatres. Most fans on a match trip land somewhere in between, so here are ten ways to see it, from free to a proper splurge.'],
      ['p', 'The Opera House is a 10-minute walk from Circular Quay station, so any of these fits around a match at Sydney Football Stadium or an evening kick-off at Stadium Australia.'],
      ['h', 'Free: the steps, the gardens and the views'],
      ['p', 'Start on the forecourt and the Monumental Steps at sunrise, before the tour groups arrive. Up close, the sails are covered in more than a million cream and white tiles, and the light changes them by the hour.'],
      ['p', 'Then take the path around Farm Cove to Mrs Macquaries Chair, a bench carved into the sandstone by convicts in 1810. It frames the classic view: the Opera House in front, the Harbour Bridge behind.'],
      ['p', 'Wander back through the Royal Botanic Garden Sydney, where the harbourside paths are shaded and quiet even on a match day. For the view from the other side, walk across the Harbour Bridge and down to the Kirribilli foreshore, where locals bring a picnic and sit with the sails straight ahead.'],
      ['i', 'sydneycom_water-activities-in-sydney_1', 'The sails and the Harbour Bridge from the water.'],
      ['h', 'Under $50: the ferry, a drink and a tour'],
      ['p', 'The Manly ferry leaves Circular Quay every half hour or so and passes right by the sails on the way out. The 30-minute crossing to Manly costs the same as a bus fare and is one of the best value rides in Sydney.'],
      ['p', 'Back at the Opera House, order a glass of crisp chardonnay at The Sails Bar on the lower concourse and watch the ferries come and go. Or book the one-hour guided tour, which takes you inside the halls, and backstage when they are free.'],
      ['h', 'Treat yourself: dinner and a show'],
      ['p', 'Book dinner at Bennelong Table, under the smallest sail, where every seat has a harbour view. Then see a show in the Joan Sutherland Theatre: opera and ballet seasons run through October and November, so there is usually something on during the tournament.'],
      ['p', 'Finish with a late drink at a table on the Eastern Promenade as the sails are lit for the night. Allow time to get back for an early kick-off the next day: the last trains from Circular Quay run after midnight.'],
      ['i', 'manly-ferry', 'A Manly ferry crossing the harbour.']
    ],
    q: 'How can I see the Sydney Opera House on a budget?',
    answer: 'Walk the forecourt and Monumental Steps for free, see it from Mrs Macquaries Chair or the Kirribilli foreshore, or ride the Manly ferry past the sails. The guided tour and a drink on the concourse cost a little more; a show in the Joan Sutherland Theatre is the splurge.',
    facts: [
      ['Where', 'Bennelong Point, Sydney'],
      ['Getting there', 'A 10-minute walk from Circular Quay station and ferry wharves'],
      ['Cost', 'Free to walk around; tours and shows are ticketed'],
      ['Good for', 'A morning or evening between matches']
    ],
    faqs: [
      ['Is it free to visit the Sydney Opera House?', 'Yes. The forecourt, steps and promenades are free and open every day. Tours and performances are ticketed.'],
      ['Where is the best free view of the Opera House?', 'Mrs Macquaries Chair, in the Royal Botanic Garden, and the Kirribilli foreshore across the harbour.'],
      ['Can I see a show during the Rugby World Cup?', 'Yes. Opera, ballet and concerts run through October and November; book ahead for weekends.']
    ],
    places: [
      { id: 'opera-house', name: 'Sydney Opera House', kind: 'Landmark', area: 'Bennelong Point', city: 'sydney', ll: [-33.8568, 151.2153],
        about: 'Jørn Utzon’s sails on Bennelong Point, World Heritage listed since 2007. The forecourt, steps and promenades are open to everyone, every day.', getting: 'A 10-minute walk from Circular Quay station and ferry wharves.' },
      { id: 'mrs-macquaries-chair', name: 'Mrs Macquaries Chair', kind: 'Lookout', area: 'The Domain', city: 'sydney', ll: [-33.8597, 151.2226],
        about: 'A bench carved into the sandstone by convicts in 1810, on the point east of Farm Cove, with the Opera House and the Harbour Bridge in one view.', getting: 'A 20-minute walk from Circular Quay through the Royal Botanic Garden.' },
      { id: 'botanic-garden', name: 'Royal Botanic Garden Sydney', kind: 'Garden', area: 'Sydney CBD', city: 'sydney', ll: [-33.8642, 151.2166],
        about: 'Thirty hectares of garden on the harbour, open since 1816, with shaded paths around Farm Cove. Free to enter.', getting: 'A 5-minute walk from Circular Quay or Martin Place station.' },
      { id: 'kirribilli-foreshore', name: 'Kirribilli foreshore', kind: 'Lookout', area: 'Kirribilli', city: 'sydney', ll: [-33.8492, 151.2148],
        about: 'The harbour edge across from the Opera House, a favourite picnic spot with the sails straight ahead and the bridge overhead.', getting: 'Walk across the Harbour Bridge, or take the train one stop to Milsons Point.' },
      { id: 'manly-ferry', name: 'Manly ferry', kind: 'Ferry', area: 'Circular Quay', city: 'sydney', ll: [-33.8612, 151.2109],
        about: 'The 30-minute crossing from Circular Quay to Manly, past the Opera House and out between the heads. Fares are the same as a bus.', getting: 'From Wharf 3 at Circular Quay, every half hour or so.' },
      { id: 'sails-bar', name: 'The Sails Bar', kind: 'Bar', area: 'Bennelong Point', city: 'sydney', ll: [-33.8577, 151.2149], sample: true,
        about: 'An open-air bar on the lower concourse, with umbrellas, wine by the glass and the ferries coming and going.', getting: 'On the lower concourse of the Opera House, a 10-minute walk from Circular Quay.' },
      { id: 'opera-house-tour', name: 'Sydney Opera House guided tour', kind: 'Tour', area: 'Bennelong Point', city: 'sydney', ll: [-33.8572, 151.2151],
        about: 'A one-hour walk through the building’s halls and foyers with a guide, and backstage when the theatres are free. Tours run every day.', getting: 'Starts at the Welcome Centre, on the lower concourse.' },
      { id: 'bennelong-table', name: 'Bennelong Table', kind: 'Restaurant', area: 'Bennelong Point', city: 'sydney', ll: [-33.8571, 151.2149], sample: true,
        about: 'A restaurant under the smallest sail, with harbour views from every seat and a menu built on Australian produce.', getting: 'Inside the Opera House, at the top of the Monumental Steps.' },
      { id: 'joan-sutherland-theatre', name: 'Joan Sutherland Theatre', kind: 'Theatre', area: 'Sydney Opera House', city: 'sydney', ll: [-33.8566, 151.2150],
        about: 'The Opera House’s second-largest theatre, home to Opera Australia and The Australian Ballet. Seasons run through October and November.', getting: 'Inside the Opera House, a 10-minute walk from Circular Quay.' },
      { id: 'eastern-promenade', name: 'Eastern Promenade', kind: 'Harbourside walk', area: 'Circular Quay', city: 'sydney', ll: [-33.8590, 151.2140],
        about: 'The waterfront walk along the eastern side of Sydney Cove, from Circular Quay to the Opera House, lined with bars and restaurants.', getting: 'Starts at Circular Quay station.' }
    ] },
  { slug: 'newcastle-pubs-watch-the-match', cat: 'Match day', img: null, r: '4 / 5',
    title: 'Best Newcastle pubs to watch the match when you don’t have tickets',
    dek: 'A 100-year-old watering hole, a revamped Art Deco institution with water views, plus cracking steaks and schnitties. Here’s where to join the Newy locals to cheer on your team.',
    body: [
      ['p', 'No ticket? No worries. Newcastle is a rugby town with a pub on every corner, and on match days the big screens come out and the locals turn up in their colours. These five are walkable from the city centre, or a short light rail or bus ride away.'],
      ['p', 'The light rail runs from Newcastle Interchange to Newcastle Beach every 7 to 10 minutes, so you can move between pubs at half-time if one fills up.'],
      ['h', 'The Centennial Hotel, Newcastle East'],
      ['p', 'A 100-year-old watering hole a block back from the beach, with pressed metal ceilings, a long timber bar and a screen in every room. Get there an hour before kick-off for a stool by the window; the front bar fills first.'],
      ['h', 'The Harbourline, Wharf Road'],
      ['p', 'A revamped Art Deco institution on the water, with a deck that looks across the harbour to Stockton. The main bar shows every match, and the sound goes up for the big ones.'],
      ['i', 'lord-nelson', 'A corner pub ready for match day.'],
      ['h', 'The Ironbark, Hamilton'],
      ['p', 'Cracking steaks and a beer garden on Beaumont Street, the city’s eat street. Book a table for the evening kick-offs; the garden screen is outside, so bring a jacket for a late match.'],
      ['h', 'The Junction Inn, The Junction'],
      ['p', 'Schnitties the size of the plate and a friendly local crowd. It is the quieter choice, and the best one for a family with younger fans.'],
      ['h', 'The Breakwall Tavern, Honeysuckle'],
      ['p', 'A big open pub on the foreshore that fills with visiting fans. Afterwards, walk along the harbour and out on the Nobbys breakwall to the lighthouse to cool down.'],
      ['i', 'sydneycom_sydney-beer-gardens_3', 'Fans in a beer garden before kick-off.']
    ],
    q: 'Where can I watch the Rugby World Cup in Newcastle without a ticket?',
    answer: 'Newcastle’s pubs show every match on big screens. The Centennial Hotel and The Breakwall Tavern are near the foreshore, The Harbourline has water views, and The Ironbark in Hamilton and The Junction Inn serve food all day.',
    facts: [
      ['Where', 'Newcastle East, Honeysuckle, Hamilton and The Junction'],
      ['Getting there', 'Walk or take the light rail from Newcastle Interchange'],
      ['Cost', 'Free entry; book a table for food'],
      ['Good for', 'Fans without match tickets']
    ],
    faqs: [
      ['Do Newcastle pubs show every Rugby World Cup match?', 'The big pubs show every match, with the sound up for the ones that matter most to their crowd.'],
      ['Can I bring children?', 'Yes, in dining areas and beer gardens with an adult. The Junction Inn is the most family friendly.'],
      ['Do I need to book?', 'Not to drink and watch. Book if you want a table for food at kick-off.']
    ],
    places: [
      { id: 'centennial-hotel', name: 'The Centennial Hotel', kind: 'Pub', area: 'Newcastle East', city: 'newcastle', ll: [-32.9289, 151.7856], sample: true,
        about: 'A century-old corner pub a block from the beach: pressed metal ceilings, a long timber bar and a screen in every room.', getting: 'A 5-minute walk from Newcastle Beach light rail stop.' },
      { id: 'harbourline', name: 'The Harbourline', kind: 'Pub', area: 'Wharf Road, Newcastle', city: 'newcastle', ll: [-32.9268, 151.7795], sample: true,
        about: 'An Art Deco pub on the harbour with a deck facing Stockton. Every match is on in the main bar.', getting: 'A 3-minute walk from Queens Wharf light rail stop.' },
      { id: 'ironbark', name: 'The Ironbark', kind: 'Pub and grill', area: 'Hamilton', city: 'newcastle', ll: [-32.9227, 151.7478], sample: true,
        about: 'A grill and beer garden on Beaumont Street, with steaks off the grill and a big screen outside.', getting: 'A 5-minute walk from Hamilton station.' },
      { id: 'junction-inn', name: 'The Junction Inn', kind: 'Pub', area: 'The Junction', city: 'newcastle', ll: [-32.9376, 151.7586], sample: true,
        about: 'A friendly local with big schnitzels and a family dining room where the matches are on with the sound down.', getting: 'Bus from Newcastle Interchange, about 15 minutes.' },
      { id: 'breakwall-tavern', name: 'The Breakwall Tavern', kind: 'Pub', area: 'Honeysuckle', city: 'newcastle', ll: [-32.9240, 151.7672], sample: true,
        about: 'A big open pub on the foreshore with a terrace on the water. It fills with visiting fans on match days.', getting: 'A 2-minute walk from Honeysuckle light rail stop.' },
      { id: 'nobbys-breakwall', name: 'Nobbys breakwall', kind: 'Walk', area: 'Newcastle East', city: 'newcastle', ll: [-32.9206, 151.7944],
        about: 'The walk along the harbour wall out to Nobbys Head and its lighthouse, with the ships coming in beside you. About 2 kilometres return from the beach.', getting: 'Starts at Nobbys Beach, a 10-minute walk from Newcastle Beach light rail stop.' }
    ] },
  { slug: '72-hours-george-gregan', cat: 'Insider guide', img: 'art-bacon-and-egg-roll', r: '3 / 2',
    cap: 'A bacon-and-egg roll, the breakfast of the eastern beaches.',
    title: '72 hours in Sydney with George Gregan',
    dek: 'The Rugby legend reveals his favourite spot for a bacon-and-egg roll, the sports pub with the best view and a far-from-the-crowds beach.',
    body: [
      ['n', 'Placeholder copy: the interview is to come. The picks below show how the article and its places will work; they are not George Gregan’s own.'],
      ['p', 'Three days, one match, and a city that is at its best in spring. This is a weekend built around the eastern suburbs: breakfast on the beach, a match day at Moore Park and a quiet last day on Botany Bay.'],
      ['h', 'Day 1: the eastern beaches'],
      ['p', 'Start with a bacon-and-egg roll from The Corner Kiosk at Bronte, eaten on the grass above the beach. Then walk it off on the Bondi to Coogee coastal walk: 6 kilometres of clifftops, ocean pools and small beaches, two to three hours with stops.'],
      ['p', 'Stop for a swim at Clovelly, a long, calm inlet that is good for snorkelling. If you are lucky, the blue groper that lives there will come and look at you.'],
      ['i', 'coast-headland', 'Cliffs and sea on the coastal walk south of Bondi.'],
      ['h', 'Day 2: match day at Moore Park'],
      ['p', 'Spend the morning in Paddington’s side streets, among the terraces and small galleries. On a Saturday, the Paddington Markets run in the church grounds on Oxford Street.'],
      ['p', 'Head to Moore Park early. The Northern Stand Hotel has the best view of any sports pub in the city, with a terrace that looks over the crowd as it builds. From there it is a short walk to Sydney Football Stadium.'],
      ['h', 'Day 3: away from it all'],
      ['p', 'Catch the bus to La Perouse, on the north head of Botany Bay, and take the bush track to Little Congwong Beach, a small cove that feels far from the crowds.'],
      ['p', 'Finish with fish and chips on the grass at Frenchmans Beach as the planes come in over the bay, then take the bus back to the city in under an hour.']
    ],
    q: 'What should I do with 72 hours in Sydney during the Rugby World Cup?',
    answer: 'Spend a day on the eastern beaches and the Bondi to Coogee walk, a match day around Paddington and Moore Park, and a quiet day at La Perouse and Little Congwong Beach.',
    facts: [
      ['Where', 'Eastern suburbs, Moore Park and La Perouse'],
      ['Getting there', 'Buses from the city; walk between most stops'],
      ['Time needed', 'Three days, built around one match'],
      ['Good for', 'First-time visitors who want the local view']
    ],
    faqs: [
      ['How long is the Bondi to Coogee walk?', 'About 6 kilometres, two to three hours with stops for swims and photos.'],
      ['How do I get to Little Congwong Beach?', 'Take a bus to La Perouse, then walk about 15 minutes along the bush track.'],
      ['Is there a pub near Sydney Football Stadium?', 'Yes, several in Moore Park and Paddington fill up before kick-off.']
    ],
    places: [
      { id: 'corner-kiosk', name: 'The Corner Kiosk', kind: 'Café', area: 'Bronte', city: 'sydney', ll: [-33.9037, 151.2668], sample: true,
        about: 'A takeaway window above Bronte Beach, known for its bacon-and-egg rolls and strong coffee. Eat on the grass in the park.', getting: 'Bus from Bondi Junction station, about 15 minutes.' },
      { id: 'bondi-coogee-walk', name: 'Bondi to Coogee coastal walk', kind: 'Walk', area: 'Bondi Beach', city: 'sydney', ll: [-33.8915, 151.2767],
        about: 'Six kilometres of clifftop path from Bondi to Coogee, past Tamarama, Bronte and Clovelly, with ocean pools to swim in on the way.', getting: 'Bus from Bondi Junction station to Bondi Beach; back by bus from Coogee.' },
      { id: 'clovelly', name: 'Clovelly Beach', kind: 'Beach', area: 'Clovelly', city: 'sydney', ll: [-33.9142, 151.2672],
        about: 'A long, narrow inlet with concrete ledges either side, calm enough for snorkelling on most days.', getting: 'On the Bondi to Coogee walk, or by bus from the city.' },
      { id: 'paddington', name: 'Paddington', kind: 'Neighbourhood', area: 'Paddington', city: 'sydney', ll: [-33.8846, 151.2265],
        about: 'Victorian terraces, small galleries and boutiques along Oxford Street, with the Paddington Markets on Saturdays.', getting: 'Bus along Oxford Street from the city, about 10 minutes.' },
      { id: 'northern-stand', name: 'The Northern Stand Hotel', kind: 'Sports pub', area: 'Moore Park', city: 'sydney', ll: [-33.8880, 151.2258], sample: true,
        about: 'A sports pub with a terrace above the crowds at Moore Park, busy from two hours before kick-off.', getting: 'A 5-minute walk from Sydney Football Stadium.' },
      { id: 'little-congwong', name: 'Little Congwong Beach', kind: 'Beach', area: 'La Perouse', city: 'sydney', ll: [-33.9874, 151.2382],
        about: 'A small sheltered cove in Kamay Botany Bay National Park, reached on a bush track. No facilities, so take water.', getting: 'Bus to La Perouse, then a 15-minute walk.' },
      { id: 'frenchmans-beach', name: 'Frenchmans Beach', kind: 'Beach', area: 'La Perouse', city: 'sydney', ll: [-33.9862, 151.2306],
        about: 'A calm beach on Botany Bay with a grassy park behind it, where the planes come in low over the water.', getting: 'Bus to La Perouse, about 45 minutes from the city.' }
    ] },
  { slug: 'carless-day-trips', cat: 'Day trips', img: 'art-blue-mountains-three-sisters', r: '4 / 3',
    cap: 'The Three Sisters above the Jamison Valley, from Echo Point.',
    title: '4 carless day trips within hours of your next match',
    dek: 'Hop on the train to see the eucalypt forests of the Blue Mountains, or head south for sleepy beaches and charming coastal villages.',
    body: [
      ['p', 'A free day between matches does not need a hire car. Each of these trips starts at Sydney’s Central station, uses an Opal card or a tapped bank card, and gets you back in time for dinner.'],
      ['p', 'Weekend and public holiday fares are capped for the day, so a trip to the mountains or the coast can cost less than a cab across town.'],
      ['h', '1. Katoomba and the Three Sisters'],
      ['p', 'Two hours on the Blue Mountains line, then a short bus or a 20-minute walk to Echo Point for the Three Sisters and the blue haze over the eucalypt forests. The haze is real: it comes from the oil the gum trees give off.'],
      ['p', 'Walk the Prince Henry Cliff Walk for an hour along the escarpment, then get a late lunch in Katoomba before the train home.'],
      ['h', '2. Leura and Wentworth Falls'],
      ['p', 'Get off a stop earlier for Leura’s main street of cafés and gardens. A few stops down the line, the lookouts above Wentworth Falls are a 20-minute walk from the station, and the falls drop almost 200 metres into the valley.'],
      ['i', 'fitzroy-falls', 'A waterfall dropping into a Blue Mountains valley.'],
      ['h', '3. Bundeena and the Royal National Park'],
      ['p', 'Take the train south to Cronulla and the little ferry across Port Hacking to Bundeena, a sleepy village at the edge of the Royal National Park. Walk to the rock pools at Jibbon Beach, and on to the Aboriginal rock engravings at Jibbon Head.'],
      ['h', '4. Kiama'],
      ['p', 'The South Coast line runs along the sea to Kiama, a charming coastal village a little over two hours from Central. Its blowhole booms in a big swell, and the Kiama Coast Walk heads north to quieter beaches.'],
      ['i', 'Kiama', 'The Kiama Blowhole in a big swell.']
    ],
    q: 'What day trips can I do from Sydney without a car?',
    answer: 'Take the train to Katoomba for the Three Sisters, or to Leura and Wentworth Falls; take the train and ferry to Bundeena in the Royal National Park; or take the South Coast line to Kiama and its blowhole.',
    facts: [
      ['Where', 'Blue Mountains, Royal National Park and the South Coast'],
      ['Getting there', 'Train from Central; the Cronulla to Bundeena ferry'],
      ['Time needed', 'A full day each'],
      ['Cost', 'Opal fares, capped each day']
    ],
    faqs: [
      ['How long is the train to the Blue Mountains?', 'About two hours from Central to Katoomba.'],
      ['Can I use a bank card on the train and ferry?', 'Yes. Tap on and off with a contactless card or phone, as with an Opal card.'],
      ['Which trip is best for a short day?', 'Bundeena: under two hours each way, with beaches a short walk from the ferry.']
    ],
    places: [
      { id: 'three-sisters', name: 'The Three Sisters, Echo Point', kind: 'Lookout', area: 'Katoomba', city: 'sydney', ll: [-33.7320, 150.3120],
        about: 'The three sandstone peaks above the Jamison Valley, seen from the platforms at Echo Point. Busiest at midday; quietest early.', getting: 'Train to Katoomba, then a 20-minute walk or a short bus.' },
      { id: 'leura', name: 'Leura village', kind: 'Village', area: 'Blue Mountains', city: 'sydney', ll: [-33.7128, 150.3311],
        about: 'A mountain village with a main street of cafés, bookshops and gardens, one stop before Katoomba.', getting: 'Train to Leura, about two hours from Central.' },
      { id: 'wentworth-falls', name: 'Wentworth Falls', kind: 'Waterfall', area: 'Blue Mountains', city: 'sydney', ll: [-33.7269, 150.3757],
        about: 'A waterfall that drops in tiers into the Jamison Valley, with lookouts and stairs down the cliff for the fit.', getting: 'Train to Wentworth Falls, then a 20-minute walk.' },
      { id: 'bundeena', name: 'Bundeena', kind: 'Village', area: 'Royal National Park', city: 'sydney', ll: [-34.0846, 151.1513],
        about: 'A quiet village on Port Hacking, surrounded by the Royal National Park, with beaches a short walk from the wharf.', getting: 'Train to Cronulla, then the ferry to Bundeena, about 30 minutes.' },
      { id: 'jibbon-beach', name: 'Jibbon Beach', kind: 'Beach', area: 'Royal National Park', city: 'sydney', ll: [-34.0800, 151.1636],
        about: 'A sheltered beach with rock pools at its eastern end, and Aboriginal rock engravings on the headland beyond.', getting: 'A 15-minute walk from Bundeena wharf.' },
      { id: 'kiama-blowhole', name: 'Kiama Blowhole', kind: 'Natural wonder', area: 'Kiama', city: 'sydney', ll: [-34.6717, 150.8622],
        about: 'A sea cave on Blowhole Point that throws water high into the air when the swell is up from the south-east.', getting: 'Train to Kiama on the South Coast line, then a 10-minute walk.' }
    ] },
  { slug: 'food-cultures-rugby-world-cup-teams', cat: 'Food and drink', img: 'art-hong-kong-french-toast', r: '3 / 2',
    cap: 'Hong Kong French toast, soaked in condensed milk.',
    title: 'Where to experience the food cultures of the Rugby World Cup teams',
    dek: 'Try condensed-milk-soaked Hong Kong French toast at a cha chaan teng, Chilean pastries at a bush bakery or join a Fijian dinner party.',
    body: [
      ['p', 'Sydney has a kitchen for almost every team in the tournament. Whoever you follow, here is where to eat like you are at home, or like a fan of the team you play next.'],
      ['p', 'Most of these are a train or bus ride from the city rather than near the stadiums, so save them for a day without a match.'],
      ['h', 'Hong Kong China: a cha chaan teng in Haymarket'],
      ['p', 'Golden Lantern Cha Chaan Teng serves thick French toast soaked in condensed milk, milk tea strong enough to stand a spoon in, and quick plates of noodles to a buzzing room of regulars. Go for breakfast and expect a short queue.'],
      ['h', 'Chile: a bush bakery in Blackheath'],
      ['p', 'Southern Cross Bush Bakery bakes empanadas and dulce de leche pastries at the top of the Blue Mountains. It is worth the two-hour train ride on a free day, and the lookouts at Govetts Leap are a short walk away.'],
      ['h', 'Fiji: a supper club in Blacktown'],
      ['p', 'Bula Supper Club is a Fijian dinner party at long shared tables, with lovo cooked in the ground and kokoda, raw fish in coconut and lime, to start. Book a seat on a match night and you will be singing by dessert.'],
      ['i', 'sydneycom_guide-to-western-sydney-nightlife_3', 'Dinner at a crowded table in western Sydney.'],
      ['h', 'Japan, France and Argentina'],
      ['p', 'Kaiyo Izakaya in Crows Nest has small plates, cold beer and counter seats in front of the grill. Le Petit Coin in Surry Hills is a neighbourhood bistro with steak frites and French wine by the glass.'],
      ['p', 'La Pampa Parrilla in Ashfield cooks meat over coals, with chimichurri on everything and a crowd that sings when the Pumas score.']
    ],
    q: 'Where can I eat the food of Rugby World Cup teams in Sydney?',
    answer: 'Try Hong Kong French toast in Haymarket, Chilean pastries in Blackheath, a Fijian dinner in Blacktown, Japanese izakaya plates in Crows Nest, a French bistro in Surry Hills and Argentine grill in Ashfield.',
    facts: [
      ['Where', 'Across Sydney and the Blue Mountains'],
      ['Teams covered', 'Hong Kong China, Chile, Fiji, Japan, France and Argentina'],
      ['Cost', 'From a cheap breakfast to a set dinner'],
      ['Good for', 'Fans who want a taste of home, or of the opposition']
    ],
    faqs: [
      ['What is a cha chaan teng?', 'A Hong Kong style café serving milk tea, French toast and quick, cheap meals.'],
      ['Do I need to book the Fijian dinner?', 'Yes. Seats at the long tables sell out on match nights.'],
      ['Are these places near the stadiums?', 'Most are a train or bus ride away; plan them for a day without a match.']
    ],
    places: [
      { id: 'golden-lantern', name: 'Golden Lantern Cha Chaan Teng', kind: 'Café', area: 'Haymarket', city: 'sydney', ll: [-33.8795, 151.2045], sample: true,
        about: 'A Hong Kong café with French toast, milk tea and noodles, open from early breakfast.', getting: 'A 5-minute walk from Central station.' },
      { id: 'southern-cross-bakery', name: 'Southern Cross Bush Bakery', kind: 'Bakery', area: 'Blackheath', city: 'sydney', ll: [-33.6352, 150.2840], sample: true,
        about: 'A Chilean bakery in the upper Blue Mountains, baking empanadas and dulce de leche pastries.', getting: 'Train to Blackheath, about two hours from Central.' },
      { id: 'bula-supper-club', name: 'Bula Supper Club', kind: 'Dinner party', area: 'Blacktown', city: 'sydney', ll: [-33.7710, 150.9063], sample: true,
        about: 'Fijian dinners at long shared tables: lovo from the earth oven and kokoda to start. Booking only.', getting: 'Train to Blacktown, about 45 minutes from Central.' },
      { id: 'kaiyo-izakaya', name: 'Kaiyo Izakaya', kind: 'Restaurant', area: 'Crows Nest', city: 'sydney', ll: [-33.8260, 151.2040], sample: true,
        about: 'A Japanese izakaya with grill counter seats, small plates and cold beer.', getting: 'Metro to Crows Nest, about 10 minutes from Central.' },
      { id: 'le-petit-coin', name: 'Le Petit Coin', kind: 'Bistro', area: 'Surry Hills', city: 'sydney', ll: [-33.8860, 151.2110], sample: true,
        about: 'A French neighbourhood bistro with steak frites and wine by the glass.', getting: 'A 10-minute walk from Central station.' },
      { id: 'la-pampa', name: 'La Pampa Parrilla', kind: 'Grill', area: 'Ashfield', city: 'sydney', ll: [-33.8890, 151.1250], sample: true,
        about: 'An Argentine grill cooking over coals, with every Pumas match on the screen.', getting: 'Train to Ashfield, about 10 minutes from Central.' }
    ] },
  { slug: 'sydney-steak-restaurants', cat: 'Food and drink', img: 'art-vitos-sydney-entrance', r: '3 / 2',
    cap: 'A steak restaurant’s doorway on a Sydney evening.',
    title: '6 restaurants in Sydney to have an outstanding steak',
    dek: 'T-bones with beef fat potatoes, an intimate fine diner where the only cut is bistecca alla Fiorentina, and a swanky New York Italian spot where you half expect to see Sinatra at the next table.',
    body: [
      ['p', 'A big match deserves a big dinner. These six steak restaurants range from a pub-style grill to a white tablecloth night out, and all of them take bookings for the evening after a match.'],
      ['p', 'Book as soon as you know your match dates. Tables after an evening kick-off at Sydney Football Stadium go first, especially in Paddington and Surry Hills.'],
      ['h', 'Ember and Bone, Surry Hills'],
      ['p', 'T-bones cooked over ironbark and potatoes roasted in beef fat, in a warehouse with an open kitchen. Sit at the counter to watch the grill.'],
      ['h', 'Fiorentina, Darlinghurst'],
      ['p', 'An intimate fine diner with one cut on the menu: bistecca alla Fiorentina, carved at the table for two or more. Twenty seats, so book well ahead.'],
      ['h', 'The Lenox Room, Sydney CBD'],
      ['p', 'A swanky New York Italian spot with red leather booths and martinis, where you half expect to see Sinatra at the next table.'],
      ['i', 'sydneycom_best-new-restaurants-in-sydney_2', 'Booths and framed posters in a city dining room.'],
      ['h', 'Brasa, Barangaroo'],
      ['p', 'Wood-fired steaks on the harbour, with a terrace for a long lunch in the sun on a day without a match.'],
      ['h', 'The Paddock Grill, Paddington'],
      ['p', 'A neighbourhood grill a 10-minute walk from Moore Park, good for a steak before an evening kick-off.'],
      ['h', 'Salt Yard, Newtown'],
      ['p', 'Dry-aged cuts from small farms and a bar that stays open late, on King Street’s strip of restaurants and live music.']
    ],
    q: 'Where can I get a great steak in Sydney?',
    answer: 'Ember and Bone in Surry Hills for T-bones, Fiorentina in Darlinghurst for bistecca alla Fiorentina, The Lenox Room in the CBD for a New York Italian night, Brasa at Barangaroo, The Paddock Grill near Moore Park and Salt Yard in Newtown.',
    facts: [
      ['Where', 'Inner Sydney, from Barangaroo to Newtown'],
      ['Cost', 'From about $45 to $150 a head'],
      ['Bookings', 'Recommended, especially after a match'],
      ['Good for', 'A celebration, or a consolation']
    ],
    faqs: [
      ['Which steak restaurant is closest to Sydney Football Stadium?', 'The Paddock Grill in Paddington is a short walk from Moore Park.'],
      ['Do I need to book?', 'Yes, for dinner on any match night.'],
      ['Is there a dress code?', 'Smart casual at The Lenox Room and Fiorentina; relaxed everywhere else.']
    ],
    places: [
      { id: 'ember-and-bone', name: 'Ember and Bone', kind: 'Steak restaurant', area: 'Surry Hills', city: 'sydney', ll: [-33.8840, 151.2090], sample: true,
        about: 'T-bones over ironbark and beef fat potatoes, in a warehouse with an open kitchen and counter seats.', getting: 'A 10-minute walk from Central station.' },
      { id: 'fiorentina', name: 'Fiorentina', kind: 'Fine dining', area: 'Darlinghurst', city: 'sydney', ll: [-33.8780, 151.2180], sample: true,
        about: 'Twenty seats and one cut: bistecca alla Fiorentina, carved at the table for two or more.', getting: 'A 5-minute walk from Kings Cross station.' },
      { id: 'lenox-room', name: 'The Lenox Room', kind: 'Italian restaurant', area: 'Sydney CBD', city: 'sydney', ll: [-33.8690, 151.2080], sample: true,
        about: 'A New York Italian dining room with red leather booths, steaks and martinis.', getting: 'A 3-minute walk from Martin Place station.' },
      { id: 'brasa', name: 'Brasa', kind: 'Grill', area: 'Barangaroo', city: 'sydney', ll: [-33.8615, 151.2015], sample: true,
        about: 'Wood-fired steaks with a harbour terrace, best for a long lunch.', getting: 'A 5-minute walk from Barangaroo metro station.' },
      { id: 'paddock-grill', name: 'The Paddock Grill', kind: 'Grill', area: 'Paddington', city: 'sydney', ll: [-33.8860, 151.2280], sample: true,
        about: 'A neighbourhood grill a walk from Moore Park, with early sittings before evening kick-offs.', getting: 'A 10-minute walk from Sydney Football Stadium.' },
      { id: 'salt-yard', name: 'Salt Yard', kind: 'Steak restaurant', area: 'Newtown', city: 'sydney', ll: [-33.8970, 151.1790], sample: true,
        about: 'Dry-aged steaks from small farms and a bar that stays open late on King Street.', getting: 'A 3-minute walk from Newtown station.' }
    ] },
  { slug: 'secret-sydney-beaches', cat: 'Coast', img: 'art-boat-clear-water', r: '3 / 4',
    cap: 'Clear water in a quiet corner of Sydney Harbour.',
    title: 'Secret Sydney beaches only the locals know about',
    dek: 'Some are only accessible on foot, some offer a rare quiet spot for views of Sydney’s icons, one you’ll share with water dragons sunning themselves on the rocks.',
    body: [
      ['p', 'Bondi and Manly are worth a look, but on a sunny day between matches you will share them with everyone else. These five beaches are smaller, quieter and, in most cases, a bit of a walk.'],
      ['p', 'None of them is patrolled by lifeguards. They are harbour or sheltered beaches, calm on most days, but swim with care and take water and a hat: there is little shade or shop nearby.'],
      ['h', 'Store Beach, North Head'],
      ['p', 'Only reachable by water: hire a kayak at Manly Cove and paddle across in about 20 minutes. Little penguins nest here, so keep to the sand and leave before dusk.'],
      ['h', 'Milk Beach, Vaucluse'],
      ['p', 'A pocket of sand on the Hermitage Foreshore Track with a rare quiet view of the Harbour Bridge and the Opera House, framed by the grounds of Strickland House.'],
      ['i', 'sydneycom_secret-beaches-in-sydney_3', 'The city skyline from a sandstone cove on the harbour.'],
      ['h', 'Chinamans Beach, Mosman'],
      ['p', 'A long, calm stretch of harbour beach with a park behind it, popular with local families and almost no one else.'],
      ['h', 'Collins Flat Beach, Manly'],
      ['p', 'Down a track from the Manly Scenic Walkway, with a small waterfall at one end and water dragons sunning themselves on the rocks.'],
      ['h', 'Resolute Beach, Ku-ring-gai Chase'],
      ['p', 'A bush walk of about 40 minutes each way from West Head Road, ending at a sheltered cove with clear water. Make a day of it with the view from West Head Lookout over Pittwater on the way.'],
      ['i', 'ku-ring-gai-chase-national-park', 'A sheltered cove in Ku-ring-gai Chase National Park.']
    ],
    q: 'What are some quiet beaches in Sydney?',
    answer: 'Store Beach (by kayak from Manly), Milk Beach in Vaucluse for views of the Harbour Bridge and Opera House, Chinamans Beach in Mosman, Collins Flat Beach near Manly and Resolute Beach in Ku-ring-gai Chase National Park.',
    facts: [
      ['Where', 'Sydney Harbour and the northern beaches'],
      ['Getting there', 'Ferry, bus and a walk; Store Beach by kayak'],
      ['Cost', 'Free; kayak hire extra'],
      ['Good for', 'A quiet swim on a day without a match']
    ],
    faqs: [
      ['Are these beaches patrolled?', 'No. Swim with care, and in calm water only.'],
      ['Can I get to them by public transport?', 'Yes, with a walk at the end. Store Beach needs a kayak or boat.'],
      ['Are there facilities?', 'Chinamans Beach has toilets and a park. The others have none, so take water.']
    ],
    places: [
      { id: 'store-beach', name: 'Store Beach', kind: 'Beach', area: 'North Head, Manly', city: 'sydney', ll: [-33.8130, 151.2903],
        about: 'A harbour beach under North Head, reached only by water. Little penguins nest here, so keep to the sand.', getting: 'Kayak from Manly Cove, about 20 minutes each way.' },
      { id: 'milk-beach', name: 'Milk Beach', kind: 'Beach', area: 'Vaucluse', city: 'sydney', ll: [-33.8547, 151.2685],
        about: 'A small beach on the Hermitage Foreshore Track with the Harbour Bridge and Opera House across the water.', getting: 'Bus to Vaucluse, then a 10-minute walk down the track.' },
      { id: 'chinamans-beach', name: 'Chinamans Beach', kind: 'Beach', area: 'Mosman', city: 'sydney', ll: [-33.8173, 151.2475],
        about: 'A long, calm harbour beach with a grassy reserve, toilets and shade behind it.', getting: 'Bus to Mosman, then a 15-minute walk.' },
      { id: 'collins-flat', name: 'Collins Flat Beach', kind: 'Beach', area: 'Manly', city: 'sydney', ll: [-33.8037, 151.2865],
        about: 'A small beach off the Manly Scenic Walkway with a waterfall at one end and water dragons on the rocks.', getting: 'A 20-minute walk from Manly Wharf.' },
      { id: 'resolute-beach', name: 'Resolute Beach', kind: 'Beach', area: 'Ku-ring-gai Chase National Park', city: 'sydney', ll: [-33.5935, 151.3047],
        about: 'A sheltered cove with clear water at the end of a 40-minute bush walk. National park entry fees apply for cars.', getting: 'Bus to Church Point or Palm Beach, then a taxi or the ferry; the walk starts on West Head Road.' }
    ] },
  { slug: 'newcastle-fish-and-chips', cat: 'Food and drink', img: 'art-newcastle-fish-and-chips', r: '3 / 2',
    cap: 'Fish and chips by the water in Newcastle.',
    title: 'Newcastle’s 5 best fish and chips spots',
    dek: 'Pair natural wines with this Aussie takeaway classic at a locals-favourite spot or perch on the edge of a dock, your family feast wrapped in newspaper and take in golden hour.',
    body: [
      ['p', 'Newcastle does fish and chips properly: fresh off the boats, wrapped in paper and eaten looking at the water. These five are the locals’ picks, and all of them are an easy walk, light rail or ferry ride from Newcastle Stadium’s side of town.'],
      ['p', 'Order flathead if it is on: it is the local catch, and the one Novocastrians argue about.'],
      ['h', 'Saltwater Wine and Chips, Newcastle East'],
      ['p', 'Beer-battered flathead with a list of natural wines, at a locals-favourite spot a block from the beach. It stays open later than most on weekends.'],
      ['h', 'The Dockside Fish Co, Carrington'],
      ['p', 'Order a family feast, take it to the edge of the dock and watch the ships slide past at golden hour.'],
      ['i', 'Newcastle baths', 'Newcastle Ocean Baths at golden hour.'],
      ['h', 'Merewether Fish Bar, Merewether'],
      ['p', 'Grilled or battered, eaten on the grass above the Merewether Ocean Baths after a swim.'],
      ['h', 'Stockton Wharf Takeaway, Stockton'],
      ['p', 'Take the five-minute ferry across the harbour and eat on the sand with a view back to the city.'],
      ['h', 'Nobbys Kiosk, Nobbys Beach'],
      ['p', 'Simple, quick and right on the beach, a good stop on the walk out along the breakwall to the lighthouse.']
    ],
    q: 'Where are the best fish and chips in Newcastle?',
    answer: 'Saltwater Wine and Chips in Newcastle East, The Dockside Fish Co in Carrington, Merewether Fish Bar by the ocean baths, Stockton Wharf Takeaway across the harbour and Nobbys Kiosk on Nobbys Beach.',
    facts: [
      ['Where', 'Newcastle East, Carrington, Merewether, Stockton and Nobbys'],
      ['Getting there', 'Walk, light rail or the Stockton ferry'],
      ['Cost', 'About $15 to $30 a head'],
      ['Good for', 'An easy dinner before or after a match at Newcastle Stadium']
    ],
    faqs: [
      ['Which fish and chips spot is best at sunset?', 'The Dockside Fish Co in Carrington, on the edge of the working harbour.'],
      ['How do I get to Stockton?', 'Take the ferry from Queens Wharf; it runs every half hour and takes five minutes.'],
      ['Are they open late?', 'Most close by 8pm; Saltwater Wine and Chips stays open later on weekends.']
    ],
    places: [
      { id: 'saltwater-wine-chips', name: 'Saltwater Wine and Chips', kind: 'Fish and chips', area: 'Newcastle East', city: 'newcastle', ll: [-32.9295, 151.7845], sample: true,
        about: 'Beer-battered flathead and natural wines, a block from the beach. Open late on weekends.', getting: 'A 5-minute walk from Newcastle Beach light rail stop.' },
      { id: 'dockside-fish-co', name: 'The Dockside Fish Co', kind: 'Fish and chips', area: 'Carrington', city: 'newcastle', ll: [-32.9150, 151.7650], sample: true,
        about: 'Family feasts to take to the edge of the dock and eat as the ships pass.', getting: 'Bus from Newcastle Interchange, about 10 minutes.' },
      { id: 'merewether-fish-bar', name: 'Merewether Fish Bar', kind: 'Fish and chips', area: 'Merewether', city: 'newcastle', ll: [-32.9455, 151.7550], sample: true,
        about: 'Grilled or battered fish to eat on the grass above the Merewether Ocean Baths.', getting: 'Bus from Newcastle Interchange, about 15 minutes.' },
      { id: 'stockton-wharf', name: 'Stockton Wharf Takeaway', kind: 'Fish and chips', area: 'Stockton', city: 'newcastle', ll: [-32.9185, 151.7840], sample: true,
        about: 'A takeaway by the ferry wharf; eat on the sand with the city across the water.', getting: 'Ferry from Queens Wharf, five minutes.' },
      { id: 'nobbys-kiosk', name: 'Nobbys Kiosk', kind: 'Fish and chips', area: 'Nobbys Beach', city: 'newcastle', ll: [-32.9200, 151.7930], sample: true,
        about: 'A beach kiosk at Nobbys, for a quick plate before or after the walk out to the lighthouse.', getting: 'A 10-minute walk from Newcastle Beach light rail stop.' }
    ] },
  { slug: '10-questions-roy-and-hg', cat: 'Interview', img: null, r: '1 / 1',
    title: '10 questions with Roy and HG',
    dek: 'Turning the mic on the minds behind Bludging on the Blindside.',
    body: [
      ['n', 'Placeholder copy: the interview is to come. The questions below show its shape, and the answers will be the pair’s own.'],
      ['p', 'For a generation of Australian sports fans, Roy and HG were the voices of the big events, calling them from a sideways angle on the radio and on television. Ahead of the tournament, we turned the questions on them.'],
      ['h', 'Sydney'],
      ['p', '1. Where in Sydney would you take a visiting fan first?'],
      ['p', '2. What is the best seat at Sydney Football Stadium, and why?'],
      ['p', '3. Pie or sausage roll at the footy?'],
      ['p', '4. Which harbour pub would you watch a final in?'],
      ['p', '5. Bondi or Manly, and you have to choose?'],
      ['p', '6. What should a visitor eat at the Sydney Fish Market?'],
      ['h', 'Beyond Sydney'],
      ['p', '7. Newcastle for a weekend: where do you start?'],
      ['h', 'The rugby'],
      ['p', '8. The best match you ever called?'],
      ['p', '9. Which team will surprise everyone in 2027?'],
      ['p', '10. And finally: what does a perfect match day look like?']
    ],
    q: 'Who are Roy and HG?',
    answer: 'Roy and HG are an Australian comedy duo known for their sports commentary, including the radio show Bludging on the Blindside.',
    facts: [
      ['Format', 'Ten questions'],
      ['Places mentioned', 'Bondi, Manly, Sydney Football Stadium, Sydney Fish Market and Newcastle'],
      ['Status', 'Interview to come']
    ],
    faqs: [
      ['When will the full interview be published?', 'Before the tournament starts in October 2027.'],
      ['Can I suggest a question?', 'Not yet. A way to send questions will come with the full article.']
    ],
    places: [
      { id: 'sydney-football-stadium', name: 'Sydney Football Stadium', kind: 'Stadium', area: 'Moore Park', city: 'sydney', ll: [-33.8892, 151.2247],
        about: 'The 42,500-seat stadium at Moore Park, on the eastern edge of the city, host to pool matches during the tournament.', getting: 'Light rail to Moore Park, or a 25-minute walk from Central.' },
      { id: 'bondi-beach', name: 'Bondi Beach', kind: 'Beach', area: 'Bondi', city: 'sydney', ll: [-33.8908, 151.2743],
        about: 'Sydney’s best-known beach: a kilometre of sand, patrolled flags, the Icebergs pool and the start of the coastal walk south.', getting: 'Bus from Bondi Junction station, about 15 minutes.' },
      { id: 'manly-beach', name: 'Manly Beach', kind: 'Beach', area: 'Manly', city: 'sydney', ll: [-33.7969, 151.2878],
        about: 'A long surf beach lined with Norfolk pines, a short walk across the Corso from the ferry wharf.', getting: 'Manly ferry from Circular Quay, 30 minutes.' },
      { id: 'sydney-fish-market', name: 'Sydney Fish Market', kind: 'Market', area: 'Pyrmont', city: 'sydney', ll: [-33.8732, 151.1920],
        about: 'A working fish market on Blackwattle Bay, with sushi, oysters and seafood platters to eat by the water. Busiest at lunch.', getting: 'Light rail to Fish Market stop, 15 minutes from Central.' },
      { id: 'newcastle-foreshore', name: 'Newcastle foreshore', kind: 'Waterfront', area: 'Newcastle', city: 'newcastle', ll: [-32.9256, 151.7800],
        about: 'The harbour’s edge from Honeysuckle to Nobbys, a walking and cycling path past old wharves, parks and pubs.', getting: 'Light rail to Queens Wharf or Honeysuckle.' }
    ] },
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
