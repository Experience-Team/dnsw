# Masters: shared components, copied into each prototype
For product and place data inside `/* catalogue:... */` markers, edit the [shared catalogue](../../../catalogue/README.md) and run `npm run catalogue:build`.

A component that more than one prototype has is kept here once, as a master. No prototype loads a master (the test bed, below, is the one page that does). Each prototype has its
own copy in its own folder, made by a script, so the prototypes stay separate (CLAUDE.md: each prototype version keeps to its
own files) and a fix made once reaches every copy when it is copied. Phase 2 was archived on 4 Dec 2026
(`../archive/2026-12-04/phase-2/`), so Phase 1 and Experimental are the prototypes that take copies now.

| Component | What it is | Phase 1 | Experimental |
| --- | --- | --- | --- |
| `where-the-matches/` | Where the matches are: the map and the match list (`#v2-wm`, `#v1-wm`, `#ex-wm`) | with the layers add-on and Add | with the layers add-on |
| `nsw-basemap/` | The drawn NSW base map (coast, harbours, lakes, place names) the map and Experimental's trip map draw | yes | yes |
| `fan-spots/` | Sample fan zones, fan villages, pubs and clubs (`window.__G__FanSpots`) | yes | yes (keeps `v1-`) |
| `fixtures/` | The match fixtures and the data around them (`concepts-fixtures.js`, name kept) | yes | yes |
| `social/` | Sydney on social, its viewer and its sample data | yes | yes (keeps `tp-soc`) |
| `drop-goal/` | Drop goal, the game in its own frame: a whole folder, with Invite your mates to play (top right, yellow) in every copy. `TABLE` sets the nation table. The practice kick has its own frame (banner, steps, finger or pointer, lights off then on) in every copy | `v2/drop-goal/`, no nation table | `v1/drop-goal-v2/` |
| `go-beyond/` | Go beyond the match: regions and road trips in a row of cards | yes | yes |
| `faqs/` | The Rugby World Cup 2027 FAQs | yes | yes |
| `header/` | The site header: the host city lockup far left, the logo far right (`#__P__top`) | yes | yes |
| `welcome/` | Welcome: the block under the hero, Yellow with Purple and Orange strips (`#tp-home-welcome`, Figma 571:5060, 15 Dec 2026) | yes | yes |
| `team-fan/` | Team fan: Pick a team as a fan of the 24 team cards, the name big and faint behind, a quiet search (`#v1-p-pick`, `#v2-p1-pick`, Figma 651:2432, 16 Dec 2026) | yes | yes |
| `ticker/` | Ticker: very big Mono capitals running sideways, last words in a colour (any `[data-tk]`, Figma Ticker, 15 Dec 2026) | yes | yes |
| `glance/` | Rugby World Cup 2027 at a glance: three feature rows (Takeover card + picture) each with a Ticker, on Purple, above the FAQs (`#tp-home-glance`, Figma 332:4325, 15 Dec 2026) | yes | yes |
| `play-section/` | Homepage Drop Goal pitch, introduction and static sample rankings. Tap the pitch to open the game (`#tp-home-kick`) | yes | yes (`sb-`) |
| `sheet-frame/` | The sheet frame every planner sheet opens in (`#tp-pm`): the panel, scrim, bar, grabber, Save bar, drilling down and back, the stacked form over the plan, closing. Each page draws what a sheet holds and hands it to the frame (`window.__G__SheetFrame`) | no (no planner sheets) | yes |
| `idea-sheet/` | An idea's details sheet: its top bar and what it holds (picture, Add, name, Practical details, description, links out). From Phase 2's (2 Dec 2026) | from an idea pin on the map, no kind or fit line | yes, from the plan |
| `articles/` | The article grid, Some Post-Match Highlights: the articles (`concepts-articles.js`, name kept) and their tile, with the sell under the title | yes, with Add | yes |
| `section-links/` | Section links: a row of links to the page's sections, pinned to the top once the page is scrolled into, marking the section being read (`#__P__sl`; each page marks its sections with `data-__P__sl`) | yes | not yet |
| `share-options/` | Share and export options: the options in one list (Share, Copy link, Email, Copy plan, Download table, Copy for a spreadsheet; group headings dropped 14 Dec 2026), their panels, actions, ticks and toast, with Share on phones only (`__G__Share.create(src)`). From Phase 2's (3 Dec 2026) | yes, drilled down inside Your plan | yes (keeps `tp-ss`), stacked over the open plan |
| `plan-day/` | One day of the plan: the Your plan sheet's List view row (compact since 13 Dec 2026, `cRow`; a two-day idea's days are one row) and the day's own sheet, drawn from plain data (`window.__G__PlanDay`, 10 Dec 2026) | no (no days) | yes |
| `match-sheet/` | A match's sheet: round, teams, where to watch it in NSW, facts, Add to my plan, Remove or Tickets, Add [team] to my teams, drawn from plain data (`window.__G__MatchSheet`, 14 Dec 2026). Opens from Home's match cards too (`where-the-matches`, `WMOPEN`) | no (cards open nothing) | yes |
| `destinations/` | The free-day destinations (`concepts-destinations.js`, name kept; `window.cnDestinations`, data contract §19) | yes | yes (beside its page, `experimental/`) |
| `phone-frame/` | The prototype viewer's phone: the phone drawn round the screen (`__P__device.css`), phone view, View on your phone and its QR code, and the pictures painted into `[data-img]` (`pv-device.js`, name kept; 12 Dec 2026) | yes | yes |
| `maps-links/` | Every Google Maps and Apple Maps link the plan builds: each place as its coordinates, a suburb or region as a fixed centre point, the name only a label (`window.__G__Maps`, 3 Dec 2026) | yes | yes |

