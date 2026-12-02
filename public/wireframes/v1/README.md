# Version 1

Version 1 (was Option C until 25 Nov) is `../prototype-pick-your-team-v1-frame.html`, shown in the viewer as the first tab
(`../prototype-pick-your-team.html?phase=2`). Since 2 Dec 2026 it loads only files in this folder, plus the shared picture and font library `../assets/`, which is add-only
(new files under new names; never change or remove one). The last shared files became copies here then: `pv-device.js`,
`vendor/qrcode.js`, `flags/`, `concepts-destinations.js`, `concepts-words.js` and `concepts-articles.js`. Change the copy here;
never point the page at a file outside this folder (`tests/regression/components.behaviour.spec.js` fails if it loads one).

Since 29 Nov 2026 Version 1 is the sandbox's work, in its own files (the earlier one is archived at `../archive/2026-11-29/v1/`);
how it got here is in `../../docs/history/phase-2.md`.

| File | What it does |
| --- | --- |
| `v1-device.css` | Version 1's own page styles. |
| `v1-social.css`, `v1-social.js` | Sydney on social, Version 1's copy (Home, above the FAQs, and its viewer). |
| `v1-flow-motion.js`, `.css` | Moving through the questions (26 Nov 2026). Next, Skip and Show every NSW match **push**: a still of the step on show (the ghost, copied just before the flow redraws, with each part keeping the display it has) slides out the way the person is going while the real next step slides in, over the same distance and time (480ms, an even ease), inside the stage `#tp-pick`, which is the frame (clipped at its sides). Back is the mirror. Finishing the flow does not push. The cards **deal in** each time the hand arrives at step 1 (the Plan tab opened): they leave a pile at the foot of the hand and fan out (640ms, 17ms apart). It replaces the flow's own 32px slide and the shared one-off fade-in of the cards while it runs. Reduced motion: nothing moves. |
| `v1-flow-foot.js`, `.css` | Back in the pinned bar (26 Nov 2026). The flow draws Back at the top of each question; this copies it into the bar as the first button (a 36px square beside Skip and Next) after every redraw, and hides the one at the top. The copy keeps `data-fc-go="-1"`, so the flow's own handler and the push treat it as the original. |

Tests: `tests/regression/catchup-26-nov.behaviour.spec.js` (the push, Back in the bar, the deal and reduced motion) and the
existing `behaviour.spec.js`, which exercise the flow.

## Phase 2's Home (27 to 30 Nov 2026)

Version 1 is Phase 2 in the viewer (`?phase=2`). Its Home follows the Phase 1 brief, with this version's planner kept
underneath (hidden by default): Pick a team (one followed team, planner teams kept), the map and match list with filters
and a Tickets link per match, Drop goal, Make more of match day, Go beyond the match, six FAQs, and the Share card.
`v1-phase.js` and `v1-phase.css` hold it (classes `v1-p-*`, global `window.v1P`), except the map and match list, which
are the where-the-matches component (below).
The match fixtures are sample data until checked against the official schedule. `experimental/` is a copy of this
version made on 30 Nov 2026; edit that copy, never this one, for the experimental prototype.

## Notes

Retired parts are removed, not hidden (CLAUDE.md); what went and when is in `../../docs/history/phase-2.md`.

- The team hand (`#tp-picker`) stays in the planner (`#tp-pick`); Drop goal's team screen, the Add team sheet and the questions
  borrow it by its id and put it back. The capsule script's `lend()` is empty and kept because they call it.
- Plan around your matches (Pick a team's button, `data-v1-plan`) goes to the planner itself (`concepts-home.js`); it used to
  press the removed `#tp-home-go`.
- A one-line safety net in `v1-phase.css` still keeps any Home section with `hidden` out of sight on desktop.
- `tests/regression/v1-phase2.behaviour.spec.js` checks the sections that actually render, in order, at 390 and 1440 wide.

## Shared components: copies of the masters (1 Dec 2026)

Each component is a copy of a master in `../masters/` (see `../masters/README.md`), made with `npm run component:copy`. Don't edit a copy: change the master and copy it into every prototype that has it. `npm run component:check` and `tests/regression/components.behaviour.spec.js` report any copy that differs; `tests/regression/where-the-matches.behaviour.spec.js` runs the same tests on every prototype that has the component. Why each setting differs is in `../masters/prototypes.json` (`why`).

| Component | Copy in this prototype | Copied from | Copied | Differs by |
| --- | --- | --- | --- | --- |
| Where the matches are (the map and match list) | `v1-where-the-matches.js`, `.css`, drawn into `#v1-wm` | `../masters/where-the-matches/` (from Phase 1's section) | 1 Dec 2026 | settings only (prefix `v1-`, heading `h3`); the layers add-on since 2 Dec 2026, without Add on a pin's sheet (`WMADD` false) |
| The drawn NSW base map | `v1-nsw-basemap.js` (`window.v1BaseMap`), also read by the trip map | `../masters/nsw-basemap/` | 1 Dec 2026 | none |
| Fan spots (sample fan zones, villages and pubs) | `v1-fanspots.js` | `../masters/fan-spots/` | 2 Dec 2026 | none |
| The match fixtures and the data around them | `concepts-fixtures.js` (name kept) | `../masters/fixtures/` (from Phase 2's copy) | 2 Dec 2026 | none |
| Sydney on social | `v1-social.js` and `.css`, and its data `concepts-social.js` | `../masters/social/` (from Phase 2's copy) | 2 Dec 2026 | classes `tp-soc`, global `tpSocial` (names kept) |
| Drop goal (the game, in its own frame) | `drop-goal-v2/` (the whole folder) | `../masters/drop-goal/` (from Phase 2's copy) | 2 Dec 2026 | tokens: the page's game and plan objects, storage prefix `flow-c:`, tab title |
| Go beyond the match | `v1-go-beyond.js`, `.css` | `../masters/go-beyond/` (from Phase 1's copy) | 2 Dec 2026 | ids `v1-p-`, card titles `h4`; the stacked list became the row of cards (agreed 2 Dec 2026) |
| Idea sheet (an idea's details, and every sheet's top bar) | `v1-idea-sheet.js`, `.css` | `../masters/idea-sheet/` (from this prototype's sheet) | 2 Dec 2026 | kind and fit lines shown; the planner passes its own text and Add |
| Some Post-Match Highlights (the article grid) and the fan zones article | `concepts-articles.js` (name kept), `v1-articles.js`, `.css` | `../masters/articles/` | 2 Dec 2026 | global `v1Articles`; fan spots `v1FanSpots` (`SPOTG`) |
| The FAQs | `v1-faqs.js` | `../masters/faqs/` | 2 Dec 2026 | none |
| Sheet frame (the panel every planner sheet opens in: scrim, bar, grabber, Save bar, drill-down and stacking over the plan) | `v1-sheet-frame.js` (`window.v1SheetFrame`), `.css` loaded before `shared.css`; `v1-third-half.js` draws each sheet's content into it | `../masters/sheet-frame/` (from this prototype's sheet) | 2 Dec 2026 | none (Phase 2 and Experimental only) |

Until 1 Dec 2026 the section was `#v1-p-matches` (`v1-p-` and `v1-m` classes) and the base map `v1-basemap.js`. The team's flag on its rows and the one-row filters on a phone came with the master.
