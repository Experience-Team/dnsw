# Phase 1 (public/wireframes/v2/): history

What changed and when, moved out of `public/wireframes/v2/README.md` on 2 Dec 2026 so the README says how things are now and
sessions add their dated notes here, at the end, instead of to the README. Newest last. Paths are as the README wrote them,
from the prototype's folder.

## Retired parts removed, not hidden (1 Dec and 2 Dec 2026)

**Removed, not hidden (1 Dec 2026).** Retired parts are deleted from the page and its code rather than hidden: Make more of match
day (`#v2-p1-venues`), the first planner sections (`#tp-home-plan`, `#tp-home-where`) and the Sections menu (`#v2-menu`). On
desktop, `shared.css` gave the two planner sections `display: grid`, which beat the `hidden` attribute, so an old team picker and
an old Where the matches are showed near the foot of the page. Git history and `../archive/` keep the old versions. A one-line
safety net at the end of `v2.css` still keeps any Home section with `hidden` out of sight on desktop. The old planner further down
the page (`#tp-pick`, `#tp-all`, the plan bar and its sheets, the hero's photo sheet) and its scripts (`v2-third-half.js`,
`v2-map.js`, `v2-plan.js`, about 7,000 lines) were removed on 2 Dec 2026. Two bugs went with it: the screen-reader
announcements sat inside it, so nothing was heard, and the hand's deal-in watched the page instead of the team screen, so it
never ran.

## The desktop Home, retired parts (1 Dec 2026)

- **Retired 1 Dec 2026.** The one block for the old team hand and map (See where your team plays, Where the matches are),
  the hand on one row (`oneRowGeo`) and the map that answered the pick were removed with those sections. Drop goal's team
  screen still seats six to a row from 700px (`avail >= 700`, `v2-teams.js`); phones keep five.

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
- The map's idea pins (the layers add-on) carry a lightbulb before their name, so they read as ideas at a glance (2 Dec 2026).

## An idea's details sheet, shared (2 Dec 2026)

- An idea's details sheet is now one master component, `masters/idea-sheet`, made from Phase 2's sheet: its top bar and what it
  holds (picture, Add on the right, name, Practical details, description, See more and Get directions). Phase 1 opens it from an idea pin on the map, without the kind line or the fit line, as it has no days or plan to work them out from. Its fan zone sheets share the new top bar.

## Some Post-Match Highlights: the new articles (2 Dec 2026)

- The article grid is a master component, `masters/articles`, the same in all three prototypes: the nine heads and sells
  supplied on 2 Dec 2026, each tile with its sell under the title, and the seven pictures supplied so far (Newcastle pubs and
  Roy and HG show an empty frame until theirs come). The full articles are to come, and each says so when opened. Add stays on each tile.

## Go beyond the match: pictures, and Add (2 Dec 2026)

- Each Go beyond the match card leads with a picture of the place, and has Add: a region added goes in Your plan (shown as Region) and counts in Take your plan with you.

## The hero's match count line removed (2 Dec 2026)

- "17 matches in NSW, in Sydney and Newcastle" under the hero's dates is gone, with its code, style and test check.

## The home page map: Ideas and Fan zones layers everywhere (2 Dec 2026)

- The map's layers (Ideas, Fan zones and pubs) are now in every prototype, the same component; Phase 1 alone keeps Add on a pin's sheet.

## Drop goal: no nation table in the homepage demo (2 Dec 2026)

