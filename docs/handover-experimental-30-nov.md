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

## Later the same day: the critique session (PR 714 and this wrap-up)

Work this session was in `public/wireframes/experimental/` only (Phase 2's copy), plus DESIGN.md and CLAUDE.md at the
root. It was merged in Experience-Team/dnsw#714; this catch-up follows on a new branch.

Preview: https://dnsw-git-claude-wizardly-hypa-052ad8-mopo123-gmailcoms-projects.vercel.app/wireframes/experimental/frame.html?phone

### What changed

**Question steps**
- **Phone:** each step is full screen. A pinned bar holds Back, Step N of 3 and the progress bar, and it holds still during the push between steps. It sits 16px below the top of the screen.
- **Choices:** there is no Skip. With no team picked, the foot says "We'll add every NSW match in your plan." The dates step has no note on a phone.
- **Plan bar and rail:** neither shows until the questions are answered.
- **Desktop:** the lead and answer columns are centred, on one line with the tabs and the foot.
- **Team grid:** it lays itself out again once its width arrives. On an iPhone it could open with every card piled at the left edge.

**The plan page and the Your plan sheet**
- **Opening sentence:** later rounds sit on a quiet line of their own, and knockout names have no comma ("Round of 16 (match 1)").
- **No team:** every NSW group match inside the days is on the plan, and the sentence counts them. A same-day clash is named on the day's block.
- **One ideas engine:** the page list and the sheet's Suggest ideas share one placement.
  - Suggestions are spread across the cards and dated.
  - Each day lists its ideas in order: the ones for that day, then repeats from the base city, then the other host city.
  - Suggest ideas is drawn only where something fits.
  - An add confirms once, with the toast and Undo.
- **Watch days** are days whose only match is interstate:
  - they read "Watch day" and "Played in Adelaide. Watch it in NSW.";
  - they keep their free blocks and Suggest ideas;
  - they offer the nearest sample fan zone. Once added, it takes the blocks around kick-off.
- **Timeline:**
  - a tap on a day keeps the ribbon in view, and the height glides after a zoom;
  - zooming picks no day, and the wedge holds your trip in place;
  - slivers draw no labels;
  - a free day or a day outside your days gets its own card text;
  - later-round names sit under the axis, inside the margins, and stages on neighbouring days share one name;
  - the full-width view fills its box;
  - the desktop rail fits the trip.
- **Elsewhere:** a match day keeps one travel time. Home's filters scroll in one row, the All matches row runs to the edge, and desktop ideas sit two to a row.

**Docs**
- **DESIGN.md** now describes the high-fidelity prototype. Detector findings went from 9 to 3 on the page, with no drift, and from 534 to 70 across the folder.
- **CLAUDE.md check 4:** check every instance and variation of what you touch.

### Catch-up done
- **Full behaviour suite:** 247 passed, 4 skipped. The Experimental spec is now 19 tests, 10 of them new, and it passed twice in a row.
- **Reduced motion** across the changed flows: nothing animates. That covers the deal, the push, the dot flight and the timeline zoom.
- **Annotations:** the question steps, ideas, the waiting list, a new "Watch days and no team" entry, and the timeline.
- **README:** the session's changes are recorded, along with a "For later review" note.
- **Removed:** the plan bar's "Added to …" flash (`tp.stayFlash`, `sbFlash`), the old weekday-only `dayWord`, the empty-ideas `.rb-none` style, and `watchFree`.

### Not done, for the next session
- **Ticket code:** the old ticket logic is still spread through `v1-teams.js` and `v1-third-half.js`. That includes the "away" blocks, "(your ticket)" and "Off this map: you're in [city]". Tickets can no longer be set, but taking the code out is a refactor, not a tidy.
- **Old ideas engine:** the old per-day ideas engine (`freeBody`, `ideasFor`, `SUGG`) still runs to feed `FREEINFO` for the plan bar's markers, but nothing shows its suggestions. Fold `FREEINFO` into the new engine and remove it.
- **Clash rule:** it still counts interstate matches. For example, Sat 16 Oct says "Matches in 2 cities" for Argentina v Fiji in Adelaide plus England v Wales in Sydney, which no longer fits "we don't assume they travel".
- **Watching on two-match venues:** a venue picked from a list showing two matches takes no block. Only single-match screenings, including the fan zone offer, take blocks.
- **Desktop teams step:** the hand of cards is 420px inside a 520px column, so that step sits about 25px left of the shared centre. The dates and stay steps line up exactly.
- **Home team cards:** in the grid on Home they still have uneven heights. They are placed by script.
- **Toast on mobile:** flagged for later review.
- **Detector:** the sidecar (`.impeccable/design.json`) was not regenerated, and about 50 one-off values are still flagged.
- **iPhone grid fix:** not yet confirmed on a real iPhone.
