/* SAMPLE DATA for the board (17 Dec 2026): the 3rd half tab's moods, Must see and Events. Made up for the prototype, not
   confirmed with anyone; replace with real data before any build. Shown with the pink wash when Annotations are on.
   - must_see: a gap field in docs/product-data-contract.md (agreed by Mopo, 17 Dec 2026). Which places count is ours for now;
     DNSW would supply the list.
   - moods: how the board groups ideas. A page-level grouping, not a product field: each idea can sit in several. Food and drink
     (18 Dec 2026) would come from the contract's type food_and_drink, so it needs no new field.
   - events: things on fixed dates, read as the contract's type "event" with availability.event_dates (one date, a date range,
     or weekdays through the tournament). `days` holds weekday numbers (0 Sunday to 6 Saturday) for a weekly event. Times are a
     display string, as the contract has no performance time yet. img is a picture file in assets/images (no extension). */
window.cnBoard = {
  // All first, and the board opens on it (Mopo, 18 Dec 2026)
  moods: ['All', 'Must see', 'Events', 'Food and drink', 'Harbour and beaches', 'Pubs and late nights', 'Out of the city', 'Around the stadium'],
  mustSee: ['syd-opera-house', 'syd-rocks-barangaroo', 'syd-bondi-coogee', 'syd-taronga-mosman', 'syd-manly-shelly', 'syd-blue-mountains', 'ncl-hunter-valley', 'syd-byron-bay'],
  mood: {
    'Harbour and beaches': ['syd-bondi-coogee', 'ncl-bathers-way', 'syd-manly-shelly', 'syd-taronga-mosman', 'syd-watsons-bay', 'syd-cronulla-royal', 'syd-wollongong', 'syd-kiama-south-coast',
      'syd-jervis-bay', 'ncl-port-stephens', 'ncl-seal-rocks', 'ncl-the-entrance', 'syd-byron-bay', 'syd-night-manly-ferry', 'syd-night-bondi-dinner', 'syd-night-quay-dinner'],
    // Food and drink (Mopo, 18 Dec 2026): where the meal or the drink is the point. In live data it is the contract's type food_and_drink
    'Food and drink': ['syd-food-brunch', 'syd-night-quay-dinner', 'syd-food-fish-market', 'syd-night-bondi-dinner', 'syd-marrickville', 'syd-night-eat-street',
      'ncl-hunter-valley', 'syd-night-darling-harbour', 'syd-night-rooftop', 'syd-night-manly-ferry', 'ncl-night-darby-st', 'ncl-night-honeysuckle'],
    'Pubs and late nights': ['syd-night-rocks-pubs', 'syd-night-rooftop', 'syd-night-newtown-music', 'syd-night-darling-harbour',
      'syd-night-opera-show', 'syd-night-manly-ferry', 'ncl-night-darby-st', 'ncl-night-honeysuckle', 'ncl-night-pub-music', 'syd-marrickville'],
    'Out of the city': ['syd-blue-mountains', 'ncl-hunter-valley', 'syd-kiama-south-coast', 'syd-jervis-bay', 'ncl-port-stephens', 'syd-southern-highlands', 'ncl-seal-rocks',
      'ncl-the-entrance', 'syd-hawkesbury', 'syd-ku-ring-gai', 'syd-byron-bay', 'syd-bellingen', 'syd-wollongong', 'syd-cronulla-royal'],
    'Around the stadium': ['syd-parramatta', 'syd-sydney-zoo', 'syd-action-park', 'syd-night-eat-street', 'ncl-bathers-way', 'ncl-night-darby-st', 'ncl-night-honeysuckle', 'ncl-night-pub-music']
  },
  events: [
    { id: 'ev-rocks-markets', name: 'The Rocks Markets', area: 'City', blurb: 'Stalls of food, craft and design under the sandstone, every weekend.', img: 'sydneycom_sydney-markets-guide_1', days: [6, 0], times: '10am to 5pm', ll: [-33.8587, 151.2086] },
    { id: 'ev-art-after-hours', name: 'Art After Hours', area: 'City', blurb: 'The Art Gallery of NSW stays open late on Wednesdays, with talks and music.', img: 'gallery', days: [3], times: '5pm to 9pm', ll: [-33.8688, 151.2173] },
    { id: 'ev-sculpture-coast', name: 'Sculpture on the coast walk', area: 'Eastern beaches', blurb: 'Large outdoor sculptures along the clifftops from Bondi to Tamarama.', img: 'sculpture', from: '2027-10-14', to: '2027-10-31', times: '9am to 6pm', ll: [-33.8960, 151.2750] },
    { id: 'ev-harbour-jazz', name: 'Jazz on the harbour', area: 'City', blurb: 'One night of jazz on the forecourt at Circular Quay, free to wander in.', img: 'sydneycom_best-new-restaurants-in-sydney_2', from: '2027-10-15', to: '2027-10-15', times: '6pm to 10pm', ll: [-33.8610, 151.2110] },
    { id: 'ev-ncl-foreshore-market', name: 'Newcastle foreshore night market', area: 'Newcastle', blurb: 'Street food and live music by the harbour on Friday nights.', img: 'art-newcastle-fish-and-chips', days: [5], times: '5pm to 10pm', ll: [-32.9240, 151.7640] }
  ]
};
