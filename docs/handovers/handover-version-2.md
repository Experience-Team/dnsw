# Handover: Version 2 and Drop goal

24 November 2026 (Sydney), end of the second session of the day. Repo `Experience-Team/dnsw`. Merged this session:
#627 to #640. Open at hand-over: #641 (see "Open at hand-over" below). Pull main before starting
(`git fetch origin main`) and compare against `origin/main`. Branch used: `claude/exciting-feynman-ozw38w`.

This covers Version 2 only. Options A to C have their own handover, `docs/handovers/session-handover.md`, from another session.

**Read this first.** The section "This session" below is the newest. Where an older section further down says
something different (a close cross top right, Save and Saved, See the places on the pitch, Replay on Home, "Version 2
has no Your plan"), this section wins.

Preview (the user can only open this Vercel project):
`https://dnsw-git-claude-exciting-feyn-7506a6-mopo123-gmailcoms-projects.vercel.app/wireframes/prototype-pick-your-team-v2.html?phone`
(`&reset` for a first visit).

## This session (24 Nov, #627 to #641)

### What Version 2 is now

- **Home** (from Options A to C), in this order: hero, Read before you go, the team cards, the map, Play, At a glance
  (a carousel with dots on phones), FAQs, updates, share. Header: host city lockup far left, logo beside it, menu far
  right. The menu has Home, Plan your 3rd half, Play Drop Goal, Your plan (once something is added) and a reviewers'
  Reset prototype.
- **Play section:** a self-playing teaser (plays once each time it comes into view; hover replays on desktop; no
  Replay button), Play now, and the quieter Or see all the places, which opens the places list over the whole screen
  with no pitch, team screen or practice kick, and needs no team.
- **The game layer** (`#v2-play`): Back with an arrow top left, How to play (?) top right. Escape and the phone's back
  button close it. Closing it with a result card or the places open puts them away. `?view=kick` opens it once and is
  then taken off the address, so a refresh shows Home.
- **Team first:** a team is compulsory. No team: a one-tap team screen on the pitch. Then a practice kick the first
  time (table, kicker's line and ? hidden until the game is ready; Too soon and Too late lines; it never fails), then
  the game. "Kicking for [team] · Change" on the pitch.
- **A goal** lands on a place near where the team plays in NSW, or on one of the team's watch parties if it has no NSW
  match (sample data, contract §20). The card: picture, or a team-colour poster with the name when there is none;
  Add; MATCH, FITS, TRAVEL. On phones the card has its own close cross and Back steps aside while it is up.
- **See the places is not offered inside the page's game** (the user asked). The list opens from Home only. The game
  on its own address still has it.
- **The caption above the kick bar** types itself out each time it changes.
- **Your plan** (`v2/v2-saved.js`): a simple saved list of places, watch parties and articles. Button bottom right on
  phones, in the header on desktop, shown only when something is added. Sheet: Remove with Undo, Clear all behind a
  confirm, Save & share as a level inside the sheet (Copy plan, Email, Add to maps, Add to calendar for watch parties
  only, Download table, Copy for a spreadsheet). In the game, "[n] added · Your plan" on the card and in the places
  list opens the same sheet over the game. Articles have Add buttons. One word everywhere: Add and Added.

### Decisions the user made this session (don't reopen)

- Prototypes are for approval, not a development hand-off: polished at 390 wide and on desktop, no 320px work.
- Team compulsory; Every NSW match removed; watch parties for teams with no NSW match (the January brief).
- Practice kick on the pitch in place of the rules screens; first time only; can be skipped.
- Home stays as brought in from Options A to C (the critique's "game is hard to find" was declined).
- No Replay button on the teaser. Back, not a cross, on the game. On phones the card closes with its own cross.
- Your plan: only added places, watch parties and articles; picking a team adds nothing; desktop button in the header;
  calendar for watch parties only; "Your plan" in the menu; Add, not Save.
- See the places hidden inside the game.

### From the design critique (`.impeccable/critique/`, 28/40), still open

- **The kick window has a cliff** (P2): reactions over about 280ms always fall short. The user chose "adapt after two
  short misses" but it has not been built.
- **Exits inside the game** (P2): Change has no "keep my team"; Escape on the team screen closes the whole game; ? on a
  result card drops the card; a card cannot be reopened after Kick again.
- Smaller: the Rocks card says the match is at Stadium Australia but travel is from Sydney Football Stadium; Blue
  Mountains (90 minutes) is listed as near the matches; the Nation table resets on reload; the hero picture is a
  football ground and is used three times; "Plan your 3rd half" under the map only scrolls up to the cards.

### Known rough edges

- A place with no team, or no match in its city, says "A free day around Sydney" in Your plan.
- Long one-word names (Parramatta, Cabramatta) are small in the posts.
- On desktop the Your plan sheet rises from the bottom centre like a phone sheet, and the places list rows stretch the
  full width.
- A team with no NSW match sees only its two watch parties under Or see all the places.
- In low fidelity the caption above the kick bar can wrap to two lines for long team names and touch the KICK label.
- Inside the game there is no way to see every place without scoring; that route is Home's.
- The caption types on every change, so several times during one kick. The user was asked whether that is too busy
  and has not answered.

### Catch-up done before this handover (24 Nov)

1. Full behaviour suite run once: 111 passed (Version 2 and Options A to C).
2. Tests added for everything built this session that had none: 25 new tests in
   `tests/regression/v2.behaviour.spec.js` (79 in that file now). They caught one real bug, now fixed: after a pick
   the team cards' line read "England addedd:".
3. Low fidelity and reduced motion checked once across Home, the team screen, the practice kick, the pitch, a result
   card, the places list and Your plan. One fix: Your plan's posters and pictures are grey blocks in low fidelity.
4. Annotations and `v2/README.md` updated; this handover rewritten at the top.
5. Unused styles removed: the old rules screen's rules in `v2.css`, and one unused icon in `result.js`.

### Skipped, and still not done

- **Keyboard-only walk-through** of Your plan, the places from Home and the phone card's close cross. Focus return is
  tested; arrow keys, tab order and a focus trap in the Your plan sheet are not.
- **Screenshot baselines:** none on main, so the screenshot check is red on every PR for that reason only (paused by
  the user, below). The new screens have no visual tests.
- **Download table and Copy for a spreadsheet** in Save & share are checked as present, not clicked, in tests.
- **Toasts and the Save bar** (interaction checks 10 and 11) were deliberately not used in Your plan: the count line
  and Undo confirm changes where the person is. Agreed with the user before building.
- **Flow chart** for Version 2: paused by the user (below).
- **`v2-plan.js`** (the day-by-day plan copied from Options A to C) and the hidden planner markup are still in the
  page, unused. Left in place because the copied scripts lean on them.
- **The game on its own address** (outside the page) still says See the places and has no Back button; only the page's
  game was changed.

### Open at hand-over

- **#641** (open): See the places hidden inside the game, the typed caption, and this catch-up (docs, new tests, the
  caption fix). The user merges PRs themselves, usually within minutes. If it has merged, restart the branch from
  `origin/main` before the next change.
- **Waiting on the user:** whether the typed caption is too busy during a kick; whether the phone card's cross should
  do something different from Kick again; whether See the places should come back on the result card.

### Ways of working agreed this session

- `CLAUDE.md` now has a **How to work** section (what to do on every change, what to leave for the catch-up, and the
  catch-up steps before a handoff), the Back button exception in interaction check 7, and a sideways-scrolling sweep
  in check 6. Follow those.
- One commit and one push per user message; draft PR; subscribe to it; send the phone link once, only when the
  `mopo123-gmailcoms-projects` build is Ready. Never share the other Vercel project's links.
- The preview host is not reachable from the cloud session, so readiness comes from the Vercel bot's PR comment.
- Links ending `&view=kick` open the game once and then drop the flag; give the plain `?phone` link unless the game
  itself is what changed.

## Paused by the user (24 Nov): don't start these unless asked

1. **Screenshot baselines.** Main has no `tests/regression/__screenshots__/`, so on every PR the screenshot check
   fails with "No baseline yet" (about 120 rows: 100 for Options A to C, 20 for Version 2). The smoke tests are
   unaffected and pass. The fix is a PR with the `approve-baselines` label, merged only once the checks rerun green.
   It is the user's call. Until then, say once per PR that the red check is only missing baselines, and don't repeat it.
2. **Flow chart.** The brief asks for Play to show "saves into plan". `flow-chart.html` and `flow-chart-planner.html`
   belong to Options A to C, so under the version rule Version 2 would need its own. Ask before building.

## Still to do from the Drop goal brief

- **prototype-polish pass on the game screens** (the brief's "At the end of the whole build"). Done 24 Nov, in
  `game.css`, `game.js` and `result.js` only:
  - A tap on the pitch no longer leaves the keyboard's focus frame round the screen (`.is-keys`, set by a key press
    and cleared by a press).
  - Save and Saved are one width, and Share the table holds its width, so nothing beside them moves.
  - See the places always has a count line ("Nothing saved yet", then "1 saved to your plan"), so the first save
    doesn't push the list down. It slides away when closed, and a tap during that reaches what is under it.
  - Pressed and hover states on every button; the bookmark pops as it fills; GOAL lands with a small pop.
  - Spacing snapped to the 4px scale; motion and radius tokens in `game.css`.
  - Fixed: opened on its own in a window 700px or wider, the empty result card covered the game from the start.
- **Flow chart:** paused (above).
- Everything else in `docs/drop-goal-brief.md` is built.

## The practice kick (24 Nov, after the January brief)

Decided by the user, don't reopen:

- **Home's team cards** stay as they are (several, with Clear all). With any team picked on Home the game's team
  screen is not shown; the first team picked is the kicker and decides what a goal lands on.
- **Team screen is one tap** (`v2/v2-onboard.js`): a tap picks the team, "Kicking for [team]" shows for about half a
  second, the pitch opens. No Continue, no disabled state. "No team? Pick the one you'd like to follow." stays.
- **On the pitch:** "Kicking for [team] · Change" beside the logo. Change opens the team screen; a tap there makes
  that team the kicker and keeps the other teams picked on Home.
- **Practice kick** (`v2/drop-goal/game.js`, `window.__dgPractice`) replaces the rules screen, its picture and
  Replay: Tap to drop, the ball stops at the bounce in the KICK zone, Tap now to kick, a goal at normal speed that
  does not count, then "You've got it. This time it won't wait: tap as it bounces." Skip is on it. First time only
  (`v2:v2ob-seen`); the ? beside the cross replays it. Each prompt is announced; nothing in it is timed.
- **Click with a mouse:** the game's own words and the practice prompts say Click where they say Tap.
- **What a goal lands on** is now said on the line above the timing bar, at rest (my recommendation, built).
- **Polish, not hardening:** the user wants it polished on a phone and on desktop, with no time spent on 320px.

Where the sections below mention the rules screen, Two taps to kick, Continue, or Skip on the onboarding, this replaces
them.

## The January brief (24 Nov): team first, then what we show for that team

Decided by the user, don't reopen: a team is compulsory before playing (an agreed exception to experience principle 2,
recorded in CLAUDE.md); Every NSW match and the Third Half kit are gone from Version 2; a team with no NSW match gets
watch parties on the same card as a place; watch party data is invented sample data.

- **Team compulsory:** `v2/v2-onboard.js`. With no team, every route into the game (Play now, the menu, the picture,
  `?view=kick`) leads to the team screen; its button is off with "Pick a team to continue" until a card is picked. Skip
  skips the rules only. The game is not loaded until there is a team (`v2/v2-view.js`).
- **Every NSW match:** hidden in `v2/v2.css` wherever the copied scripts draw it, and dropped from saved state on load
  (`v2/v2-teams.js`). The copied planner code still contains it.
- **The kicker decides:** the first picked team. Plays in NSW: places near its stadium (as before) plus a MATCH row with
  its next NSW match, from the fixtures. No NSW match (nine teams): its watch parties, each once before a repeat.
- **Watch parties:** `v2/drop-goal/watch-parties.js`, 18 invented records, one in Sydney and one in Newcastle per team,
  public precincts and fan sites only. Contract §20 (new): `match` and `location` are the new fields; the rest mirror §19.
- **Home's animation** wears the picked team's kit, or Australia's before a pick.
- **Known gap for the team, not solved:** a watch party is tied to one match, so its card goes stale once that match has
  passed.
- **Out of scope for January:** other NSW matches around theirs, places between Sydney and Newcastle, community and food
  by nation, the planner, the flow chart, screenshot baselines.
- **Still in the code but unreachable from the page:** the game's no-team path (default kit, places from both cities),
  when `v2/drop-goal/index.html` is opened on its own without `?team=`.

## Home, the menu and the full-screen game (24 Nov, after #627)

- **Home** is brought in from Options A to C unchanged. Version 2 has its own copies of the scripts it needs
  (`v2/v2-teams.js`, `v2-third-half.js`, `v2-map.js`, `v2-plan.js`, `v2-home.js`; globals renamed `tp*` to `v2*`).
- **Planner out, by the user's choice:** the plan bar, Plan around your matches, and Add to my plan and I have a ticket
  on a match sheet are hidden in `v2/v2.css`. The copied code still builds them, so bringing the planner in later is
  mostly a matter of showing them. The cards' caption still says a pick adds matches "to your plan": raised, not decided.
- **Menu** (the user: "we can refine this later") replaces the three tabs: Home, Plan your 3rd half (jumps to that
  section of Home), Play Drop Goal.
- **Play now** opens the game as a full-screen layer (`#v2-play`, `v2/v2-view.js`). Ways out: the cross top right,
  Escape, the phone's back button. Focus and the page's scroll come back as they were. `?view=kick` opens it directly.
- **How to play:** Home's Play section shows the game playing itself (`v2/drop-goal/index.html?demo`) in place of the
  still: a ring at each of the two taps, on a loop, only while on screen, with Pause; still under reduced motion.
- **Onboarding** (`v2/v2-onboard.js`): the first time the game is opened, one rule screen, Two taps to kick, with the
  game playing itself once and each press marked and named, and a team screen first when no team is picked
  (skippable). On a touch screen the words and marker say Tap; with a mouse, Click, with a pointer. Skip on every
  screen; first time only (`v2:v2ob-seen`), then the ? beside the game's cross. The user first chose two rule screens,
  then asked for Score to find a place to be folded into the first (24 Nov). The game's own words still say Tap on
  desktop: raised, not decided.
- **Team screen on the pitch:** the onboarding's team cards sit on the game's field (green and lines; greys in low
  fidelity), with small text on dark chips.
- **Result on phones:** the card slides up and pushes the field off the top in one movement; the top is Kick again
  alone, in a row clear of the page's ? and cross. From 700px wide it is unchanged (posts and place beside the card).
- **Teams:** Home's picks go to the game (`?team=`); the review-only Kicker's team list in the left panel is gone.
- **Saves:** the game and the team cards share `v2:tp-pick-v1`; the page merges the game's saves as they happen.

The sections below describe Version 2 before this; where they say the phone holds only Drop goal, or mention the
Kicker's team list or `v2:dg-team`, the above replaces them.

## What Version 2 is

`public/wireframes/prototype-pick-your-team-v2.html`: a fresh prototype, separate from Options A to C
(`prototype-pick-your-team.html`). It uses the same styles, components and data, and none of their behaviour.

- **Tabs:** Version 2, and a dashed Iterations placeholder that isn't a link. The phone-view Settings menu lists links
  only.
- **The way back:** Version 2 links to Version 1 (Options A to C) once, from its left panel above View on your phone
  ("Open Version 1", 24 Nov, at the user's ask), styled in `v2/v2.css`. Not in its tabs or phone Settings menu.
- **The way in:** Options A to C link to Version 2 once, from their left panel above View on your phone ("Open
  Version 2", added on 24 Nov at the user's ask). Not in their tabs or their phone Settings menu. Its styles sit in
  that page's `<head>`, so `shared.css` is unchanged.
- **Rules:** `public/wireframes/v2/README.md`, and since #624 a standing rule in CLAUDE.md. Work on one version never
  edits another's files or a shared one (`shared.css`, `themes/hifi.css`, `pv-device.js`, `concepts-*.js`). Copy into
  `v2/` and change the copy. Classes and globals start `v2`. Shared data files are read only.
- **Saved state:** a `<head>` script files every key under `v2:`. Reset and `?reset` clear only `v2:` keys. Inside
  the game's frame (which isn't shimmed) keys are written with the `v2:` prefix by hand.
- **Iterations:** a saved iteration is a frozen copy with its own file, folder, storage prefix (`v2-i<n>:`) and
  screenshots. The steps are in the v2 README. None saved yet.
- **The phone** keeps the id `tp-phone`, so copied components keep their shared styles. It holds only Drop goal, in a
  frame (`#v2-game`) that fills it.
- **Left panel, review only:** a Kicker's team list (no team, Every NSW match, or one of 24 teams), kept under
  `v2:dg-team`. It stands in for a team picker, which Version 2 doesn't have yet. Not shown in phone view.

## Drop goal (`public/wireframes/v2/drop-goal/`)

Brief: `docs/drop-goal-brief.md`. Style reference: `docs/drop-goal-style.png` (left: result, right: kick screen).
Mechanic: concept lab card 10 (`dnsw-discovery-gallery.vercel.app/concept-lab/cards/5c-dropgoal.html`; the fetch
tool strips its script, so download the raw HTML to read it).

| File | Holds |
| --- | --- |
| `index.html` | The kick screen, result screen and See the places markup. Loads the shared `../../concepts-fixtures.js`. |
| `game.js` | Timing, judging, drawing, kicker poses, the nation table, Share the table, input, and the theme and annotations sync from the page. |
| `result.js` | Which place a goal lands in, the result card, See the places, Save. |
| `places.js` | The 10 places (§19 destinations, fixtures only). Edit freely. |
| `kit.js`, `kicker.js` | Trimmed copies of Options A to C's `drop-goal/js/teams.js` and `rig.js`. |
| `game.css` | All styles, both themes, as tokens. |

**Address:** `?team=Wales,Japan` (a comma list of picked teams; the first kicks, all choose the places and FITS).
`Every NSW match` or no team gives the default green and gold kit and places from both cities. Opened on its own,
`?theme=hifi|wireframe`. In the frame it follows the page's theme and Annotations.

### How it plays
- **Two taps:** tap (or Space, Enter) to drop the ball, then tap again as it bounces. The big line follows the taps:
  TAP TO DROP, then TAP TO KICK while it falls, then KICK NOW (on yellow) while a kick would score, in step with the
  bar's yellow KICK zone. One tap alone says "No kick. Tap once to drop, then again as it bounces."
- **Timing** (`T` in `game.js`, seconds from the first tap): release 0.12, fall 0.6, so the bounce is at 0.72. A goal
  is 0.15 after the bounce, give or take 0.15 (0.72 to 1.02). Card 10 used 0.04 and 0.1, which closed before most
  people could react to the bounce; the user couldn't score until this was widened. Early is wide, late is short. The
  boot swings on its own at 1.14.
- **Goal:** +3 on the nation table (sample scores) for the first picked team, the place framed between the posts,
  then the result screen 1.2s later. A tap during that skips straight to the result.
- **Miss:** a friendly line, the next ball comes by a pass, and a tap takes it at once.

### Result screen and See the places
- **Result:** pitch with the framed place and Kick again on top, then the card in violet, orange and green borders:
  photo, "The ball landed in ...", name, Save (bookmark), tags, description, FITS, TRAVEL (estimate), See the places.
  Stacked on phones, side by side from 700px. Escape or Kick again goes back.
- **See the places:** a full-screen layer, open from the kick screen and the result without playing. The picked
  teams' places come first, then "See all 10 places", with Save on every row. Close cross top right, Escape closes it,
  and focus goes back to the button that opened it. The page's Settings icon hides while it's open, as it sits where
  the cross goes.

### Places
- **10 places, five per host city.** Sydney: Cabramatta, Blue Mountains lookout, Bondi to Coogee walk, Parramatta,
  The Rocks. Newcastle: Newcastle Ocean Baths, Hunter Valley, Nobbys Beach, Port Stephens, Lake Macquarie.
- **Which set:** the cities the picked teams play in, from the fixtures. With both cities, each round starts two from
  the next match's city for every one from the other. That changes the order, never how often a place is shown.
- **Rotation:** every place in the set once before any repeat, never the same place twice in a row. Kept per visit in
  sessionStorage `v2:dg-rotation`.
- **FITS:** "Sat 16 Oct: before or after England v Wales" from the picked teams' fixtures in the place's city, else
  "A free day around Sydney" (or Newcastle).
- **Data:** six descriptions come from the destination pages (`concepts-destinations.js`). Cabramatta, Newcastle Ocean
  Baths and Hunter Valley use card 10's lines, marked `sample`. Tags and travel times are sample. Only Newcastle Ocean
  Baths has its own photo; Bondi and Port Stephens use stand-ins (marked); the rest show a drawn placeholder. The repo's
  Hunter pictures are of named wineries, which the no-businesses rule excludes.
- **Known trade-off:** a one-city fan only sees that city's five places after a goal. The rest are behind "See all",
  so exposure across all 10 depends on which teams people pick. Raised with the user; not decided.

### Save
Writes Version 2's own copy of the planner's saved state, `v2:tp-pick-v1`, in the same shape as Options A to C's
`tp-pick-v1`: `{ added: [{ id: 'kick:<place>', kind: 'kick', title, day: '', unplaced: true, kick: { place, host_city } }] }`.
Version 2 has no Your plan yet, so nothing shows it except the Saved button and the count in See the places. The user
chose this over writing into Options A to C's state.

### Data contract
§19 (destinations) gained `tags`, `host_city`, `image` and `travel_from_ground`, all `gap` with empty states. FITS is
worked out from the fixtures, not held. Approved by the user on 24 Nov.

### Accessibility (WCAG 2.2 AA)
- **Keyboard:** Space or Enter plays. Tab goes from the pitch to Share the table, then See the places.
- **Screen readers:** the pitch's label explains the two taps. A polite live region (`#dg-say`) announces each goal
  (the place, points and table position), each miss, each save and Share the table. Table rows read "5, Portugal
  (your team), 41 points".
- **Contrast:** the pitch is `#55944a`, a shade darker than the reference's `#64a355`, so the large cream type, posts
  and bar reach 3:1. Small text on the pitch sits on dark chips. The bar's inside is dark so the yellow zone shows.
  GOAL is cream with a yellow underline.
- **Reduced motion:** the drop stays (the timing needs it). There's no flight, frame fade, +3 pop or card transition,
  and the result opens straight away.
- **Share the table:** copies a line. If copying is blocked, it shows the line selected under the button and says so.

## Tests

`tests/regression/v2.behaviour.spec.js` (54 tests) and `v2.visual.spec.js` (kick, kick with a team, Settings, result,
places; both themes at 390 and 320). Run `npx playwright test --project=behaviour tests/regression/v2.behaviour.spec.js`.

- **Human pace:** three tests use real mouse clicks at 0.76, 0.9 and 0.98s and must score. Since #624, CLAUDE.md
  check 4 says to test at a person's pace: the earlier tests pressed at the perfect moment and passed while nobody
  could score.
- **Result-card clicks** wait for the card's entry animation to finish (`score()` in the spec). During its 80ms delay
  it holds still but invisible, and a click under load could land as it moves.
- **Screenshots** are stable run to run locally, but baselines only count from the CI Docker image, so never commit
  local ones.

## Decisions the user made (don't reopen)

- Version 2 is separate from Options A to C; build Drop goal there, in its own folder, shown in a frame.
- Port card 10's mechanic. The one departure is the wider kick window, after the user couldn't score.
- The kick screen opens on TAP TO DROP, not the brief's TAP TO KICK, after the user tried one tap and couldn't score.
- Save writes Version 2's own copy of the state, not Options A to C's.
- Phone result is stacked and scrolls.
- The 10 places above, five per city.
- §19 contract fields as above.
- Nation table under the logo on phones (the reference has it bottom right on a wide screen). "TAP TO KICK" and
  "KICK AGAIN" in IBM Plex Mono, matching the reference rather than the brief's "condensed".
- Skin follows the existing game's rule: only a blue or green from the team's palette, slate where there's neither.

## Ways of working with this user

- **They test on a phone only.** The desktop viewer shows little. Share the phone address:
  `https://dnsw-git-claude-optimistic-he-5dec6a-mopo123-gmailcoms-projects.vercel.app/wireframes/prototype-pick-your-team-v2.html?phone`.
  On a new branch, copy the slug from the mopo123 Vercel bot comment; never share the moniquepompe project's links.
  If a change doesn't show, a reload clears the old copy.
- **Merging:** they mark PRs ready and merge within minutes, often before the checks finish.
- **CLAUDE.md:** propose wording for a new rule and wait for approval before editing. Rules for the phone are in the
  twelve prototype interaction checks; read them first.
- **Stop and show:** when a brief or your reply asks questions, don't commit until they're answered. A stop hook will
  ask you to commit; explain why you won't.
- **Write in UK English** and keep em dashes to a minimum.
