# Version 2

> **Where it lives (25 Nov 2026).** Version 2 is a tab of the prototype viewer, `../prototype-pick-your-team.html?phase=1`.
> Its own page is `../prototype-pick-your-team-v2-frame.html`, which the viewer shows in a frame; `../prototype-pick-your-team-v2.html`
> redirects to the viewer. Inside the viewer the page hides its own tabs and title (`.pv-framed`).
> Since 4 Dec 2026 the viewer's tabs are Phase 1 (this) and Phase 2 (the folder `../experimental/`); the old Phase 2 is
> archived at `../archive/2026-12-04/phase-2/`. Everything below still applies to the frame page.

`../prototype-pick-your-team-v2.html` is a fresh Pick your team prototype, kept separate from Options A, B and C
(`../prototype-pick-your-team.html`). It uses the same styles, components and data, and none of their behaviour.

## Keeping versions from breaking each other

| Rule | Why |
| --- | --- |
| Version 2's own styles and scripts live in this folder (`v2/`), and their classes, ids and globals start `v2-` (`v2` for globals, e.g. `window.v2Notes`). | Nothing here can change Options A to C. |
| Phase 1 loads only files in this folder, plus the shared picture and font library `../assets/` (2 Dec 2026). Its own copies of what it used to share: `shared.css`, `hifi.css` (was `themes/hifi.css`), `no-focus-ring.css`, `pv-device.js`, `vendor/qrcode.js`, `flags/`, and the data `concepts-destinations.js`, `concepts-words.js`, `concepts-articles.js`, `concepts-geo.js`, `concepts-social.js` (with `concepts-fixtures.js`, already here). Change the copy here; never point the page at a file outside this folder. `tests/regression/components.behaviour.spec.js` fails if it loads one. | A change to a shared file would change every version at once. |
| `../assets/` is shared and add-only: add new files under new names, never change or remove one, as other pages use them. | Copying 21MB of pictures into each prototype is what left Phase 2 (then called Experimental) with missing photos. |
| The data files are read only. If Phase 1 needs a field they don't have, check `docs/product-data-contract.md` first and ask (CLAUDE.md). | The data contract is the source of truth. |
| A behaviour script from Options A to C (`concepts-teams.js`, `concepts-third-half.js`, `concepts-map.js`, `concepts-plan.js`, `concepts-home.js`, `concepts-flow-c.js`) is never loaded by Version 2. Copy it here as `v2-*.js` if needed. | Those scripts change with Options A to C. |
| Saved state is filed under `v2:` in this browser's storage (the first script in the page's head does it), and Reset clears only `v2:` keys. | Testing one version never changes another's picks. |
| The phone keeps the id `tp-phone`, so components copied across keep their shared styles. Version 2 sets `data-flow="v2"` on `<html>` for anything that must differ. | Copied components look right without restyling. |
| Phase 1 links to no other version from its own page. Its Open Version 1 block went when the old Phase 2 was archived (4 Dec 2026); the viewer's tabs are the only way between Phase 1 and Phase 2. | Each phase is reviewed on its own. |

The regression suite checks both directions on every PR: `tests/regression/v2*.behaviour.spec.js` (by area since 2 Dec 2026: setup in `v2.behaviour`, then `v2-home`, `v2-team-screen`, `v2-game`, `v2-plan` and `v2-phase1`, with shared helpers in `v2-helpers.js`) and
`tests/regression/v2.visual.spec.js` cover Version 2, and the existing specs cover Options A to C. A change meant for
one version that moves the other's screenshots or fails its smoke tests is a regression.

## What's in this folder

