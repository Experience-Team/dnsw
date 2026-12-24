# Experimental

A copy of Phase 2 (Version 1) made on 30 Nov 2026 so it can be edited on its own. Phase 2 itself was archived on 4 Dec 2026
(`../archive/2026-12-04/phase-2/`), and since then this folder is the viewer's Phase 2 tab,
`../prototype-pick-your-team.html?phase=2` (the older `?phase=experimental` opens it too); its page is `frame.html`. The
folder, its files, its `ex-` and `v1-` names and its `exp:` storage keep the name Experimental.

- Everything it loads is inside this folder (copied, not shared), so editing it never changes Phase 1, the archive or the
  sandbox, and their changes never reach it. Edit the copies here; do not point it at a file outside the folder.
  It has its own `assets/` too. `tests/regression/components.behaviour.spec.js`
  fails if it loads a file from outside this folder.
- Its saved state is filed under `exp:` in the browser's storage (the block at the top of `frame.html`), apart from
  Phase 1 (`v2:`) and the archived copies (`arc-<date>-<name>:`). Reset clears only its own keys.
- Do not run the archive snapshot on this folder's files: it is a working prototype, not a snapshot.

## The 3rd half rebuilt as a board, a shortlist and a plan (17 to 18 Dec 2026)

Mopo's option B (17 Dec 2026): the 3rd half tab is a board of ideas with no dates, ideas wait on a shortlist, and the days
are organised in Your plan only. The Phase 2 before it is archived at `../archive/2026-12-17/phase-2/` (PR 915). Copy is
placeholder for approval. The annotations (`frame.html`) say how each part behaves; this is where the code is.

- **The board** (`boardHtml`, `boPlus` in `v1/v1-third-half.js`; `v1/v1-board.css`; sample data `v1/v1-board-sample.js`):
  moods along the top (All first, then Must see, Events, Food and drink, Harbour and beaches, Pubs and late nights, Out of the
  city, Around the stadium), sticking under the header while the board is in view (`boStuck`). A grid of idea tiles, each
  with a bookmark that saves it to the shortlist. `must_see` is a gap field in the contract; Food and drink is the
  contract's `type: food_and_drink`. Events follow contract §4 (`event_dates`, `recurrence`, `sessions`), one sample per
  date pattern: a one-day event (in the stay) has a + that puts it on its day and no Change day; one on several of their
  days has the bookmark and sorts onto its own dates only.
- **The bookmark** (18 Dec 2026, `tpIcons.save` / `saved` in `v1/v1-teams.js`, `v1/v1-shortlist.css`): an outline bookmark
  that fills yellow once saved, on anything a tap saves to the shortlist (board tiles, multi-date events, the idea sheet's
  Add to your shortlist, map and article place sheets). The + stays only where a tap puts something straight on the plan.
- **The shortlist** (code name pile: `ilLiked`, `pileHtml`, `tp.shortlist`, `shortlistPut`, `shortlistToggle` in
  `v1/v1-third-half.js`): saved from anywhere except a day's own lists (the day's sheet and List rows still put an idea on
  that day). Home's map pins and towns, stadium sheets' match day places and article places reach it through
  `exMapAdd.pileList` (the where-the-matches layers master). One row at the top of the open plan, `#v1-bd`, with Sort now.
- **Drop Goal and earlier undated saves** share that row. The game reads its saved buttons from `state.added`,
  so an unscheduled record stays there with `unplaced` and one `saved:<id>` reference in the shortlist.
  Placing it updates the original record. Removing it clears the game save too. The prototype allows half a day
  for a place without a duration. Watch parties use the fixture date and kick-off period. If no suitable slot
  exists, the idea stays on the shortlist. Clearing the itinerary keeps unscheduled saves.
- **Sort your ideas** (`openPm('sort')`, `sortWhy`, `DAYTRIP_MAX` in `v1/v1-third-half.js`): one card at a time with its
  best-fit day and why, Put on, a calendar of the stay for another day, Day trip / 1 night / 2 nights for ideas of two
  days or more (Day trip only within 3 hours of the stay), Sort later (swipe left; swipe right brings the last card back),
  Remove from shortlist, and a pinned foot with Put on and Done. From the open plan it takes over the plan's box with Back;
  from Home's badge it is a sheet with its cross.
