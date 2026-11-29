# Sandbox

A private copy of Version 1 (brought up to date on 27 Nov 2026) to experiment in. Open `index.html` (on Vercel: `/wireframes/sandbox/`).
Change anything in this folder; nothing here reaches the real prototypes, and nothing in them links here.

## How it stays apart

| Rule | How |
| --- | --- |
| Loads only its own files. | A full copy: `index.html` (Version 1's frame page), `shared.css`, `themes/`, `pv-device.js`, `concepts-*.js` and `third-half-list.js`, `v1/` (Version 1's own scripts and styles, including the forks that replace `concepts-teams.js`, `concepts-third-half.js`, `concepts-map.js`, `concepts-plan.js` and `concepts-flow-c.js`, which the page no longer loads), `drop-goal/`, `vendor/`, `flags/`, `data/`, and the images and fonts in `assets/`. Edit these copies, never the ones in `public/wireframes/`. |
| Its own storage. | The first script in `index.html`'s head files every key under `sb:` (the theme and annotations switches included, so they don't follow the real prototypes). Drop goal's frame files its keys under `sb:` too (`drop-goal-v2/result.js`; the old game's `drop-goal/js/teams.js`, `visit.js`). Reset prototype and `?reset` clear only `sb:` keys. |
| Its own flow value. | `data-flow="sb"` on `<html>`. The copies of `shared.css` and `v1/*.js` (`v1-flow-c.js`, `v1-teams.js`, `v1-flow-foot.js`, `v1-flow-motion.js`) and the page's own scripts test for `sb`, not `c`. |
| No links in or out. | The viewer tabs, Open Version 2 and Archived versions are removed from the copy; the phone Settings menu holds only Reset prototype. |

## Starting over

Replace this folder with a fresh copy of Version 1 (`prototype-pick-your-team-v1-frame.html` and what it loads), then
repeat the edits in the table. The prototype's saved state is in the browser, so Reset prototype also starts that over.

## Regression tests

None cover the sandbox, on purpose: it is a place to break things. The existing specs do not open it.

## Brought up to date with Version 1 (27 Nov 2026)

The sandbox now carries everything Version 1 gained on 26 and 27 Nov: the range calendar with its key, two markers and
hover or long-hold detail; matches outside the days hidden; Also on in NSW; fan zones and the fan zone map; the new plan
layout; the team hand; the questions without tickets (team, days, stay) with Remove on inferred matches; Show every NSW
match as no team; the later-round kick-offs in Sydney time; and where you're staying (quick answers that follow the
matches, a quiet Staying outside NSW link, a place always required with an optional second place, Moore Park as a place). See `v1/README.md` and
`docs/report-27-nov-session-updates.md`. Version 1's files were copied into `v1/` and the `sb` edits above re-applied. The Where are you staying rework of 27 Nov (a place always required, a second place with Remove, the same place names on buttons and in the plan, no Still deciding) is in too. `concepts-fixtures.js` here is checked against the official 52-match schedule (27 Nov): every date, venue and Sydney-time kick-off, with the interstate later-round matches added. The sandbox keeps its own copy; the shared fixtures are untouched.

## Walkthrough fixes (27 Nov 2026, sandbox only)

- The Your plan bar does not open the plan until all three questions are answered (`tlSetOpen` in `v1/v1-teams.js` checks `tpFlowC.step()`).
- Your days is required: no Skip, the pre-filled range (a day before the first NSW match to a day after the last) is the starting answer, and without one Next waits for a first and a last day. A saved answer with no days goes back to step 2. Remove my days and Reset are gone outside the step.
- Screenings (fan zones, pubs, clubs) only for a team's interstate matches inside the days and for removed matches (`watchMatches` in `v1/v1-third-half.js`); Where to watch hides when empty. A match the person is at shows the nearest fan zone (sample address, `v1-fanspots.js`) in Around your matches and the plan card.
- Later-round NSW days read "[stage] is on, teams to be decided" with Add (plan, Around your matches, Also on in NSW) and add their precinct to the stay answers.
- A team with no NSW match inside the days: an interstate watch block (fan zone, sample address, approximate route, Add) or one line pointing to Also on in NSW.
- One close cross on the plan sheet (the dead second one is gone).

