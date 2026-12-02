# Handover: Seal Rocks, the spreadsheet's places and the zoomed-out map, 3 Dec 2026

Two pieces of work in all three prototypes (Phase 1, Phase 2, Experimental), in pull requests #755 and #757, both merged.
This handover's own pull request adds the catch-up below. The dated notes are at the end of `docs/history/phase-1.md`,
`phase-2.md` and `experimental.md`.

## What was built

### The places from `RWC_trip_planner_places.xlsx` (#755)

- **New day ideas** (`concepts-destinations.js` and `concepts-geo.js`, the same in each prototype): Seal Rocks, Port
  Stephens, The Entrance, Hawkesbury, Ku-ring-gai Chase, Sydney Zoo and Sydney Action Park. The last three are idea cards
  only, with no trip. **Nelson Bay stays** beside the new Port Stephens idea, and the Port Stephens bay day trip stays too.
- **Bowral's** summary, travel and getting-there text come from the sheet.
- **New longer trips** (`masters/fixtures`, copied to all three): Seal Rocks (1 night from Newcastle, 105 min by car; 2 nights
  from Sydney, 190 min), Port Stephens, The Entrance, Hawkesbury, Byron Bay (with a flight note), Bellingen and Bowral.
  Phase 1 lists no trips but carries the data.
- **Phase 2:** the rule that longer trips show from 3 or more free days is unchanged. A stretch's lead trip and the "Or make
  it a longer trip" list now put trips not yet shown first (`freshFirst` in `v1-third-half.js`), so the new trips get seen.
- **Experimental:** the sample ideas list (`v1-ideas-sample.js`) has the eight new places, with times from each of the ten
  stays estimated and scaled to the sheet's times.
- **Pictures:** 33 webp files from the sheet's links, in `assets/images/` and `experimental/assets/images/`, listed at
  the end of `assets/images/README.md`. `pv-device.js` maps the trip titles and sample ids to them.

### The home map zooms out (#757, `masters/where-the-matches`)

- While Ideas is on, the frame grows to take in the ideas around the host cities on show, so Seal Rocks, Port Stephens,
  Nelson Bay and Hawkesbury sit on the small map. Ideas off zooms back in to the stadiums. A stadium pin still zooms in.
- Idea pins step aside from a stadium pin's whole tap area. Zoomed out, Cronulla's sat inside Moore Park's and could not be
  tapped.

## Tests added in the catch-up

- `where-the-matches.behaviour.spec.js` (every prototype): the zoom out and back, the outer ideas inside the frame, and no
  idea inside a stadium pin's tap area.
- `new-places.behaviour.spec.js`: each new idea and trip is in each prototype's data, on its map, with its picture.

## Still to do

- **Data to confirm** (also noted at the end of `concepts-destinations.js`): the rights to use the ATDW pictures, the bus
  details for Port Stephens and Sydney Zoo, Sydney Action Park's open days (it is seasonal, and is now the nearest day idea
  for Sydney stays), and the open days the sheet marks Check.
- **Off the map:** Kiama is beyond the base map's southern edge, and Bowral and Katoomba sit at its edge, so they stay
  hidden. Full screen on a phone is tall, so it can't reach as far sideways; the outer ideas fall outside it there. Showing
  them would need a wider base map.
- **No test yet** for Phase 2's `freshFirst` order (new trips shown first), only checked by hand.
- Reduced motion is on hold, so not checked.