- **Shortlist on the maps** (18 Dec 2026, `v1/v1-narrative.js`): shortlisted ideas are yellow bookmark pins (kind `pile`) on
  the 3rd half's trip map, with a Shortlist N switch shown once something is saved; the Fan zones switch was Fan zones and
  screenings. On desktop the shortlist is cards left of the trip map (`#v1-sl`), each with its best day, Put on and Remove;
  hover lifts its pin; an empty shortlist folds them away. Home's map gets the pins and a Shortlist switch with no count
  (master `where-the-matches-layers`). Your plan's Map view is unchanged: it shows one day's stops.
- **Home has no plan bar** (`v1/v1-badge.js`, `.css`): an add on Home flies on an arc into the 3rd half tab, whose badge
  counts what is new (Home's adds and the shortlist) and opens What's new (`openPm('new')`), which hands over to Sort.
  The badge hides on the 3rd half tab.
- **The plan bar is a progress bar** once the days are set: a box a day that fills like a glass (`dayFill`: a match takes 0.4
  of its day, ideas share the rest), one line with "Your plan is X% full", and Organise and share your plan. 124px on a
  phone, one 88px row on desktop. Before the days are set it is the older bar.
- **Your plan on a phone is a full-screen layer** (`tl.is-fs` when not wide, `#tp-tl-back` top left, no cross or grabber);
  the desktop plan keeps its cross. A day or an item still opens as a sheet over it.
- **Day fullness** (`roomLine`, `glass`, `tp.dayRoom` in `v1/v1-third-half.js`; `day.room` in `masters/plan-day`): no
  Morning, Daytime or Night on any screen. A day lists its things in time order and its free time is one Room for line
  beside a glass (`.v1-gl`); Choose a day, Change day and the sorter draw glasses. The engine still places by part
  (`am`, `pm`, `ev` in `stayGrid`); an event takes the part its hours mostly fall in (`evPart`).
- **Stadium sheet** (18 Dec 2026, master `where-the-matches-layers`): Stadium website (new tab) and Make more of match day,
  the made-up places near each stadium (`cnMapPoi`, ids `po:<id>`), each saved to the shortlist. The match cards under
  Home's map are gone in Phase 2 only (the where-the-matches master's `WMLIST` setting is false); Phase 1 keeps them.
- **At a glance** (`#tp-home-glance`): Fan zones and fan villages (the article), Events and Accommodation
  (visitnsw.com, new tab). The three stadium precincts were removed.
- **Articles** (master `articles`, `ART.page`): the Figma article page (660:839) and Mentioned in this article, whose rows
  open the place in the map pins' sheet (`__G__MatchesSheet.open('art:slug/id')`). Place pictures are filed by the slug of
  the place's name in the phone frame's `IMG_ALIAS`.
- Tests: `tests/regression/experimental-plan.behaviour.spec.js` (board, shortlist, sorter, day fullness, the shortlist on the
  trip map), `experimental-badge.behaviour.spec.js` (badge and What's new), `where-the-matches.behaviour.spec.js` (stadium
  sheet, Home map bookmark), `shared-components.behaviour.spec.js` (articles).

## Since the board: 19 to 24 Dec 2026

What changed after the board was built, recorded at the catch-up on 24 Dec 2026. The annotations (`frame.html`) say how
each part behaves; this is where the code is.

- **The planner's introduction** (PR 943, `introSeen` and `enterPlanner` in `v1/v1-flow-c.js`): the first visit to the
  planner starts step 1 with Answer four questions…, as `h1#tp-fc-intro`, and the question becomes an `h2`. Shown once; saved
  in the flow's own record.
- **Step 2's Your matches** (PRs 980 and 983, `stepMatchesHtml` in `v1/v1-third-half.js`): lists `tp.dateFixtures()` (the
  teams' fixtures, before any attendance is chosen), those outside the days dimmed. The fixture labels stay inside the
  carousel (`v1/v1-dates.css`).
- **Team and match cards** (PRs 944 to 947, `v1/v1-deal.js`, `v1/v1-deal.css`): the fan names each team under its code
  (`.deal-country`), and a match card pairs each team's flag with its code (`.deal-side`).
