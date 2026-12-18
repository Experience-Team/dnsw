# Experimental (public/wireframes/experimental/): history

What changed and when, moved out of `public/wireframes/experimental/README.md` on 2 Dec 2026 so the README says how things are now and
sessions add their dated notes here, at the end, instead of to the README. Newest last. Paths are as the README wrote them,
from the prototype's folder.

## Retired parts removed, not hidden (1 Dec 2026)

The same clean-up as Phase 2, made in this folder's own copies: the first planner sections (`#tp-home-plan`, `#tp-home-where`),
All matches (`#tp-all`), the old Play section (`#tp-kick`) and the old Around the matches in NSW map (`#tp-ov`) are deleted from
`frame.html` and `v1/`, with the code and styles only they used. On desktop the two planner sections had shown near the foot of
Home (`shared.css` gave them `display: grid`, which beat `hidden`). The team hand stays in the planner, and Plan around your
matches goes to the planner itself (`v1/concepts-home.js`). Nothing on Home is hidden now, so this copy has no safety-net rule.
`tests/regression/experimental-home.behaviour.spec.js` checks the sections that render, in order, at 390 and 1440 wide.

## Missing photos, broken links and an unused game (2 Dec 2026)

Four Drop goal photos it was missing were copied into `assets/`, its links to the viewer were fixed (`../`), and the unused
`drop-goal/` folder (an old game; the page uses `v1/drop-goal-v2/`) was deleted.

## Where the matches are: the matches as cards with dots (2 Dec 2026)

- The match list under the map is a row of cards that scrolls sideways, running to the screen's edge with the next card
  peeking, and a dot per card underneath showing how many there are and which is in view. The dots only show position
  (17 tappable dots would not fit on a phone). On desktop Previous and Next sit beside the dots, and the map now runs across
  the column, wider than tall, with the cards under it, where it used to sit beside a long list. A change to the shared
  component (`masters/where-the-matches`), so the same in Phase 1, Phase 2 and Experimental.
- Every pool match card shows both teams' flags, team picked or not; later rounds have none, as their teams are not known.
  The picked team's matches are marked with a heavier line. Same in all three, as asked (2 Dec 2026). Phase 1 keeps its map
  layers.

## Where the matches are: the map full screen (2 Dec 2026)

- The map opens full screen from an icon in its top right corner, the same pattern as Phase 2's trip map. It grows from where
  it sits to fill the screen and shrinks back into its place; the cross (top right, 16px in), Escape or the icon close it.
  Pins work as before, and in Phase 1 a layer pin's sheet stacks over it. A change to the shared component, so the same in
  Phase 1, Phase 2 and Experimental.

## An idea's details sheet, shared (2 Dec 2026)

- An idea's details sheet is now one master component, `masters/idea-sheet`, made from Phase 2's sheet: its top bar and what it
  holds (picture, Add on the right, name, Practical details, description, See more and Get directions). Experimental's sheet looks exactly as before (checked pixel for pixel); its sheets' top bar comes from the master too.

## Some Post-Match Highlights: the new articles (2 Dec 2026)

- The article grid is a master component, `masters/articles`, the same in all three prototypes: the nine heads and sells
  supplied on 2 Dec 2026, each tile with its sell under the title, and the seven pictures supplied so far (Newcastle pubs and
  Roy and HG show an empty frame until theirs come). The full articles are to come, and each says so when opened. Experimental's fan zones article stays, opened from its own card, and is no longer in the grid.

## Go beyond the match: pictures (2 Dec 2026)