## The narrative plan page (27 Nov 2026, sandbox only)

Once the three questions are answered, the Plan tab opens on two opening sentences (the dates and matches, then where they stay, each bracketed part a control), one fixed-height trip map under them, and the days in date order. New files: `v1/v1-narrative.js` (sentences, map, match-day block) and `v1/v1-narrative.css`; `v1/v1-third-half.js` renders every day open when the flow is done (`renderThird`), exports `tp.narKit` and `tp.render`; `v1/v1-flow-c.js` lands See your plan on `#v1-nar`. The Your matches card, Where to watch, Your plan so far and the Around the matches in NSW map are hidden, not deleted; Also on in NSW, the fan zones list, the pubs map and All matches stay below. Transport, route, address and place-to-stay details are sample data, marked Sample. Stage 2 (getting there and around, spare time, another match, Also on in NSW folded in) is not built.

## Watch zones among a day's ideas (27 Nov 2026, sandbox only)

Wherever a day offers ideas to add (free days, the arrival and last day, on the page, in the plan's Suggest ideas and on the full-screen map), up to two fan zones, pubs or clubs within 15 km of where they stay that show a match played that day between teams they are not following appear among the ideas, marked Sample. The fan village is left out. `watchIdeas`, `withWatch` and `watchCard` in `v1/v1-third-half.js`; they use the page's example venues (`cnWatchVenues`).

## Differences from Version 1 (27 Nov 2026)

Made in this copy only; Version 1 and Version 2 are unchanged.

- The Plan tab's copy is distilled (repeated counts and restated headings cut).
- Every sheet has a close cross at the top right. It replaces a text Close on the map popups (a stop's card and a cluster's list) as well.
- No Save bar on a place, product or idea page: its button already reads Added.
- Version 1 now does these itself, so they are no longer differences: Find the fan zones (pin), no Not going group, Add and Added
  reading the same, the close cross on the plan sheet, and no ticket prompts (tickets are gone).

Not carried over: the sandbox's earlier "Add to your plan" / "Added to your plan" wording in sheets. Version 1 uses Add and Added everywhere.

Design rationale (27 Nov 2026): the annotations carry six "Why:" entries (36 lines) beside the handover notes: Your team, Your dates, Where you're staying, Matches and what's on, Fan zones and where to watch, Your plan.

The open plan sheet (27 Nov 2026) shows one zoomable timeline instead of repeating every day (`v1/v1-plan.js`, `v1/v1-zoom.css`): the bar's strip grown across all 44 days, a wedge zoom slider with three levels, and the tapped day's summary underneath. Your days are a tinted band and the rest dimmed; List/Map and the sheet's day cards are gone, and Move and Remove are in an item's own sheet. The full-screen day-by-day map opens from the page's trip map.

Tidy (27 Nov 2026): the plan page keeps one rhythm (days 24px apart, families 48px apart, the empty picker shell takes no room, every day heading one size) in `v1/v1-narrative.css`; the open plan sheet keeps its parts 24px apart and shows a day as a heading and rows, not a card holding cards, in `v1/v1-zoom.css`.

Stage 2 of the narrative plan page (27 Nov 2026): a How do I get around NSW? FAQ on Home (`concepts-home.js`, six modes, sample tips, links to real public sites), a spare-days sentence above each run of free days that follows the whole stay, and the other NSW matches folded into the days they fall on, with a dashed route and stops on the trip map when the match is in the other city (`v1/v1-third-half.js`: `spareLine`, `alsoRows`, `tp.narRoutes`). Also on in NSW still shows on the dates step. Styles are in `v1/v1-narrative.css`.

Home (27 Nov 2026) takes the same treatment as the plan page, in `v1/v1-quiet.css`: sections 48px apart (they were 64), hairline underlines in the FAQs and at a glance, a smaller In NSW marker, soft tints for the follow buttons, the filters and the Your plan pill.

Desktop review (27 Nov 2026): a watch day lists its matches as one container and a quiet Interstate marker; teams with no NSW match share one watch block (one fan zone, one list, no repeats); product pictures keep a 4:3 frame (cards sit picture-left on desktop); the fan map keeps its chosen tab readable; the questions use soft tints, and the two calendar months sit side by side on desktop.

The trip map under the opening sentences (27 Nov 2026, `v1/v1-narrative.js`) frames only the person's own places (where they stay, each ground or fan zone they are going to). The other city, its stops and its dotted route show when they stay near it or ask for it with Show route on map, and tapping elsewhere returns the map. Zoom is limited to 0.3 to 0.5 (one image pixel per device pixel at 2x is the sharpest), labels are measured and placed so none overlaps another label or a pin, and everything stays 24px inside the map's edge.

Copy and logic slips on the narrative plan page (28 Nov 2026): a distance and a time read "14 km, about 36 min by train" ("on foot" for a walk); later rounds go in their own clause, not after "to see", until added (and the bar says "No matches added yet"); "Before and after the match" only within a 20 minute walk of the ground (two sample fan zones added, `v1/v1-fanspots.js`); the spare-time sentence names the first card under it.

Sample tags inside the narrative sentences show only with Annotations on (28 Nov 2026); cards keep theirs. The last day offers places other than the arrival day's three where others are open.

Layout (28 Nov 2026): each day's heading sticks under the floating nav on one line; a stretch of free days is one block (one list of up to three ideas, More ideas in place, two compact other matches, See day by day), which cuts the England plan from 8.2 to 4.6 screens.

The three questions on a wide desktop (28 Nov 2026, `v1/v1-flow-desk.css`): the lead (step count, bar, title, note, Find and Grid) in a left column and the answer in a right column on every step. The answer column (520px) sits on the screen's centre, the same centre as the section tabs and the Back and Next buttons, so the plan rail on those steps is 300px; the Also on in NSW block under the dates step is centred on it too. Home and the kick-off layer are left out of these rules. Below 1280px they stay stacked, centred in the space beside the rail.

Where you're staying (28 Nov 2026) asks one thing: the other-matches block and the Newcastle suggestion no longer show under it (they stay on the dates step and the plan), and its note is one sentence shorter.

Focus (28 Nov 2026): the temporary no-focus-ring.css is gone (and its links), so keyboard focus rings are back; each calendar (the step's and the Your days sheet's) is one tab stop with the arrow keys, Home, End, Page Up and Page Down moving between days.

Calendars and fan zone cards (29 Nov 2026): the two months always stack, in the dates question, the plan panel and the Your days sheet (side by side they were too narrow). Fan zone and village cards no longer carry a Sample tag; their made-up fields (getting there, open, what is there) show the annotation wash with Annotations on. Sample tags remain on the plan page's place cards and the place page's About this place.

## One simple, interactive trip map (27 Nov 2026, sandbox only)

The trip map under the opening sentences is now the only map of the trip (`v1/v1-narrative.js`, styles in `v1/v1-narrative.css`).

- **One map, closed or expanded.** Expanding makes it bigger and swaps the expand icon for a close cross; the pins, switches' effect and controls are the same. It grows from where it sits and shrinks back into it.
- **Named pins only.** Every pin shown has its name beside it. A pin whose name has no clear place (it would touch another name or pin) waits for a closer zoom, and a "Zoom in for more" button shows while any are waiting. No numbers, legend or clusters.
- **A pin's card.** The place, its day, Add or Remove (in place: the card stays so a Remove can be undone), and Go to this day, which scrolls the page to that day (closing the expanded map first).
- **Interactive where it sits.** Drag to pan, pinch to zoom, plus and minus, arrow keys. A plain mouse wheel scrolls the page; Ctrl or a trackpad pinch zooms. A one-finger drag on the map pans it, so on a phone the page scrolls from outside the map.
- **Highlights.** The underlined match in the sentences and Show on map (or Show route on map) on a day ring that pin. Show on map goes up to the map and leaves a "Back to [day]" link on it.
- **Three switches above it.** My plan (on), Ideas (what the days below offer, from `tp.mapStops`), Fan zones and pubs (`v1/v1-fanspots.js`, sample). Where they stay always shows.
- **A drawn base map** (`v1/v1-basemap.js`), sharp at every zoom: the open coast is Natural Earth 1:10m (public domain); Sydney Harbour, the coast from Dee Why to Cape Banks, Newcastle harbour, Lake Macquarie and Brisbane Water are drawn by hand and approximate. The stretched picture (`assets/images/map/nsw-map.webp`, a map screenshot) is no longer used by this map.
- **Framing.** It fits their own places with nothing closer than 24px to an edge or under the controls; zoom is limited (0.3 to 32, and never closer than 10 when it frames itself).
- **Removed from the page.** The full-screen "Your days, day by day" map no longer opens from anywhere on the plan page (its script, `v1/v1-map.js`, still loads because sheets use `tp.poiItem` from it), and the separate "Pubs and fan zones on the map" section is not inserted (`v1/v1-fanzones.js`); the fan zones list stays.
- **Home's map** (Where the matches are, `concepts-home.js`, styles in `v1/v1-quiet.css`) uses the same drawn base map, colours, pins and name chips. It keeps its own behaviour: fixed framing, a pin opens its host city sheet, and the stadium card in view marks its pin. It does not pan or zoom.

Catch-up done 28 Nov 2026: see the wrap-up section at the end of this file.

## Drop goal from Version 2 (27 Nov 2026, sandbox only)

Play is Version 2's Drop goal: the two-tap game with the team screen, the practice kick, the result card, the places and Home's how-to-play picture, with Version 2's copy and motion. `drop-goal-v2/` is the sandbox's copy of `../v2/drop-goal/` (paths point inside the sandbox, state under `sb:`); `v1/sb-play.js` and `v1/sb-play.css` are Version 2's `v2-view.js` (the Play part), `v2-onboard.js` and their styles, renamed `sb-`. Differences from Version 2: the Play tab opens the game over the whole screen and no longer changes the page (`index.html`, the tabs script); Add goes into the planner's saved state through `tpPicker.addItem` (kind `kick`, Saved, not placed yet), not a simple saved list; "[n] added · Your plan" closes the game and shows the Plan tab; the team cards are lent from Home or the planner and put back (`v1/v1-flow-c.js` leaves them alone while lent). The old game (`drop-goal/`) is no longer loaded. Its folder is kept on purpose (see Wrap-up, 28 Nov 2026); its annotations were replaced on 28 Nov. The empty `#tp-kick` section and the old game's message code in `v1/v1-teams.js` also remain, unused (the tabs script and the plan's Drop goal lines still share code with them).