- **The attendance line** (PR 976, `.tp-match-context` in `frame.html`, shown by a `:has()` rule in `v1/v1-plan-sheet.css`):
  shows only when the open plan has a fixture they aren't going to, in Calendar and List.
- **Map view as one list** (PR 951, `v1/v1-plan.js`, `v1/v1-narrative.js`): the day chips, previous and next and the swipe
  are gone; days and free runs are rows beside or under the map, a free run opens into a calendar of its dates
  (`mapPick`), and the day after an interstate match reads Back from [city].
- **Stay dates and changing the days** (P15 and P39, `canDateStays`, `dateUpdate` in `v1/v1-third-half.js`): changeover
  days between places to stay, and the plan reconciled when the days change.
- **Reset plan** (P41 and P85, `v1/v1-teams.js`): Clear my itinerary (with Undo) or Start over; the viewer's Reset also
  clears the shortlist, days marked Away and the game.
- **Share and export options** (PR 979, `groupShortcut` in the share-options master, copied to `v1/v1-share-options.js`):
  Copy for group chat is a row of its own. Options keep their dates and status in the copied text (P30 and P81).
- **Layout** (PRs 974, 975, 977, 978): the open plan on desktop is narrower (`max-width: 56rem`, its device and reset notes `48rem`), sheet and modal
  headers leave 16px under their controls, the desktop questions keep one column, and Share stays full width in every view.
  Both prototypes now use self-hosted IBM Plex Sans (PR 971).
- Tests: `experimental.behaviour.spec.js` (the introduction, the annotations), `experimental-plan.behaviour.spec.js` (step 2's
  matches, the attendance line, Map view, P-numbered paths), `experimental-deal.behaviour.spec.js` (names and flags). Every
  Phase 2 test fails on a script error in the page (`test` in `experimental-helpers.js`, PR 985).

## Phase 2 shared itineraries

**Production expectation (P05).** A valid short link opens the itinerary as it was when shared, including on another
device or in a browser that has never visited the site. The recipient gets an independent copy. Their edits leave the
sender’s plan unchanged. Check this by sending a link from a laptop to a phone with no saved plan and comparing the
dates, teams, stay, matches and activities.

**Protect an existing plan (P06).** Show a read-only preview before making changes. **Keep my plan**, Escape or
dismissing the preview preserves the recipient’s trip and shortlist. **Use this plan** opens a confirmation explaining
what will be replaced and that the shortlist will be cleared. Only **Replace my plan** commits the change.

**Recovery is exceptional (P82).** Show **We couldn’t open this plan** only when the itinerary cannot be retrieved,
for example if the link is incomplete or the service is unavailable. Preserve any saved plan. Suggest asking the sender
for a copy of the itinerary and offer **Go to Home** plus **Open my plan** or **Start my own plan**, as appropriate.
A different device or an empty browser should never trigger recovery on its own in production.

**Prototype limitation.** The [link generator](v1/v1-third-half.js) keeps the last 20 snapshots in the originating
browser. The [link handler](v1/v1-shared-plan.js) looks up the six-character `?p=` code there. A fresh browser therefore
shows recovery even for a valid code. Passing that recovery check leaves cross-device delivery (P05) unverified.
See the [user path test matrix](../../../docs/testing/user-path-test-matrix.xlsx) and
[planner regression tests](../../../tests/regression/experimental-plan.behaviour.spec.js).

## P51 weak signal at the stadium

**Open for developer investigation · Medium priority.** A returning visitor needs to check their saved
itinerary at the ground. Even with the trip saved on the device, the page stayed blank for about five
seconds on a compressed first load, then showed Home before the requested plan appeared.

### Reproduce and verify

Save a Wales trip for 13–20 October with England v Wales on 16 October. In the same browser, retain
site data, throttle to 500 kbps and 400 ms latency, and open `/wireframes/experimental/frame.html?phone&view=plan`.
Measure time to first visible feedback and to opening **Your plan**. Check the match and shortlist survive.
Repeat with an empty browser cache, a warm cache and then no connection.

| Local Chromium simulation at `a41703b4` | Time to open the plan |
| --- | --- |
| Regression server, uncompressed, no caching | 56.7 seconds |
| Compressed, cold cache | 17.8–18.9 seconds |
| Compressed, warm cache with one-hour freshness in the test | 6.3 seconds |
| Offline after a visit with the configured `no-cache` policy simulated locally | Page failed to open |

