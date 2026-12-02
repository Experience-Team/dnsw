# Handover: viewer nav and default tab (29 Nov 2026)

Short note on the prototype viewer (`public/wireframes/prototype-pick-your-team.html`) after two changes. The older
`docs/handovers/session-handover.md` still describes Options A to C and is out of date for the viewer.

## What changed
- **Nav order and names (#702, merged):** Phase 1, Phase 2, Experimental. "Future state" is now "Phase 2".
- **Default tab (#703):** a bare address opens Phase 1 (`?version=2`). `?version=1` opens Phase 2.
- The `?version=` numbers did not change: Phase 2 is still `version=1` (`prototype-pick-your-team-v1-frame.html`),
  Phase 1 is still `version=2` (`...-v2-frame.html`). Only the labels and the default moved.

## Links that behave differently
- Plain address, and old `?flow=` or `?theme=` links with no `version=`: now Phase 1 (were Phase 2).
- `?version=1` and `?version=2`: unchanged.

## Tests
`tests/regression/shell.behaviour.spec.js` was updated for the new order and default (tests that need Phase 2 name
`?version=1`). **It has not been run**: `@playwright/test` is not installed in the cloud session, so the suite and the
visual project are still owed. Run `npm run test:behaviour` before relying on it. The nav and each address were checked by
hand in a browser (desktop only).

## Skipped, still owed
- Full behaviour suite (above).
- Phone (390 wide) look at the nav and the default; only a desktop screenshot was taken.
- No motion changed, so no reduced-motion check was needed.
- Old comments in `v1/` and `sandbox/` scripts still say "Version 1" in places; left alone (outside this change).

## Phase 1 header (30 Nov 2026)
- The menu button is hidden on Phase 1 (`public/wireframes/v2/v2.css`, `html[data-flow="v2"] .v2-menu-btn, .v2-menu { display: none }`),
  and the logo sits far right (header `justify-content: space-between`, 12px pulled out so the letters, not the image's clear
  space, sit on the 24px margin). The button's wrapper stays as the spacer under the header, so the page lays out as before.
- **Tests now out of date, not yet updated or run** (they open or check the hidden menu): `tests/regression/v2.behaviour.spec.js`
  lines about the menu (about 443, 691, 920, 934 to 943, 1207, 1315 to 1335) and `v2.visual.spec.js` (the `menu` state, plus the
  header goldens). Decide whether the menu comes back (then drop the hide rule) or those tests are rewritten.
- What the menu held and where it went: Home, Plan and Play are on the page's own links and plan bar; **Reset prototype** and
  **Switch prototype** are now only in the desktop viewer (the refresh button beside the phone and the Phase tabs). On a phone
  there is no Reset.
