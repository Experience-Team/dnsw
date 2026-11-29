# Handover: sandbox, Drop goal from Version 2, Copy link and the plan's full width button

27 to 28 November 2026 (Sydney). Repo `Experience-Team/dnsw`. Branch `claude/festive-johnson-skn74f`. Merged this session:
#683 (Version 2's Drop goal into the sandbox), #684 (Copy link), #685 (full width button beside the zoom slider), #687 (the
game after two design critiques), and the wrap-up. All prototype work is in `public/wireframes/sandbox/` only. Version 1,
Version 2, the shared files and `archive/` were not touched. Pull main before starting (`git fetch origin main`): another
session was merging sandbox work to main during this one, and two of this session's PRs needed a merge of main (the
README both times).

Previews: share links only from the Vercel project the user can open, `mopo123-gmailcoms-projects`. Link form for the game:
`.../wireframes/sandbox/?phone&theme=hifi&reset&view=kick` (`&reset` shows the practice kick again). This environment
cannot open vercel.app, so previews were never load-tested from here.

## Start here

Nothing is half-built. Open items, most likely first:

1. **Kick again on the result card.** On phones it is a ball and text on green with no button shape, the card's cross does
   the same thing, and with a keyboard it is only reachable with Shift+Tab. The second critique's fix: a button shape, a
   second one at the foot of the card, and after Add in the tab order. The user chose "quick fixes only" and left this.
2. **Photos.** Three of the ten places still have none (a team-colour poster on the card, an empty block in the places
   list). The user supplies them.
3. **Questions the user has not answered:**
   - Should the "Now for real" card dismiss itself after about 2 seconds, not wait for a tap (it starts itself after 6)?
   - "TAP To Drop" or "TAP to drop"? The capitals follow the reference art; both critiques read them as a slip.
   - "[n] added · Your plan" closes the game and shows the Plan tab, which is the first question until all three are
     answered. Should saved places show straight away?
   - Should opening a copied plan link ask before replacing a plan already in that browser? It replaces silently.
   - The Play tab never looks picked, as it opens a layer, not a page. Leave it, or make it a button?
   - Escape does not close the plan's full width timeline in a test browser. That was so before the button moved.
4. **Version 2's game is now behind the sandbox's.** Decide whether the sandbox replaces it or the changes go back
   across. Nothing was done in `v2/`.
5. **Try on a real phone:** a finger drag along the meter (should do nothing), and whether the "Now for real" tap feels
   like a beat or one tap too many. Neither could be confirmed on a device from here.

## What was done (sandbox only)

- **Drop goal from Version 2** (`drop-goal-v2/`, `v1/sb-play.js`, `v1/sb-play.css`, the tabs script in `index.html`): the
  two-tap game with its team screen, practice kick, result card, places list and Home's self-playing picture.
  `drop-goal-v2/` is a copy of `v2/drop-goal/` with paths inside the sandbox and state under `sb:`. Differences from
  Version 2: the Play tab opens the game over the whole screen and the page stays put; Add goes into the sandbox planner
  through `tpPicker.addItem` (kind `kick`, Saved, not placed yet); "[n] added · Your plan" closes the game and shows the
  Plan tab; the team cards are lent from Home or the planner and put back (`v1/v1-flow-c.js` leaves them alone while lent).
- **Copy link** (`planLink` in `v1/v1-third-half.js`, the first script in `index.html`): a row under Share. The link
  carries the plan itself (`tp-pick-v1` and `tp-fc-v1`, packed into `?plan=`), so it opens the same plan anywhere. Nothing
  is stored on a server; opening one replaces any plan in that browser, and the code comes off the address.
- **Full width button** (`v1/v1-plan.js`, `v1/v1-zoom.css`): on desktop it sits to the right of the zoom slider, not on
  the Your plan heading, and is hidden inside the view it opens.
- **The game after the critiques** (`drop-goal-v2/game.js`, `game.css`, `index.html`, `result.js`, `v1/sb-play.js`):
  - The timing bar is a flat meter that fills from the left, with KICK on a tab above it; empty and dimmed at rest; a
    tick stays where the kick was taken. A ring on the pitch closes as the ball falls and fills yellow in the window.
  - The practice names itself: a PRACTICE panel where the nation table goes, "Got it" as its result, a "Now for real"
    card, and the table, Kicking for [team] and How to play only after it. It never says Too late.
  - "Kicked" after the second tap; captions the next tap depends on show at once.
  - The goal holds for 2 seconds while the pitch moves in on the posts; Add is the filled button; from the second goal
    the resting line counts places found and added.
  - ? opens a How to play card with a practice kick inside it and steps aside on a result card; Back from Change returns
    to the pitch; Change is 24px tall; Or see the places appears after three misses.
  - A press that moves more than 10px is not a tap. The kick is still taken on the press, as it is timed, so a drag that
    starts while the ball is falling still kicks.

## Critiques

Two runs of `/impeccable critique` on the game, each with two independent reviewers: 23/36 before the rework, 26/36
after. The snapshots were in `.impeccable/critique/`, which is git-ignored and does not survive the session; the findings
that matter are in this file and the sandbox README. The first run's two P1s (the bar read as a slider; the practice was
not legible as a practice) are closed. What the second run left open is item 1 and 2 above, plus smaller notes: yellow
means four different things, the places list has three names, MATCH and FITS repeat the same match on the result card,
"Share the table" invites sharing sample scores, and Skip practice has no "Now for real" beat.

## What the user said that matters next time

- All prototype work happens in the sandbox only (27 Nov).
- "People think the bar that the football moves along is an interactive slider", and it was not obvious the first kick
  was a demo. Both drove the rework; check anything new on the pitch against them.
- When offered scope after a critique, the user took all five issues the first time and "quick fixes only" the second.
- The user merges PRs quickly, often within minutes of the preview being ready.

## Wrap-up, 28 Nov 2026

- **Full behaviour suite:** 199 passed, 1 skipped. It does not open the sandbox, so it shows only that nothing outside
  the sandbox or in `archive/` moved.
- **Tests:** none added. The sandbox has none on purpose (its README, Regression tests).
- **Low fidelity and reduced motion:** walked once on a phone and on desktop across the game, Copy link and the full
  width button. Two slips found and fixed: "Added" was invisible on the result card in low fidelity, and a caption that
  wrapped spilled out of its chip.
- **Annotations:** the three entries for the old game are replaced by four for the new one (Home's Play section, the
  game, the practice and handover, the meter and result), with notes added for Copy link, the full width button and the
  Play tab. The sandbox README has a section for each change.
- **Left in the files, on purpose:** the old game's folder `drop-goal/` (the other session's wrap-up keeps it), the empty
  `#tp-kick` section (the tabs script still looks for it) and the old game's message code in `v1/v1-teams.js` (it shares
  `kickLine` and the plan's Drop goal lines with the new saves).

## Not done

- A real screen reader pass on the game. Nothing is announced at the bounce, so a blind player has only "about a second
  later" from the pitch's label.
- Keyboard-only was not walked end to end at the wrap-up. Space and Enter play, and Escape closes How to play and then
  the game; the result card's tab order is item 1 above.
- Teams whose goals land on watch parties were only spot-checked (Argentina).