### Questions for launch

- What timings do we see on a real phone with deployed compression and cache settings? The local results are indicative only.
- Can we show loading feedback immediately and open the saved itinerary directly without showing Home first?
- Can the itinerary and match details become usable before imagery and other non-essential features load?

Consider offline access separately as a future enhancement. For now, visitors can export matches to their
calendar before travelling.

## P21 future product tagging

**Deferred pending investment.** Families need a way to find ideas that suit everyone travelling with them. DNSW does not currently have consistent product tags at this level. Keep the current release and setup questions unchanged. Revisit this if funding covers both collecting the information and keeping it current.

### What visitors could do

- **Find ideas with kids.** Offer an optional “With kids” filter while browsing. Show why an idea might suit the group. A workshop recommended for ages 8–12 might also require an adult to attend. Show both facts before someone adds it.
- **Keep a rainy-day backup.** Let someone save an indoor alternative alongside an outdoor idea. For a wet afternoon before a match, suggest a nearby activity that fits the same gap, including travel to the stadium. Show any price difference and booking requirements. Keep the original in the plan until the visitor chooses to swap. A swap would leave external bookings untouched.
- **Compare options without more setup.** Let visitors narrow ideas by cost, time or physical demands as needed. Show the details behind a match so people can judge suitability for themselves.

### Product information worth exploring

| Visitor question | Information to collect and maintain |
| --- | --- |
| Can the children join in? | Recommended ages, minimum age or height, adult supervision, pram access, changing facilities and family tickets. |
| What if it rains or gets hot? | Indoor, covered or exposed areas, outdoor sections of the route, shade, weather closures and cancellation terms. |
| What will it cost us? | Free entry or an indicative AUD range, per person or group, child and concession rates, compulsory extras, inclusions and date checked. |
| How much effort is involved? | Fitness or skill level, distance, elevation gain, terrain, steps, time on foot, rest stops and equipment needed. |
| Can everyone take part? | Step-free routes, accessible toilets, seating, sensory conditions, quiet sessions, captions and languages offered. |
| Can we fit it in before kick-off? | Typical duration, opening days, last entry, fixed sessions, seasonal closures, location, public transport and walking time from the nearest stop. |
| Do we need to plan ahead? | Booking lead time, group size limits, walk-in options, meeting point and operator contact. |
| What else suits our group? | Interests, guided or self-guided options, food nearby, dietary options and space for groups. |

### If funding becomes available

Start with a sample of Sydney and Newcastle products. Check how many family searches return useful choices and how often an outdoor idea has a credible wet-weather alternative within the same time and travel limits. Include free and paid options. Use the gaps to estimate the cost of wider coverage.

Agree definitions, a source, an owner and a review date for each field. Keep age restrictions separate from recommendations. Treat missing details as unknown. Never infer accessibility, child suitability or free entry from a missing value. Link to the operator for confirmation. Live availability, current prices and automatic weather alerts would need separate data sources.

## What it holds (30 Nov 2026)

- **Tokens** (14 Dec 2026, `v1/tokens.css`, loaded just before `v1/hifi.css`): colour, type, space and shape in one file, with a first layer named after the hi-fi Figma file's variables (`--rwc-*`) and set to today's values. Switching to hi-fi changes those values. See `docs/phase-2/tokens.md`.
- **Hi-fi components** (14 to 15 Dec 2026): the hi-fi Figma file's components are restyled one per PR, in `v1/hifi.css` (one
  commented block each: buttons, cards, accordion, navigation bar, primitives, sheet frame/toast/Save bar, plan day, plan
  bar and tabs, idea/match/stadium sheets). Parts Figma doesn't design follow its rules: square, Black at set opacities,
  1px Black 20% rules, type on Figma's steps. Masters keep their own files, so Phase 1 is unchanged. Decisions and token
  names in `docs/phase-2/tokens.md`.
