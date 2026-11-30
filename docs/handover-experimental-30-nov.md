# Handover, Experimental tab, 30 Nov 2026

Work is in `public/wireframes/experimental/` only (Phase 1, Phase 2 and the sandbox are untouched). PRs 711 and 712 are
merged; this wrap-up is a small follow-up.

## What landed
- Sample ideas (18, Sydney and NSW), travel-time helper (no km anywhere in Experimental), one Ideas for your free time list.
- Free time by morning/afternoon block: placement rules, plan strip and summary, open-sheet day rows, Waiting list.
- Choose a day calendar (cards and Waiting list), options on busy days, Suggested: label, "You can change this later".
- Plan page layout pass: folded done cards, nearby cards behind one row, one chip style, lighter Your plan sheet.
- Phone question steps full screen with Back top left and a team grid; native place select; toast close cross.
- Fan zones article page; Home card relinked.

## Checked
- Full behaviour suite run once on this branch: 238 passed, 4 skipped, 0 failed (4.5 minutes, 4 workers; `@playwright/test` 1.63.0 installed with `--no-save`). The new `experimental.behaviour.spec.js` (9 tests) passes, and passed again after the cleanup.
- Reduced motion: folded cards and the nearby chevron do not animate (tested). Choose a day's press scale is off under reduced motion.

## Still not done
- **Visual baselines** need remaking in the Docker image; the regression workflow cannot run here.
- **Existing specs** still expect the old foot Back and no top Back for Version 1's frame; Experimental behaves differently
  on a phone, so do not copy those expectations over.
- **Move to…** on placed ideas still uses day chips (same repeated-label problem as the old Add to…). Next candidate for
  the calendar.
- **Drag and drop** in the timeline: deliberately not built yet.
- **Keyboard walk** of Choose a day (calendar buttons are real buttons, Tab order is date order) was not done by hand;
  focus order of the Your plan sheet (Close is reached last after the first Tab) is unchanged.
- **Browser Back** is not wired into the question steps.
- `.rb-card*` code in `v1/v1-plan.js` is still built but hidden (the trip card preview left the sheet); remove it with
  its CSS once the user agrees it is not coming back.
- Experimental still carries Phase 2's About text and `.v1-p-h1` styles (from the earlier handover).
- CLAUDE.md: the checks mention "every theme" and low fidelity; wording is the user's to approve.
