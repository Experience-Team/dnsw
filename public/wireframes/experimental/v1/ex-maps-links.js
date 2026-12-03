/* COPY of masters/maps-links/maps-links.js for Experimental (ex-), made 2026-12-03 by npm run component:copy. Don't edit: change the master and copy again. master:a5d1b2ad7e87 copy:57aae1246be9 */
/* Maps links (3 Dec 2026, asked for after testing): every Google Maps and Apple Maps link Phase 1 and Experimental build.
   One master, in masters/maps-links/, which no page loads. Each prototype that has it keeps its own copy, made with
     npm run component:copy -- maps-links <prototype>
   Phase 2 has no copy, so the links it builds stay as they were (the idea sheet and the map's layers fall back to their own
   links when window.exMaps is missing).

   The rule. A stop is sent as its coordinates (lat,lng), never as text: a search for "Surry Hills" or for a line of travel
   time ("15 to 30 min away from Surry Hills, NSW") lands on a business or on nothing, and DNSW does not favour one business
   over another. The name is only ever a label (Apple Maps shows it on the pin; Google Maps' public links have no label).
   A suburb, an area or a region (where people stay, a precinct, a trip's region) is a fixed centre point kept in the data
   (cnGeo.places, cnGeo.ideas, and CENTRES below), never a search. Anything with no coordinates is left out of a link, not
   searched for by name.

   The official URL formats:
     Google, one place:  https://www.google.com/maps/search/?api=1&query=LAT,LNG
     Google, directions: https://www.google.com/maps/dir/?api=1&origin=LAT,LNG&destination=LAT,LNG&waypoints=LAT,LNG|LAT,LNG
                         (origin left out: the map app starts from wherever the person is). Up to 9 waypoints; Google's
                         mobile apps show only the first 3 of them.
     Apple, one place:   https://maps.apple.com/?ll=LAT,LNG&q=LABEL (q is the pin's label when ll is given)

   window.exMaps:
   - pt(ll): 'lat,lng' to 5 places (about a metre), or '' without coordinates
   - place(ll, label): { google, apple } for one place, or null without coordinates
   - directions(from, to): Google directions from one point to another (from may be null), or null without a destination
   - route(stops): Google directions through stops [{ ll, label }] in order (the first is the start, the last the end);
     stops without coordinates and a stop that repeats the one before are skipped. Null with fewer than two places.
     route.max is the most stops one link takes (11: a start, an end and 9 waypoints).
   - centre(name): a suburb's, area's or region's fixed centre point: CENTRES, then cnGeo.places; or null
   - dropGoal(p): where a Drop goal place or watch party is (drop-goal/places.js, watch-parties.js), from CENTRES, then
     cnGeo.ideas (syd- or ncl- and its id), then cnGeo.places by name; or null
   - CENTRES: those points, by name. All approximate (to a few hundred metres), set for the prototype on 3 Dec 2026, so a
     place lands on its area and not on a business inside it. */
(function () {
  'use strict';
  var CENTRES = {
    // Drop goal's places (drop-goal/places.js) that have no point in cnGeo
    'Cabramatta': [-33.8945, 150.9372],
    'Blue Mountains lookout': [-33.7320, 150.3120],   // Echo Point, Katoomba
    'Newcastle Ocean Baths': [-32.9293, 151.7866],
    // Drop goal's watch party sites (drop-goal/watch-parties.js), by name (a save keeps only the name and id)
    'Darling Harbour live site': [-33.8754, 151.2003],         // Tumbalong Park
    'Foreshore Park rugby village': [-32.9254, 151.7862],
    'The Rocks fan site': [-33.8606, 151.2095],                // First Fleet Park
    'Wheeler Place live site': [-32.9273, 151.7738],
    'Parramatta Square live site': [-33.8164, 151.0036],
    'Honeysuckle fan site': [-32.9228, 151.7608],              // Honeysuckle foreshore
    // Regions: Go beyond the match and the curated trips (concepts-fixtures.js cnTrips), each at its main town
    'Blue Mountains': [-33.712, 150.311],             // Katoomba, as cnGeo.places
    'Hunter Valley': [-32.778, 151.29],               // Pokolbin, as cnGeo.places
    'Central Coast': [-33.425, 151.342],              // Gosford, as cnGeo.places
    'South Coast': [-34.671, 150.854],                // Kiama, as cnGeo.places
    'Royal National Park': [-34.0758, 151.0566],      // Audley, the park's visitor centre
    'Seal Rocks': [-32.4366, 152.5303],
    'The Entrance': [-33.3405, 151.4989],
    'Hawkesbury': [-33.6060, 150.8210],               // Windsor
    'Bellingen': [-30.4522, 152.8988],
    'Bowral': [-34.4781, 150.4181]
  };
  var MAX = 11;
  function ok(ll) { return !!(ll && ll.length === 2 && isFinite(ll[0]) && isFinite(ll[1])); }
  function pt(ll) { return ok(ll) ? (+ll[0]).toFixed(5).replace(/0+$/, '').replace(/\.$/, '') + ',' + (+ll[1]).toFixed(5).replace(/0+$/, '').replace(/\.$/, '') : ''; }
  function place(ll, label) {
    if (!ok(ll)) return null;
    return { google: 'https://www.google.com/maps/search/?api=1&query=' + pt(ll),
      apple: 'https://maps.apple.com/?ll=' + pt(ll) + (label ? '&q=' + encodeURIComponent(label) : '') };
  }
  function directions(from, to) {
    if (!ok(to)) return null;
    return 'https://www.google.com/maps/dir/?api=1' + (ok(from) ? '&origin=' + pt(from) : '') + '&destination=' + pt(to);
  }
  function route(stops) {
    var s = [];
    (stops || []).forEach(function (x) { var p = x && pt(x.ll); if (p && (!s.length || s[s.length - 1] !== p)) s.push(p); });
    if (s.length < 2) return null;
    s = s.slice(0, MAX);
    var mid = s.slice(1, -1);
    return 'https://www.google.com/maps/dir/?api=1&origin=' + s[0] + '&destination=' + s[s.length - 1] +
      (mid.length ? '&waypoints=' + mid.join('%7C') : '');
  }
  route.max = MAX;
  function centre(name) { var PL = (window.cnGeo || {}).places || {}; return CENTRES[name] || PL[name] || null; }
  function dropGoal(p) {
    var g = window.cnGeo || {}, I = g.ideas || {}, PL = g.places || {};
    if (!p) return null;
    return CENTRES[p.name] || I['syd-' + p.id] || I['ncl-' + p.id] || PL[p.name] || null;
  }
  window.exMaps = { pt: pt, place: place, directions: directions, route: route, centre: centre, dropGoal: dropGoal, CENTRES: CENTRES };
})();