- The homepage demo showed the nation table (and the game's other full-game parts) once a team was picked, because the page then wrote its address as ?demo= and the game only knew ?demo. The game now reads both (masters/drop-goal), so the table only shows in the full-screen game.

## Take your plan with you and updates, above the footer (2 Dec 2026)

- The share section (Take your plan with you, or Going with friends? while nothing is planned) and Get Rugby World Cup updates moved from under the FAQs to below Sydney on social, just above the footer.

## Fan zones and fan villages in At a glance (2 Dec 2026)

- At a glance's second card, Tickets come first., is now Fan zones and fan villages., as in Experimental, opening the fan zones article (now in the articles component).

## The home page map zooms out for the outer ideas (3 Dec 2026)

- While Ideas is on, Where the matches are zooms out to take in the ideas around the host cities on show (Seal Rocks, Port Stephens, Nelson Bay and Hawkesbury now sit on the small map); turning Ideas off zooms back in to the stadiums. Kiama, Bowral and Katoomba stay off the base map's edge, and full screen keeps the same limit. Idea pins also step aside from a stadium pin's whole tap area. A change to the master, masters/where-the-matches.

## Seal Rocks and eight more places from the trip planner spreadsheet (3 Dec 2026)

- New day ideas: Seal Rocks, Port Stephens (beside the old Nelson Bay idea), The Entrance, Hawkesbury, Ku-ring-gai Chase, Sydney Zoo and Sydney Action Park (the last three idea cards only). Bowral's wording replaced from the sheet. New longer trips: Seal Rocks (1 night from Newcastle, 2 from Sydney), Port Stephens, The Entrance, Hawkesbury, Byron Bay, Bellingen and Bowral. Pictures from the sheet's links. Data still to confirm: picture rights, Port Stephens and Sydney Zoo bus details, Sydney Action Park's open days and the days the sheet marks Check (noted at the end of concepts-destinations.js).
- Phase 1 has the ideas and their map pins; it lists no trips, but carries the trip data from the shared fixtures.

## Drop goal: no nation table (2 Dec 2026)

- Asked for: Phase 1's game has no nation table. It is a setting on the master (`TABLE` in `masters/prototypes.json`), off in
  Phase 1 and on in Phase 2 and Experimental. Where it is off, `game.js` takes the table out of the page, with Share the table,
  the goal's +3 and the points line screen readers heard ("3 points for Wales, 5th on the table"). A goal now says the place
  only ("The Rocks."). Goals are still counted for the line at rest after a few goals. The components page's Drop goal card has
  a Nation table switch.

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
- Your plan's empty state keeps its own Play now and Or see all the places; only Home's pair went. Its link style moved into
  `v2/v2.css`.

## Critique fixes, and a team pick fills Your plan (2 to 3 Dec 2026)

- From the Phase 1 critique (#756): the articles stay first and the same for everyone (a requirement, now in CLAUDE.md and
  the critique ignore list); the double load of the how-to-play snippet fixed (also in Phase 2 and Experimental); a
  subheading under the articles, "Ideas for your trip. Tap Add on any you'd like to keep in your plan."; a key under the
  map, and inside it at full screen; a pin's name opens its sheet as its mark does; "To be sourced" on the empty picture
  frames; focus rings hidden while videos are made.
- A team pick puts its pool matches in Your plan (#761), first and by date, drawn from the pick rather than stored. A match
  outside NSW shows the dashed Interstate tag by its name and "(Fan Zones and Villages TBA)" in place of its venue. No
  Remove on match rows; Clear all leaves them; the button counts them and bumps on a new pick.

## Critique fixes, top 3 (3 Dec 2026)

- From the Phase 1 critique (3 Dec, 26/40), the three the user chose. A team pick now glides to that team's card, not on to
  the map past it; focus stays on the tapped team. The articles section has one name, "Some Post-Match Highlights", in the
  article's back link and the page's breadcrumb data too. The plan is "Your plan" everywhere (the share card was "Your 3rd
  half"), with one empty line in the card and the sheet: "Nothing in it yet. Pick a team and their matches come in, or add
  articles, ideas and places from this page."
- An interstate match in Your plan shows its city again, before "(Fan Zones and Villages TBA)", and keeps the Interstate tag.

## Drop goal: Invite your mates to play (3 Dec 2026)

- Asked for: Share the game is a major feature but looked like a utility. It now reads Invite your mates to play, a pill in
  the game's own yellow with a mates icon, top right. On a phone in the page it wraps to two short lines beside the logo,
  centred on Back's row; on desktop and the game's own page it is one line. The first time the field comes back after a
  goal it gives one small pop. What it does is unchanged (the phone's share options, or the link copied).

## Section links (3 Dec 2026)

- A row of section links, asked for, kept as a master (`masters/section-links/`) so Phase 2 and Experimental can take a copy
  later. Not there at the top of the page; it comes down in step with the scroll once the articles reach the top half of the
  screen. The link of the section being read is marked and kept in view; a link glides the page to its section.
- The page's own jumps leave room for it, and the pick's glide now stops at Follow no team, just above the team card, so
  that stays in view under the row.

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

## Section links: the labels (3 Dec 2026)

- Asked for: the section links read Highlights, Pick a team, Matches, Play Drop Goal, Go beyond, FAQs, At a glance,
  Social, Share your plan, Get updates. Two changed: Drop goal is now Play Drop Goal, and Updates is now Get updates.

## Drop goal: an invite link opens the team pick, then the practice kick (3 Dec 2026)

- Asked for: a shared link must not drop a friend straight into the game in the sharer's team. Invite your mates to play
  now shares the game's address with ?invite and no team. Opened by a person, it goes on to the prototype's page with the
  game up (?phase=…&view=kick): a newcomer is asked Who are you kicking for?, then gets the practice kick, as on a first
  visit. Messaging apps still show the game's preview picture, as they read it from the game's own page. Set in the
  Drop goal master and copied to every prototype.

## Your plan, empty: no Play now or Or see all the places (3 Dec 2026)

- Asked for: as on Home, the empty Your plan no longer offers Play now or Or see all the places. It keeps its one line,
  and Back to the game when it is opened over the game. The places-only view of the game, which only that button opened,
  was removed from `v2/v2-view.js`, with the button's style.
- Decided: desktop keeps its result card as it is (no Kick again pill), and the invite button's one pop after the first
  goal stays.

## Share and export options: a shared master, Phase 2's (3 Dec 2026)

- Asked for: share made a master (`masters/share-options`), from Phase 2's (agreed). Phase 1's options now look and work as Phase
  2's: an icon on each row, Copy plan, Add to calendar and Add to maps open under their row, Email has Send again and the opt-in,
  and a copy ticks its row with a toast at the sheet's foot (was a status word on the row). Copy plan keeps Plain text and For AI
  assistant; Add to maps gains the whole route. Share stays phones only, now set by the stylesheet, so a resized window follows it.
- Your plan still drills down to it; `v2/v2-saved.js` hands over what the plan holds. The old `v2-ss` styles in `v2/v2.css` and the
  unused `tp-ss` rules in `v2/shared.css` were removed.

## Maps links by coordinates (3 Dec 2026)

- Asked for after testing (with Experimental): Add to maps, the whole route and an idea pin's Get directions are now built from
  coordinates by the new maps-links master (`v2/v2-maps-links.js`), never a search by name, so a suburb can't land on a business.
  `v2/v2-saved.js` gives each row its point: the stadium, the idea, the fan zone, a region's centre, a Drop goal place or watch
  party site. Road trips in NSW has no point, so it is left out of the maps. A match's Apple Maps pin is labelled with its stadium.

## Drop goal: the practice caption clears once the kick is taken (3 Dec 2026)

- Asked for: after the practice kick the caption still said Still waiting. Tap to kick. under Kicked. It now clears as
  soon as the kick is taken. Set in the Drop goal master and copied to every prototype.

## Drop goal: the practice kick's frame in all three prototypes (3 Dec 2026)

- Asked for: "Apply this update to the master component so it rolls out to all versions." The practice kick's frame, first
  built for Experimental, is now how the Drop goal master works in Phase 1, Phase 2 and Experimental: the full-width Practice
  kick banner with Skip practice and "Doesn't count. The ball waits for you." under it, the dashed yellow border, Step 1 of 2
  and Step 2 of 2 in the headline, the finger (a pointer with a mouse) on where to press, and the dim pitch whose floodlights
  come on with Now for real.
- The `PRACFRAME` setting is retired, along with the small yellow Practice panel it switched back to. The test bed's
  toggle is now "The practice kick", which starts the practice in any prototype.
## One name per venue (3 Dec 2026)

- Asked for (with Experimental): each venue has one name everywhere, from `cnVenueName` in `concepts-fixtures.js`, the
  non-sponsor name by default (to be confirmed with the team). In Phase 1: the match cards and the next-match lines
  (`v2-phase1.js`), Your plan's rows, copied text and Apple Maps labels (`v2-saved.js`), the map's pins and stadium sheet
  (pins showed Olympic Park, Moore Park and Newcastle; now the venue's name), the FAQ's transport answer (was "Accor Stadium
  (Stadium Australia)"), Drop goal's match and travel lines, and Sydney Olympic Park's summary.

## Tightening: a tinted plan panel, fewer lines, pill buttons (3 Dec 2026)

- Asked for: Phase 1 still basic, a bit tighter, and Take your plan with you less line-y and boxy. The plan is one tinted
  panel with no lines: a Mono caps label, the team's flag beside the match count, then Share and export options and "Your
  plan is saved on this device only." inside it (to the right of the summary on desktop). The empty state is unchanged.
- Content cards lose their outlines (Go beyond regions, Where the matches are cards, now tinted; your team's match keeps a
  2px ink ring). Social's Visit buttons are underlined text links. The page foot loses its rule above Stay in the loop.
- Asked for: "Make all buttons rounded." Action buttons are pills in all three prototypes (`--radius-btn` in `hifi.css`, and
  in the where-the-matches, share-options and social masters). Cards, tags and fields stay square; Drop goal is unchanged.
- The full-screen map's cross is hidden while the map grows or shrinks and fades in when the move ends: during the move it
  sat outside the cut and a tap on it was lost. Phase 1 and Experimental (Phase 2 is frozen; `WMCROSS` token).

## Tester feedback: the match map's filters, pins and the team picker (3 Dec 2026)

- The map's one row of filters (All, the team, Sydney, Newcastle, Later rounds) mixed a team, places and a stage. Now (master
  setting `WMSPLIT`, true in Phase 1 and Experimental, false in Phase 2): "[Team]'s matches" / "All matches" when the team
  plays in NSW; a "Later rounds" switch, off when a team is picked and on with none; and Sydney and Newcastle as buttons on the
  map that move only the map (press again to go back). "Pins show where" and the count line stay, and the count matches
  what shows.
- Stadium pins are rectangles and idea pins pills, in the map and its key. An idea's name moved 2px further out to clear the
  wider pill (until then every idea's name was left off).
- Tapping the team picked unselects it, as Follow no team does; focus stays on the team.
- Every idea already had Add here (map pins, Go beyond the match, Drop goal's places), so nothing changed for that point.
- Placeholder labels: "[Team]'s matches", "All matches", "Later rounds", the Sydney and Newcastle map buttons.

### 3 Dec 2026: catch-up for the tester feedback

- Annotations now describe the split filters, the pin shapes and unselecting the team picked.
- A test checks one name per venue across the pins, cards and stadium sheet. Phase 2 keeps its own names.
- Handover: `docs/handovers/handover-tester-feedback-3-dec.md`.

### 3 Dec 2026: Home teams, the map, Drop goal (catch-up)

- Where the matches are: pinch to zoom; Later rounds beside a shorter count, with a smaller switch. Still one team (`WMMULTI` false).
- Copy plan: For group chat. Drop goal: the logo bottom right, a wider Invite your mates, a picture for every result.
- Handover: `docs/handovers/handover-home-teams-map-drop-goal-3-dec.md`.

### 9 Dec 2026: annotations brought up to date; sample data marked by the pink wash only

- Annotations: the section order, a note for an open article (Places in this article, dummy copy, made-up names in pink), Back
  closing what is open, the versioned saved plan, the fan zones switch (`window.v2Fans`) and the handoff docs.
- Your plan's rows mark a made-up place name in pink instead of adding "(sample)" to its line. A phrase marked inside a sentence
  takes the wash on every line it wraps to (`v2/shared.css`). Drop goal's "· Sample" headings went (masters/drop-goal).
