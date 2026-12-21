# Prototype regression checks

In CI, Playwright retries each failed behaviour test once in a fresh worker. Check **Passed on retry** in the job summary and inspect both attempts in the report. A second failure blocks the check. Local runs and screenshot checks have no automatic retries. Use `--retries=0` to measure first-attempt reliability in CI.

Checks that a change to Version 1 (`public/wireframes/prototype-pick-your-team.html`, was Option C; Options A and B are archived, see `docs/archive-options-a-b.md`) has not broken another theme or state. Two suites: the behaviour tests run on every PR (`.github/workflows/regression.yml`), the screenshots once at the end of a session (`.github/workflows/screenshots.yml`, see below):

- **Visual** (`visual.spec.js`): the screenshots compared pixel for pixel with the baselines in `__screenshots__/`.
  Version 1 (`C-` in the file names), both themes (hifi, wireframe), 390 and 320 wide, in these states: Home, Plan tab with nothing
  picked, one team card picked, two cards picked, the Tickets and Your days steps, the page once done and its Your answers level (Change in the open plan), the open plan, a match
  sheet and the Settings menu. Page states are captured at their full height; sheets and menus at the screen's size.
  Files are named `<option>-<theme>-<width>-<state>.png`.
- **Version 2** (`v2.visual.spec.js`, and the behaviour tests by area: `v2.behaviour.spec.js` for setup, `v2-home`, `v2-team-screen`,
  `v2-game`, `v2-plan` and `v2-phase1`, sharing `v2-helpers.js`): `prototype-pick-your-team-v2.html`, a separate
  prototype. Screenshots of each state built so far (`v2-<theme>-<width>-<state>.png`), and smoke tests that it keeps
  apart from Version 1: only its own tabs, none of their behaviour scripts, its own saved state, and no links
  between the two. Drop goal's kick screen: the team's kit, a goal, a wide and a short kick and what each announces,
  reduced motion, and the team choice kept under `v2:`. See `public/wireframes/v2/README.md`.
- **Phase 2** (`experimental.visual.spec.js`, 13 Dec 2026): the before picture for the move to the high fidelity design.
  On a phone (390 x 844) and desktop (1440 x 900): the four questions, the open plan as Calendar, List and Map, a day, an
  idea, a match and Share, each as the screen shows it, and Home and the plan page a screen at a time, top to bottom
  (`p2-<size>-<state>[-n].png`). A PR meant to change nothing (tokens mapped to today's values) proves it here; a restyle
  shows exactly which screens it moved. Drop goal playing itself on Home is covered in every shot.
- **Test bed** (`masters.visual.spec.js`, 13 Dec 2026): each master drawn on its own on `masters/bed.html` on a phone, as it
  opens (`bed-<component>.png`), so a change to a master shows before it is copied. Drop goal's bed (the game) is left out.
- **Viewer** (`shell.behaviour.spec.js`): `prototype-pick-your-team.html` holds Phase 1 and Phase 2 as tabs, each in a
  frame (`...-v2-frame.html`, and `experimental/frame.html`, which the other specs open directly). The old Phase 2 was archived
  on 4 Dec 2026, and Experimental took its name and `?phase=2` the same day; `?phase=experimental` opens it too. The tabs and the full and
  reduced tags, the old addresses (`?flow=a`, `prototype-pick-your-team-v2.html`) redirecting with their flags and
  `#hash`, each version keeping its place when you tab away and back, and nothing scrolling sideways on a phone.
- **Archive** (`archive.behaviour.spec.js`): each frozen copy under `public/wireframes/archive/<date>/<version>/`
  references and loads nothing outside its own folder, every file is unchanged since it was archived (checksums in its
  `archive.json`), its saved state stays under its own prefix (and its Reset clears only that), and the viewer's left
  panel links to `archive/index.html` once, below View on your phone.
- **Shared components** (`components.behaviour.spec.js`, `masters.behaviour.spec.js`): every copy matches its master in
  `public/wireframes/masters/`, no prototype loads a master or a file outside its own folder, and the components page and its
  test bed (`masters/bed.html`) draw each master on its own, save only under `mb:`, and switch the Sheet frame's settings.
- **Behaviour** (`behaviour.spec.js`): pick, unpick, Clear all, Every NSW match, reload, Reset prototype and `?reset` in
  Version 1, and `?flow=c`, the old `?flow=a` and no-flag addresses opening Version 1, `?phone` and `?theme` doing their jobs.

Every test fails on a console error or an uncaught error.

## Running it

```bash
npm run test:regression
```

`npm run test:behaviour` runs the smoke tests alone; `npm run test:report` opens the last report. Run on a laptop, the
visual suite fails on fonts alone: baselines are only valid from the Playwright Docker image CI uses
(`mcr.microsoft.com/playwright:v1.63.0-noble`). To compare locally, run inside that image:

```bash
docker run --rm --ipc=host -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.63.0-noble sh -c "npm ci && npx playwright test"
```

## On every pull request: behaviour tests only (since 14 Dec 2026)

The **Prototype regression** workflow (`.github/workflows/regression.yml`) runs the behaviour smoke tests on every pull
request (about 7 to 8 minutes). It does not compare screenshots: every PR that changed a screen on purpose needed
its baselines remade (two more runs of about 8 minutes each), and two such PRs open at once conflicted on the images.

- **A red check is fixed before merging.** The PR comment and the job summary name each failing test; the run's
  `regression-report` artifact has the trace and screenshots.

## Writing a test that stays steady (2 Dec 2026)

- **Wait for what you measure, not for a time.** Before measuring layout, `await settled(page)` (helpers.js): it returns once
  everything in the phone (landmarks, list items, inline styles, scroll positions, animations) has held still for 300ms. A
  fixed `waitForTimeout` is too short on a slow CI machine and too long everywhere else. Keep a fixed wait only where the
  test is about time: that nothing happens for a while, a person's pace (a drag, two presses), or a timed feature (a story
  that moves on after five seconds).
