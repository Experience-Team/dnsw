# Handover: Home's shared components, 2 Dec 2026

A day of changes to the homepage in all three prototypes (Phase 1, Phase 2, Experimental), almost all made in the shared
masters (`public/wireframes/masters/`) and copied to each prototype. Pull requests #734, #736, #738, #741, #742, #743, #744
and #751, all merged; this handover's own pull request adds the catch-up below. The dated notes for each change are at
the end of `docs/history/phase-1.md`, `phase-2.md` and `experimental.md`.

## What was built

### Where the matches are (`masters/where-the-matches`)

- **The match list is a carousel.** Cards in a row that scrolls sideways, running to the screen's edge (the window's on
  desktop), the next card peeking, with a dot per card under it (position only: 17 tappable dots don't fit a phone). On
  desktop, Previous and Next sit beside the dots. A filter or a stadium pin starts the row again.
- **On desktop the cards sit under the map**, which runs across the column (12:5), no longer beside it.
- **Both teams' flags on every card**, team picked or not; later rounds have none. The picked team's cards have a heavier
  line.
- **The map opens full screen** from an icon in its corner: it grows from where it sits, and the cross, Escape or the icon
  shrink it back. Pins still work; a pin's sheet stacks over it.
- **Idea pins have a lightbulb** before their name. It has no transition of its own: with one, a page-wide reduced-motion
  rule made it count as a running animation and failed a Phase 1 test about one run in thirteen.
- **The layers (Ideas, Fan zones and pubs) are in all three** (Phase 1 only until now). Add on a pin's sheet only in Phase 1
  (token `WMADD`), as Phase 2's and Experimental's plans keep ideas against days. The fan spots' global is a token (`SPOTG`).
  Experimental's sample ideas now add their map points to the destinations' rather than replacing them
  (`experimental/v1/v1-ideas-sample.js`), so its map has the same idea pins.

### Idea sheet (`masters/idea-sheet`, new)

- Phase 2's sheet for an idea, as one master: the sheet's top bar (used by every `#tp-pm` sheet in Phase 2 and Experimental)
  and an idea's contents. Each page passes its own text and Add. Phase 1 hides the kind and fit lines (tokens `KIND`, `FIT`).
  Phase 2 and Experimental render exactly as before (compared pixel for pixel). Phase 1's map pins open it.

### Some Post-Match Highlights (`masters/articles`, new)

- The nine articles supplied on 2 Dec 2026 (heads and sells from the spreadsheet), each tile with its sell under the title.
  Seven have pictures (added to `assets/images/art-*.webp`, and to Experimental's own copies). **Best Newcastle pubs** and
  **10 questions with Roy and HG** show an empty frame until theirs come. Every article's full text is still to come, and
  its page says so. The categories were written for the prototype.
- **The fan zones article** moved here from Experimental, so all three have it (out of the grid). Its fan zone cards are
  drawn by `fanCards(city)`. Phase 1 and Phase 2's At a glance card **Tickets come first.** became **Fan zones and fan
  villages.**, which opens it, as in Experimental.

### Other homepage changes

- **Go beyond the match** (`masters/go-beyond`): a picture on every card (library pictures), and Add in Phase 1 (token
  `ADD`); a region added goes in Your plan as a Region (`v2/v2-saved.js`).
- **Drop goal** (`masters/drop-goal`): the homepage demo hid the nation table only when its address read `?demo`; after a
  team change the page wrote `?demo=`, so the table showed. The game now reads both.
- The hero's line **17 matches in NSW, in Sydney and Newcastle** is removed (all three).
- **Take your plan with you** (Going with friends? in Phase 2 and Experimental) and **Get Rugby World Cup updates** moved
  below Sydney on social, just above the footer (all three).

## Catch-up done at wrap-up

- The full behaviour suite on main: 363 passed, 4 skipped, none failed.
- Tests for everything built today: the carousel, full screen, flags, desktop layout, idea sheet, article grid, Go beyond's
  pictures and Add, the Drop goal demo, the layers in all three and the section order were added as each was built; the
  fan zones article from At a glance (all three) was added at wrap-up.
- The components page (`masters/index.html`) lists the idea sheet and the article grid as shared masters, and its fan zone
  and At a glance descriptions are current. Each prototype's README lists its copies of the two new masters.
- No unused styles or code found in the components touched today.

## Not done, for the next session

- **Reduced motion** is on hold (CLAUDE.md), so not checked.
- **Keyboard-only check** across today's changes (the carousel's Previous and Next, full screen, the idea sheet) is not done.
- **Test-bed views** (`masters/bed.html`) for the idea sheet and the article grid: the components page lists them without
  a view of their own.
- **Pictures** still to come for two articles. Three supplied pictures were not used: the chocolate cake, the cha chaan
  teng and the beer garden under palms.
- **Phase 1's fan zone sheet** (from a map pin) shares the idea sheet's top bar but keeps its own contents; Phase 2 has its
  own fan zone sheet that could become a master.
- **Add on map pins in Phase 2 and Experimental** is off: it would need a way to choose a day.
- **Questions left open with the user**: the desktop full-screen map shows a wide stretch of coast (zoom in closer?);
  Phase 1's pin sheet heading ("Idea near the matches"); two copy fixes in the supplied sells ("with with", "Chillean").
