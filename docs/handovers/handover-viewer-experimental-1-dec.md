# Handover, viewer and Experimental, 1 Dec 2026 (session started 30 Nov)

Work was in the viewer (`public/wireframes/prototype-pick-your-team.html`) and Experimental (`public/wireframes/experimental/`).
The Phase 1 and Phase 2 frames were touched once, for the switcher in the Settings menu, with the user's agreement. The sandbox
and the archive are untouched. Merged: Experience-Team/dnsw#716, #717, #718, #720 and #722. This catch-up is the last PR.

## What landed
- **The viewer on a phone** (and `?phone` in any window) has no tab bar. Phase 1, Phase 2 and Experimental are listed in
  each version's Settings menu (the cog, top left of the header), above Reset prototype, with the one showing ticked
  (`pvShellPicks`, `pvShellShow`). Desktop's reviewer panel is unchanged; a narrow desktop window still shows the bar.
- **Experimental, Same ground as …**: the second day at a ground opened the stadium's sheet (#717). Superseded by the
  timeline: every match day now has its own full timeline, and the user chose to keep it that way.
- **Experimental, another NSW match on one of their days** (`secondState`, `secondOn` in `v1/v1-third-half.js`): B, a match
  earlier the same day to watch on the big screen at the fan zone by their ground (when its sample hours say it is open);
  C, a match outside Sydney on a whole free day, a Full day card leading Ideas for your free time. A (both matches) and D
  (the plain Also on in NSW line) were built and then removed at the user's request.
- **Experimental, a match day as a timeline** (`tp.narMatchBody`, `v1/v1-narrative.js`; `.v1-tl` in `v1/v1-narrative.css`):
  an opening sentence, then moments in time order around kick-off; missing facts drop their clause, no time is made up.
- **Experimental, where you're staying on a phone**: step 3's search opens a sheet (`#tp-ps` in `frame.html`, `psOpen`),
  so people can type again; it replaced the native drop-down from earlier on 30 Nov.

## Catch-up done
- Full behaviour suite: 265 passed, 4 skipped (the skips are marked skip in `stacking.behaviour.spec.js`), 0 failed.
- New tests: the switcher in the Settings menu (`shell.behaviour.spec.js`), the second-match rules and the timeline, and
  the place sheet (`experimental.behaviour.spec.js`, now 27 tests).
- Reduced motion: the Settings menu fades without moving, the place sheet appears in place, the timeline and the day-trip
  card do not move.
- Annotations (Experimental `frame.html`: the timeline, the second-match suggestions, the phone place sheet) and the
  Experimental README. The `?v=` tag on `v1-ideas-list.css` was bumped (it had been missed in #722).
- Removed: the viewer's scroll-away bar code and the wide `?phone` bar row; Experimental's old match-day styles
  (`.v1-md-d`, `.v1-md-fz`, `.v1-md-near`, the chevron and others), the Same ground jump, `seenVenue`/`narBegin` and the
  sample places to stay that only the old match day showed.

## Still not done
- **Your days sheet** on the plan still uses a drop-down for the place on a phone. Asked whether it should get the search
  as a slide-across step inside that sheet; no answer yet.
- **A real phone keyboard** was not tested with the place sheet (only the test browser); worth a check on a device.
- **The frames' scroll reporting**: each version's head still has a guarded call to `parent.pvShellScroll`, which no longer
  exists, so it does nothing. Harmless; remove it with the next edit to those frames (Phase 1 and Phase 2 belong to their
  own versions, so it was left).
- **Keyboard-only walk** of the timeline and the place sheet was not done by hand (focus return is tested).
- Items from `docs/handovers/handover-experimental-30-nov.md` under Still not done remain open.
