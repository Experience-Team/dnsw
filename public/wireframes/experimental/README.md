# Experimental

A copy of Phase 2 (Version 1) made on 30 Nov 2026 so it can be edited on its own. It is the third tab of the viewer,
`../prototype-pick-your-team.html?phase=experimental`; its page is `frame.html`.

- Everything it loads is inside this folder (copied, not shared), so editing it never changes Phase 1, Phase 2 or the
  sandbox, and their changes never reach it. Edit the copies here; do not point it at a file outside the folder.
  It has its own `assets/` too. Four Drop goal photos it was missing were copied in on 2 Dec 2026, its links to the viewer were fixed (`../`), and the unused
  `drop-goal/` folder (an old game; the page uses `v1/drop-goal-v2/`) was deleted. `tests/regression/components.behaviour.spec.js`
  fails if it loads a file from outside this folder.
- Its saved state is filed under `exp:` in the browser's storage (the block at the top of `frame.html`), apart from
  Phase 1 (`v2:`) and Phase 2 (`flow-c:`). Reset clears only its own keys.
- Do not run the archive snapshot on this folder's files: it is a working prototype, not a snapshot.

## What it holds (30 Nov 2026)

- **Free time by block.** The stay is morning and afternoon blocks; half day, full day and two days or more fill one,
  two or four. The plan bar's strip and summary, the open Your plan sheet's day rows and the Ideas list all read the
  same blocks (`v1/v1-third-half.js`, `stayGrid`).
- **Ideas for your free time.** One list (`v1/v1-ideas-sample.js` is sample data, `v1/v1-travel.js` turns distances into
  times). A card's suggested day opens Choose a day, a calendar sheet; busy days are added as options (no block taken).
- **Waiting list.** Ideas that did not fit; its day link opens Your plan at the list and Add to… opens Choose a day.
- **Questions on a phone** are full screen, with Back top left and the teams as a grid (`.fc-full` on `#tp-phone`).
- **Fan zones** are an article page (`?a=fan-zones`) linked from Home.

### Added later on 30 Nov 2026 (after the critique)

- **One ideas engine** (`v1/v1-third-half.js`: `ilAssign`, `ideasForDay`, `ilAllCands`). The page list and the Your plan
  sheet's Suggest ideas read one placement: free blocks shared out across the cards, dated suggestions ("Thu 14 Oct
  afternoon"). Per day: ideas suggested for that day, then others from where they stay, then the other host city. Suggest
  ideas is drawn only where something fits (`hasIdeas` in `v1/v1-plan.js`); an add from the sheet is placed in that day's block.
- **Watch days** (a day whose only match of theirs is interstate): "Watch day", "Played in Adelaide. Watch it in NSW.",
  free blocks and Suggest ideas, and the nearest sample fan zone (`fanOffer`, `tp.fanOffers`); an added screening takes the
  blocks around kick-off in `stayGrid` ("Watching … at …").
- **No team**: every NSW group match in the days is on the plan (`tlShownAll` in `v1/v1-teams.js`); the sentence counts them.
  A same-day clash is named on the plan page's day block.
- **The opening sentence**: later rounds on a quiet line of their own (`v1/v1-trip-lines.js`); knockout names without commas.
- **The timeline** (`v1/v1-plan.js`, `v1/v1-ribbon.css`): a day tap keeps the ribbon in view; zooming picks no day and the wedge
  holds the trip; slivers draw no labels; later-round names under the axis inside the margins; the full-width view fills its box.
- **The questions**: a pinned step bar on a phone (`#tp-fc-bar`, `v1/v1-flow-c.js`); no Skip; no plan bar or rail until the
  questions are answered, with the desktop columns centred (`v1/v1-flow-desk.css`). The team grid lays itself out again
  when its width arrives (a ResizeObserver in `v1/v1-teams.js`).
- Match days keep one travel time; Home's filters scroll in one row; desktop ideas sit two to a row.
- Tests: `tests/regression/experimental*.behaviour.spec.js` (by area since 2 Dec 2026: the questions, `-plan` and `-home`, with shared helpers in `experimental-helpers.js`). The stylesheet link in `frame.html` carries a `?v=` tag; change
  it when `v1/v1-ideas-list.css` changes so a cached copy cannot leave a sheet unstyled.

### Retired parts removed, not hidden (1 Dec 2026)

