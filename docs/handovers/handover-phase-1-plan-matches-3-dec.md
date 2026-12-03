# Handover: Phase 1 critique fixes and team matches in Your plan, 3 Dec 2026

Phase 1 only unless noted. Two pull requests, both merged: #756 (critique fixes) and #761 (team matches in Your plan).
This handover's own pull request adds the catch-up below. The dated note is at the end of `docs/history/phase-1.md`.

## What was built

### From the Phase 1 critique (#756)

- **Rules:** the articles come first below the hero and intro and are the same for everyone, and Phase 1 is a January
  release with little logic (CLAUDE.md, and `.impeccable/critique/ignore.md` so future critiques drop these). Focus rings
  stay hidden while videos are made (CLAUDE.md).
- **Double load:** the how-to-play snippet loaded twice; fixed in Phase 1, Phase 2 and Experimental (`demoFor` reads the
  `src` attribute).
- **Articles:** subheading "Ideas for your trip. Tap Add on any you'd like to keep in your plan."; empty picture frames say
  "To be sourced" (`masters/articles/articles.css`, copied to every prototype).
- **Map** (`masters/where-the-matches`, layers add-on, every prototype): a key under the map for the layers on show, also
  inside the map at full screen; a pin's name opens its sheet as its mark does.
- **Annotations:** where to watch for teams with no NSW match is a later phase (no data for Phase 1).

### Team matches in Your plan (#761)

- A pick puts the team's pool matches in Your plan, first and by date, under "With your team. Change team to change these."
  They come from the pick each time (`matchRows()` in `v2/v2-saved.js`), not from storage, so a switch swaps them and
  Follow no team takes them out.
- An NSW match shows date, kick-off (Sydney time), venue and city. A match outside NSW shows the dashed Interstate tag
  (`.tp-tag--away`) by its name and "(Fan Zones and Villages TBA)" in place of its venue.
- No Remove on match rows; Clear all clears only what was added ("Clear the 1 you added? Your team and its matches stay.").
- The button and badge count matches and what was added ("Your plan, 3 matches, 1 added"), and bump on a new pick; the pick
  announcement adds "Their matches are in your plan." Your 3rd half counts the matches once.
- Exports: Copy plan has a Matches group first; the table has a Match type; maps lists NSW venues only; the calendar
  already listed the team's matches.
- CLAUDE.md's Phase 1 rule now reads that the team picker puts the team's matches in Your plan.

## Catch-up done

- Full behaviour suite run on main after #761: 404 passed, 4 skipped, none failed. Nothing to fix.
- Tests: everything built has tests (`v2-plan`, `v2-home`, `v2-phase1`, `where-the-matches`, `shared-components`).
- READMEs: `v2/README.md` (Your plan and its matches) and `masters/README.md` (the map key, tappable names, "To be
  sourced"). Annotations were updated with each change.
- Unused code: none found from this work. Reduced motion is on hold, so not checked.

## Still to do, or to decide

- Drop goal's "1 added · Your plan" link counts only what was added, not the team's matches. Left as is, as it sits by the
  game's own Add; change it if the plan's count should match.
- The Interstate tag in Your plan is the page's dashed one; the user described it as dotted. Switch to dotted if wanted.
