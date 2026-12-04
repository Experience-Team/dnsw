# Handover: pinch on the map, group chat copy, Drop goal, the hero, several teams and Later rounds, 3 Dec 2026

Merged this session: #783 (pinch on the map, For group chat, Drop goal logo and pictures, the hero, the team grid that
stays), #784 (several teams) and #788 (Later rounds beside the count). This catch-up has its own pull request. Dated
notes are at the end of `docs/history/phase-1.md`, `phase-2.md` and `experimental.md`.

## Changed on main since this session (read first)

- **Phase 2 is archived** (`archive/2026-12-04/phase-2/`, #802). Experimental is now the Phase 2 tab. Where this note says
  Phase 2, it means the archived copy.
- **Settings removed with the old Phase 2:** `WMSPLIT`, `WMPINCH`, `WMADD`, `WMCROSS` and `VENUE` were taken out of
  `masters/prototypes.json`, so the split filters, pinch and Add on a pin's sheet are now simply how the map works.
  `WMMULTI` is still a setting (false in Phase 1).
- **Whose matches moved above the map** (#792). Later rounds still sits on the count's line above the cards.
- **Clear teams** shows only once two or more teams are picked (#789).

## What was built

### Home page map (masters `where-the-matches`)

- **Pinch to zoom:** pinch zooms the map, and once it is zoomed in a drag moves it (`WMPINCH`). Phase 1 and Experimental
  only. Phase 2 is frozen, so it is off there.
- **Later rounds:** the Later rounds switch sits to the right of the count, on one line with it at 390 wide (`WMSPLIT`, so
  Phase 1 and Experimental only).
  - The switch is smaller (30 by 18).
  - The count is shorter: "17 of 17 matches in NSW".
  - The filters row holds only whose matches, and it is hidden when there is nothing to choose.
- **Several teams:** the map and list follow every team picked (`WMMULTI`). This is on in Phase 2 and Experimental, and
  off in Phase 1, which follows one team.

### Copy plan: For group chat

- A short version for a chat: one line each, with an emoji to scan by and a link to the plan.
- Phase 1 has it next to Plain text, and Experimental next to Detailed.

### Drop goal (Phase 1 and Experimental)

- **Logo:** the Third Half logo moved to the bottom right of the field.
- **Invite your mates:** wider, so it stays on one line.
- **Pictures:** every result has a picture. Where a place has none of its own, the closest stand-in shows.

### Hero (Experimental)

- On Home the tabs float over the top of the hero picture, and the picture starts straight under the header. This now
  also works in the phone frame beside the viewer on a desktop (`experimental/v1/v1-quiet.css`).
- The Figma swaps the logo and the lockup. The user said to ignore that.

### Team picker on Home (Experimental and Phase 2; asked for, despite the Phase 2 freeze)

- **Grid:** it stays after a pick. A tap adds a team, and a second tap takes it off.
- **Clear teams:** it clears every team and replaced "Follow no team". Since #789 it shows only once two or more teams
  are picked; with one, a tap on that team takes it off.
- **Glide:** adding a team glides the page to the teams' matches (NSW, then interstate, in date order).
- **What follows every team picked:** the title ("You're following France and Wales"), the map, the precincts and the
  share card, text and link (`?team=France,Wales`).
- **Drop goal's kicker:** it stays the first team picked.
- **"No team?" line:** it hides once a team is picked. This is intentional, confirmed by the user.
- **Pick another team (phones only):**
  - It sits above Plan around your matches and opens the grid in a sheet.
  - The sheet stays open for several picks, and a Save bar names the latest change.
  - The page holds still underneath.
  - It is not on desktop, where the grid is close by.

## Tests

- **Full behaviour suite** at the catch-up: 456 passed, 4 skipped.
- **Added at the catch-up:** `experimental-home.behaviour.spec.js` "the hero meets the header" (390 wide, and 1440 wide in
  the phone frame).
- **Added with the work:**
  - Several teams, Clear teams and the sheet with Save: `v1-phase2.behaviour.spec.js` and
    `experimental-home.behaviour.spec.js`.
  - Later rounds beside the count: `where-the-matches.behaviour.spec.js`.
  - Pinch: `where-the-matches.behaviour.spec.js`.
  - For group chat: `v2-plan.behaviour.spec.js` and `experimental-plan.behaviour.spec.js`.
  - Drop goal: `v2-game.behaviour.spec.js`.

## Skipped, still to do

- **Reduced motion:** not checked, because it is on hold (CLAUDE.md).
- **Unused styles from before this session, left in place:**
  - `.v1-p-roadtrips` in `v1/v1-phase.css` and `experimental/v1/v1-phase.css`.
  - `.v1-p-h1` in `experimental/v1/v1-phase.css`.
  - Phase 2's copy is frozen, and neither style came from this session's work.
- **Placeholder labels:** "Clear teams", "Pick another team", "Your teams’ matches" and "Your teams (n)".
