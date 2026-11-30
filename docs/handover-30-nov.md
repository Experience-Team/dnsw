# Handover, 30 Nov 2026

## What landed (PRs 707, 708, 709, plus this wrap-up)

- **Phase 1 (Version 2) and Phase 2 (Version 1) Home.** One page that rewrites itself around the picked team: Pick a team
  (24 teams, NSW marked), Following panel with Change, map and match list with filters and a Tickets link per match,
  Drop goal (needs a team, links its result to a place, Kick again), Make more of match day, Go beyond the match, six
  FAQs, Share card. Phase 1 in `v2/v2-phase1.js` and `.css`; Phase 2 in `v1/v1-phase.js` and `.css`. Both use the drawn
  base map (`v2/v2-basemap.js`, `v1/v1-basemap.js`). Drop goal's how-to-play kit waits for the game to close before it
  changes team.
- **Experimental tab.** `experimental/` is a self-contained copy of Phase 2 (page `frame.html`, saves under `exp:`),
  to be edited on its own. Its README states the rules.
- **Addresses use the nav names.** `?phase=1`, `?phase=2`, `?phase=experimental`; a bare address opens Phase 1. Old
  `?version=1|2|3` links are rewritten to the matching name (version 1 was Phase 2, 2 was Phase 1), keeping every other
  flag and the `#hash`; `prototype-pick-your-team-v2.html` redirects to `?phase=1`. Archived snapshots keep their own
  `?version=` addresses (never edited).
- **Wrap-up fixes (this PR).**
  - The desktop Your plan button in the header was hidden by #704's menu rule (it shares the `.v2-menu-btn` class). The
    rule now targets `#v2-menu-btn` only.
  - On the desktop website view the logo sat 12px from the page edge while the lockup sat 80px in (a specificity tie in
    `v2.css`); both are on the same gutter now.
  - Phase 1's "Open Version 1" link opened Phase 1; it now opens `?phase=2`.
  - Ten stale V2 specs (menu, header, reset, plan from the game) were rewritten for #704's "no menu" decision.
  - Unused h1 styles removed from both Phase CSS files.

## Still not done

- **Fixtures are unverified sample data.** The NSW fixtures are Version 1's set, last checked on 27 Nov against the
  official schedule; the official hosts could not be reached to re-check. Region lines and the Moore Park link are also
  sample. Check against `https://www.rugbyworldcup.com/2027/en/matches` before anyone treats them as real.
- **Visual baselines** for V1 and V2 need remaking and approving (they need the Docker image; the regression workflow has
  never run on these PRs).
- **`scripts/archive-snapshot.mjs`** no longer matches the viewer (it fails on a tab line), writes `?version=` links, and
  misses `v1/drop-goal-v2/` (its file collector skips `.html` references). Fix before the next archive.
- **CLAUDE.md check 6** still mentions "every theme" and the wireframe system font (low fidelity is gone). Offered, not
  done: it needs the user's wording.
- **Experimental** still carries Phase 2's annotations and About text, and the same unused `.v1-p-h1` styles.
- **Phase 1 hidden sections** (`tp-home-plan`, `tp-home-where`) and Phase 2's hidden planner sections are kept on
  purpose; remove them only when the user says the planner is not coming back.
- **Direct frame addresses** (`...-v1-frame.html`, `...-v2-frame.html`) still open on their own and are not redirected to
  the viewer.
- **Phase 1 menu is hidden** (#704). With the plan button gone and the menu out of sight, closing the plan sheet leaves
  focus on the page; decide whether it should land somewhere visible.
- A saved note says the user wanted prototype work in the sandbox only from 27 Nov. This session's work was requested
  directly in V1, V2 and a new folder, so it went ahead; confirm the note still holds.