| File | What it holds |
| --- | --- |
| `v2.css` | Version 2's own page styles. |
| `v2-view.js` | What shows on the phone (24 Nov 2026): Home is the page (the Sections menu that took the place of the three tabs was removed on 1 Dec 2026), the team hand (`#tp-picker`) lives on Drop goal's team screen, and Play now opens Drop goal over the whole screen (cross top right, Escape, the phone's back button; `?view=kick` opens it). It sends Home's picked teams to the game and merges the game's saves back into the page's saved state. |
| `v2-saved.js` | Your plan, the simple saved list (24 Nov 2026): the button (bottom right on phones, in the header on desktop), the sheet with Remove, Undo and Clear all, Save & share as a level inside the sheet, and Add on articles. It reads the game's `places.js`, `watch-parties.js` and `kit.js` for its rows. `window.v2Saved` (`open`, `close`, `count`, `layer`). Everything added is kept in `v2:tp-pick-v1` (`added`, kinds `kick`, `v2art`, `v2idea`, `v2spot`, `v2region`). The picked team's pool matches come first (2 Dec 2026), drawn from the pick each time rather than stored: a switch swaps them, Follow no team takes them out, they have no Remove and Clear all leaves them. A match outside NSW has the dashed Interstate tag by its name and its city in place of its venue (3 Dec 2026; the "(Fan Zones and Villages TBA)" after it is hidden while `window.v2Fans` is false). `window.v2Saved` also has `added` (what was added, without the matches). |
| `v2-onboard.js` | Drop goal's team screen (24 Nov 2026), over the game when no team is picked and from Change on the pitch: the hand of cards (`#tp-picker`, built by `v2-teams.js`), which is in this screen's markup since 2 Dec 2026, on the pitch. One tap picks the kicker, shows "Kicking for [team]" for half a second and opens the pitch. The rules screen that followed it is gone; the game has a practice kick instead (`drop-goal/game.js`, started by `v2-view.js` the first time and from the ?). Seen is kept as `v2:v2ob-seen`. |
| `v2-teams.js` | The team engine (2 Dec 2026), what is left of Version 2's copy of `concepts-teams.js` once the old planner was removed: the saved state (`v2:tp-pick-v1`: the team picked and what is in Your plan; `?reset` clears it), the hand of 24 team cards on Drop goal's team screen, `say()` for screen readers (`#tp-live`, a direct child of the phone), toasts and `goTo()`. `window.v2Picker` has `state`, `save`, `say`, `esc`, `teams`, `flag`, `reduce`, `pickTeam`, `toast`, `toastHide` and `goTo`; a pick fires `tp:state` on `#tp-phone`. |
| `v2-home.js` | Version 2's own copy of `concepts-home.js` (24 Nov 2026): the jumps, At a glance, the FAQs, the updates sign-up, articles, and the placeholder links that say where they will go (`.tp-out` with `href="#"`, shown only with annotations on). Ids and classes keep their `tp-` names so the shared styles apply. |
| `v2-section-links.js`, `v2-section-links.css` | Section links (3 Dec 2026): a copy of `../masters/section-links/` (change the master, then `npm run component:copy -- section-links phase1`). The row of links pinned to the top once the page is scrolled into, in step with the page. Each linked section has `data-v2-sl="Label"` in the page. `window.v2SectionLinks.inset()` is the room the page's own jumps (`goTo` in `v2-teams.js`, the pick's glide in `v2-phase1.js`) leave at the top. |
| `drop-goal/` | A copy of the shared game, `../masters/drop-goal/` (2 Dec 2026, from Phase 2's copy: change the master, never this folder). Drop goal's kick screen (24 Nov 2026, `docs/drop-goal-brief.md`, Kick screen), shown in the phone in a frame. `kit.js` and `kicker.js` are copies of Options A to C's `drop-goal/js/teams.js` and `rig.js`, trimmed; `game.js` ports concept lab card 10's two-tap timing unchanged. `places.js` holds the places (§19 destinations, fixtures only) and `watch-parties.js` the watch parties (§20, invented sample data) for teams with no NSW match; `result.js` picks the place, and draws the result card and See the places. Save writes Version 2's own copy of the planner's saved state (`v2:tp-pick-v1`). `?demo` is Home's how-to-play snippet: the game plays itself once when the page asks, takes no input, and says and saves nothing. The practice kick (`window.__dgPractice`) is one untimed kick that does not count. With a mouse the game says Click where it says Tap. `?team=<names>` dresses the kicker; the page sets it from the teams picked on Home (`v2-view.js`). |

Since the table above was written (all 24 Nov 2026, see `docs/handovers/handover-version-2.md`):

- `v2-view.js` also opens the places on their own (`v2Play.places`, Home's Or see all the places), puts a result card
  away when the layer closes, hides Back while a phone result card is up (`v2Play.back`), and takes `view=kick` off the
  address after opening the game.
- The game layer has **Back** at the top left, not a close cross; How to play stays top right.
- In the page, the game adds `html.in-page`: it makes room for Back, and Or see the places shows only after three misses.
- `drop-goal/` buttons say Add and Added. A place with no picture shows a team-colour poster. The practice kick has its own
  frame (banner, dashed border, Step 1 of 2 and Step 2 of 2, a finger on the ball, lights off then on; 3 Dec 2026), ends on Got it and hands over with a Now for real card; ? opens How to play (`v2-view.js` calls `__dgHow`). The
  caption above the bar types itself, except a line the next tap is timed against.

## Iterations

The Iterations tab is a placeholder until the first iteration is saved. To save one:

1. Copy the page to `v2/iteration-<n>.html` and the files it uses from this folder to `v2/iteration-<n>/`, and point the
   copy's links at them (shared files stay shared, with `../` paths).
2. Give the copy its own storage prefix (`v2-i<n>:` in place of `v2:`), and set its `data-flow` to `v2-i<n>`.
3. Replace the Iterations placeholder with a tab per saved iteration, in every Version 2 page's tab row.
4. Add the iteration to `tests/regression/v2.visual.spec.js` and the `v2*.behaviour.spec.js` file for its area, and approve its baselines.

A saved iteration is frozen: later work goes into Version 2, never into a saved iteration.

## Sydney on social (25 Nov 2026)

`v2-social.js` and `v2-social.css` are Phase 1's copy of the shared Sydney on social module (`../masters/social/`, 2 Dec 2026; its Visit links open the real accounts since then) (Home, above the FAQs, and its
full-screen viewer): classes, ids and globals start `v2-soc` / `v2Social`, and seen rings are kept in `v2:v2-soc-v1`.
Its sample data is this folder's copy of `concepts-social.js`, from the same master.
Fields are in `docs/product-data-contract.md` section 21.

## The desktop Home (26 Nov 2026)

The real desktop page is the frame page opened on its own with `?phone&theme=hifi`
(`prototype-pick-your-team-v2-frame.html?phone&theme=hifi`, the viewer's "Open in desktop" link). The viewer's default
view is only a 390px phone beside a notes panel. All of this is in `v2.css`, inside `@media (min-width: 1024px)`, and
overrides rules in `shared.css`; Options A to C and Version 1 do not move.

- **12 columns.** `#tp-home` is a 12-column grid with 24px gutters across the page's one content width (1,265px at most).
  The hero picture is the only edge-to-edge element. Drop Goal's words are columns 1 to 4 and its picture 5 to 12 (16:10),
  the map and match list 6 and 6, At a glance 7 and 5, the FAQ 1 to 7 with the newsletter and sharing in 9 to 12, the
  article columns three of 4 (the masonry stays, on 24px gaps both ways), and the footer's two sign-ups 6 and 6.
- **Rhythm.** 48px between sections, 96px after the hero (Experience principles 4).
- **Hero.** The picture is `village.jpg` (a stand-in, 1,024px wide: a fan-zone crowd) until a wide, sharp rugby picture is
  supplied; it sits straight under the header's rule; the event line is 20px. The hero's hidden heading is the page's
  `h1`, the Home sections are `h2` and the At a glance cards and the footer's headings `h3`.
- **Tests:** `tests/regression/catchup-26-nov.behaviour.spec.js`.

## Phase 1: one page that rewrites itself around the team (29 Nov 2026)

Version 2's Home is the Phase 1 single page: one scrolling page, no separate screens and no steps. Picking a team on the page
rewrites the map and match list, Drop goal and Take your plan with you where they stand, keeps the team grid with the team
marked and their card under it, and then glides down to their card (1 Dec 2026; to the card, not the map, since 3 Dec). A pick from a shared link or a saved one lands at
the top, already personalised.

Order: hero (slogan, dates), Some Post-Match Highlights, Pick a team, the map and match list, Drop goal,
Go beyond the match (a row of cards that scrolls sideways), FAQs, At a glance, Sydney on social, then Take your plan with you
and updates (the one newsletter sign-up; the footer has none since 30 Nov), just above the footer (moved there 2 Dec 2026).

Retired parts are removed, not hidden (CLAUDE.md); what went and when is in `../../docs/history/phase-1.md`. A one-line safety net at the end of `v2.css` keeps any Home section with `hidden` out of sight on desktop.
`tests/regression/v2-phase1.behaviour.spec.js` checks the sections that actually render, in order, at 390 and 1440 wide.

What it has:
- **The pick:** the team's card in the colourway (flag, a countdown to their next NSW match, their matches by date with In NSW
  or Interstate tags); For [team] tags on the headings of sections that change; the team's flag on its rows in the match list.
- **The map:** switches for Ideas (on from the start) and Fan zones and pubs (sample, `v2-fanspots.js`); a pin opens a details
  sheet in Phase 2's layout with Add under the picture; Add puts the idea or fan spot in Your plan (kinds `v2idea`, `v2spot`). A stadium pin opens
  the stadium's sheet: its picture, host city and its matches with Tickets, the team picked's marked (3 Dec 2026).
- **Your plan:** a pick puts the team's matches in it (see `v2-saved.js` below); the button bumps on a new pick and its badge
  counts the matches and what was added.
- **Take your plan with you:** the card, Share and export options (Phase 2's options; Share is left out on the desktop layout),
  Copy link (`?plan=`, restored in the page's head), calendar and maps links for each app. Your plan opens at 88% height.
- **Desktop:** Your plan floats at the bottom right; the FAQs, Take your plan with you and updates are full-width bands.
  `prototype-pick-your-team-desktop.html` shows Phase 1 at 1440 x 900, scaled to fit, so the desktop layout shows whatever the
  window size or zoom.
- **Cards:** the team grid's cards are one height; Drop goal's team screen measures its hand again once it can (its desktop
  rows had folded onto each other).

| File | What it holds |
| --- | --- |
| `v2-phase1.js` | Draws and runs Pick a team (all 24 teams in two groups, Playing in NSW and Playing elsewhere, one tap, no confirm; the grid stays once picked, with the team's card under it; a team with no NSW match), and the Share card. The map and match list, the regions (Go beyond the match) and the FAQs are shared components (below). The team is the picker's own (`v2Picker.state.picked`, one team here), so Drop goal and Your plan read the same pick. `window.v2P1` (`team`, `setTeam`, `shareUrl`, `shareText`). |
| `v2-phase1.css` | Its styles (`v2-p1-`). |
| `v2-fanspots.js` | Sample fan zones, fan villages and pubs for the map's Fan zones and pubs layer, a copy of `../masters/fan-spots/`. Every detail is sample. |
| `../prototype-pick-your-team-desktop.html` | Phase 1 at 1440 x 900, scaled to fit the window, so the desktop layout shows whatever the window size or zoom. |
| `v2-nsw-basemap.js` | Phase 1's copy of `../masters/nsw-basemap/` (1 Dec 2026): the drawn NSW base map (the coast, harbour, lakes and place names as outlines, in a 2000 x 1000 space with its own `bounds`). Where the matches are draws it as an SVG, glides to fit the pins on show, and shows only the names the zoom allows. |
| `pv-device.js`, `v2-device.css` | The viewer's phone: phone view, View on your phone and its QR code, the pictures painted into `[data-img]`, and the phone drawn round the screen. A copy of `../masters/phone-frame/` since 12 Dec 2026: change the master, then `npm run component:copy -- phone-frame phase1`. |
| `concepts-destinations.js` | The free-day destinations (`window.cnDestinations`). A copy of `../masters/destinations/` since 12 Dec 2026: change the master, then `npm run component:copy -- destinations phase1`. |

- No team: every section works and shows everything (all 17 NSW matches, every region).
- A saved pick, and a shared link with `?team=France`, land personalised. Copy link in Share and export options carries the whole plan (`?plan=`).
- Reduced motion: the same changes without animation.
- Drop goal's result card (`drop-goal/result.js`) links to the place on sydney.com or visitnsw.com in a new tab (`url` on each place in
  `places.js`; a watch party has none) and writes the last place to `v2:dg-last` for the Share card.
- Data: the NSW matches are `cnFixtures`, read only. Kick-offs and venues are sample until checked against the official
  schedule (Part 2). The regions' one-liners and the Moore Park link are sample.

## Shared components: copies of the masters (1 Dec 2026)

Each component is a copy of a master in `../masters/` (see `../masters/README.md`), made with `npm run component:copy`. Don't edit a copy: change the master and copy it into every prototype that has it. `npm run component:check` and `tests/regression/components.behaviour.spec.js` report any copy that differs; `tests/regression/where-the-matches.behaviour.spec.js` runs the same tests on every prototype that has the component. Why each setting differs is in `../masters/prototypes.json` (`why`).

| Component | Copy in this prototype | Copied from | Copied | Differs by |
| --- | --- | --- | --- | --- |
| Where the matches are (the map and match list) | `v2-where-the-matches.js`, `.css`, drawn into `#v2-wm` | `../masters/where-the-matches/`, made from this prototype's own section | 1 Dec 2026 | settings only (prefix `v2-`, heading `h2`); the split filters with Later rounds beside the count, and pinch to zoom, 3 Dec 2026; one team only (`WMMULTI` false) |
| Its layers add-on (Ideas, Fan zones and pubs, a pin's sheet) | `v2-where-the-matches-layers.js`, `.css` | `../masters/where-the-matches/` | 1 Dec 2026 | Phase 1 only (agreed 1 Dec 2026) |
| The drawn NSW base map | `v2-nsw-basemap.js` (`window.v2BaseMap`) | `../masters/nsw-basemap/` | 1 Dec 2026 | none |
| Fan spots (sample fan zones, villages and pubs) | `v2-fanspots.js` | `../masters/fan-spots/` | 2 Dec 2026 | none |
| The match fixtures and the data around them | `concepts-fixtures.js` (name kept) | `../masters/fixtures/` (from Phase 2's copy) | 2 Dec 2026 | none |
| Sydney on social | `v2-social.js` and `.css`, and its data `concepts-social.js` | `../masters/social/` (from Phase 2's copy) | 2 Dec 2026 | classes `v2-soc`, global `v2Social` |
| Drop goal (the game, in its own frame) | `drop-goal/` (the whole folder) | `../masters/drop-goal/` (from Phase 2's copy) | 2 Dec 2026 | tokens: the page's game and plan objects, storage prefix `v2:`, tab title, and the temporary sheet that hides focus states (every one since 4 Dec 2026) |
| Go beyond the match | `v2-go-beyond.js`, `.css` | `../masters/go-beyond/` (from Phase 1's copy) | 2 Dec 2026 | ids `v2-p1-`, card titles `h3` |
| Idea sheet (an idea's details, from a map pin) | `v2-idea-sheet.js`, `.css` | `../masters/idea-sheet/` (from Phase 2's sheet) | 2 Dec 2026 | no kind or fit line (`KIND`, `FIT` false); Add is Phase 1's own |
| Some Post-Match Highlights (the article grid) and the fan zones article | `concepts-articles.js` (name kept), `v2-articles.js`, `.css` | `../masters/articles/` | 2 Dec 2026 | global `v2Articles`; fan spots `v2FanSpots` (`SPOTG`); Add on each tile is this page's |
| The FAQs | `v2-faqs.js` | `../masters/faqs/` | 2 Dec 2026 | none |

Ids and classes start `v2-wm-` (until 1 Dec 2026 they were `v2-p1-` and `v2-m`: `#v2-p1-matches` is now `#v2-wm`). The page keeps two things of its own around the component: the pick moment glides to the team card above it (`#v2-p1-card`, since 3 Dec 2026), and the "For [team]" tag goes on `#v2-wm-title` (`v2-phase1.js`).
