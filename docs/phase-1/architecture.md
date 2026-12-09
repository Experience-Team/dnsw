# Phase 1: how it is built today

A map of the Phase 1 prototype as it stands on 9 Dec 2026: its page, components, data, saved state, links and the
messages between parts. It is step 3 of the [Phase 1 handoff plan](https://claude.ai/artifact/7fmPFjuSsD8K7DRU2oLt1h),
and the first thing a developer should read.

Phase 1 is a **reference implementation**: developers rebuild it in their own stack (agreed 9 Dec 2026). Read it for
behaviour, states and data shapes, not as code to lift. Later handoff steps change what this map describes; each one
updates it.

- **Page:** `public/wireframes/prototype-pick-your-team-v2-frame.html`
- **Its own files:** `public/wireframes/v2/` (the folder is still named for Version 2, which became Phase 1)
- **Shared pictures and fonts:** `public/wireframes/assets/` (add-only)
- **Components shared with Phase 2:** masters in `public/wireframes/masters/`, copied into `v2/` by
  `npm run component:copy` (see `masters/README.md`). Never edit a copy.
- **Open it:** the viewer `prototype-pick-your-team.html?phase=1`, or the page on its own with `?phone` for the real
  layout at any window size.

## 1. Technology

Plain HTML, CSS and JavaScript (ES5 style in most files, ES2015 in Drop goal). No framework, no build step, no
modules: 31 scripts and 16 stylesheets load in a fixed order, and parts find each other through globals on `window`
and one custom event. Drop goal runs in an `iframe` of its own page (`v2/drop-goal/index.html`) and calls into the
page through `parent`.

## 2. Boot sequence

Order matters: each step relies on the ones above it.

| # | Where | What it does |
| --- | --- | --- |
| 1 | Inline, `<head>` | Marks the page `pv-framed` when it sits in the viewer. Prototype-only. |
| 2 | Inline, `<head>` | Sets `window.v2Fans = false`, the one switch for fan zones and pubs, loads their records (`v2-fanspots.js`) and turns the switch off again if there are none (section 11). |
| 3 | Inline, `<head>` | Patches `Storage.prototype` so every key the page reads or writes is filed under `v2:`, keeping Phase 1's saves apart from other prototypes on the same domain (prototype-only: production would use its own key names). When the browser won't store anything (blocked, private mode, full), writes go to memory and reads come back from there, so the visit works and simply isn't kept; `window.v2Storage.persistent` says which. Production keeps this fallback in its storage adapter. |
| 3a | `<script src>`, `<head>` | `v2-back.js`: the browser's Back closes what is open over the page, as Escape does (section 6). In the head so its Back handler runs before the article reader's and Drop goal's. |
| 4 | Inline, `<head>` | Restores a shared plan: a `?plan=` code is decoded into the saved state, then removed from the address. Only the shape is checked here; the contents are checked on load like any saved plan (section 5). |
| 5 | Inline, `<head>` | Sets the phone view class (`?phone`, or a small touch screen), `data-flow="v2"` and `data-theme="hifi"`. |
| 6 | `<link>` x 17 | Styles. `shared.css` (457 KB, shared history with Options A to C) first, then `hifi.css` (fonts and a few component rules) and `tokens.css` (every design token, by role: see `tokens.md`), then the components, `no-focus-ring.css` last. |
| 7 | `<script>` x 31, end of `<body>` | Data files, then the team engine (`v2-teams.js`, which defines `window.v2Picker`), then components, then `v2-section-links.js` and `pv-device.js`. |

## 3. Page sections, top to bottom

Everything sits inside the phone, `#tp-phone`. On desktop the same markup is laid out on a 12-column grid (`v2.css`,
`@media (min-width: 1024px)`).

| Section | Element | Drawn by | Master | Data |
| --- | --- | --- | --- | --- |
| Header | `#v2-top` | `v2-header.js` | header | none |
| Hero and welcome (`h1`) | `.tp-home-hero`, `#tp-home-welcome` | page markup | none | `concepts-words.js` |
| Some Post-Match Highlights (articles) | `#tp-home-reads` | `v2-articles.js`, `v2-home.js` | articles | `concepts-articles.js` |
| Pick a team | `#v2-p1-team` | `v2-phase1.js` | none | `concepts-fixtures.js`, `v2-teams.js` |
| Where the matches are (map and match list) | `#v2-wm` | `v2-where-the-matches.js`, `-layers.js`, `v2-nsw-basemap.js`, `v2-idea-sheet.js` | where-the-matches, nsw-basemap, idea-sheet | `concepts-fixtures.js`, `concepts-geo.js`, `concepts-destinations.js` |
| Play Drop goal | `#tp-home-kick` | `v2-play-section.js`, `v2-view.js` | play-section, drop-goal | `drop-goal/places.js`, `kit.js` |
| Go beyond the match | `#v2-p1-beyond` | `v2-go-beyond.js` | go-beyond | `concepts-destinations.js` |
| FAQs | `#tp-home-faq` | `v2-faqs.js` | faqs | in the script |
| At a glance | `#tp-home-glance` | page markup, `v2-home.js` | none | in the markup |
| Sydney on social (hidden until drawn) | `#v2-soc` | `v2-social.js` | social | `concepts-social.js` |
| Take your plan with you | `#tp-home-share` | `v2-phase1.js`, `v2-share-options.js`, `v2-maps-links.js` | share-options, maps-links | saved state |
| Get updates (newsletter) | `#tp-home-news` | page markup | none | none |
| Footer | `.tp-home-foot` | page markup | none | none |
| Section links (pinned row) | `#v2-sl` | `v2-section-links.js` | section-links | `data-v2-sl` on each section |
| Your plan (button and sheet) | built on load | `v2-saved.js` | none | saved state |
| Drop goal layer | `#v2-game` (`iframe`), `#v2-ob` (team screen) | `v2-view.js`, `v2-onboard.js` | drop-goal | as above |

## 4. Components and their public interfaces

Each script is an IIFE that publishes at most one object on `window`. These are the interfaces other parts call.

| Global | File | What others use it for |
| --- | --- | --- |
| `v2Picker` | `v2-teams.js` | The saved state (`state`), `save()`, `pickTeam(name)` (a toggle), `say()` for screen readers, `toast()`, `goTo()`, `teams`, `flag()`, `esc()`, `reduce` (reduced-motion query). |
| `v2Saved` | `v2-saved.js` | Your plan: `open()`, `close()`, `count()`, `added`, `layer`. Also used by the game through `parent`. |
| `v2Play` | `v2-view.js` | Opens and closes Drop goal; called back by the game (`save`, `card`, `back`, `cross`, `close`, `practiceDone`). |
| `v2Onboard` | `v2-onboard.js` | Drop goal's team screen. |
| `v2P1` | `v2-phase1.js` | The pick, the team card and Take your plan with you. |
| `v2Matches`, `v2MatchesSheet`, `v2MatchesAddons`, `v2MapAdd`, `v2BaseMap`, `v2IdeaSheet` | map files | The map, its pins, sheets and the Add buttons on them. |
| `v2Articles`, `v2Article` | `v2-articles.js`, `v2-home.js` | The article grid and the article reader. |
| `v2Share`, `v2Maps` | share and maps files | Share and export options, and the map links under the lines of Copy plan's full text. |
| `v2Social`, `v2SectionLinks`, `v2Regions` | as named | Social viewer, pinned section links, Go beyond regions. |
| `DG2Places`, `DG2Parties`, `DG2Kit`, `DG2Kicker`, `DG2Result` | `drop-goal/` | Game data and result card (inside the iframe; places, parties and kit are also loaded by the page). |
| `v2Notes`, `pvShell`, `v2DemoSync`, `__dg*` | various | Prototype-only: annotations, the viewer, the how-to-play demo, test hooks. |

Data globals: `cnFixtures`, `cnVenue`, `cnVenueName`, `cnVenueCity`, `cnVenues`, `cnMatchTravel`, `cnDestinations`,
`cnTrips`, `cnFreeIdeas`, `cnHostHighlights`, `cnMapPoi`, `cnGeo`, `cnThirdHalf`, `cnWatchSpots`, `cnWatchVenues`,
`cnSocial`, `TP_ARTICLES`, `TP_WORDS`, `v2FanSpots`, `v2FanKinds`, `v2FanByName`.

## 5. Saved state

### `v2:tp-pick-v1` (the plan)

```json
{
  "v": 1,
  "picked": ["Fiji"],
  "added": [
    { "id": "v2idea:blue-mountains", "title": "Blue Mountains day trip", "day": "", "unplaced": true, "kind": "v2idea", "ref": "blue-mountains" }
  ]
}
```

- `picked` is a list for historical reasons, but Phase 1 follows one team: picking on the page unpicks the others first
  (`v2-phase1.js`), and Your plan reads only the first. "Every NSW match", saved by older versions, is dropped on load.
- The team's matches are **not stored**. They are worked out from `picked` every time, so switching team swaps them and
  Follow no team removes them. They have no Remove, and Clear all leaves them.
- `added` holds everything added, one entry per item. `day` and `unplaced` are kept from an older plan with days and are
  unused in Phase 1.

| `kind` | Added from | Points at |
| --- | --- | --- |
| `kick` | Drop goal's result card | `kick.place`: a place or watch party id in `drop-goal/places.js` or `watch-parties.js` |
| `v2art` | An article's Add | `art`: article slug |
| `v2place` | An article's Places in this article | `art` and `ref`: the article and the place in it |
| `v2idea` | A map pin or idea sheet | `ref`: a `cnDestinations` id |
| `v2region` | Go beyond the match | `ref`: a region id |
| `v2spot` | The map's Fan zones and pubs layer (off in Phase 1) | `ref`: a `v2FanSpots` id |

`v` is the format's version (added 9 Dec 2026, handoff step 5). Everything comes in through `readPlan()` in
`v2-teams.js`, whether saved in this browser or opened from a `?plan=` link, so both are checked the same way:

- **Versions.** A record with no `v` was saved before versions and has the same shape, so it reads as version 1 and
  gains `v` on the next save. A record from a newer version than the code knows is not read and not written over by
  loading the page; the page starts empty. A future version 2 adds a step to `readPlan()` that upgrades a version 1
  record.
- **Checks.** Teams not in the team list, repeats and non-strings are dropped. Entries need a string `id` and `day` of at
  most 200 characters, a string `kind` if any, and no repeated `id`; at most 200 entries are kept.
- **Targets.** What an entry points at is looked up in the data when it is shown, and stored names are never shown, so
  an entry whose place or article has gone is skipped (`rowOf()` in `v2-saved.js`) and a link can't put its own text
  on the page.
- **Game saves.** Drop goal (in its `iframe`) reads and writes the same record, keeping any fields it doesn't know,
  `v` included; the page merges its kicks on the `storage` event. When the browser stores nothing, the game can't pass its saves
  to the page this way (each frame keeps its own memory); production, without the `iframe`, doesn't have this gap.

### Other keys

| Key | Written by | Holds |
| --- | --- | --- |
| `v2:dg-last` | Drop goal | The last result, shown in Take your plan with you. |
| `v2:dg-rotation` | Drop goal | Which places have been shown, so none repeats until all have. |
| `v2:v2ob-seen` | `v2-view.js` | The practice kick has been done. |
| `v2:v2-soc-v1` | `v2-social.js` | Which social posts have been seen (rings). |

`?reset` clears the plan on load. The viewer's Reset clears every `v2:` key.

## 6. Events and messages

| Message | From | To | Meaning |
| --- | --- | --- | --- |
| `tp:state` on `#tp-phone` | `v2Picker` (a pick), `v2Saved` (an add or remove) | `v2-phase1.js`, `v2-saved.js`, `v2-where-the-matches.js`, `v2-view.js` | The saved state changed: redraw. |
| `tp:view` on `#tp-phone` | the viewer and device switch | `v2-where-the-matches.js` | The layout changed size: refit the map. |
| `storage` on `window` | another tab, or the game | `v2-phase1.js` | `dg-last` or the plan changed elsewhere. |
| `parent.v2Play.*`, `parent.v2Saved` | the game (`iframe`) | the page | Save a place, show or hide Back and the cross, close the game. |
| `popstate` | the browser | `v2-back.js` first, then `v2-home.js`, `v2-view.js` | Back does what Escape does in whatever is open over the page, else closes an open article or the game. |

**Back (9 Dec 2026, handoff step 5).** While a sheet or layer is open over the page (any showing `role="dialog"`, or the
map full screen), `v2-back.js` keeps one history entry of its own, with the same address. Back takes it and sends Escape
to the sheet on top, so Back steps back one level exactly as Escape does (a drill-down, then the sheet; a pin's sheet,
then the full screen map). If something is still open the entry goes back on. When the last sheet closes another way
(cross, Save, a tap outside), the entry is taken off again, so the next Back goes where it would have before. These pops
are stopped before the article reader and Drop goal see them; Drop goal's own layer keeps its own entry
(`v2-view.js`). Production: the router or dialog component owns this, keeping the rule "Back does what Escape does".

## 7. Links and addresses

| Parameter | Read by | Effect |
| --- | --- | --- |
| `?plan=<code>` | inline head script | URL-safe base64 of `{ "p": <the plan> }`. Replaces this browser's plan, then is removed from the address. A code that can't be read, is over 20,000 characters or isn't an object is ignored (and still removed); what is in it is checked like a saved plan (section 5). Made by `planLink()` in `v2-saved.js`. |
| `?team=<name>` | `v2-phase1.js`; the game | Opens with that team picked (matched to the team list, any case; anything else is ignored). Inside the game it dresses the kicker. |
| `?a=<slug>` | `v2-home.js` | Opens that article. Opening an article pushes it onto history. |
| `?view=kick` | `v2-view.js` | Opens Drop goal, then is removed from the address. |
| `?reset` | `v2-teams.js` | Starts as a first visit. |
| `?demo` | the game | The how-to-play demo: plays itself and saves nothing. |
| `?phone`, `?flow=` | head script, `pv-device.js` | Prototype-only: phone layout and viewer routing. |
| `?tp-now=<date>` | `v2-phase1.js` | Test-only clock for the countdown. |

Outbound links: tickets go to `https://rwc2027.rugbyworldcup.com/`; calendar links build Google and Outlook
compose URLs (matches last two hours, held in Sydney time); maps links use coordinates, never a name search.

## 8. The main flows

```mermaid
stateDiagram-v2
    [*] --> NoTeam: first visit
    [*] --> Team: saved pick, ?team= or ?plan=
    NoTeam --> Team: pick a team card
    Team --> Team: pick another team (swaps the matches in Your plan)
    Team --> NoTeam: Follow no team (toast, page holds still)

    state "Your plan" as Plan {
        Empty --> HasItems: Add (article, place, idea, region) or a team pick
        HasItems --> HasItems: Add / Remove (Undo)
        HasItems --> Empty: Clear all (confirm step; team matches stay)
    }
    Team --> Plan: team matches appear
    NoTeam --> Plan

    Plan --> Share: Save & share (drills down in the sheet)
    Share --> Link: Copy link (?plan=)
    Share --> Calendar: Google / Outlook per match
    Share --> Maps: per app, by coordinates

    NoTeam --> DropGoal: Play
    Team --> DropGoal: Play
    DropGoal --> TeamScreen: no team picked
    TeamScreen --> Pitch: pick the kicker
    DropGoal --> Pitch: team picked
    Pitch --> Result: goal or three misses
    Result --> Plan: Add a place (kind kick)
```

## 9. Prototype-only parts

These exist for approvals and filming, and are separated from the product in handoff step 2:

- The viewer: `pv-*` markup, the "RWC prototypes" `h1`, the notes panel and QR code (`#cn-notes`, `#pv-qr`),
  `pv-device.js`, `v2-device.css`.
- Annotations: `v2Notes`, and placeholder links `.tp-out` (`href="#"`) that say where they will go.
- The storage key patch (boot step 3).
- `no-focus-ring.css`, which hides every focus state while videos are recorded. It must not ship (WCAG 2.4.7).
- Test and demo hooks: `?tp-now=`, `?demo`, `window.__dg*`.

## 10. Data status

The data contract, `docs/product-data-contract.md`, is the source of truth. Everything Phase 1 shows is fixtures.

| Data | File | Contract | Status |
| --- | --- | --- | --- |
| Match fixtures | `concepts-fixtures.js` | Section 17 | `gap`, authored |
| Drop goal places | `drop-goal/places.js` | Section 18 and 19 | `gap`, fixtures |
| Destinations and ideas | `concepts-destinations.js`, `concepts-geo.js` | Section 19 | `gap`, fixtures; geography partly made up (15 Nov 2026) |
| Watch parties | `drop-goal/watch-parties.js` | Section 20 | Invented sample; off in Phase 1 |
| Social posts | `concepts-social.js` | Section 21 | Sample |
| Fan zones and pubs | `v2-fanspots.js` | Section 22 | `gap`, sample; off in Phase 1, due soon after (handoff step 4 adds an adapter) |
| Articles and their places | `concepts-articles.js` | `content-model.md` | Blurbs are official copy and are never trimmed; bodies are dummy text; made-up businesses are flagged sample |
| FAQs | `v2-faqs.js` | `content-model.md` | Authored in the script |
| Newsletter sign-up | page markup | `content-model.md` (integration) | Faked: no submit |
| Share link format | `v2-saved.js` | `content-model.md` (integration) | See section 7 |
| Match-day transport | `concepts-fixtures.js` | Section 11 | Placeholder, marked |

## 11. Fan zones and pubs switch

One switch, `window.v2Fans`, set in the page's head (boot step 2). Off in Phase 1, which has no fan zone or pub data yet; due
soon after. Every part that needs the data reads the switch when it runs: the At a glance card, the map's Fan zones and pubs
layer, the interstate card's line and FAQ link, "(Fan Zones and Villages TBA)" in Your plan, saved fan spots and watch
parties, the fan festivals FAQ, the fan zones article, pub posts in Sydney on social, and Drop goal's watch parties (the game
reads it from the page through `parent`). The shared components get it through their `FANS` setting in
`masters/prototypes.json`, which for Phase 1 is a run-time check of the switch, not a fixed value.

To turn it on: supply records in the contract's §22 shape (today `v2/v2-fanspots.js`, a copy of `masters/fan-spots`) and set
the switch to `true`. No component needs copying again. With the switch on and no records, the head turns it off again,
which is the module's empty state. `tests/regression/v2-phase1.behaviour.spec.js` checks all three cases.
