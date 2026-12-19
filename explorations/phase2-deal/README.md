# Phase 2 team and match cards

[Open Phase 2](http://localhost:4173/wireframes/prototype-pick-your-team.html?phase=2) after running `node tests/regression/serve.mjs` from the repository root. The cards are part of the standard prototype. The visual cues and motion remain provisional. The writer can review the short explanatory copy.

The [direct layout](http://localhost:4173/wireframes/experimental/frame.html?desktop) opens at the hero and uses existing Phase 2 saves. The [review shortcut](http://localhost:4173/wireframes/experimental/frame.html?desktop&deal) jumps to the picker. The [previous picker](http://localhost:4173/wireframes/experimental/frame.html?desktop&classic) is available for comparison. Both shortcuts use separate browser storage. The original research version is available at commit `85aa5e9e`.

## Selection rules

- Follow a team to see its matches. Each followed team with at least one NSW pool match adds one to the Home badge. Interstate-only teams add zero. Shortlisted ideas and other new items still contribute to the badge.
- If the badge only counts teams, pressing it opens the planner. When there are also new items it still opens What’s new. The badge hides on the plan tab.
- Following a team can suggest dates. Only a visitor’s explicit match choices count as attendance. A saved NSW fixture belongs to the plan independently of the teams currently followed. Removing a team leaves that choice intact. A shared fixture appears once.
- The monochrome interstate distinction, card faces and motion are provisional for visual design review.

## Walkthrough

1. Select Italy. Expect two NSW cards and one interstate card. The monochrome reverse is a provisional distinction for visual design review. Both groups inherit the team card shape. Select Italy v Romania to include it in the planner.
2. Add Romania. Both selected team codes appear on the same fixture. Remove Italy. The shared fixture and its choice remain.
3. Select Argentina alone. Expect three interstate cards without an empty NSW group. Choose “I’m going” to mark an away day. Open “Watch in NSW” and choose “Watching in NSW instead?” to remove the away day and see screening options.
4. Continue to the planner. Check that teams and selected matches carry through for dates covering the chosen fixtures.
5. Repeat with reduced motion and keyboard only. Search accepts Enter. Arrow keys move through the fan. Space toggles the focused team or fixture.

The same opt-in rule applies when picking teams in the planner. The card prioritises teams, date, time and venue. Narrow screens omit the countdown and show the host city for interstate games. The match sheet includes the venue. The first selection frames the fan on desktop. Additional selections preserve the scroll position.

## Research prompts

Ask what changed after a pick, which fixtures are on the plan, and what the visitor expects to happen when removing one of two teams in the same match. Check whether people understand why interstate games appear separately without seeing the animation.

## Checks

Run `npx playwright test --project=behaviour experimental-deal.behaviour experimental-badge.behaviour` for the planner, persistence and badge. With the server running, use `node explorations/phase2-deal/check.mjs http://localhost:4173/` for motion, keyboard, interstate and layout checks. Set CHROMIUM to a local browser executable if needed.