- **The compact List view** (13 Dec 2026, `PD.cRow` in `masters/plan-day`, wired in `v1/v1-plan.js`): a quick overview.
  A closed day is one button row (24px above and below): the date, the match with its kick-off, the day's glass (since
  17 Dec 2026; it was a mark each for Morning, Daytime and Night) and a count; no place, price or travel time. Opened, each part lists
  its things by name; a name opens to its card (picture, travel time, price, description, Details and the ⋯ menu). The days
  a two-day idea takes are one row (`listUnit`), the idea said once under Both days, then each day under its date. What is
  open (`openDays`, `openIts`) is kept while the plan is open and cleared when it next opens. Idea blocks carry `price`,
  `blurb` and `span` for it (`bdIdea` in `v1/v1-third-half.js`).
- **How a day reads** (`masters/plan-day`, copied as `v1/ex-plan-day.*`): an opened List view day and the day's sheet share one
  layout since 11 Dec 2026: date on the left, each part a quiet label over what is in it, a match said once in the part it
  kicks off in with where to watch it under it. `dayData` in `v1/v1-plan.js` hands each match its `part`. A match to watch
  fills a free part of that name, and two in one part share its label (`parts()` in the master, `b.ms`), each with only its
  own place to watch (`fanOfferData` names its `match`).
- **Planned things are cards with a ⋯ menu** (12 Dec 2026). An idea on the day's sheet has Move to (free parts of the same
  day, then other days; `bdTargets` in `v1/v1-third-half.js`), Change day (the `move:<id>` calendar) and Remove; anything
  else planned has Change day and Remove (`menuHtml` in the master). An idea also has a drag handle (`data-bd-hdl`): drag
  it onto a lit part to move it, or let go elsewhere and it springs back. Change day opens the day's sheet with the idea
  placed and lifted for a moment (`lift`), with one line saying it can be dragged or moved with the menu.
- **The ideas filters on a phone** scroll sideways in one row (`v1/v1-ideas-list.css`).
- **Questions on a phone** are full screen, with Back top left and the teams as a grid (`.fc-full` on `#tp-phone`).
- **Fan zones** are an article page (`?a=fan-zones`) linked from Home.
- **No toasts in the questions** (4 Dec 2026): `toast()` in `v1/v1-teams.js` shows nothing while a question step is on screen
- **A toast raised in a sheet goes with it** (15 Dec 2026): `toastFollow()` in `v1/v1-teams.js` hides the toast when a
  sheet that was open when it showed closes (CLAUDE.md check 11), as the sheet element is reused for the next sheet.
  (`tpFlowC.step()` and `#tp-fc` showing), and closes one raised on Home when the questions come up.
- **Focus states show again** (12 Dec 2026): the project is approved, so `v1/no-focus-ring.css`, which hid them while videos
  were filmed (from 4 Dec 2026), is gone, with Drop goal's `FOCUSRING` token.

### Round 2 of testing (built 14 to 15 Dec 2026, PRs 877 to 892)

The directions given on the round 2 stickies (FigJam Feedback page), one PR each. Copy is placeholder for approval.

- **Home** (`v1/v1-phase.js`, `v1/v1-teams.js`): a tap picks a team and holds the page; a sticky Done row above the plan bar
  folds the grid into the hand and glides to the matches; Change teams reopens it. Every NSW match sits beside the teams and
  never clears them. Match cards open the match sheet (`masters/match-sheet`). An interstate-only team gets Full draw on the
  official site (Home and step 3). Sydney and Newcastle buttons are on the full-screen map only; the Later rounds switch is gone.
- **The questions** (`v1/v1-flow-c.js`): step 1 tiles have no codes and are 72px; step 2 explains its prefill, a tap moves the
  nearer end (Reset starts over), the sum line counts later rounds, a dot key, out-of-range cards dimmed; step 3 lists other
  NSW matches on their days and says who could be in a later round; step 4's outside-NSW choice is a tick box under the search.
- **Plan bar and page** (`v1/v1-third-half.js`, `v1/v1-narrative.js`): one 12px square a day and "1 match · 4 of 9 days
  planned"; the collapsed bar opens on a tap only. The small map ignores touch panning on a phone (tap opens it full screen);
  labels go under or over a pin when they can't sit beside it. A match day opens with one sentence that opens Getting there.
  The map layer is Fan zones and screenings.
- **Your plan** (`v1/v1-plan.js`, `masters/plan-day`): three equal tabs with icons; two-day ideas on both days; a ticket
  outline round the flags of a group match they're going to; List says Match to watch: and shows Change day. Map opens on
  All days (`mapD = 'all'`), the whole trip with a list under it; the day chips filter it.