- **One file per area.** The big specs are split so parallel sessions rarely edit the same file: Version 2 by area (above),
  Experimental into its questions, `-plan` and `-home`. Add a test to the file for its area; shared set-up goes in
  `v2-helpers.js` or `experimental-helpers.js`.
- **A component shared between prototypes is tested once**, in a spec that reads `public/wireframes/masters/prototypes.json`
  (`where-the-matches`, `social`, `shared-components`), so every prototype with a copy runs it.

## The screenshot check, once at the end of a session (since 14 Dec 2026)

Run **Screenshot check** (`.github/workflows/screenshots.yml`) on main once the session's PRs have merged: from the
Actions tab (Run workflow), or

```bash
gh api -X POST repos/Experience-Team/dnsw/actions/workflows/screenshots.yml/dispatches -f ref=main
```

It compares every screenshot with the approved baselines in `__screenshots__/`. The job summary lists each state that
changed and the PRs merged since the baselines were last approved, so an unexpected change can be traced to its PR. The
run's `screenshots-report` artifact holds the expected, actual and diff image for each one.

If anything changed, the run remakes every baseline in the same Docker image and opens one draft PR with them (branch
`screenshots/<date>`, its body the same summary), and starts the smoke tests on it. Then either:

- **approve it**: every change was meant, so merge that PR; or
- **fix it**: a change wasn't meant. Fix it in its own PR, close the screenshot PR and run the check again once the fix
  has merged.

Nothing in it runs on a PR or on main by itself, so it never turns a check red. A regression is caught at the end of the
session rather than in its PR; the list of merged PRs is there to find which one.

## Keeping it steady

The page's clock is fixed at 23 Nov 2026, 10am Sydney time (the countdown and the map's daily order), `Math.random` is
seeded, storage starts empty, the pointer is moved off the page, and each shot waits until fonts, CSS animations and
scripted motion (inline styles, scroll positions, the place and size of every landmark) have stopped. While a shot is
taken, `screenshot.css` paints `will-change` layers with the page, drops finished transitions and draws the map's photo
pins without smoothing (they look a little grainy in the screenshots). Without those, Chromium drew the same page with
a pixel or so of difference between runs. The browser flags in `playwright.config.js` (no compositor-thread animation,
one raster thread) do the same job.

Building the suite caught one real bug: the slogan's fit sometimes measured the planner's hero with the fallback font
and never refitted, so it stayed 30.41px instead of 31px. It now refits when a font loads or when the hero shows again
after a fit was skipped while it was hidden.

The tests find controls by the prototype's own ids, classes and accessible names (`#tp-reset`, `.tp-card2`,
`.tp-fc-next`, `data-flow-tab`). Renaming one breaks its test: update the test in the same PR.

Upgrading Playwright: change `@playwright/test` in `package.json` and both `image:` lines in the workflow together, then
approve the new baselines.
