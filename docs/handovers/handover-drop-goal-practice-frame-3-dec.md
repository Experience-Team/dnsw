# Handover: Drop goal's practice kick in its own frame, invite links, 3 Dec 2026

Two pull requests, both merged: #769 and #772. This catch-up has its own pull request.
Dated notes are at the end of `docs/history/phase-1.md`, `phase-2.md` and `experimental.md`.

## What was built

### Invite links and Phase 1's empty plan (#769)

- **A shared link opens the team pick, then the practice kick**, not the onboarding. Share gives the game's own address with
  `?invite`, which keeps the link preview and redirects to the page's game.
- **Phase 1's empty Your plan** drops Play now and Or see all the places; over the game it keeps only Back to the game.

### The practice kick in its own frame (#772, now in all three prototypes)

- Built for Experimental first, then rolled out to all three through the Drop goal master (asked for: "Apply this update to
  the master component so it rolls out to all versions").
- A full-width yellow **PRACTICE KICK** banner with Skip practice, and "Doesn't count. The ball waits for you." under it.
- A dashed yellow border round the game while the practice is on.
- The headline counts the steps: **Step 1 of 2: tap to drop**, then **Step 2 of 2: tap to kick** (click with a mouse).
- A **finger** (a pointer with a mouse) on the ball, labelled Tap 1 then Tap 2, with a gentle press every 1.2s and the ring
  pulsing. It glides from step 1 to step 2 and goes once the kick is taken. Hidden from screen readers.
- **Lights off, lights on:** a dim pitch with no floodlights for the practice; when Now for real comes up, two floodlights
  show at the top corners and the pitch goes to its match colour over 0.6s.
- **The caption clears once the practice kick is taken** (it said Still waiting under Kicked).
- The `PRACFRAME` setting that kept it to Experimental is retired, with the small yellow Practice panel it switched back to.
  The components page's test bed toggle is now "The practice kick", which starts the practice in any prototype.

## Catch-up done

- Full behaviour suite: 427 passed, 4 skipped, none failing.
- Tests: `shared-components.behaviour.spec.js` covers the frame, the finger, the lights and Skip in every prototype;
  `v2-team-screen.behaviour.spec.js` expects the step wording.
- Annotations updated on the Phase 1 and Phase 2 pages, and `v2/README.md`.
- No leftover styles or code from the old panel.

## Skipped, still not done

- Reduced motion: on hold (CLAUDE.md, from 2 Dec 2026). The frame has reduced-motion handling and a test, not rechecked.
- `public/wireframes/sandbox/README.md` still describes the old PRACTICE panel. The sandbox is an older prototype, so it was
  left as it is.
- CI flake: Phase 1's "picking animates the change" test failed once on CI and passed on a re-run. It counts animations
  straight after the tap, so it is timing-sensitive.

## Links

- Phone preview (mopo123): `https://dnsw-git-claude-confident-car-0bd03a-mopo123-gmailcoms-projects.vercel.app/wireframes/prototype-pick-your-team.html?phase=1&reset`
  (also `phase=2` and `phase=experimental`). Keep `&reset` to see the practice, which shows only the first time.