- **Away days**: Watching in NSW instead? (`instead` in the plan-day master, `[data-instead]` in `v1/v1-third-half.js`);
  `tp.kickAt(f)` gives an interstate kick-off in local time with Sydney time (worked out, to be checked against the official
  schedule); Played in [city] replaces the dashed Interstate tag.
- **Move and share**: Change day keeps the part of the day; ideas over an hour from the stay (`FAR_MIN`, `moveFar`) stay off
  match-day nights; Moved to … and idea Add toasts name the day; the share-options master is one list with no headings (both
  phases); copied text lists two-day items on both days (`itemWhen`).
- Tests: mostly in `tests/regression/experimental*.behaviour.spec.js` (the describe blocks named "… after round 2" and tests beside the parts they changed).

### The plan and the questions

- **One ideas engine** (`v1/v1-third-half.js`: `ilAssign`, `ideasForDay`, `ilAllCands`). The page list and the Your plan
  sheet's Suggest ideas read one placement: free blocks shared out across the cards, dated suggestions ("Thu 14 Oct
  afternoon"). Per day: ideas suggested for that day, then others from where they stay, then the other host city. Suggest
  ideas is drawn only where something fits (`hasIdeas` in `v1/v1-plan.js`); an add from the sheet is placed in that day's block.
- **Watch days** (a day whose only match of theirs is interstate): "Watch day", "Played in Adelaide. Watch it in NSW.",
  free blocks and Suggest ideas, and the nearest sample fan zone (`fanOffer`, `tp.fanOffers`); an added screening takes the
  blocks around kick-off in `stayGrid` ("Watching … at …").
- **No team**: every NSW group match in the days is on the plan (`tlShownAll` in `v1/v1-teams.js`); the sentence counts them.
  A same-day clash shows the clash panel (pick one, Done) at the top of the plan page's day block (11 Dec 2026).
  The clash panel is one level deep (11 Dec 2026, gestalt review): a red line, the cards straight on the day, and a black Done
  that shows once a card is picked (masters/plan-day).
  The plan page's days are drawn like the plan's days (11 Dec 2026, gestalt review): weekday over a big number, no tile;
  the title on the number's line; part labels in quiet grey; the match-day detail stays, lined up under the title.
- **The dates calendar** (`calMonth` in `v1/v1-third-half.js`, `v1/v1-dates.css`): one mark, an orange dot under their match days;
  the picked days one soft band with rounded ends, no black discs; later rounds a line under the month; no key (11 Dec 2026).
- **Step 1 on a phone** (`v1/v1-teams.js`, `grouped()`): the team grid is in two groups, Playing in NSW and Playing elsewhere,
  with no NSW tag on its cards (11 Dec 2026, gestalt review). Home's grid and the Pick another team sheet are grouped too (`gridHTML` in `v1/v1-phase.js`); the desktop hand and Drop goal keep the tag.
