# Handover, 1 Dec 2026

The session ran 30 Nov to 1 Dec 2026. It covered Phase 1 (Version 2, `v2/`), with a few agreed changes to Phase 2 (Version 1, `v1/`) and Experimental (`experimental/`).

## What landed

PRs 719, 721, 723 and 724, plus this wrap-up.

### Phase 1 (Version 2)

- **Pick a team.** The grid stays after a pick, with the team marked. Under it sit "Follow no team", then the team's card in the colourway and their matches by date.
  - The card shows the flag, a countdown to their next NSW match, and In NSW or Interstate tags on the matches.
  - Tapping another team switches straight away.
  - A pick made on the page glides down to the map, whose heading takes focus, with no toast. A shared link or a saved pick lands at the top.
- **For [team] tags.** These sit on the headings of sections that change with the team. The team's flag also marks its rows in the match list.
- **The map.**
  - Ideas is a layer, on from the start. Fan zones and pubs is a second layer, sample data, Phase 1's own copy in `v2/v2-fanspots.js`.
  - A pin opens a details sheet in Phase 2's layout, with Add under the picture.
  - Add puts the item in Your plan, using the new kinds `v2idea` and `v2spot`.
- **Go beyond the match** is a row of cards that scrolls sideways. It runs to the screen's or window's edge, and each card says how far the place is (a gap field).
- **Make more of match day is hidden.** It stays in the file.
- **Take your plan with you** replaces Going with friends, following the wireframe.
  - The card says what the plan holds.
  - Share and export options opens Your plan at its share step, with Phase 2's options and groups.
  - On the desktop layout the Share row is left out.
  - Copy link carries the plan as `?plan=`, restored in the page's head.
  - Calendar and maps each get a link per app.
  - Your plan opens at 88% height.
- **Desktop.**
  - Your plan floats at the bottom right.
  - The FAQs, Take your plan with you and updates are full-width bands.
  - Hidden sections stay hidden. A guard in `v2.css` overrides `shared.css`'s `display: grid` on the old planner sections, which had put a second team picker and map above the footer.
  - `prototype-pick-your-team-desktop.html` shows Phase 1 at 1440 × 900, scaled to fit, so the desktop layout shows whatever the window size or zoom.
- **Cards.**
  - The team grid's cards are one height.
  - Drop goal's team screen measured its lent hand while it was still styled for Home's single row, so on desktop its rows folded together. It now measures again, but only while on screen and at most three times. An earlier version of the fix re-measured every frame while hidden.

### All three viewer prototypes, as agreed

- **One newsletter sign-up.** The page's "Get Rugby World Cup updates" stays. The footer's two blocks are gone (Phase 1, Phase 2, Experimental).
- **Team grid cards are one height** (Phase 1, Phase 2, Experimental).
- **The idea sheet's Add** sits under the picture, on the right (Phase 1, Phase 2, Experimental).
- **The hidden-sections guard** is in Phase 1 and Phase 2 only.

### Wrap-up

- **README and annotations.** The Phase 1 README and its annotations (Pick a team, the map, Go beyond the match, Take your plan with you) are updated.
- **Unused code removed.** The old pick toast and the Change state are out of `v2/v2-phase1.js`, the flag-flight styles are out of the CSS, and the dead Share this page handler is out of `v2/v2-home.js`.
- **New tests.** One newsletter sign-up, even grid cards, desktop Your plan position, Drop goal's desktop fan, the desktop page, and the idea sheet's Add in Phase 2.

## Still not done

- **Experimental** has the same desktop leak: a second team picker and map above the footer. The user chose Phase 1 and Phase 2 only.
- **From the hierarchy critique.** The latest score is 26/40, saved in `.impeccable/critique/`.
  - Take your plan with you says "3 matches" while the map says "1 in NSW".
  - With no team, the match list is about 3,000px long.
  - Headings carry one weight, and the phone's gap between families is 64px against desktop's 48px.
  - The hero and the team card show two countdowns (304 days and 320).
  - The FAQ questions skip from h2 to h4.
  - The email placeholder contrast is 4.3:1.
- **CLAUDE.md check 8.** A pick now moves the page, at the user's ask, but the intro line ("Tap your team and this page fits itself around them") doesn't say so. Rewording was offered.
- **Toasts on a phone** can sit partly under the Your plan button. This was already the case. CLAUDE.md check 11 wants them above it.
- **Phase 2's other sheets** (place near the stadium, product, fan zone) keep Add at the foot. Only the idea sheet was asked for.
- **The viewer's monitor button** still opens the full-window `?phone` link, not the new desktop page.
- **Earlier handover items still open** (see `handover-30-nov.md`):
  - unverified fixtures;
  - visual baselines;
  - `scripts/archive-snapshot.mjs`;
  - CLAUDE.md check 6 wording.

## Tests

The full behaviour suite was run once for this wrap-up: 266 passed and 4 skipped. That run started before the wrap-up's
own edits, so the specs those edits touched were run again afterwards (`v2-phase1`, `v1-phase2`, `v2`, `catchup-26-nov`):
125 passed and 1 failed. The failure was the new test for Your plan's desktop position: it measured the button while it was
still rising into place. It now waits for the button to settle, and passes three runs out of three.

Not done in this wrap-up: the reduced-motion check across this session's changes.