## Links (27 Nov 2026, sandbox only)

- **Visit Instagram / Visit TikTok** on Home open the footer's addresses in a new tab (`concepts-social.js`, `v1/v1-social.js`). "View on Instagram" on a single sample post is still a placeholder.
- **The underlined match in the opening sentences** opens its match sheet. For a match they are going to, the sheet has Show on map (closes the sheet, goes to the map, rings the ground) and Remove (the sheet then offers Add, so it can be undone).
- **More places / More ideas** read Show fewer once everything is showing, and collapse.
- **Plan around your matches** on Home lands at the top of the plan page with the Your plan sheet closed, once the three questions are answered.
- **A fan zone sheet** says "more of your matches" only when the match it is about and the others are all matches of teams they follow; otherwise "[n] more matches".
- **Place sheets** have "See more on sydney.com" (visitnsw.com outside Sydney) and "Get directions", both in a new tab. Real pages: every idea's own `url` (`concepts-destinations.js`) and three listings in `REAL_PAGE` (`v1/v1-third-half.js`); anything else goes to the site's front page and is marked Sample. Directions are a Google Maps directions link from where they stay.
- **Match sheets for a match they are not going to** have "Tickets on the official site" (rugbyworldcup.com/2027/en/tickets, new tab).
- **Getting there and back** has "Plan this trip on Transport NSW" (transportnsw.info/trip, new tab) and real stops in place of the made-up junctions and halts (`concepts-fixtures.js`): Lidcombe and Olympic Park stations for Stadium Australia, the Moore Park light rail stop for Sydney Football Stadium, Broadmeadow station for Newcastle Stadium. Times are still sample. Someone staying in the ground's own precinct gets a walk.