- **The opening sentence**: later rounds on a quiet line of their own (`v1/v1-trip-lines.js`); knockout names without commas.
- **The plan's calendar and the day's sheet** (`v1/v1-plan.js`, `v1/v1-plan-sheet.css`): since 9 Dec 2026 the open plan is a calendar of the person's days and sharing, in place of the timeline (removed with its zoom levels, day panel and trip card). Each tall cell shows what is on the day as small pictures: a match's two flags, a planned thing's photo. A cell has no frame or fill, so its pictures are the figure (11 Dec 2026, from the gestalt review): an empty day has a quieter date, a clash keeps red, an away day says Away, and the opening sentences sit above the calendar in a quiet 16px. On the trip map a stadium pin opens the stadium's own sheet (`stadium:<venue>`: getting there, then the matches there), a stay beside a ground joins its pin, and no pin opens a form (`stay:<place>` is a small card with Change). Calendar / List above it swaps to the compact list, one row per day (see The compact List view). A calendar day opens the day's sheet over the plan (`day:<d>` in the sheet frame, drawn by `tpPlan.dayView`): everything on the day, previous and next (or a swipe), one sheet for something that runs over several days, and for free days in a row one sheet for the run (`freeRun` in `v1/v1-plan.js`, 11 Dec 2026; it replaced a stepper), with no mark of its own on the calendar (its line and count were cut on 15 Dec 2026, round 2 F-034), with an away link (`tp-away-v1` in localStorage; `tp.awayDay`, read by `stayGrid`) and the ideas that fit in two groups, For a day and Overnight or longer (`tp.dayIdeaGroups`). Change day (Move until 12 Dec 2026) on anything planned opens a calendar of the days it can go on (`move:<id>` in the sheet frame, `pmMove` and `moveChoices` in `v1/v1-third-half.js`), in place of the row of day pills; its toast has See the day (`tpPlan.showDay`, 11 Dec 2026), which turns the open day's sheet to that day, opens it from the calendar, or brings its row into view in the list. A day belongs to the match they are going to (10 Dec 2026): `tp.matchClash` counts only matches picked on Your matches (`tp.goingTo`), so a clash is two picked matches at the same time or in two cities; a match of theirs they are not at is listed after the one they are, under Not going, and its sheet has Going to it after all? (`tp.setGoing`). A clash is settled on the day: a panel of the clashing matches as cards, single choice, saved by Done (`clashClick` in `v1/v1-plan.js`). A day with something on it keeps its ideas under its plan (`tp.dayMore`, 10 Dec 2026): You still have time for (those that still fit, with Add) and, once an idea is on the day, For another day (the rest, quieter, with Choose a day as a drill-down and a toast saying where it landed). On desktop (12 Dec 2026) the plan bar and open plan run almost the full window width with the page darkened (`tlSetOpen` in `v1/v1-teams.js`), a day opens as a sidebar on the plan's right rather than a stacked sheet (`tp.stackSide`, `sidePlace` in `v1/v1-teams.js`; `openDay`, `sideUp` in `v1/v1-plan.js`; `.is-side`, `.has-side` in `v1/v1-plan-sheet.css`), and calendar entries carry their names (`.pc-it`, `.pc-nm`, cut with an ellipsis; under the picture in narrow cells). The old full-width view and its button were removed.
- **The questions**: a pinned step bar on a phone (`#tp-fc-bar`, `v1/v1-flow-c.js`); no Skip; no plan bar or rail until the
  questions are answered, with the desktop columns centred (`v1/v1-flow-desk.css`). The team grid lays itself out again
  when its width arrives (a ResizeObserver in `v1/v1-teams.js`).
- Match days keep one travel time; Home's filters scroll in one row; desktop ideas sit two to a row.
- Tests: `tests/regression/experimental*.behaviour.spec.js` (by area since 2 Dec 2026: the questions, `-plan` and `-home`, with shared helpers in `experimental-helpers.js`). The stylesheet link in `frame.html` carries a `?v=` tag; change
  it when `v1/v1-ideas-list.css` changes so a cached copy cannot leave a sheet unstyled.

### Retired parts

Retired parts are removed, not hidden (CLAUDE.md); what went and when is in `../../docs/history/experimental.md`.
`tests/regression/experimental-home.behaviour.spec.js` checks the sections that render, in order, at 390 and 1440 wide.

### Shared components: copies of the masters (1 Dec 2026)

Each component is a copy of a master in `../masters/` (see `../masters/README.md`), made with `npm run component:copy`. Don't edit a copy: change the master and copy it into every prototype that has it. `npm run component:check` and `tests/regression/components.behaviour.spec.js` report any copy that differs; `tests/regression/where-the-matches.behaviour.spec.js` runs the same tests on every prototype that has the component. Why each setting differs is in `../masters/prototypes.json` (`why`).

