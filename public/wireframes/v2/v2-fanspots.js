/* COPY of masters/fan-spots/fanspots.js for Phase 1 (v2-), made 2026-12-09 by npm run component:copy. Don't edit: change the master and copy again. master:d61c69da2937 copy:5d4f90e4f388 */
/* SAMPLE fan zones, fan villages and watch parties (26 Nov 2026). The master (2 Dec 2026): every prototype with fan zones and pubs has a copy. Every detail here is made up for the
   prototype and marked in pink (Annotations on) wherever it shows: the venue names are the invented ones already in cnWatchVenues
   (concepts-fixtures.js), the suburbs and coordinates are real so the pins fall in the right place, and the transport,
   opening times and what is on are invented. Not in the product data contract; real details are still needed.
   kind: fan_zone, fan_village, pub or club. suburb: a suburb or venue, never a region label (North Shore, Inner West).
   ll: [lat, lng]. transport, opens and has are the three things a fan asks about. addr (27 Nov 2026, fan zones and villages
   only): a made-up street address, Sample like the rest. */
window.v2FanSpots = [
  { id: 'fz-harbour', name: 'Harbour Square Fan Zone', kind: 'fan_zone', city: 'sydney', suburb: 'Circular Quay', ll: [-33.8617, 151.2108], addr: 'Pier 4, Circular Quay NSW 2000',
    transport: 'Train, ferry or light rail to Circular Quay, then a 3 minute walk. Step-free from the station.',
    opens: 'Daily 11am to 10pm. Match nights until 11:30pm.',
    has: ['Big screens', 'Food stalls', 'Free entry', 'Family friendly', 'Water refill'] },
  { id: 'fv-darling', name: 'Darling Harbour Fan Village', kind: 'fan_village', city: 'sydney', suburb: 'Darling Harbour', ll: [-33.8748, 151.1987], addr: 'Tumbalong Boulevard, Darling Harbour NSW 2000',
    transport: 'Light rail to Convention Centre, or a 10 minute walk from Town Hall station.',
    opens: 'Daily 10am to 11pm, 1 Oct to 13 Nov.',
    has: ['Big screens', 'Live music', 'Food and drink', 'Fan events', 'Free entry', 'Step-free access'] },
  /* 28 Nov 2026: one fan zone in each stadium precinct that had none within a 20 minute walk (Sydney Olympic Park, Moore Park), so
     every match day has a believable one. Sample like the rest: made-up names, addresses, times and what is on. */
  { id: 'fz-olympic', name: 'Olympic Park Fan Zone', kind: 'fan_zone', city: 'sydney', suburb: 'Sydney Olympic Park', ll: [-33.8452, 151.0668], addr: 'Olympic Boulevard, Sydney Olympic Park NSW 2127',
    transport: 'Sydney Olympic Park station, then a 6 minute walk. Step-free from the station.',
    opens: 'Match days from 10am until two hours after the final whistle.',
    has: ['Big screens', 'Food stalls', 'Free entry', 'Family friendly', 'Water refill'] },
  { id: 'fz-moorepark', name: 'Moore Park Fan Zone', kind: 'fan_zone', city: 'sydney', suburb: 'Moore Park', ll: [-33.8935, 151.2222], addr: 'Driver Avenue, Moore Park NSW 2021',
    transport: 'Light rail to Moore Park, then a 5 minute walk. Buses along Anzac Parade.',
    opens: 'Match days from 10am until two hours after the final whistle.',
    has: ['Big screens', 'Food stalls', 'Free entry', 'Family friendly', 'Water refill'] },
  { id: 'pub-tanner', name: "The Tanner's Arms", kind: 'pub', city: 'sydney', suburb: 'Newtown', ll: [-33.8984, 151.1790],
    transport: 'Newtown station, 4 minute walk. Buses along King Street.',
    opens: 'Match days from 11am. Kitchen open until 9pm.',
    has: ['Big screens', 'Pub meals', 'Beer garden', 'Book a table'] },
  { id: 'pub-breakwater', name: 'The Breakwater Hotel', kind: 'pub', city: 'sydney', suburb: 'Bondi Junction', ll: [-33.8913, 151.2477],
    transport: 'Bondi Junction station, 6 minute walk. Buses from the city.',
    opens: 'Daily from 10am. Match days open from 8am.',
    has: ['Big screens', 'Food', 'Outdoor tables', 'Step-free access'] },
  { id: 'pub-riveroak', name: 'The River Oak Hotel', kind: 'pub', city: 'sydney', suburb: 'Parramatta', ll: [-33.8148, 151.0017],
    transport: 'Parramatta station or the Parramatta ferry wharf, then a 5 minute walk.',
    opens: 'Match days from 11am. Kitchen open until 10pm.',
    has: ['Big screens', 'Pub meals', 'Family friendly until 7pm', 'Step-free access'] },
  { id: 'pub-wattle', name: 'The Wattle Tree Inn', kind: 'pub', city: 'sydney', suburb: 'Chatswood', ll: [-33.7969, 151.1806],
    transport: 'Chatswood station, 7 minute walk.',
    opens: 'Match days from 12 noon. Closes at midnight.',
    has: ['Big screens', 'Food', 'Beer garden'] },
  { id: 'club-westvale', name: 'Westvale Rugby Club', kind: 'club', city: 'sydney', suburb: 'Penrith', ll: [-33.7510, 150.6942],
    transport: 'Penrith station, then a 10 minute walk. Free parking on site.',
    opens: 'Match days from 11am. Members and guests.',
    has: ['Big screens', 'Club bistro', 'Kids area', 'Free parking'] },
  { id: 'club-headland', name: 'Headland Surf Life Saving Club', kind: 'club', city: 'sydney', suburb: 'Manly', ll: [-33.7969, 151.2840],
    transport: 'Ferry to Manly Wharf, then a 12 minute walk along the beach.',
    opens: 'Match days from 10am. Kitchen open until 8pm.',
    has: ['Big screens', 'Beachside deck', 'Food', 'Family friendly'] },
  { id: 'club-escarpment', name: 'Escarpment Bowls Club', kind: 'club', city: 'sydney', suburb: 'Wollongong', ll: [-34.4278, 150.8931],
    transport: 'Wollongong station, then a 9 minute walk.',
    opens: 'Match days from 11am. Members and guests.',
    has: ['Big screens', 'Bistro', 'Outdoor green', 'Step-free access'] },
  { id: 'fz-foreshore', name: 'Foreshore Park Fan Zone', kind: 'fan_zone', city: 'newcastle', suburb: 'Newcastle East', ll: [-32.9283, 151.7817], addr: 'Wharf Road, Newcastle East NSW 2300',
    transport: 'Light rail to Newcastle Beach, then a 4 minute walk. Ferries from Stockton stop nearby.',
    opens: 'Daily 11am to 10pm. Match nights until 11pm.',
    has: ['Big screens', 'Food stalls', 'Free entry', 'Family friendly', 'Water refill'] },
  { id: 'fv-newcastle', name: 'Newcastle Rugby Village', kind: 'fan_village', city: 'newcastle', suburb: 'Broadmeadow', ll: [-32.9232, 151.7339], addr: 'Turton Road, Broadmeadow NSW 2292',
    transport: 'Broadmeadow station, 5 minute walk. Next to Newcastle Stadium.',
    opens: 'Daily 10am to 10pm, 1 Oct to 13 Nov.',
    has: ['Big screens', 'Live music', 'Food and drink', 'Fan events', 'Free entry', 'Step-free access'] },
  { id: 'pub-coalwharf', name: 'The Coal Wharf Hotel', kind: 'pub', city: 'newcastle', suburb: 'Wickham', ll: [-32.9223, 151.7585],
    transport: 'Wickham light rail stop, 3 minute walk.',
    opens: 'Match days from 11am. Kitchen open until 9pm.',
    has: ['Big screens', 'Pub meals', 'Harbour view deck'] },
  { id: 'club-lakeside', name: 'Lakeside Leagues Club', kind: 'club', city: 'newcastle', suburb: 'Belmont', ll: [-33.0357, 151.6623],
    transport: 'Bus from Newcastle Interchange to Belmont, or free parking on site.',
    opens: 'Match days from 11am. Members and guests.',
    has: ['Big screens', 'Bistro', 'Kids area', 'Free parking'] }
];
window.v2FanKinds = { fan_zone: 'Fan zone', fan_village: 'Fan village', pub: 'Pub', club: 'Club' };
window.v2FanByName = function (name) { return (window.v2FanSpots || []).filter(function (s) { return s.name === name; })[0] || null; };