## Home on desktop: the team cards as one fanned row (28 Nov 2026, sandbox only)

On a desktop-wide screen (1024px and up) Home's Pick a team section stacks: heading and line, the 24 cards as one row on a single arc, then the button. Each card overlaps the one before, like a hand of playing cards, and shows its code, flag, NSW mark and the country's name reading down its left edge (`oneRow` and `handGeo` in `v1/v1-teams.js`, styles in `v1/v1-quiet.css`). Phones and the first question on the Plan tab keep the rows of six.

Drop goal photos (28 Nov 2026, sandbox only): five stops on the Sydney Local route show a supplied photo on their card in place of the drawn placeholder (`PHOTOS` in `drop-goal/js/game.js`, files in `drop-goal/img/`): The Rocks, Darling Harbour, Parramatta, and the Bondi to Coogee walk on both Bondi and Coogee. Every other stop keeps the placeholder. The photos are for the prototype only and are not for public use. Home's Pick a team heading, line and button are centred on desktop (`v1/v1-quiet.css`).

## Copy link (27 Nov 2026, sandbox only)

Share and export options has Copy link, under Share. The link is this page's address with `?plan=` and the plan as it is now packed into it (the two saved records, `tp-pick-v1` and `tp-fc-v1`: teams, days, stay, everything added, and how far the questions had got), built by `planLink` in `v1/v1-third-half.js`. The first script in `index.html` reads it before anything else, puts that plan in this browser in place of any plan already here, and takes the code off the address. Nothing is stored on a server, so the link is a snapshot: later changes need a new link. A code that can't be read is ignored.

