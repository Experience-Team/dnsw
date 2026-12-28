# Current handover

The live state of the work, for whoever picks it up next: a person, Claude Code, Codex or another tool. Read it at the start
of a session; update it before ending one and whenever a pull request opens or merges (`AGENTS.md`, "Handing over"). Keep it
to the current state: git history keeps earlier versions.

Last updated: 28 Dec 2026, after PR 995.

## Focus

- Phase 2 (`public/wireframes/experimental/`) is the main focus, for approval: polished on a 390-wide phone and on desktop.
- Phase 1 (`public/wireframes/v2/`) is a fallback: only keep its shared components in step with Phase 2.
- Reduced motion is on hold.

## Merged recently (24 to 28 Dec 2026)

- **995** Screenshot baselines covering 990, 991 and 994, and this handover brought up to date.
- **994** Team selection, the three answers agreed 27 Dec 2026: Add team opens the same team list as Change your teams (the
  fan sheet is removed); small text on orange and team codes on purple are true black; each team change is said once, beside
  Save.
- **993** One rules file for every tool: the rules moved to `AGENTS.md`, `CLAUDE.md` imports it; this live handover; a PR
  template.
- **992** `AGENTS.md` pointed Codex at the project rules.
- **991** A followed team's matches stay in the Calendar, List and Where to watch, ticked or not (check 14).
- **990** Team picking with several teams in Phase 2. **989** Phase 2 no longer freezes when the viewer's panel folds.
  **987** Team names stay whole on narrow phones.
- **988** Screenshot baselines after the catch-up (17 Phase 2 screens).
- **986** Catch-up for 19 to 24 Dec: tests, annotations, README, unused styles.
- **985** Every Phase 2 test fails if the page throws a script error.

## Open

- Nothing open from these sessions. Check GitHub for others' open pull requests before starting.

## Owed and waiting

- **Branch protection (needs a repo admin):** make the Smoke tests check required on `main`, so a red pull request can't be
  merged by any person or tool.
- **Who can agree a rule:** the team to decide who approves changes to `AGENTS.md`; `docs/working-together.md` has a
  placeholder for agreeing roles at kickoff.
- **To look at, not changed:** white text on purple (article category chips, purple button hover) is 3.8:1, under AA's 4.5:1 at
  small sizes.
- **To look at, not changed:** in Your plan's Map view with nothing planned, a Harbour Square Fan Zone pin shows.
- **Phase 1 swipe smoke test:** failed once; only look into it if it fails again.
