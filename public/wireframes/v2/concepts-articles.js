/* COPY of masters/articles/concepts-articles.js for Phase 1 (v2-), made 2026-12-09 by npm run component:copy. Don't edit: change the master and copy again. master:f0be9fad1817 copy:d598ea5e314b */
/* ARTICLES for Some Post-Match Highlights on Home (the article grid). One master, in masters/articles/, which no page loads; each
   prototype has its own copy (npm run component:copy -- articles <prototype>). Change the master, then copy it.

   2 Dec 2026: the heads and sells supplied by the user (Article heads sells for wireframes.xlsx), with the pictures supplied the
   same day. The categories are written for the prototype. Articles are editorial pages, not products, so they are not in the
   product data contract.

   Each article: slug, cat, title, dek (the sell: under the title on the tile, and the standfirst when the article opens), img
   (the picture's key in assets/images; null where none has been supplied yet, and the tile shows an empty frame) and r (the
   tile picture's shape). body is the prose ([kind, text], kind h = a heading, p = a paragraph, i = a picture as [i, key, what
   it shows]), and q and answer, facts and faqs its reading, SEO and AEO block. An article with no body yet is to come, and its
   page says so.

   8 Dec 2026 (asked for): every article in the grid has dummy prose, written for the prototype, and places: every location and
   attraction it names, in the order it names them, each { id, name, kind, area, city (the nearest host city), ll ([lat, lng], for
   the maps links) }, with sample: true where the name is made up (bars, restaurants, pubs and cafés, so no real business is
   favoured or misdescribed). The article page lists them under Places in this article, each with Add, which puts it in Your plan
   (each prototype draws its own Add). The fan zones article's places are names only (strings): they have no Add. The sells (dek)
   are the official copy and are never changed or trimmed. */