## Drop goal after the critique (28 Nov 2026, sandbox only)

Five changes from the design critique of the game, all in `drop-goal-v2/` and `v1/sb-play.js`; Version 2's game is unchanged.

- **The timing meter.** The outline pill with the ball riding it read as a slider to drag. It is now a flat track that fills from the left to a thin needle, with the KICK block named on a tab above it; at rest it is empty and dimmed. A landing mark on the pitch (a ring that closes as the ball falls and fills yellow while a kick would score) puts the timing where the ball is (`spotAt` in `game.js`).
- **The practice kick names itself.** A yellow PRACTICE panel ("This kick doesn't count", Skip practice) sits where the nation table goes for the whole practice. Its result is "Got it", not "Goal". Then a "Now for real" card holds until a tap (not in its first half second) or six seconds, and only after it do the table, the kicker's line and How to play come in (`handover`, `startReal`).
- **Status lines.** The headline says Kicked after the second tap (Too late if nobody tapped). Lines the next tap is timed against show at once; resting lines are still typed. The meter resets on every hold.
- **The goal and Add.** The goal holds for 2 seconds (or a tap) while the pitch moves in on the posts, and the caption names the place. Add on the result card is the filled button; Added steps back to an outline. From the second goal the resting line counts the places found and added.
- **Controls.** The page's ? opens a short How to play card with Try a practice kick inside it, and is away while a result card is up. Back on the team screen opened from Change returns to the pitch. Change is 24px tall. After three misses in a row the pitch offers Or see the places.

Not done: photos for the five places that have none (no pictures to use), the headline's capitals (TAP To Drop, as the reference art has it), low fidelity, reduced motion, a screen reader pass and the annotations.

