# Experimental

A copy of Phase 2 (Version 1) made on 30 Nov 2026 so it can be edited on its own. It is the third tab of the viewer,
`../prototype-pick-your-team.html?phase=experimental`; its page is `frame.html`.

- Everything it loads is inside this folder (copied, not shared), so editing it never changes Phase 1, Phase 2 or the
  sandbox, and their changes never reach it. Edit the copies here; do not point it at a file outside the folder.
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
- Tests: `tests/regression/experimental.behaviour.spec.js`. The stylesheet link in `frame.html` carries a `?v=` tag; change
  it when `v1/v1-ideas-list.css` changes so a cached copy cannot leave a sheet unstyled.

## For later review

- Adding an idea confirms with one toast (with Undo); the plan bar no longer says "Added to …" (30 Nov 2026). The toast can be annoying on mobile; review it later.