The same clean-up as Phase 2, made in this folder's own copies: the first planner sections (`#tp-home-plan`, `#tp-home-where`),
All matches (`#tp-all`), the old Play section (`#tp-kick`) and the old Around the matches in NSW map (`#tp-ov`) are deleted from
`frame.html` and `v1/`, with the code and styles only they used. On desktop the two planner sections had shown near the foot of
Home (`shared.css` gave them `display: grid`, which beat `hidden`). The team hand stays in the planner, and Plan around your
matches goes to the planner itself (`v1/concepts-home.js`). Nothing on Home is hidden now, so this copy has no safety-net rule.
`tests/regression/experimental-home.behaviour.spec.js` checks the sections that render, in order, at 390 and 1440 wide.

### Shared components: copies of the masters (1 Dec 2026)

Each component is a copy of a master in `../masters/` (see `../masters/README.md`), made with `npm run component:copy`. Don't edit a copy: change the master and copy it into every prototype that has it. `npm run component:check` and `tests/regression/components.behaviour.spec.js` report any copy that differs; `tests/regression/where-the-matches.behaviour.spec.js` runs the same tests on every prototype that has the component. Why each setting differs is in `../masters/prototypes.json` (`why`).

| Component | Copy in this prototype | Copied from | Copied | Differs by |
| --- | --- | --- | --- | --- |
| Where the matches are (the map and match list) | `v1/ex-where-the-matches.js`, `.css`, drawn into `#ex-wm` | `../masters/where-the-matches/` (from Phase 1's section) | 1 Dec 2026 | settings only (prefix `ex-`, heading `h3`); no layers add-on |
| The drawn NSW base map | `v1/ex-nsw-basemap.js` (`window.exBaseMap`), also read by the trip map | `../masters/nsw-basemap/` | 1 Dec 2026 | none |
| Fan spots (sample fan zones, villages and pubs) | `v1/v1-fanspots.js` | `../masters/fan-spots/` | 2 Dec 2026 | file and global keep `v1-` / `v1FanSpots` |
| The match fixtures and the data around them | `concepts-fixtures.js` (name kept) | `../masters/fixtures/` (from Phase 2's copy) | 2 Dec 2026 | none |
| Sydney on social | `v1/v1-social.js` and `.css`, and its data `concepts-social.js` | `../masters/social/` (from Phase 2's copy) | 2 Dec 2026 | classes `tp-soc`, global `tpSocial`, file `v1-` (names kept) |
| Drop goal (the game, in its own frame) | `v1/drop-goal-v2/` (the whole folder) | `../masters/drop-goal/` (from Phase 2's copy) | 2 Dec 2026 | tokens: the page's game and plan objects, storage prefix `exp:flow-c:`, tab title |
| Go beyond the match | `v1/ex-go-beyond.js`, `.css` | `../masters/go-beyond/` (from Phase 1's copy) | 2 Dec 2026 | ids `v1-p-`, card titles `h4`; the stacked list became the row of cards (agreed 2 Dec 2026) |
| The FAQs | `v1/ex-faqs.js` | `../masters/faqs/` | 2 Dec 2026 | none |

Since 2 Dec 2026 the game keeps its keys under `exp:flow-c:`, the prefix this page really uses: it used `flow-c:`, so it never found the page's plan (Add counted 0) and its last place never reached the Share card.

Until 1 Dec 2026 the section was `#v1-p-matches` and the base map `v1/v1-basemap.js` (`window.v1BaseMap`). The one-row filters that started here are in the master, now running to the screen's edges (they stopped 8px short). The rest of this folder still uses `v1-`.

## For later review

- Adding an idea confirms with one toast (with Undo); the plan bar no longer says "Added to …" (30 Nov 2026). The toast can be annoying on mobile; review it later.

### Added on 30 Nov and 1 Dec 2026 (second session)

- **Another NSW match on their day** (`secondState`, `secondOn` in `v1/v1-third-half.js`): the big screen (B), a match earlier
  the same day to watch at the fan zone by their ground when it is open at that kick-off; or a day trip (C), a match outside
  Sydney on a whole free day, offered as a Full day card leading Ideas for your free time (`tp.tripC`, `ilTripCard`). Nothing
  else is shown: going to both (A) and the plain Also on in NSW line (D) were removed. Fan zone hours are read from the sample
  `opens` line (`fanHours`).
- **A match day as a timeline** (`tp.narMatchBody` in `v1/v1-narrative.js`, `.v1-tl` in `v1/v1-narrative.css`): an opening
  sentence, then moments in time order around kick-off. Missing facts drop their clause; no time is made up.
- **Where you're staying on a phone**: step 3's search opens a sheet (`#tp-ps` in `frame.html`, `psOpen` in
  `v1/v1-third-half.js`, styles in `v1/v1-ideas-list.css`). The Your days sheet still uses a drop-down on phones.
- **The viewer on a phone** (`prototype-pick-your-team.html`, shared by every version) has no tab bar: the prototypes are in
  each version's Settings menu (the cog, with Reset prototype).