Second critique pass (28 Nov 2026, the same day): the practice never says Too late (a nudge after 4 seconds, "Still waiting", and it always ends on Got it); the meter has no needle (the fill's leading edge is the indicator, and a tick stays where the kick was taken); a press that moves more than 10px is not a tap, so a drag along the meter does nothing (the kick itself is still taken on the press, as it is timed); the copy names one cue, "as it bounces"; "a watch party for Argentina"; and the pitch moving in on a goal can no longer make the screen scrollable (`overflow: clip`). Still open from that critique: Kick again's button shape and tab order, and photos for the places that still have none (four arrived on main the same day).

Drop goal (Version 2's game, now the sandbox's Play tab) photos, 28 Nov 2026: Cabramatta, Bondi to Coogee walk, Parramatta and The Rocks use the supplied photos (`drop-goal-v2/places.js`, files `assets/images/dg-*.webp`), for the prototype only. The Bondi to Coogee walk no longer uses a stand-in. The earlier photos on the old game (`drop-goal/`) remain, but the sandbox no longer shows that game.

## Trip map: switches inside the expanded map, and pins open the page's sheets (28 Nov 2026, sandbox only)

- **Expanded**, the three switches (My plan, Ideas, Fan zones and pubs) sit inside the map at its top left; they wrap to two lines on a phone. Closed, they stay above the map.
- **A pin opens the page's own sheet** for that thing, the same one its card or row opens (`opens` in `v1/v1-narrative.js`): an idea, product or made-up place opens its details; something added opens its plan entry; a ground opens its match (the host city when several matches are there); where they stay opens Where you're staying. A fan zone, fan village, pub or club opens a new place sheet in the same layout (`pmFanSpot` in `v1/v1-third-half.js`, sample details from `v1/v1-fanspots.js`).
- The small card on the map is gone (its code and styles were removed at the wrap-up), so "Go to this day" is no longer on the map.

## Type sizes (28 Nov 2026, sandbox only)

Body copy is 16px at least and everything else 12px at least.
- The size tokens carry most of it: in high fidelity `--fs-sm` is 1rem (it was 14px); in low fidelity `--fs-sm`, `--fs-md` and `--fs-base` are 1rem and `--fs-2xs` is .75rem (`themes/hifi.css`, `shared.css`).
- Every fixed size under 12px in the sandbox's styles (63 declarations, and five in the game's `font` shorthands) is now .75rem or 12px: the NSW mark on team cards, In NSW tags, day-tile weekdays, the timeline's letters and months, map pin and place names, the fan zone kind label, the game's table and tags.
- `v1/sb-type.css` lifts sentence-length text that sat at the 13px caption size to 1rem: card details, practical details, section notes, hints and sheet notes.
- Left below 16px on purpose, as labels rather than body copy: tags and chips, kickers above titles, calendar keys, match times inside buttons, the hero's event line (a script fits it to one line) and the game's hint pill (14px, so it stays on one line).
- Low fidelity was looked at once at the wrap-up (phone and desktop); nothing was cut off or overlapping.

## Wrap-up (28 Nov 2026)

