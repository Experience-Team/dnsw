# Handover: Phase 1 critique fixes, section links and stadium sheets, 3 Dec 2026

The session after `handover-phase-1-plan-matches-3-dec.md`. Four pull requests, all merged: #764, #766, #768 and #770 (the
section link labels). This catch-up has its own pull request.
Dated notes are at the end of `docs/history/phase-1.md`, `phase-2.md` and `experimental.md`.

## What was built

### Phase 1 critique fixes and the interstate city (#764, Phase 1 only)

- **A pick lands on the team card**, not the map: the page glides to `#v2-p1-card` and focus stays on the tapped tile. A
  team with no NSW match sees its one line first. Tapping the team already picked brings the card back into view.
- **One name for the articles section:** Some Post-Match Highlights, in the article's back link, the breadcrumb data and
  comments (was Read before you go).
- **One name and one empty state for the plan:** the share card is titled Your plan (was Your 3rd half), and the card and
  the sheet share one empty line: "Nothing in it yet. Pick a team and their matches come in, or add articles, ideas and
  places from this page."
- **The interstate city is back in Your plan:** "Sat 2 Oct, 5:45pm Sydney time · Melbourne (Fan Zones and Villages TBA)",
  with the dashed Interstate badge. Copy plan and the table follow.

### Section links (#766, labels in #770)

- A master, `masters/section-links/`, copied to Phase 1 only (`v2/v2-section-links.*`). It is kept as a master so Phase 2
  and Experimental can take it later with `npm run component:copy -- section-links <phase2|experimental>`.
- It isn't there at the top of the page. Once the articles reach the top half of the screen, the row comes down from the
  top in step with the scroll and stays pinned. It scrolls sideways, and the link of the section being read gets the dark
  pill, which glides to it and is kept in the middle of the row. A link glides the page to its section, under the row.
- The page marks each section with `data-v2-sl="Label"`. The labels (agreed 3 Dec): Highlights, Pick a team, Matches,
  Play Drop Goal, Go beyond, FAQs, At a glance, Social, Share your plan, Get updates. A hidden section (Social, until it
  has posts) has no link.
- `window.v2SectionLinks.inset()` is the room the page's own jumps leave at the top (the pick's glide, `goTo` in
  `v2-teams.js`).
- It doesn't touch `inert`. Setting it broke the social viewer, which uses inert on the page behind it.

### A stadium pin opens its details (#768, all three prototypes)

- In the `where-the-matches` master. A tap on a stadium pin opens the layers add-on's sheet: the stadium's picture
  (`home-stadium-*.webp`), its name and host city, then its NSW matches by date with Tickets on the official site. The
  team picked's matches are marked Your team. The list under the map is not narrowed, and the per-stadium filter is gone.
  The All, team, Sydney, Newcastle and Later rounds filters stay.
- The component's API gains `atVenue`, `cityOf`, `short` and `card` for the add-on.

## Decisions this session

- The game's "1 added · Your plan" link stays as it is: no more edits to the game in this branch.
- The Interstate badge stays dashed (the cleanest code: it is already a dashed border).

## Catch-up done

- The full behaviour suite was run once (result below).
- Tests: the stadium sheet has its own test in `where-the-matches.behaviour.spec.js`. The section links have tests in
  the masters and shared component specs. The pick's landing and the plan wording have tests in
  `v2-phase1.behaviour.spec.js` and `v2-plan.behaviour.spec.js`.
- Annotations, READMEs (`masters/README.md`, `v2/README.md`) and history notes were updated with each change.
- Tidying: the venue filter's code and styles were removed with the change. One stale comment in `v2/shared.css` now
  names Some Post-Match Highlights.
- Reduced motion is on hold (CLAUDE.md), so it was not checked.

## Not done, for the next session

- On Phase 2's map, zoomed out, the Olympic Park pin covers most of the Moore Park (Sydney Football Stadium) pin. Tapping
  its name works. This was there before this session.
- Section links are in Phase 1 only. Phase 2 and Experimental can take the master when asked.
- `v2/shared.css` still has comments naming the old "Your 3rd half" panel. They are only comments.

## Full behaviour suite

411 passed and 4 skipped (the skips are the suite's own, for features not in every prototype), run once on 3 Dec 2026 before this
handover. Nothing to fix.