Started 1 Dec 2026 with Where the matches are; six more on 2 Dec 2026. Not shared, as they differ on purpose: the Share card (Home's card; its options are `share-options/`),
Pick a team and the picker, Your plan, and the footer and hero (written into each page's HTML).

## See them all

`index.html` here (`/wireframes/masters/`) shows every component of Phase 1 and Experimental, grouped: the ones in both first
(shared masters, then each prototype's own), then Experimental's planner, then the ones only one prototype has.
Each live view frames the prototype's own page with everything else hidden, so it shows what the prototype shows today; it loads
nothing from this folder. Side by side (the default on a wide window) shows each prototype's version in its own column; One at a
time keeps the other prototypes loaded behind the buttons, so switching is instant. Cards load as they come near and let go of
their pages once well out of view. Sheets and layers are opened inside the page the way the page opens them itself (Experimental:
a `data-open` element tapped in `#tp-phone`, `tpPicker.openPlan`; Phase 1: `v2Saved.open`, `v2MatchesSheet.open`,
`v2Play.open`) and shown as the whole screen. Opening only looks; nothing is added or saved. Its list is kept by hand, so change it when a component is added, moved or retired.

**The test bed** (`bed.html`, agreed 2 Dec 2026) is the one page that loads a master. It fills a master's tokens from
`prototypes.json` with Phase 1's values, as `scripts/component.mjs` does, and draws it on its own in Phase 1's page styles, so the
components page can switch its settings and scenarios: `?c=` names the component, and `layers`, `team`, `table`, `demo` and
`viewer` switch Map layers, a team picked, Drop goal's nation table and its how-to-play, and Sydney on social's viewer;
`drill` and `save` open the Sheet frame's three sample levels one level down and with a change made, so the Save bar shows.
Everything it saves is filed under `mb:`, so it never reads or changes a prototype's saved state. Prototypes still load only their
own copies, and `component:check` still skips this folder. `tests/regression/masters.behaviour.spec.js` checks that each master
draws on the bed with no errors, loads nothing but masters, Phase 1's base files and `assets/`, and saves only under `mb:`; that
the components page has a card for every master; and the Sheet frame as a person uses it, on the bed and through its card's switches.

## Working with a component

```bash
npm run component:copy -- where-the-matches phase1
```

```bash
npm run component:check
```

- **Change the master, then copy it** into every prototype that has the component. Never change a copy by hand. The check
  (also a test, `tests/regression/components.behaviour.spec.js`) says when a copy differs: the master changed since it was
  copied, or the copy was changed by hand. It also fails if any page loads a file from `masters/`.
- **What a copy is.** The copy script reads `prototypes.json`, replaces the master's tokens and writes `<prefix><file>` into
  the prototype's folder (`v2/v2-where-the-matches.js`). Its first line records the master, the date and two fingerprints.
- **The page wires it once**: a link to the copy's stylesheet, the copy's script before the page's own script (an add-on's
  script before the component's), and the component's one placeholder. The copy script prints the placeholder.
- **A difference between prototypes** is either a setting in `prototypes.json` (the heading level, the prefix) or an add-on a
  prototype includes or leaves out (`in`), never an edited copy.
- **A component's own settings** (`settings`, per prototype) override the prototype's for that component only: a prefix or
  global a page already used (`tp-soc`, `v1FanSpots`), `filePrefix` where file names and classes differ, `dest` for a
  folder component, and `tokens`, the component's own tokens (`__PLAY__`, `__STORE__`, `__B__` and the like), each listed with
  its reason in the component's `why`.
- **`keepNames`** keeps a file's own name in the copy (`concepts-fixtures.js`, `concepts-social.js`): all of a component's
  files (`true`) or a list. **`folder`** copies a whole folder under its own names into `<dir>/<dest>/` (Drop goal, whose
  `index.html` copy starts with an HTML comment as its header line).

## Tokens

| Token | Replaced by | Phase 1 | Experimental |
| --- | --- | --- | --- |
| `__P__` | class and id prefix | `v2-` | `ex-` |
| `__G__` | global prefix | `v2` | `ex` |
| `__PICKER__` | the team picker's global | `v2Picker` | `tpPicker` |
| `__FLOW__` | the page's `data-flow`, which desktop rules need to outrank the page's layout | `v2` | `c` |
| `__H__` | the section heading's level | `h2` | `h3` |

Experimental's components use `ex-`; the rest of Experimental still uses `v1-`, the names it kept from Phase 2.

## Where the matches are

- Draws into `<section class="tp-home-sec" id="__P__wm"></section>` and follows the team picked (the picker's first pick that
  is a team), redrawing itself on the picker's `tp:state` event. `window.__G__Matches` has `render(animate)`, `fit()` and
  `team()`.
- Needs from the page: the picker (`state.picked`, `teams`, `esc`, `flag`, `say`), `cnFixtures` and `cnVenueCity`,
  `cnGeo.venues`, and the base map (`__G__BaseMap`, from `nsw-basemap`).
- **The layers add-on** (Phase 1 only from 1 Dec 2026; every prototype since 2 Dec 2026, with Add on a pin's sheet): the Ideas and Fan zones and screenings switches, their pins (an idea's name has a lightbulb before it, 2 Dec 2026) and a pin's
  details sheet with Add. A key under the map names the marks for the layers on show (`__P__wm-key`, drawn by `drawKey()`;
  inside the map too while it is full screen), and a pin's name opens its sheet as its mark does (2 Dec 2026).
  A stadium pin opens a sheet too (3 Dec 2026; until then it narrowed the list): the stadium's picture
  (`home-stadium-*.webp`), name and host city, and its NSW matches as cards with Tickets on the official site, the team
  picked's marked Your team. The component gives it `atVenue`, `cityOf`, `short` and `card`.
  It also needs `cnDestinations`, `cnGeo.ideas`, `__G__FanSpots`, `__G__FanKinds`, and a Your plan that
  reads `data-__P__add` buttons. It queues itself on `window.__G__MatchesAddons` before the component runs, and the component
  calls its hooks: `build`, `click`, `fit`, `fade`, `place`, `reach` and `state` (listed in `where-the-matches.js`).
- **The frame.** `viewFor` fits the stadiums with matches on show. An add-on's `reach(on)` hook can return more places (the
  layers add-on returns the ideas around the host cities on show, while Ideas is on), and the frame then grows, keeping its
  shape, to take them in with a 7% margin (`REACH_PAD`, 3 Dec 2026). It never runs past the base map, so a place beyond it
  stays off (Kiama), and a tall frame (full screen on a phone) can't reach as far sideways. `api.refit()` glides to the new
  frame; the Ideas switch calls it. Idea pins step aside from a stadium pin's whole tap area, not only the pin drawn.
- The matches are a row of cards that scrolls sideways (2 Dec 2026), running past the margins to the screen's edge (the
  window's on desktop, where the map runs across the column above it, wider than tall), with a dot per card under it (`#__P__wm-pager`,
  the card at the row's start marked) and, where there's a mouse, Previous and Next beside the dots. The dots are named
  `pager` and `pg` because the layers add-on already uses `__P__wm-dot` for its map pins.
- **Split filters** (3 Dec 2026): whose matches ([Team]'s matches or All matches, only when the team has NSW matches) sits
  between the intro and the map, so the cards follow straight on from the map and its key; Later rounds is a switch on the
  count's line above the cards; Sydney and Newcastle are buttons on the map that move only the map. (The one row of chips under
  the map went with Phase 2 on 4 Dec 2026.)
- From Phase 1's copy, with the team's flag on its rows made the same everywhere on 1 Dec 2026.
- The map opens full screen (2 Dec 2026, the pattern of Phase 2's trip map): an icon in its top right corner, then a layer over
  the whole screen (`.__P__wm-map.is-full`, moved into `#tp-phone` while open) with the cross in the same corner, 16px in. It
  grows from where it sat and shrinks back; Escape closes it, focus returns to the icon, and the page behind is inert while it
  is open. `window.__G__Matches.full(on)` opens or closes it.
- Every pool match card shows both teams' flags, team picked or not (2 Dec 2026); later rounds have none, as their teams are
  not known. The picked team's matches are marked with a heavier line (`is-yours`).

## Adding a prototype or a component

- **A prototype**: add it to `prototypes` in `prototypes.json` (its folder and token values), add it to each component's `in`,
  copy, and wire its page.
- **A component**: make its folder here from the best copy, put tokens where the prototypes differ, list its files in
  `prototypes.json`, copy it into each prototype, and remove the old code from each prototype's own files.

## An idea's details sheet

- From Phase 2's sheet for an idea (2 Dec 2026). `window.__G__IdeaSheet.bar(o)` draws the sheet's top bar (Experimental's every sheet, `#tp-pm`, and Phase 1's map pins' sheet); `body(o)` what an idea's sheet holds; `out(o)` the
  links out. Each page passes the text and its own Add button, as each plan works its own way; `idea-sheet.js` lists the fields.
- Settings: `KIND` and `FIT` (tokens) show the kind line and the fit line. Off in Phase 1, which has no days or plan to work them
  out from.
- The styles are Phase 2's values as it was, so they changed nothing in Experimental (checked pixel for pixel on 2 Dec 2026).

## The article grid

- The articles (`concepts-articles.js`, `window.TP_ARTICLES`) and their tile (`window.__G__Articles.tile(a, after)`, `grid()`,
  `tbc(a)`). Each page keeps its own article page and calls the tile; Phase 1 passes its Add button as `after`.
- Heads and sells supplied by the user on 2 Dec 2026. An article with no picture yet has `img: null`: its tile is text only, with a rule
  above it (4 Dec 2026), and its page shows an empty frame that says "To be sourced" (`articles.css`, 2 Dec 2026), so it isn't
  read as a broken picture. One still to come has an empty `body`, no read time, and its page says the full article is to come.
- Pictures go in `assets/images/` under new names, and in each prototype's own image list (`pv-device.js`, `IMG_FILES`).
  Experimental keeps its own copies of the pictures, in `experimental/assets/images/`.
- An article out of the grid sets `grid: false`: the fan zones article (in every prototype since 2 Dec 2026), opened from At a
  glance's Fan zones and fan villages card. Its `['fz', city]` blocks are drawn by `__G__Articles.fanCards(city)` from the
  fan-spots component (the token `SPOTG` names its global).

## Share and export options

- From Phase 2's Save & share (3 Dec 2026, asked for). The options in one list (the group headings Share, Keep a copy and
  Open in your apps were dropped on 14 Dec 2026, after round 2 of testing): Share, Copy link, Email, Copy plan, Download table
  (on desktop only since 10 Dec 2026) and Copy for a spreadsheet. Email and Copy plan open under their row, one at
  a time; the same row closes it. Since 9 Dec 2026 (asked for) the calendar and map links are in Copy plan's full text, not in
  two options of their own: on screen each line that names a match or a thing has a quiet line of links under it (Calendar:
  Google, Outlook; Map: Google, Apple), found by the name the line uses, and anything no line names is listed after the text. The
  copied text has one Google Maps link per place and no calendar links, which run to some 300 characters each. A copy or download ticks its row and says so in a
  toast that stays with the sheet, sticky at its foot. Where copying is blocked, the text shows selected under the options.
- **Phone and desktop.** Share opens the phone's own share options, so it is for phones only: on the desktop layout (`html.pv-device`,
  1024px or wider) the stylesheet leaves it out (`__P__ss-li--phone`) and the group starts at Copy link. The viewer's phone
  frame on a desktop screen is a phone, so keeps it. Everything else is the same on both.
- **What each page keeps.** The sheet the options open in (Phase 1 drills down inside Your plan; Experimental stacks
  `#tp-ss` over the open plan) and what its plan holds, handed over as `src` (listed in `share-options.js`): Copy plan's formats
  (Phase 1: Plain text and For AI assistant; Phase 2: Detailed, For group chat and For AI assistant), the share text, the link,
  the table, the calendar and maps lists and the route. `create(src)` returns `el`, which the page puts in its sheet once,
  `reset()`, called each time the sheet opens, and `refresh()`, when the plan changes while the options show.
- Experimental keeps its `tp-ss` ids and classes (the prefix `tp-`, file `v1-share-options.js`), which its page and tests use,
  and its own toast at the sheet's foot (`src.toast`, 3 Dec 2026). The styles are Phase 2's values as it was, so nothing changed
  in Experimental (checked pixel for pixel against main on 3 Dec 2026).

## Plan day

- Asked for on 10 Dec 2026, before a clean-up of how a day reads, so every way a day can look is on the components page with a
  switch each. From Phase 2's code as it was: its List view row and its day sheet were checked in 20 states (HTML, every computed
  style and every box) before and after, and nothing changed.
- **Data in, markup out.** Phase 2 works out what is on a day (`dayData` in `v1-plan.js`, the blocks in `v1-third-half.js`,
  `tp.dayBlockData`) and hands it over; `row(day)`, `body(day)`, `offer(o)`, `blocks(bs)` and `stay(s)` draw it. The fields are
  listed at the top of `plan-day.js`. Every button keeps Phase 2's own data attributes, so the page still handles the clicks.
  Parts a day borrows from elsewhere stay the page's: Add's look (`tp-add`), the chips, the Your matches cards in a clash, the
  idea rows under Show more ideas (handed over as `rows`) and the stepper.
- **Styles.** Moved from `v1-plan-sheet.css` and `v1-ideas-list.css`; Phase 2 loads its copy right after `v1-ideas-list.css`.
  What holds the days (the list, the day sheet's heading and ideas, the calendar) stays in the page's styles.
- **The test bed** draws it in Phase 2's page (`"bed": "experimental"` in `prototypes.json`): Phase 2's stylesheets in its
  page's order, the master's where the copy sits, Phase 2's pictures and icons. Its settings: `as` (row or `sheet`), `day`
  (`nsw`, `watch`, `away`, `ko`, `kogo`, `mixed`, `clash`, `away-marked`), `plan` (`half`, `full`, `two`, `place`, `night`),
  and switches `arrive`, `last`, `stay`, `fan`, `ideas`, `pick`, `iclash`, `sel`, `long`. On the components page a
  setting with several values is a list (`opts` on a toggle).
- **The clean-up (11 Dec 2026, Mopo asked for it after a mock).** Both forms read the same way: the date on the left (weekday
  over its number), no eyebrow, each part a quiet label over what is in it. `body()` puts each match the day is going to or
  watching into the part it kicks off in (`part` on the match: the part it already takes, or a part of its own), with where
  to watch it under it in a soft panel; a screening already added is not listed again. Matches they are not going to follow
  the parts. Move and Remove are quiet text links. Show more ideas is a quieter pill under Nothing planned yet, and its ideas
  open 24px below it with Add under each idea's words. Stay longer (`stay.open`) is a link beside Heading home that opens the
  stepper. The bed's `stay` switch opens it.
- **Move opens a calendar (11 Dec 2026, asked for).** Move on something planned is a link to the page's `move:<id>` sheet, a
  calendar of the days it can go on, so the component no longer draws a row of day pills (`move` is `{ can }` on an item; an
  idea's Move always shows). The bed's `move` switch went with the pills.
- Token: `ICONS`, the page's own icons (`window.tpIcons`).

## Go beyond the match

- Each card leads with a picture of the place (2 Dec 2026), from the picture library (`img` in the component's REGIONS),
  edge to edge across the top of the card.
- Add on each card where the prototype's plan keeps places: the token `ADD`, the page's own Add button with `{id}` for the
  region's id (Phase 1: `data-v2-add="region:<id>"`, which `v2/v2-saved.js` keeps as `v2region:<id>`); empty in
  Experimental. The regions are `window.__G__Regions`, for the plan to name what was added.

## Maps links

- Asked for on 3 Dec 2026, after a test where Open the whole route in Google Maps sent an idea's travel line ("15 to 30 min away
  from Surry Hills, NSW") as a stop and a suburb, Surry Hills, landed on a hotel. DNSW can't show a preference for a business.
- Every stop is sent as its coordinates (`lat,lng`), from its own data: `cnGeo.venues`, `cnGeo.ideas`, `cnGeo.products`, the
  fan spots' and the map places' `ll`, `cnGeo.watch`. A suburb, area or region is a fixed centre point (`cnGeo.places`, or the
  component's own `CENTRES` for Drop goal's places and watch party sites and the trips' regions), never a search. A place with
  no coordinates is left out of the links (Barrington Tops and Road trips in NSW today) rather than searched for by name.
- The official formats: Google `maps/search/?api=1&query=`, `maps/dir/?api=1&origin=&destination=&waypoints=` (up to nine
  waypoints; Google's phone apps show the first three) and Apple `maps.apple.com/?ll=&q=` (q the pin's label).
- Used by Share and export options (each page hands in ready-made links, `google` and `apple`), the idea sheet's Get directions
  (`o.ll`, `o.fromLL`) and the map layers' idea sheet. A page without a copy keeps
  the old text links: the idea sheet and the layers fall back to them where `window.__G__Maps` is missing.

