# Experimental (public/wireframes/experimental/): history

What changed and when, moved out of `public/wireframes/experimental/README.md` on 2 Dec 2026 so the README says how things are now and
sessions add their dated notes here, at the end, instead of to the README. Newest last. Paths are as the README wrote them,
from the prototype's folder.

## Retired parts removed, not hidden (1 Dec 2026)

The same clean-up as Phase 2, made in this folder's own copies: the first planner sections (`#tp-home-plan`, `#tp-home-where`),
All matches (`#tp-all`), the old Play section (`#tp-kick`) and the old Around the matches in NSW map (`#tp-ov`) are deleted from
`frame.html` and `v1/`, with the code and styles only they used. On desktop the two planner sections had shown near the foot of
Home (`shared.css` gave them `display: grid`, which beat `hidden`). The team hand stays in the planner, and Plan around your
matches goes to the planner itself (`v1/concepts-home.js`). Nothing on Home is hidden now, so this copy has no safety-net rule.
`tests/regression/experimental-home.behaviour.spec.js` checks the sections that render, in order, at 390 and 1440 wide.

## Missing photos, broken links and an unused game (2 Dec 2026)

Four Drop goal photos it was missing were copied into `assets/`, its links to the viewer were fixed (`../`), and the unused
`drop-goal/` folder (an old game; the page uses `v1/drop-goal-v2/`) was deleted.