- Each Go beyond the match card leads with a picture of the place (the master component; no Add, as Experimental's plan keeps days and ideas).

## The hero's match count line removed (2 Dec 2026)

- "17 matches in NSW, in Sydney and Newcastle" under the hero's dates is gone, with its code, style and test check.

## The home page map: Ideas and Fan zones layers everywhere (2 Dec 2026)

- The home page map now has Phase 1's layers: the Ideas and Fan zones and pubs switches, their pins and a pin's details sheet. No Add on a pin's sheet. Its sample ideas' points are now added to the destinations' points (v1-ideas-sample.js) rather than replacing them, so the map has the same idea pins as the others.

## Drop goal: no nation table in the homepage demo (2 Dec 2026)

- The homepage demo showed the nation table (and the game's other full-game parts) once a team was picked, because the page then wrote its address as ?demo= and the game only knew ?demo. The game now reads both (masters/drop-goal), so the table only shows in the full-screen game.

## Take your plan with you and updates, above the footer (2 Dec 2026)

- The share section (Take your plan with you, or Going with friends? while nothing is planned) and Get Rugby World Cup updates moved from under the FAQs to below Sydney on social, just above the footer.

## Fan zones and fan villages in At a glance (2 Dec 2026)

- The fan zones article and its cards moved into the articles component, so Phase 1 and Phase 2 have them too; its own copy (v1/ex-fan-zones-article.js) and the card script (v1/v1-fanzones.js) were removed, and v1-fanzones.css keeps only the Sample tag.

## The home page map zooms out for the outer ideas (3 Dec 2026)

- While Ideas is on, Where the matches are zooms out to take in the ideas around the host cities on show (Seal Rocks, Port Stephens, Nelson Bay and Hawkesbury now sit on the small map); turning Ideas off zooms back in to the stadiums. Kiama, Bowral and Katoomba stay off the base map's edge, and full screen keeps the same limit. Idea pins also step aside from a stadium pin's whole tap area. A change to the master, masters/where-the-matches.

## Seal Rocks and eight more places from the trip planner spreadsheet (3 Dec 2026)

- New day ideas: Seal Rocks, Port Stephens (beside the old Nelson Bay idea), The Entrance, Hawkesbury, Ku-ring-gai Chase, Sydney Zoo and Sydney Action Park (the last three idea cards only). Bowral's wording replaced from the sheet. New longer trips: Seal Rocks (1 night from Newcastle, 2 from Sydney), Port Stephens, The Entrance, Hawkesbury, Byron Bay, Bellingen and Bowral. Pictures from the sheet's links. Data still to confirm: picture rights, Port Stephens and Sydney Zoo bus details, Sydney Action Park's open days and the days the sheet marks Check (noted at the end of concepts-destinations.js).
- Experimental's sample ideas list has the eight new places, with times from each stay estimated and scaled to the sheet's.

## Drop goal: Share the game (3 Dec 2026)

- Asked for: a Share button in the game, top right (beside How to play when the game is open over the page), in all three
  prototypes through the master (`masters/drop-goal`). It shares a link to the game on its own, in the kicker's team
  (`index.html?team=Wales`), with a line to send with it that follows the goals ("I just slotted 2 drop goals for Wales. The
  last one landed on The Rocks. Think you can beat that? 🏉"). On a phone it opens the phone's share options; with a mouse
  the line and link are copied (Link copied), or shown selected if copying is blocked. The game's page has og tags, so the
  link shows a preview card with `assets/images/drop-goal-share-preview.png`, loaded from dnsw-phi.vercel.app (agreed). It
  replaced Share the table in Phase 2 and Experimental (agreed). Hidden for the practice kick, the result card and the demo.

## Drop goal: Kick again in Back's place on phones (3 Dec 2026)

- Asked for: on a phone, once the result card has pushed the field up, the green strip with a large Kick again is gone. Kick
  again is a white pill with an arrow, in the Back button's style and position (top left, 16px in), and it takes the person
  back to the field. The card fills the screen under it, its coloured frame leaving room at the top. Desktop is unchanged.
- The result card's own close cross (phones, top right) was removed the same day, as asked: Kick again is the way back.

## Home: no Play now or Or see all the places (3 Dec 2026)

- Asked for: Play now and Or see all the places are gone from Home's Play section, as "click to drop" is call to action
  enough. The how-to-play picture is now a button (Play Drop goal) that opens the game, and focus goes back to it when the
  game closes. Changed in the Play section master and copied to Phase 1, Phase 2 and Experimental.

## Drop goal: Invite your mates to play (3 Dec 2026)

- Asked for: Share the game is a major feature but looked like a utility. It now reads Invite your mates to play, a pill in
  the game's own yellow with a mates icon, top right. On a phone in the page it wraps to two short lines beside the logo,
  centred on Back's row; on desktop and the game's own page it is one line. The first time the field comes back after a
  goal it gives one small pop. What it does is unchanged (the phone's share options, or the link copied).

## Drop goal: Tap at phone size (3 Dec 2026)

- Asked for: on mobile the game says Tap, not Click. It said Click wherever there was a mouse, so the phone view looked at
  on a computer said Click. Click now needs a mouse and a screen at least 700px wide (where the game takes its desktop
  layout); everything smaller says Tap, in the game, its demo on Home and Home's How to play line. In the masters.

## Home: the Play section is headed Play Drop Goal (3 Dec 2026)

- Asked for: the game's heading on Home is Play Drop Goal on phones and desktop, in place of Play on phones and Drop Goal
  on desktop. Set in the Play section master; each page's words no longer overwrite it (the capsule tab still says Play
  on phones).

## Where the matches are: a stadium pin opens its details (3 Dec 2026)

- Asked for: on Where the matches are's map, a tap on a stadium pin opens a sheet with the stadium's picture, its host city and its NSW matches by date (teams, kick-off in Sydney time, Tickets on the official site), the team picked's marked Your team. It no longer narrows the list; the city and later-rounds filters stay. Made in the master and copied to every prototype.

## Drop goal: an invite link opens the team pick, then the practice kick (3 Dec 2026)

- Asked for: a shared link must not drop a friend straight into the game in the sharer's team. Invite your mates to play
  now shares the game's address with ?invite and no team. Opened by a person, it goes on to the prototype's page with the
  game up (?phase=…&view=kick): a newcomer is asked Who are you kicking for?, then gets the practice kick, as on a first
  visit. Messaging apps still show the game's preview picture, as they read it from the game's own page. Set in the
  Drop goal master and copied to every prototype.

## Share and export options: a shared master (3 Dec 2026)

- Asked for: share made a master (`masters/share-options`), from this prototype's own. Nothing changes on screen (checked against
  screenshots at 390 wide and on desktop). The options' markup left the page and `v1-third-half.js` now hands over what the plan
  holds; the `tp-ss` ids and classes stay. The sheet keeps its own toast (`#tp-ss-toast`, handed over as `src.toast`), so it
  sits exactly where it did (asked for: Phase 2 must not change). The old `tp-ss` styles left `v1/shared.css` and the desktop rule
  left `v1-ribbon.css`.

## Maps links by coordinates (3 Dec 2026)

- Asked for after testing: Open the whole route in Google Maps sent an idea's travel line as a stop, and Surry Hills (a product's
  suburb) became a hotel. Every Google Maps and Apple Maps link is now built from coordinates by the new maps-links master
  (`v1/ex-maps-links.js`): the route, each place under Add to maps, and Get directions in an idea's, a product's, a fan zone's
  and a place's sheet, from where they stay (its centre point). Names are labels only. `planRows()` in `v1-third-half.js` gives
  each row its `ll`; a row without one (a trip to Barrington Tops) is left out. Under each place, Add to maps now shows its
  suburb or stadium, never the travel line.

## Drop goal: the practice kick in its own frame, lights off then on (3 Dec 2026)

- Asked for: the practice kick is framed so it reads as practice. A full-width yellow banner (Practice kick, Skip
  practice) with Doesn't count. The ball waits for you. under it, a dashed yellow border round the game, and the
  headline Step 1 of 2: tap to drop, then Step 2 of 2: tap to kick. A finger (a pointer with a mouse) with the demo's
  ring and label shows where to press, on the ball in the hands and then on the ball at the bounce, with a calm press
  every 1.2 seconds (still with reduced motion).
- Asked for: the practice is a dim training pitch with no floodlights; with Now for real the floodlights come on at the
  top corners and the pitch goes to its match colour over 0.6 seconds. Flat colour only.
- In the Drop goal master behind a setting, PRACFRAME (masters/prototypes.json), on for Experimental only. Phase 1 and
  Phase 2 keep the small yellow panel.
- Also: the caption no longer says Still waiting under Kicked once the practice kick is taken (all three prototypes).

## Drop goal: the practice kick's frame in all three prototypes (3 Dec 2026)

- Asked for: "Apply this update to the master component so it rolls out to all versions." The practice kick's frame, first
  built for Experimental, is now how the Drop goal master works in Phase 1, Phase 2 and Experimental: the full-width Practice
  kick banner with Skip practice and "Doesn't count. The ball waits for you." under it, the dashed yellow border, Step 1 of 2
  and Step 2 of 2 in the headline, the finger (a pointer with a mouse) on where to press, and the dim pitch whose floodlights
  come on with Now for real.
- The `PRACFRAME` setting is retired, along with the small yellow Practice panel it switched back to. The test bed's
  toggle is now "The practice kick", which starts the practice in any prototype.
- Asked for: Open the whole route in Google Maps leaves out things not placed on a day yet (Drop goal saves, places saved from
  the map). They stay under Add to maps, each with its own links. Phase 1 has no days, so its route is unchanged.

## One name per venue (3 Dec 2026)

- Asked for: a card showed "Stadium Australia" and "Accor Stadium" for the same venue. Every venue now has one name, kept in
  one place: `cnVenueName` in `concepts-fixtures.js` (the fixtures master), read through `cnVenue(v)`. The default is the
  non-sponsor name (Stadium Australia, Sydney Football Stadium, Newcastle Stadium), to be confirmed with the team. A match's
  `v` stays the key; only what people see goes through the lookup (`VN()` in each script). Covers cards, the host city sheet
  (its Accor Stadium highlight is now titled with the venue's name), the venue lines on the precinct list (`v1-phase.js`), the map's
  pins and stadium sheet, the narrative map, Add to maps and the route labels, the copied text, the FAQ's transport answer,
  Drop goal's result card and Sydney Olympic Park's summary ("Visit Stadium Australia"). The map pins now show the venue's
  name instead of the precinct (Olympic Park, Moore Park, Newcastle). The precinct names (Sydney Olympic Park, Moore Park)
  stay as titles of the precinct cards and the host city sheet, as they name the area, not the stadium.

## One current stay and one set of days (3 Dec 2026)

Asked for after testing: a tester moved from Surry Hills to Bondi and moved their arrival day with the opening sentence, and one
idea card then read both "from Bondi" and "from Surry Hills", while the copied plan and the route kept Surry Hills.

- **Stay.** An added idea used to save its travel line ("35 min walk from Surry Hills") with it, so the stay was copied into every
  saved idea. That copy reached the plan's rows, the item sheet's Where, the copied plan in each format, the table, the calendar
  file, the share link and, before the maps-links change, the route (which searched that text). An idea now saves no place:
  `tp.itemPlace(it)` (`v1/v1-third-half.js`) works its travel line out from the current stay each time it is read, and
  `v1/v1-teams.js` strips the old line from saves and shared links as they load. The route never includes the stay; it runs
  through the plan's stops by their coordinates.
- **Days.** When the first or last day changes (`tpPicker.onDays`, called by `setTrip`), each added idea that no longer sits on
  free time inside the days is placed again by the ideas engine (`reflowDays`), the same way Add places it; one with no room left
  goes to the waiting list. Ideas still on free time stay where they are. Matches, screenings and anything tied to a match keep
  their own dates. The free-days count and timeline follow, as they read the trip. No toast says ideas moved; the days toast
  already confirms the change.
- `tests/regression/experimental-plan.behaviour.spec.js` ("changing where you stay and your first day leaves no trace of the old
  ones") starts in Surry Hills on 13 Oct, adds three ideas, moves to Bondi and to 14 Oct, then checks the page, the Your plan
  sheet, every copied and shared output and the decoded share link. It allows Surry Hills only as an idea on Home's map, in the
  getting-around note and in the list of places, and 13 Oct only as a plain date in the calendars.
- Phase 2 is untouched: none of these files is shared with it.

## Free halves that look free can be filled (3 Dec 2026)

Asked for after testing: on a match day a morning was filled and the afternoon said Free, but nothing could be added there.

- **A full-day idea is the whole day.** Wherever a full-day (or longer) idea holds one half of a day, the other half is taken by
  it too (`stayGrid` in `v1/v1-third-half.js`): counted as used, offered to nothing, and shown in the Your plan sheet as "Taken by
  [idea], full day". Ideas added through Add already took both halves; this covers older saves and any other way in.
- **A free half has Add an idea.** In the Your plan sheet a Free morning, afternoon or Before the match has Add an idea, which opens
  in place the half-day ideas still to add, nearest first to what is on the other half of that day (the morning's place for an
  afternoon), or to where they stay when the other half holds no place. Add puts the idea on that block. All day Free keeps the
  day's Suggest ideas.
- **A match day's time before kick-off is one slot.** From 8am to three hours before the earliest kick-off, when that is at least
  three hours: Before the match. A 2:15pm kick-off now has that slot (it had none); a 12:15pm kick-off still takes the whole day.
  A screening they added makes a match day the same way. Suggestions read "Sat 16 Oct before the match".
- All new copy is placeholder for the copywriter: "Taken by [idea], full day", "Add an idea", "Half-day ideas, nearest to [place]
  first", "Before the match", "Free before the match".
- Tests: `tests/regression/experimental-plan.behaviour.spec.js` ("free halves that look free can be filled"); "a match day keeps one
  travel time" now uses the 12:15pm match for a day with no free block.

## Pill buttons and fewer card outlines (3 Dec 2026)

- Asked for with Phase 1's tightening: action buttons are pills (`--radius-btn` in `hifi.css` and the where-the-matches,
  share-options and social masters); cards, tags and fields stay square, and Drop goal is unchanged. From the shared masters,
  Go beyond regions and Where the matches are cards lose their outlines (match cards are tinted, your team's keeps a 2px ink
  ring), and Social's Visit buttons are underlined text links.
- The full-screen map's cross is hidden while the map grows or shrinks and fades in when the move ends, so a tap on it is
  never lost (where-the-matches master; off in Phase 2, which is frozen).

## Tester feedback: match map, pins, team picker and precincts (3 Dec 2026)

- The match map's filters split, stadium pins rectangles and idea pins pills, and tapping the team picked unselects it: as in
  Phase 1 (see `phase-1.md`, same date). Phase 2 keeps its row of chips and round pins (`WMSPLIT` false in `prototypes.json`).
- Make more of match day: the team's precinct first with a "[Team] play here" tag in place of the outline that read as a
  choice; the others under a closed "Other match precincts (n)". With no team, or a team with no NSW match, all three show
  with no tag.
- Placeholder labels: "[Team] play here", "Other match precincts".
- Not done, for a decision: Add on the Where the matches map's idea sheets and on Go beyond the match's cards. Experimental's
  plan keeps ideas against days, and those 42 map ideas and 7 regions are not all ideas the planner knows.
- Tests: `where-the-matches.behaviour.spec.js` (split filters and pin shapes, run where `WMSPLIT` is true),
  `experimental-home.behaviour.spec.js` ("the team picked, and the precincts for it"), `v2-phase1.behaviour.spec.js`.

## Your plan's bar on Home opens the planner (3 Dec 2026)

- Reported: the planner didn't open. With a team picked, Your plan's bar shows at the foot of Home, but it stayed inert until
  the planner's three questions were answered, so a tap went through to the page behind. On Home a tap on it now goes to
  the planner at the step reached (`v1-teams.js`: `syncBar` and `tlSetOpen`). Once the questions are answered it opens the
  plan as before. Experimental's own file, so Phase 2 is untouched.
- Test: `experimental-home.behaviour.spec.js` ("Your plan's bar on Home opens the planner", 390 and 1440 wide).

### 3 Dec 2026: catch-up for the tester feedback

- Annotations now describe the split filters, the pin shapes and the precincts for the team picked.
- A test checks one name per venue: a venue renamed in the data shows the new name on the pins, the cards and the stadium sheet.
- Handover: `docs/handovers/handover-tester-feedback-3-dec.md`.

### 3 Dec 2026: Home teams, the map, Drop goal (catch-up)

- The hero meets the header in the phone frame too. The team grid stays after a pick; several teams, with Clear teams; Pick another team in a sheet on phones. The map, precincts and share follow every team; Drop goal keeps the first.
- Where the matches are: pinch to zoom; Later rounds beside a shorter count. Copy plan: For group chat. Drop goal: logo bottom right, wider Invite your mates, a picture for every result.
- Handover: `docs/handovers/handover-home-teams-map-drop-goal-3-dec.md`.

### 9 Dec 2026: sample data marked by the pink wash only; annotations brought up to date

- The dashed Sample tag is gone (it wrapped badly beside a line such as "5 min walk from Sydney Olympic Park"), with its styles
  (`v1/v1-fanzones.css` removed). The made-up part itself carries `provenance-gap`; a phrase inside a sentence takes the wash as
  its own background on every line it wraps to (`v1/shared.css`). Drop goal's "· Sample" headings went too (masters/drop-goal);
  the nation table's scores are washed instead. The route note ("The stops are real…") is a pink note, not a dashed box.
- Annotations: the articles (dummy bodies, Places in this article with Add), the map pins' Add, the section order, six FAQs,
  and every "marked Sample" now reads "marked in pink with Annotations on".

## 17 to 18 Dec 2026: option B, the board, the shortlist and day fullness (PRs 915 to 934)

The Phase 2 before this is archived at `public/wireframes/archive/2026-12-17/phase-2/` (PR 915). Retired, with their code,
styles, annotations and tests, in the PR named:

- The plan page's day-by-day match blocks (the match day timeline `tp.narMatchBody` and `.v1-tl`, places near the stadium,
  away and watch day blocks, the sticky day headings) and Ideas for your free time, the one list of ideas with its Night
  filter (PR 916). The board replaced them; the days are organised in Your plan only.
- The Waiting list under the plan's day cards (PR 919), replaced by the shortlist row at the top of the open plan.
- The plan bar on Home (PR 923), replaced by the badge on the 3rd half tab.
- Morning, Daytime and Night on every screen (PR 922): the List view's three part marks, Choose a day's part buttons, the
  three-bar day cells, `partOf` and `BN`. The engine still places by part.
- The days stepper for ideas of two days or more (PR 929), replaced by Day trip / 1 night / 2 nights.
- The three stadium precincts in Home's Make more of match day (PR 931) and the match cards under Home's map in Phase 2
  (PR 932).
- 18 Dec catch-up (step 7): the README's Free time by part, Ideas for your free time, Waiting list, Another NSW match on
  their day and A match day as a timeline entries, and the annotations for parts that no longer render (Spare days get one
  suggestion, Other matches sit in their day, Day strip in the plan, One card a day, and the two notes on the old fan zones
  glance card). The annotations for the board, the shortlist and sorter, the bookmark pins, day fullness, the plan bar and
  the article page were brought up to date.