| Component | Copy in this prototype | Copied from | Copied | Differs by |
| --- | --- | --- | --- | --- |
| Where the matches are (the map and match list) | `v1/ex-where-the-matches.js`, `.css`, drawn into `#ex-wm` | `../masters/where-the-matches/` (from Phase 1's section) | 1 Dec 2026 | settings only (prefix `ex-`, heading `h3`); the layers add-on since 2 Dec 2026, with Add on a pin's sheet; the split filters with Later rounds beside the count, pinch to zoom, and every team picked, not only the first (`WMMULTI`), all 3 Dec 2026 |
| The drawn NSW base map | `v1/ex-nsw-basemap.js` (`window.exBaseMap`), also read by the trip map | `../masters/nsw-basemap/` | 1 Dec 2026 | none |
| Fan spots (sample fan zones, villages and pubs) | `v1/v1-fanspots.js` | `../masters/fan-spots/` | 2 Dec 2026 | file and global keep `v1-` / `v1FanSpots` |
| The match fixtures and the data around them | `concepts-fixtures.js` (name kept) | `../masters/fixtures/` (from Phase 2's copy) | 2 Dec 2026 | none |
| Sydney on social | `v1/v1-social.js` and `.css`, and its data `concepts-social.js` | `../masters/social/` (from Phase 2's copy) | 2 Dec 2026 | classes `tp-soc`, global `tpSocial`, file `v1-` (names kept) |
| Drop goal (the game, in its own frame) | `v1/drop-goal-v2/` (the whole folder) | `../masters/drop-goal/` (from Phase 2's copy) | 2 Dec 2026 | tokens: the page's game and plan objects, storage prefix `exp:flow-c:`, tab title |
| Go beyond the match | `v1/ex-go-beyond.js`, `.css` | `../masters/go-beyond/` (from Phase 1's copy) | 2 Dec 2026 | ids `v1-p-`, card titles `h4`; the stacked list became the row of cards (agreed 2 Dec 2026) |
| Idea sheet (an idea's details, and every sheet's top bar) | `v1/ex-idea-sheet.js`, `.css` | `../masters/idea-sheet/` (from Phase 2's sheet) | 2 Dec 2026 | kind and fit lines shown; the planner passes its own text and Add |
| Some Post-Match Highlights (the article grid) and the fan zones article | `v1/concepts-articles.js` (name kept), `v1/ex-articles.js`, `.css` | `../masters/articles/` | 2 Dec 2026 | global `exArticles`; fan spots `v1FanSpots` (`SPOTG`); the fan zones article was this prototype's own until 2 Dec 2026 |
| The FAQs | `v1/ex-faqs.js` | `../masters/faqs/` | 2 Dec 2026 | none |
| Sheet frame (the panel every planner sheet opens in: scrim, bar, grabber, Save bar, drill-down and stacking over the plan) | `v1/ex-sheet-frame.js` (`window.exSheetFrame`), `.css` loaded before `v1/shared.css`; `v1/v1-third-half.js` draws each sheet's content into it | `../masters/sheet-frame/` (from Phase 2's sheet) | 2 Dec 2026 | none (Phase 2 and Experimental only) |
| Free-day destinations (`window.cnDestinations`) | `concepts-destinations.js` (name kept, beside the page) | `../masters/destinations/` | 12 Dec 2026 | none |
| Phone frame (the viewer's phone, phone view, View on your phone and its QR code, the pictures painted into `[data-img]`) | `v1/pv-device.js` (name kept; was `pv-device.js` beside the page), `v1/ex-device.css` (was `v1/v1-device.css`) | `../masters/phone-frame/` (from this prototype's copy, the longer picture list) | 12 Dec 2026 | none |

The table is not the full list: `../masters/prototypes.json` lists every master this prototype copies (articles, glance,
maps-links, match-sheet, plan-day, play-section, share-options, team-fan, ticker and welcome too),
with the settings that differ.

Since 2 Dec 2026 the game keeps its keys under `exp:flow-c:`, the prefix this page really uses: it used `flow-c:`, so it never found the page's plan (Add counted 0) and its last place never reached the Share card.

Until 1 Dec 2026 the section was `#v1-p-matches` and the base map `v1/v1-basemap.js` (`window.v1BaseMap`). The one-row filters that started here are in the master, now running to the screen's edges (they stopped 8px short). The rest of this folder still uses `v1-`.

## For later review

- Adding an idea confirms with one toast (with Undo); the plan bar no longer says "Added to …" (30 Nov 2026). The toast can be annoying on mobile; review it later.

### Match days, places to stay and the viewer

- **Where you're staying on a phone**: step 3's search opens a sheet (`#tp-ps` in `frame.html`, `psOpen` in
  `v1/v1-third-half.js`, styles in `v1/v1-ideas-list.css`). The Your days sheet still uses a drop-down on phones.
- **The viewer on a phone** (`prototype-pick-your-team.html`, shared by every version) has no tab bar: the prototypes are in
  each version's Settings menu (the cog, with Reset prototype).
