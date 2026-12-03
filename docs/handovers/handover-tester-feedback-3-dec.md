# Handover: tester feedback, venue names and the Experimental planner bar, 3 Dec 2026

Merged this session: #775 (route leaves out unplaced items; one name per venue), #779 (Experimental free halves, with the
CLAUDE.md Phase 2 rule), #780 (tester feedback) and #781 (Experimental planner bar). This catch-up has its own pull request.
Dated notes are at the end of `docs/history/phase-1.md` and `experimental.md`.

## What was built

### Match map filters split (masters `where-the-matches`, Phase 1 and Experimental)

- The one row of chips became three parts: whose matches (all, or the team picked), a Later rounds switch, and Sydney and
  Newcastle buttons on the map that move only the map, never the list.
- Behind the `WMSPLIT` token in `masters/prototypes.json`: "true" in Phase 1 and Experimental, "false" in Phase 2, so Phase 2
  keeps its chip row (frozen, CLAUDE.md).
- New labels are placeholders.

### Pin shapes (same master, same token)

- Stadium pins are rectangles; idea pins are 16 x 8 pills with their name 12px off, and the key shows both.
- Scoped to `.is-split`, so Phase 2's round pins are unchanged.

### Team picker (Phase 1)

- A tap on the team picked unselects it (`v2/v2-phase1.js`).

### Precincts (Experimental)

- With a team picked, its precinct comes first, tagged "[Team] play here". The others follow under "Other match precincts".
- Both labels are placeholders. The code is in `experimental/v1/v1-phase.js` and `.css`.

### Your plan's bar on Home opens the planner (Experimental)

- While the planner flow was part done, the bar on Home was inert. On Home it now goes to the planner; elsewhere it stays
  locked until the flow is finished (`experimental/v1/v1-teams.js`, `syncBar` and `tlSetOpen`).

## Tests

- `where-the-matches.behaviour.spec.js`:
  - city buttons, Later rounds, the phone layout, pin shapes and the key;
  - new at catch-up: one name per venue, renamed in the data, followed by the pins, cards and stadium sheet. Phase 2 keeps
    its own names.
- `v2-phase1.behaviour.spec.js`: unselecting the team picked.
- `experimental-home.behaviour.spec.js`: the precincts for the team picked, and the plan bar on Home opening the planner
  (390 and 1440).
- `shared-components.behaviour.spec.js`: the pill test follows the split buttons.

## Catch-up done

- Full behaviour suite: 439 passed, 4 skipped (local), nothing to fix.
- Phase 2 checked against its state at the start of the session. It passes. Its visual changes (pills, tinted match cards,
  Go beyond with no outline, Visit links, the practice kick frame) came from #772 and #776, and the user confirmed they
  are intentional.
- Annotations updated in Phase 1 and Experimental: the filters and pins, the team unselect, and the precincts.
- Reduced motion: skipped, on hold (CLAUDE.md).

## Still open

- **Experimental, tester item 5.** Should Add on the map's idea sheets and on Go beyond cards open "Choose a day", and for
  which ideas? Not built; this needs the user's answer. (Phase 1 already has Add on every idea.)
- **Findings from the 3 Dec check, set aside by the user ("ignore these for now"):**
  - Experimental:
    - On match day the route lists the match before the ideas that come earlier in the day (`planRows` sorts matches
      first).
    - At 390, a toast sits over the stay sheet's Done.
    - The days toast stays up over the stay sheet.
    - Arrival and last days are headed "Free day".
    - The calendar file's location uses the travel line.
    - A Newcastle idea is offered before a Sydney match.
    - There is no "from" field.
    - There is no Apple Maps link for the whole route.
  - Phase 1:
    - At 390, a toast sits under the Your plan button.
    - A stub of an idea label shows under the city buttons, because the buttons are not in the list of placed items that
      labels avoid.
    - Road trips are silently left out of the maps links.