- Full behaviour suite: 199 passed, 1 skipped. It does not open the sandbox (on purpose, see Regression tests above), so it shows only that nothing outside the sandbox or in `archive/` moved.
- Low fidelity with reduced motion, phone and desktop, across what changed: Home's team fan, map and stadium cards; the plan page's trip map (closed, expanded, switches, a pin's sheet); a place sheet.
- Annotations updated: the trip map, Home's map and stadium cards, the desktop team fan, Show every NSW match and type sizes. The entries for the day-by-day map and the pubs map were removed.
- Removed: the trip map's small card (script and styles), the pubs map (`v1/v1-fanzones.js` and `.v1-fm-*` styles).
- Still in the files, on purpose: `v1/v1-map.js` (the old full-screen map; sheets use `tp.poiItem` from it, and nothing opens it), `assets/images/map/nsw-map.webp` (the old game and `v1-map.js` reference it) and the old game in `drop-goal/` with its photos.
- Handover: `docs/handover-sandbox-trip-map-28-nov.md`.

## The Your plan sheet, redesigned (28 Nov 2026, sandbox only)

Sentences as the heading (`v1/v1-trip-lines.js`, one component shared with the plan page's opening), a counts line, a ribbon of days at three levels (whole tournament, your trip, one day; pinch, minus and plus, or the quiet wedge), what the level adds (later rounds in NSW; or the day's details), one row a day, and a preview of the trip card above Share and export options. `v1/v1-plan.js` and `v1/v1-ribbon.css` replace the old timeline and `v1-zoom.css`. Distances, travel and fan zone details are marked Sample.

During the three questions (28 Nov 2026, desktop only): the plan rail opens in a building state, with no share options. The two sentences fill in as each question is answered (a dotted gap for what is not answered yet), the ribbon starts on the whole tournament and comes in to the trip once the days are set, and the day list follows. On a phone the bar stays collapsed. `is-building` in `v1/v1-teams.js` (`tlUpdate`), `tpTripLines.markup(prefix, plain)`, styles at the foot of `v1/v1-ribbon.css`.

## Wrap-up, Drop goal session (28 Nov 2026)

- Full behaviour suite: 199 passed, 1 skipped (it does not open the sandbox).
- Low fidelity with reduced motion, phone and desktop, across the game, Copy link and the full width button. Fixed there: "Added" on the result card was invisible in low fidelity, and a caption that wrapped spilled out of its chip.
- Annotations: the old game's entries are replaced by four for the new game; notes added for Copy link, the full width button and the Play tab.
- Left on purpose: `drop-goal/`, the empty `#tp-kick` section and the old game's message code in `v1/v1-teams.js`.
- Handover: `docs/handover-sandbox-drop-goal-28-nov.md`.

Rail during the questions, tidied (28 Nov 2026, desktop): with Every NSW match picked the bar reads "Following all teams", with a pencil (Edit teams) from the dates step on; the interstate switch and its note, the empty "You're staying in" sentence (it appears once a place is picked) and the counts line (until the questions are finished) are hidden.

The plan rail collapses (28 Nov 2026, desktop): the collapsed bar's chevron points down; open, the cross becomes a chevron up named Collapse your plan (the phone keeps its cross). A team with no match inside the days gets no "have no match inside your days" line on the plan page (the dates step still says so).

No Sample wording in high fidelity (28 Nov 2026): the Sample tags, the made-up-data notes and lines and Drop goal's Sample headings are hidden (`v1/sb-sample.css`, `.dg-sample-word`); with Annotations on they show again, and low fidelity is unchanged. The stay cards' "(sample)" note is left off in high fidelity when the page loads. The Settings gear (top left) is 16px and 10 points darker (opacity .35 to .45).

The opening sentence (28 Nov 2026): "It looks like" is gone from the plan page too (the rail already had it off), and the first and last day are one underlined control ("Wed 13 Oct and Fri 22 Oct") that opens Your days in one tap. `v1/v1-trip-lines.js`.

The full width timeline button (28 Nov 2026, desktop) sits in the rail's header, to the left of the collapse chevron, not beside the zoom control (`#tp-tl-expand`).

Desktop (28 Nov 2026): the Share row in Share and export options (the phone's own share sheet) is hidden; Copy link stays. Phones are unchanged.

Toasts (28 Nov 2026): the toast for something added to the plan (an idea, a place or a match) says Undo, which takes it off again, where it used to say Open your plan (`planToast` in `v1/v1-third-half.js`, and the first-save toast in `v1/v1-teams.js`). On desktop the toast is centred on the screen at the foot, not at the content's left edge.

Also on in NSW (28 Nov 2026): each match has its two flags in front of its name (a later round with no teams yet has none). `aoFlags` in `v1/v1-third-half.js`.

The See day by day link under a stretch of free days is gone (28 Nov 2026): the stretch is one block. The per-day list it opened is still in `v1/v1-third-half.js` but nothing opens it.

Free-day stretches (28 Nov 2026): an added idea or place in a stretch has Remove next to Change day ("Added to Wed 6 Oct   Change day · Remove"). It takes the item off at once and says so in a toast; focus goes to the next item's Remove. `data-sp-remove` in `v1/v1-third-half.js`.