window.TP_ARTICLES = [
  { slug: 'sydney-opera-house-any-budget', cat: 'Culture', img: 'art-sydney-opera-house-foyer', r: '4 / 3',
    title: '10 ways to experience the Sydney Opera House on any budget',
    dek: 'Order a glass of crisp chardonnay and take in the architectural sails, chug past on the Manly ferry or splash out on tickets to a show in the iconic Joan Sutherland theatre.',
    body: [
      ['p', 'You can spend nothing at all on the Sydney Opera House and still come away with the photo, the view and the story. Or you can dress up for a night in one of its theatres. Most visitors on a match trip land somewhere in between, so here are ten ways to see it, from free to a proper splurge.'],
      ['h', 'Free'],
      ['p', '1. Walk the forecourt and the Monumental Steps at sunrise, before the tour groups arrive, and look up at the tiles on the sails up close.'],
      ['p', '2. Take the path around Farm Cove to Mrs Macquaries Chair for the classic postcard view of the Opera House with the Harbour Bridge behind it.'],
      ['p', '3. Wander the Royal Botanic Garden Sydney on the way, where the harbour side paths are shaded and quiet even on a match day.'],
      ['p', '4. Cross the Harbour Bridge on foot and look back from the Kirribilli foreshore, where locals picnic with the sails straight ahead.'],
      ['h', 'Under $50'],
      ['p', '5. Ride the Manly ferry from Circular Quay. It chugs right past the sails on the way out, and the trip across the harbour is one of the best value rides in Sydney.'],
      ['p', '6. Order a glass of crisp chardonnay at The Sails Bar on the lower concourse and watch the ferries come and go.'],
      ['p', '7. Book the one-hour guided tour of the Sydney Opera House and see inside the halls, backstage when they are free.'],
      ['h', 'Treat yourself'],
      ['p', '8. Have dinner at Bennelong Table under the smallest sail, with harbour views from every seat.'],
      ['p', '9. See a show in the Joan Sutherland Theatre. Opera and ballet seasons run through October and November.'],
      ['p', '10. Finish with a late drink at a harbourside table on the Eastern Promenade, as the sails are lit for the night.']
    ],
    q: 'How can I see the Sydney Opera House on a budget?',
    answer: 'Walk the forecourt and Monumental Steps for free, see it from Mrs Macquaries Chair or the Kirribilli foreshore, or ride the Manly ferry past the sails. The guided tour and a drink on the concourse cost a little more; a show in the Joan Sutherland Theatre is the splurge.',
    facts: [
      ['Where', 'Bennelong Point, Sydney'],
      ['Getting there', 'A short walk from Circular Quay station and ferry wharves'],
      ['Cost', 'Free to walk around; tours and shows are ticketed'],
      ['Good for', 'A morning or evening between matches']
    ],
    faqs: [
      ['Is it free to visit the Sydney Opera House?', 'Yes. The forecourt, steps and promenades are free and open every day. Tours and performances are ticketed.'],
      ['Where is the best free view of the Opera House?', 'Mrs Macquaries Chair, in the Royal Botanic Garden, and the Kirribilli foreshore across the harbour.'],
      ['Can I see a show during the Rugby World Cup?', 'Yes. Opera, ballet and concerts run through October and November; book ahead for weekends.']
    ],
    places: [
      { id: 'opera-house', name: 'Sydney Opera House', kind: 'Landmark', area: 'Bennelong Point', city: 'sydney', ll: [-33.8568, 151.2153] },
      { id: 'mrs-macquaries-chair', name: 'Mrs Macquaries Chair', kind: 'Lookout', area: 'The Domain', city: 'sydney', ll: [-33.8597, 151.2226] },
      { id: 'botanic-garden', name: 'Royal Botanic Garden Sydney', kind: 'Garden', area: 'Sydney CBD', city: 'sydney', ll: [-33.8642, 151.2166] },
      { id: 'kirribilli-foreshore', name: 'Kirribilli foreshore', kind: 'Lookout', area: 'Kirribilli', city: 'sydney', ll: [-33.8492, 151.2148] },
      { id: 'manly-ferry', name: 'Manly ferry', kind: 'Ferry', area: 'Circular Quay', city: 'sydney', ll: [-33.8612, 151.2109] },
      { id: 'sails-bar', name: 'The Sails Bar', kind: 'Bar', area: 'Bennelong Point', city: 'sydney', ll: [-33.8577, 151.2149], sample: true },
      { id: 'opera-house-tour', name: 'Sydney Opera House guided tour', kind: 'Tour', area: 'Bennelong Point', city: 'sydney', ll: [-33.8572, 151.2151] },
      { id: 'bennelong-table', name: 'Bennelong Table', kind: 'Restaurant', area: 'Bennelong Point', city: 'sydney', ll: [-33.8571, 151.2149], sample: true },
      { id: 'joan-sutherland-theatre', name: 'Joan Sutherland Theatre', kind: 'Theatre', area: 'Sydney Opera House', city: 'sydney', ll: [-33.8566, 151.2150] },
      { id: 'eastern-promenade', name: 'Eastern Promenade', kind: 'Harbourside walk', area: 'Circular Quay', city: 'sydney', ll: [-33.8590, 151.2140] }
    ] },
  { slug: 'newcastle-pubs-watch-the-match', cat: 'Match day', img: null, r: '4 / 5',
    title: 'Best Newcastle pubs to watch the match when you don’t have tickets',
    dek: 'A 100-year-old watering hole, a revamped Art Deco institution with water views, plus cracking steaks and schnitties. Here’s where to join the Newy locals to cheer on your team.',
    body: [
      ['p', 'No ticket? No worries. Newcastle is a rugby town with a pub on every corner, and on match days the big screens come out and the locals turn up in their colours. These five are walkable from the city centre or a short light rail ride away.'],
      ['h', 'The Centennial Hotel, Newcastle East'],
      ['p', 'A 100-year-old watering hole a block back from the beach, with pressed metal ceilings, a long timber bar and a screen in every room. Get there early for a stool by the window.'],
      ['h', 'The Harbourline, Wharf Road'],
      ['p', 'A revamped Art Deco institution on the water, with a deck that looks across the harbour to Stockton. The main bar shows every match, and the sound is up for the big ones.'],
      ['h', 'The Ironbark, Hamilton'],
      ['p', 'Cracking steaks and a beer garden on Beaumont Street, the city’s eat street. Book a table for the evening kick-offs.'],
      ['h', 'The Junction Inn, The Junction'],
      ['p', 'Schnitties the size of the plate and a friendly local crowd. It is the quieter choice for a family with younger fans.'],
      ['h', 'The Breakwall Tavern, Honeysuckle'],
      ['p', 'A big open pub on the foreshore that fills up with visiting fans. Afterwards, walk the harbour to the Nobbys breakwall to cool down.']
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
      { id: 'centennial-hotel', name: 'The Centennial Hotel', kind: 'Pub', area: 'Newcastle East', city: 'newcastle', ll: [-32.9289, 151.7856], sample: true },
      { id: 'harbourline', name: 'The Harbourline', kind: 'Pub', area: 'Wharf Road, Newcastle', city: 'newcastle', ll: [-32.9268, 151.7795], sample: true },
      { id: 'ironbark', name: 'The Ironbark', kind: 'Pub and grill', area: 'Hamilton', city: 'newcastle', ll: [-32.9227, 151.7478], sample: true },
      { id: 'junction-inn', name: 'The Junction Inn', kind: 'Pub', area: 'The Junction', city: 'newcastle', ll: [-32.9376, 151.7586], sample: true },
      { id: 'breakwall-tavern', name: 'The Breakwall Tavern', kind: 'Pub', area: 'Honeysuckle', city: 'newcastle', ll: [-32.9240, 151.7672], sample: true },
      { id: 'nobbys-breakwall', name: 'Nobbys breakwall', kind: 'Walk', area: 'Newcastle East', city: 'newcastle', ll: [-32.9206, 151.7944] }
    ] },
  { slug: '72-hours-george-gregan', cat: 'Insider guide', img: 'art-bacon-and-egg-roll', r: '3 / 2',
    title: '72 hours in Sydney with George Gregan',
    dek: 'The Rugby legend reveals his favourite spot for a bacon-and-egg roll, the sports pub with the best view and a far-from-the-crowds beach.',
    body: [
      ['p', 'Sample copy for the prototype: the interview is to come, so the picks below are placeholders to show how the article and its places will work, not George Gregan’s own.'],
      ['h', 'Day 1: the east'],
      ['p', 'Start with a bacon-and-egg roll from The Corner Kiosk at Bronte, eaten on the grass above the beach. Walk it off on the Bondi to Coogee coastal walk, past the cliffs and the ocean pools, and swim at Clovelly, a calm inlet that is good for snorkelling.'],
      ['h', 'Day 2: match day'],
      ['p', 'Spend the morning in Paddington’s side streets, then head to Moore Park early. The Northern Stand Hotel has the best view of any sports pub in the city, with a terrace looking over the stadium crowd as it builds. From there it is a short walk to Sydney Football Stadium.'],
      ['h', 'Day 3: away from it all'],
      ['p', 'Catch the bus to La Perouse and take the bush track to Little Congwong Beach, a small cove that feels far from the crowds. Finish with fish and chips on the grass at Frenchmans Beach as the planes come in over Botany Bay.']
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
      { id: 'corner-kiosk', name: 'The Corner Kiosk', kind: 'Café', area: 'Bronte', city: 'sydney', ll: [-33.9037, 151.2668], sample: true },
      { id: 'bondi-coogee-walk', name: 'Bondi to Coogee coastal walk', kind: 'Walk', area: 'Bondi Beach', city: 'sydney', ll: [-33.8915, 151.2767] },
      { id: 'clovelly', name: 'Clovelly Beach', kind: 'Beach', area: 'Clovelly', city: 'sydney', ll: [-33.9142, 151.2672] },
      { id: 'paddington', name: 'Paddington', kind: 'Neighbourhood', area: 'Paddington', city: 'sydney', ll: [-33.8846, 151.2265] },
      { id: 'northern-stand', name: 'The Northern Stand Hotel', kind: 'Sports pub', area: 'Moore Park', city: 'sydney', ll: [-33.8880, 151.2258], sample: true },
      { id: 'little-congwong', name: 'Little Congwong Beach', kind: 'Beach', area: 'La Perouse', city: 'sydney', ll: [-33.9874, 151.2382] },
      { id: 'frenchmans-beach', name: 'Frenchmans Beach', kind: 'Beach', area: 'La Perouse', city: 'sydney', ll: [-33.9862, 151.2306] }
    ] },
  { slug: 'carless-day-trips', cat: 'Day trips', img: 'art-blue-mountains-three-sisters', r: '4 / 3',
    title: '4 carless day trips within hours of your next match',
    dek: 'Hop on the train to see the eucalypt forests of the Blue Mountains, or head south for sleepy beaches and charming coastal villages.',
    body: [
      ['p', 'A free day between matches does not need a hire car. Each of these trips starts at Sydney’s Central station, uses an Opal card or a tapped bank card, and gets you back in time for dinner.'],
      ['h', '1. Katoomba and the Three Sisters'],
      ['p', 'Two hours on the Blue Mountains line, then a short bus or a 20-minute walk to Echo Point for the Three Sisters and the blue haze over the eucalypt forests.'],
      ['h', '2. Leura and Wentworth Falls'],
      ['p', 'Get off a stop earlier for Leura’s main street of cafés and gardens, then walk to the lookouts above Wentworth Falls, a few kilometres down the line.'],
      ['i', 'art-blue-mountains-three-sisters', 'The Three Sisters above the Jamison Valley'],
      ['h', '3. Bundeena and the Royal National Park'],
      ['p', 'Take the train south to Cronulla and the little ferry across Port Hacking to Bundeena, a sleepy village at the edge of the Royal National Park. Walk to the rock pools at Jibbon Beach.'],
      ['h', '4. Kiama'],
      ['p', 'The South Coast line runs along the sea to Kiama, a charming coastal village with a blowhole that booms in a big swell and a short coast walk to the beaches north of town.']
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
      { id: 'three-sisters', name: 'The Three Sisters, Echo Point', kind: 'Lookout', area: 'Katoomba', city: 'sydney', ll: [-33.7320, 150.3120] },
      { id: 'leura', name: 'Leura village', kind: 'Village', area: 'Blue Mountains', city: 'sydney', ll: [-33.7128, 150.3311] },
      { id: 'wentworth-falls', name: 'Wentworth Falls', kind: 'Waterfall', area: 'Blue Mountains', city: 'sydney', ll: [-33.7269, 150.3757] },
      { id: 'bundeena', name: 'Bundeena', kind: 'Village', area: 'Royal National Park', city: 'sydney', ll: [-34.0846, 151.1513] },
      { id: 'jibbon-beach', name: 'Jibbon Beach', kind: 'Beach', area: 'Royal National Park', city: 'sydney', ll: [-34.0800, 151.1636] },
      { id: 'kiama-blowhole', name: 'Kiama Blowhole', kind: 'Natural wonder', area: 'Kiama', city: 'sydney', ll: [-34.6717, 150.8622] }
    ] },
  { slug: 'food-cultures-rugby-world-cup-teams', cat: 'Food and drink', img: 'art-hong-kong-french-toast', r: '3 / 2',
    title: 'Where to experience the food cultures of the Rugby World Cup teams',
    dek: 'Try condensed-milk-soaked Hong Kong French toast at a cha chaan teng, Chilean pastries at a bush bakery or join a Fijian dinner party.',
    body: [
      ['p', 'Sydney has a kitchen for almost every team in the tournament. Whoever you follow, here is where to eat like you are at home, or like a fan of the team you play next.'],
      ['h', 'Hong Kong: Golden Lantern Cha Chaan Teng, Haymarket'],
      ['p', 'Thick French toast soaked in condensed milk, milk tea strong enough to stand a spoon in and a buzzing room of regulars.'],
      ['h', 'Chile: Southern Cross Bush Bakery, Blackheath'],
      ['p', 'Empanadas and dulce de leche pastries at a bakery in the Blue Mountains, worth the train ride on a free day.'],
      ['h', 'Fiji: Bula Supper Club, Blacktown'],
      ['p', 'A Fijian dinner party at long shared tables, with lovo cooked in the ground and kokoda to start. Book a seat on a match night.'],
      ['h', 'Japan: Kaiyo Izakaya, Crows Nest'],
      ['p', 'Small plates, cold beer and a counter seat in front of the grill.'],
      ['h', 'France: Le Petit Coin, Surry Hills'],
      ['p', 'A neighbourhood bistro with steak frites and a short list of French wines by the glass.'],
      ['h', 'Argentina: La Pampa Parrilla, Ashfield'],
      ['p', 'Meat over coals, chimichurri on everything and a crowd that sings when the Pumas score.']
    ],
    q: 'Where can I eat the food of Rugby World Cup teams in Sydney?',
    answer: 'Try Hong Kong French toast in Haymarket, Chilean pastries in Blackheath, a Fijian dinner in Blacktown, Japanese izakaya plates in Crows Nest, a French bistro in Surry Hills and Argentine grill in Ashfield.',
    facts: [
      ['Where', 'Across Sydney and the Blue Mountains'],
      ['Teams covered', 'Hong Kong, Chile, Fiji, Japan, France and Argentina'],
      ['Cost', 'From a cheap breakfast to a set dinner'],
      ['Good for', 'Fans who want a taste of home, or of the opposition']
    ],
    faqs: [
      ['What is a cha chaan teng?', 'A Hong Kong style café serving milk tea, French toast and quick, cheap meals.'],
      ['Do I need to book the Fijian dinner?', 'Yes. Seats at the long tables sell out on match nights.'],
      ['Are these places near the stadiums?', 'Most are a train or bus ride away; plan them for a day without a match.']
    ],
    places: [
      { id: 'golden-lantern', name: 'Golden Lantern Cha Chaan Teng', kind: 'Café', area: 'Haymarket', city: 'sydney', ll: [-33.8795, 151.2045], sample: true },
      { id: 'southern-cross-bakery', name: 'Southern Cross Bush Bakery', kind: 'Bakery', area: 'Blackheath', city: 'sydney', ll: [-33.6352, 150.2840], sample: true },
      { id: 'bula-supper-club', name: 'Bula Supper Club', kind: 'Dinner party', area: 'Blacktown', city: 'sydney', ll: [-33.7710, 150.9063], sample: true },
      { id: 'kaiyo-izakaya', name: 'Kaiyo Izakaya', kind: 'Restaurant', area: 'Crows Nest', city: 'sydney', ll: [-33.8260, 151.2040], sample: true },
      { id: 'le-petit-coin', name: 'Le Petit Coin', kind: 'Bistro', area: 'Surry Hills', city: 'sydney', ll: [-33.8860, 151.2110], sample: true },
      { id: 'la-pampa', name: 'La Pampa Parrilla', kind: 'Grill', area: 'Ashfield', city: 'sydney', ll: [-33.8890, 151.1250], sample: true }
    ] },
  { slug: 'sydney-steak-restaurants', cat: 'Food and drink', img: 'art-vitos-sydney-entrance', r: '3 / 2',
    title: '6 restaurants in Sydney to have an outstanding steak',
    dek: 'T-bones with beef fat potatoes, an intimate fine diner where the only cut is bistecca alla Fiorentina, and a swanky New York Italian spot where you half expect to see Sinatra at the next table.',
    body: [
      ['p', 'A big match deserves a big dinner. These six steak restaurants range from a pub-style grill to a white tablecloth night out, and all of them take bookings for the evening after a match.'],
      ['h', '1. Ember and Bone, Surry Hills'],
      ['p', 'T-bones cooked over ironbark and potatoes roasted in beef fat, in a warehouse with an open kitchen.'],
      ['h', '2. Fiorentina, Darlinghurst'],
      ['p', 'An intimate fine diner with one cut on the menu: bistecca alla Fiorentina, carved at the table for two or more.'],
      ['h', '3. The Lenox Room, Sydney CBD'],
      ['p', 'A swanky New York Italian spot with red leather booths and martinis, where you half expect to see Sinatra at the next table.'],
      ['h', '4. Brasa, Barangaroo'],
      ['p', 'Wood-fired steaks on the harbour, with a terrace for a long lunch in the sun.'],
      ['h', '5. The Paddock Grill, Paddington'],
      ['p', 'A neighbourhood grill a walk from Moore Park, good for a steak before an evening kick-off.'],
      ['h', '6. Salt Yard, Newtown'],
      ['p', 'Dry-aged cuts from small farms and a bar that stays open late.']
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
      { id: 'ember-and-bone', name: 'Ember and Bone', kind: 'Steak restaurant', area: 'Surry Hills', city: 'sydney', ll: [-33.8840, 151.2090], sample: true },
      { id: 'fiorentina', name: 'Fiorentina', kind: 'Fine dining', area: 'Darlinghurst', city: 'sydney', ll: [-33.8780, 151.2180], sample: true },
      { id: 'lenox-room', name: 'The Lenox Room', kind: 'Italian restaurant', area: 'Sydney CBD', city: 'sydney', ll: [-33.8690, 151.2080], sample: true },
      { id: 'brasa', name: 'Brasa', kind: 'Grill', area: 'Barangaroo', city: 'sydney', ll: [-33.8615, 151.2015], sample: true },
      { id: 'paddock-grill', name: 'The Paddock Grill', kind: 'Grill', area: 'Paddington', city: 'sydney', ll: [-33.8860, 151.2280], sample: true },
      { id: 'salt-yard', name: 'Salt Yard', kind: 'Steak restaurant', area: 'Newtown', city: 'sydney', ll: [-33.8970, 151.1790], sample: true }
    ] },
  { slug: 'secret-sydney-beaches', cat: 'Coast', img: 'art-boat-clear-water', r: '3 / 4',
    title: 'Secret Sydney beaches only the locals know about',
    dek: 'Some are only accessible on foot, some offer a rare quiet spot for views of Sydney’s icons, one you’ll share with water dragons sunning themselves on the rocks.',
    body: [
      ['p', 'Bondi and Manly are worth a look, but on a sunny day between matches you will share them with everyone else. These five beaches are smaller, quieter and, in most cases, a bit of a walk.'],
      ['h', 'Store Beach, North Head'],
      ['p', 'Only reachable by water: hire a kayak at Manly Cove and paddle across. Little penguins nest here, so keep to the sand.'],
      ['h', 'Milk Beach, Vaucluse'],
      ['p', 'A pocket of sand on the Hermitage Foreshore Track with a rare quiet view of the Harbour Bridge and the Opera House.'],
      ['h', 'Chinamans Beach, Mosman'],
      ['p', 'A long, calm stretch of harbour beach with a park behind it, popular with local families and almost no one else.'],
      ['h', 'Collins Flat Beach, Manly'],
      ['p', 'Down a track from the Manly Scenic Walkway, with a small waterfall at one end and water dragons sunning themselves on the rocks.'],
      ['h', 'Resolute Beach, Ku-ring-gai Chase'],
      ['p', 'A bush walk of about 40 minutes each way from West Head Road, ending at a sheltered cove with clear water.']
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
      { id: 'store-beach', name: 'Store Beach', kind: 'Beach', area: 'North Head, Manly', city: 'sydney', ll: [-33.8130, 151.2903] },
      { id: 'milk-beach', name: 'Milk Beach', kind: 'Beach', area: 'Vaucluse', city: 'sydney', ll: [-33.8547, 151.2685] },
      { id: 'chinamans-beach', name: 'Chinamans Beach', kind: 'Beach', area: 'Mosman', city: 'sydney', ll: [-33.8173, 151.2475] },
      { id: 'collins-flat', name: 'Collins Flat Beach', kind: 'Beach', area: 'Manly', city: 'sydney', ll: [-33.8037, 151.2865] },
      { id: 'resolute-beach', name: 'Resolute Beach', kind: 'Beach', area: 'Ku-ring-gai Chase National Park', city: 'sydney', ll: [-33.5935, 151.3047] }
    ] },
  { slug: 'newcastle-fish-and-chips', cat: 'Food and drink', img: 'art-newcastle-fish-and-chips', r: '3 / 2',
    title: 'Newcastle’s 5 best fish and chips spots',
    dek: 'Pair natural wines with this Aussie takeaway classic at a locals-favourite spot or perch on the edge of a dock, your family feast wrapped in newspaper and take in golden hour.',
    body: [
      ['p', 'Newcastle does fish and chips properly: fresh off the boats, wrapped in paper and eaten looking at the water. These five are the locals’ picks.'],
      ['h', '1. Saltwater Wine and Chips, Newcastle East'],
      ['p', 'Beer-battered flathead with a list of natural wines, at a locals-favourite spot a block from the beach.'],
      ['h', '2. The Dockside Fish Co, Carrington'],
      ['p', 'Order a family feast, take it to the edge of the dock and watch the coal ships slide past at golden hour.'],
      ['h', '3. Merewether Fish Bar, Merewether'],
      ['p', 'Grilled or battered, eaten on the grass above the ocean baths after a swim.'],
      ['h', '4. Stockton Wharf Takeaway, Stockton'],
      ['p', 'Take the five-minute ferry across the harbour and eat on the sand with a view back to the city.'],
      ['h', '5. Nobbys Kiosk, Nobbys Beach'],
      ['p', 'Simple, quick and right on the beach, a good stop on the walk out along the breakwall.']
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
      { id: 'saltwater-wine-chips', name: 'Saltwater Wine and Chips', kind: 'Fish and chips', area: 'Newcastle East', city: 'newcastle', ll: [-32.9295, 151.7845], sample: true },
      { id: 'dockside-fish-co', name: 'The Dockside Fish Co', kind: 'Fish and chips', area: 'Carrington', city: 'newcastle', ll: [-32.9150, 151.7650], sample: true },
      { id: 'merewether-fish-bar', name: 'Merewether Fish Bar', kind: 'Fish and chips', area: 'Merewether', city: 'newcastle', ll: [-32.9455, 151.7550], sample: true },
      { id: 'stockton-wharf', name: 'Stockton Wharf Takeaway', kind: 'Fish and chips', area: 'Stockton', city: 'newcastle', ll: [-32.9185, 151.7840], sample: true },
      { id: 'nobbys-kiosk', name: 'Nobbys Kiosk', kind: 'Fish and chips', area: 'Nobbys Beach', city: 'newcastle', ll: [-32.9200, 151.7930], sample: true }
    ] },
  { slug: '10-questions-roy-and-hg', cat: 'Interview', img: null, r: '1 / 1',
    title: '10 questions with Roy and HG',
    dek: 'Turning the mic on the minds behind Bludging on the Blindside.',
    body: [
      ['p', 'Sample copy for the prototype: the interview is to come. The questions below show its shape, and their answers will be the pair’s own.'],
      ['h', 'The questions'],
      ['p', '1. Where in Sydney would you take a visiting fan first?'],
      ['p', '2. What is the best seat at Sydney Football Stadium, and why?'],
      ['p', '3. Pie or sausage roll at the footy?'],
      ['p', '4. Which harbour pub would you watch a final in?'],
      ['p', '5. Bondi or Manly, and you have to choose?'],
      ['p', '6. What should a visitor eat at the Sydney Fish Market?'],
      ['p', '7. Newcastle for a weekend: where do you start?'],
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
      { id: 'sydney-football-stadium', name: 'Sydney Football Stadium', kind: 'Stadium', area: 'Moore Park', city: 'sydney', ll: [-33.8892, 151.2247] },
      { id: 'bondi-beach', name: 'Bondi Beach', kind: 'Beach', area: 'Bondi', city: 'sydney', ll: [-33.8908, 151.2743] },
      { id: 'manly-beach', name: 'Manly Beach', kind: 'Beach', area: 'Manly', city: 'sydney', ll: [-33.7969, 151.2878] },
      { id: 'sydney-fish-market', name: 'Sydney Fish Market', kind: 'Market', area: 'Pyrmont', city: 'sydney', ll: [-33.8732, 151.1920] },
      { id: 'newcastle-foreshore', name: 'Newcastle foreshore', kind: 'Waterfront', area: 'Newcastle', city: 'newcastle', ll: [-32.9256, 151.7800] }
    ] },
  // Fan zones and fan villages (30 Nov 2026 in Experimental; in every prototype since 2 Dec 2026): opened from At a glance's card
  // (?a=fan-zones), not in the grid (grid: false). Its ['fz', city] blocks are the fan zone and fan village cards of that city,
  // drawn by the articles component (window.v2Articles.fanCards) from the sample fan spots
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
