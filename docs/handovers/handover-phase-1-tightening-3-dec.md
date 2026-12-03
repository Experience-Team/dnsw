# Handover: Phase 1 tightening and pill buttons, 3 Dec 2026

One pull request, merged: #776. This catch-up has its own pull request.
Dated notes are at the end of `docs/history/phase-1.md`, `phase-2.md` and `experimental.md`.

## What was built

### Take your plan with you as one tinted panel (Phase 1)

- `#v2-p1-sharecard` has no border. It is a `--c-surface-2` panel with 24px padding, and on a phone it bleeds to the screen
  edges. Inside it: a Mono caps label, the team's flag (24 x 16) before the match count, then Share and export options and
  "Your plan is saved on this device only." in `.v2-p1-sc-act`. On desktop the panel is a two-column grid with the button
  on the right. The empty state's copy is unchanged; it sets the line in body size and ink-2.
- Markup is in `prototype-pick-your-team-v2-frame.html`, the summary is `renderShare` in `v2/v2-phase1.js`, styles in
  `v2/v2-phase1.css`. Stay in the loop below it lost its top rule and sits 48px under the panel.

### Fewer lines on cards (masters, all three prototypes)

- `go-beyond`: region cards have no padding, border or fill; the picture sits flush with the text.
- `where-the-matches`: match cards are tinted (`--c-surface-2`) with no border; your team's match keeps a 2px inset ink ring.
- `social`: Visit buttons on the page are underlined text links. The tinted strip that `v1-quiet.css` gave them in Phase 2
  and Experimental was removed.
- Phase 1's first At a glance card body is tinted with no shadow (polish pass).

### Pill buttons (all three prototypes)

- `--radius-btn: 999px` is set in each prototype's `hifi.css`, with one rule that rounds the action buttons (CTAs, plan
  buttons, Add, chips, timeline controls, Save, Send my plan and so on). `--radius-pill` stays 0, so tags, cards and fields
  stay square. The where-the-matches, share-options and social masters use `var(--radius-btn, 999px)` for their own buttons.
- Drop goal is deliberately unchanged.
- `DESIGN.md` now says action buttons are pills.

## Tests

- `v2-phase1.behaviour.spec.js`: the plan panel's flag, no border, the button inside the panel.
- `shared-components.behaviour.spec.js`: Go beyond pictures flush with no border; "Buttons are pills" per prototype.
- `where-the-matches.behaviour.spec.js`: the layers test's pin tap retries if the pin moves under a neighbour (a race CI hit).

## Catch-up done

- Full behaviour suite: 430 passed, 4 skipped (local). CI then failed once on the Phase 2 full-screen map test; fixed below.
- The full-screen map's cross was cut off by the map's grow (a clip to its old place) for the first part of the move, so a
  tap there landed on the page underneath and closing was lost; CI's click hit that window. The cross is now hidden while
  the map grows or shrinks and fades in when the move ends, in Phase 1 and Experimental. Phase 2 is frozen (CLAUDE.md, 3 Dec),
  so the master's `WMCROSS` token switches it off there (`:not(*)`), and the map test presses close once the map has opened.
- Annotations: the plan panel's note was updated in #776; no other note described the old outlines or square buttons.
- `DESIGN.md` and the three history logs updated. An orphaned `.v2-p1-roadtrips` rule removed from `v2/v2-phase1.css`.

## Not done (the user said these are not important, 3 Dec)

- Phase 2's "Going with friends?" card is still outlined.
- The masters still have `#444` fallbacks for the soft grey.

## To decide

- #776 (pill buttons, borderless Go beyond and match cards, Social's Visit links) changed Phase 2 too. It merged before the
  Phase 2 freeze reached main (#779, the same day). If Phase 2 should look as it did before #776, that needs tokens or
  per-prototype settings in those masters and Phase 2's `hifi.css` and `v1-quiet.css`; not done, awaiting the user.
