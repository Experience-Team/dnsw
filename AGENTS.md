# DNSW: rules for everyone working in this repository

This is the one rules file for every coding tool and person: Codex and most tools read it directly, and Claude Code reads it
through `CLAUDE.md`, which imports it. Code comments and older docs that cite "CLAUDE.md" mean these rules. Edit this file,
not `CLAUDE.md`. A decision agreed here holds until it is changed here.

Start each session by reading `docs/handovers/current.md`.

## Working together

At the start of work in this repository, read and apply both files relative to the repository root.

- [Working Together skill](.agents/skills/working-together/SKILL.md)
- [DNSW working agreement](docs/working-together.md)

If `$working-together` is absent from the skill list, open the files directly. The skill lives in the hidden `.agents` directory. Check the paths in this checkout before reporting a missing skill or asking someone to supply it.

Use the current brief and respect the status of each decision. Keep draft proposals open for discussion.

### Before responding to each request

Reopen the Working Together skill and apply its role check before answering any new exploration, recommendation, review or implementation request. Include follow-ups and discussion-only prompts, even when the user says “without building anything”. Do this automatically without waiting for someone to invoke `$working-together`.

Start each new exploration with the skill’s brief role acknowledgement. Flag any overlap before offering solutions or making edits. Carry the user’s stated role forward until they explicitly change it.

# Standing rules

- `docs/product-data-contract.md` is the source of truth for all product page fields. Do not invent fields. If a field is needed that is not in the contract, stop and ask.
- Fields marked `gap` in the contract do not exist in live data. They render from fixtures only, and every module must define its empty state explicitly.
- Fields marked `unverified` must not be built against until confirmed.
- `public/wireframes/` and `src/` are separate deliverables. `src/` is the CJM and research tool. Do not add product page code to `src/`.
- When a brief ends with stop-and-show, do not commit, open a PR, or merge until the person has answered any questions raised. A stop means stop.
- Each prototype version keeps to its own files. Work on one version never edits another's files or a file they share
  (styles, scripts, data); it copies what it needs into its own folder and changes the copy (see
  `public/wireframes/v2/README.md`). A component that several prototypes have is kept once, as a master in
  `public/wireframes/masters/`, which no prototype loads: each prototype has its own copy, made with `npm run component:copy`,
  and a change goes into the master and is copied to every prototype that has it, never made in a copy by hand.
  `npm run component:check` reports any copy that differs (see `public/wireframes/masters/README.md`). The one page that
  loads masters is the components page's test bed (`masters/bed.html`), which draws a master on its own to show its
  settings and saves only under its own `mb:` prefix (agreed 2 Dec 2026).
  The one folder the prototypes share is `public/wireframes/assets/` (pictures and fonts). Files are only ever added to it,
  under new names; never changed or removed, as every prototype and the archive use them.
  `tests/regression/components.behaviour.spec.js` fails if a prototype loads any other file from outside its own folder.
- **The old Phase 2 is archived (4 Dec 2026).** It lives only at `public/wireframes/archive/2026-12-04/phase-2/`. The live
  prototype has Phase 1 and Phase 2 (the folder `experimental/`, named Experimental until 4 Dec 2026), and `?phase=2` and old
  `?phase=experimental` links open Phase 2. A master change is copied to those two only.
- Archive folders are never edited. A snapshot under `public/wireframes/archive/<date>/<version>/` stays exactly as it
  was archived: no fixes, no tidying, no find-and-replace across the repo that reaches into it. Each copy loads only
  files inside its own folder and keeps its saved state under its own storage prefix, and
  `tests/regression/archive.behaviour.spec.js` fails if a file in it changes or reaches outside it. To bring an archived
  version back, restore it onto a branch (`npm run archive:restore -- <date>/<version>`, steps on
  `public/wireframes/archive/index.html`). The one file there that changes is `archive/index.html`, when a snapshot is
  added.
- **Retired parts are removed, not hidden.** When a section, control or feature is retired, delete it, along with the
  code, styles, data, tests and annotations only it used, in that version's own files. Git history and the archive keep
  the old version, so nothing is parked "for when it comes back". Hide something only while it waits for a state that
  will show it, such as a toast, an empty state, a closed sheet or a step not reached yet. A hidden part is still live
  code, and a layout rule can show it. For example, on desktop the shared stylesheet gave the old team picker and the old
  "Where the matches are" a grid layout, which overrode `hidden`, so both showed near the foot of Phase 1 and Phase 2.
  Before removing something, move anything inside it that is still used elsewhere. For example, the team hand had to be
  rehomed before the old team selector went. Tests check what actually renders, not just what lacks the hidden attribute.
- **Phase 1 is a January release with little logic.** The articles come first below the hero and intro, and they are
  the same for everyone: a team pick never changes them. The team picker filters the matches, puts that team's matches
  in Your plan (those outside NSW show their city; where to watch them waits for data) and sets the team in Drop goal. Don't propose
  moving or personalising the articles, or features Phase 1 has no data for (where to watch for teams with no NSW
  match, tickets); record them in the annotations as later phases instead.
- **The Phase 1 development handoff is paused (started 9 Dec 2026, paused 12 Dec 2026).** While Phase 1 is a fallback (next
  entry), don't do its handoff work (documentation, WCAG 2.2 AA, 320px reflow checks, data switches). A Phase 1 part waiting for its
  data (for example fan zones and pubs) still counts as waiting for a state, so it stays hidden, not removed. The plan is
  kept for if it restarts: the Phase 1 handoff plan (https://claude.ai/artifact/7fmPFjuSsD8K7DRU2oLt1h), and
  `docs/phase-1/architecture.md` maps how Phase 1 is built.
- **Phase 2 is the main focus (agreed 12 Dec 2026).** Keep Phase 1's shared components up to date with any changes made in
  Phase 2 (a master change is copied to both), but otherwise Phase 1 shouldn't slow things down or use unnecessary credits.
  It is now a fallback option, tidied up only if it has to be.
- Phase 2 is for approval, not a development hand-off. Spend the time on what an approver sees: it looks and
  feels polished on a current phone (390 wide) and on desktop. Don't spend time on hardening a developer would do
  later. For example, don't check or fix Phase 2's layouts for a 320px device.

# Previews

- Share preview links only from the Vercel project the user can open (`mopo123-gmailcoms-projects`), in chat and in PR
  descriptions, and point to the page that changed. Another Vercel project also deploys this repo, and its previews are
  behind sign-in for that account, so its links ask for access.
- When a change alters what an existing address does (a flag added, a default changed, a theme moved behind `?tools`),
  say which links already shared now behave differently, and give the new form. For example, links ending
  `?theme=hifi` on the plain prototype address opened in low fidelity after the two addresses were split; high
  fidelity now needs `?tools&theme=hifi`.
- Since 23 Nov the prototype has one address: high fidelity with every control. `?tools` is no longer needed. Since
  29 Nov it is high fidelity only: the High fidelity switch is gone and `?theme=` is ignored, so an old
  `?theme=wireframe` link opens in high fidelity.

# Adding standing flags

When the user gives a new standing flag, a correction, or a "you missed X" as a specific example:

1. **Don't add it verbatim.** Work out the underlying principle the example is an instance of, and word it so it
   applies beyond the one case. Keep the user's example as a short "for example" if it helps.
2. **Fit it into the existing structure.** If an existing category or numbered check already covers the principle,
   extend or sharpen that entry rather than adding a near-duplicate. If none fits, propose a new category.
3. **Show before saving.** Present the proposed wording and where it will go (which section, new or amended entry)
   and wait for the user's approval before editing this file. Fixing the issue itself does not need to wait.

# How to work

**Reduced motion is on hold (from 2 Dec 2026, until the user says otherwise).** The prototypes are for approval, so don't
build, check, test or fix reduced-motion behaviour, and don't list it as owed in catch-ups or handovers. Where a rule below
mentions reduced motion (checks 4, 10 and 11, the catch-up list), skip that part. Existing reduced-motion code and tests
stay as they are: don't remove them, and don't spend time on them when they fail.

**Focus states show (filming ended 9 Dec 2026; the sheets that hid them were removed 12 Dec 2026).** The prototypes
are for approval, so don't spend time on focus-ring styling beyond checking that what shows isn't broken.

**During a session**

Keep doing, on every change:
- Look at it before handing over: screenshots on a phone at 390 wide and on desktop, in high fidelity, in each state
  the change touches.
- Use the changed flow once, start to finish, with real taps or clicks at a person's pace.
- Run only the tests that cover what changed, and fix anything that fails. A test waits for the page to settle
  (`settled()` in `tests/regression/helpers.js`) before it measures, never a fixed time, unless the test is about time. A
  test for a component in `masters/` goes in its shared spec, so every prototype runs it.
- Start from the latest main (merge it in first), and keep a pull request to one piece of work, merged before the next
  starts, so parallel sessions don't edit the same files.
- The behaviour tests run on every pull request. Merge only once the check is green; a red check is fixed before
  merging, not after. For example, on 2 Dec a pull request merged while its check was still running, and main stayed red
  until the next one fixed it.
- Say plainly what changed and anything that looks off.

Leave for the catch-up, unless the change is about one of them:
- The full behaviour suite, and writing new tests.
- Reduced motion and keyboard-only checks.
- The annotations, README and handover.
- Tidying unused styles or code.

Keep it short:
- One commit and one push per message from the user. Several small changes in one message are built and checked
  together.
- Reports say what changed, what to look at, and anything to decide.
- Don't report preview builds as they progress. When a pushed change's preview is ready, send one push notification with
  the preview link to the page that changed (from the Vercel project in Previews, using the address Vercel reports), and
  give the same link in chat. One notification per push, never for a build that failed or is still running; a failed build
  is fixed first, then the notification is sent for the build that works.

**Catch-up, before a handoff**

When the user asks for a handoff or a handover, or says "wrap up", do this first:
1. Run the full behaviour suite once and fix what it finds.
2. Run the Screenshot check on main, and give the person the list of changed screens and its baseline PR to merge.
3. Add tests for anything built this session that has none.
4. Check reduced motion once across what changed (on hold, see above).
5. Update the annotations and README.
6. Remove unused styles and code left behind.

Then write the handover in `docs/handovers/current.md` (see "Handing over" below), and list in it anything skipped that
still isn't done, so the next session knows.

If a session looks like ending without a handoff, say once what catch-up is still owed.

**Handing over**

People and several coding tools (Claude Code, Codex and others) work in this repository, and none of them can see another's
chat or memory. So what the next person needs lives in the repository:
- `docs/handovers/current.md` is the live handover. Read it at the start of a session. Update it before ending one, and
  whenever a pull request opens or merges: what is merged, what is open and waiting on whom, what is owed, and any decision
  waiting on someone. Keep it to the current state; git history keeps the old ones.
- A decision agreed in conversation is written into this file (see "Adding standing flags"), and given a test where it can
  be tested, so it holds whichever tool or person works next.
- Every pull request follows the template (`.github/pull_request_template.md`).

# Prototype interaction checks

Lessons from things the user had to point out. Check every prototype change against all of them before committing.
When the user says "you missed X" (or corrects something they expected you to catch), propose a lesson for this
list as set out in "Adding standing flags" above, and add it once the user has approved the wording.

1. **Movement can be followed.** Anything that moves because of a tap or click glides so the eye can track it from
   start to end (for example a picked card travelling to the middle of a fan). Check motion frame by frame, not only
   where it ends up; a front-loaded curve such as expo-out that covers most of the distance in the first few frames
   reads as a jump.
   A header or bar that hides on a scroll down and shows on a scroll up moves with the scroll: it rises by as much as
   the page rises and comes back as soon as the page goes down again, never a timed slide that starts after a
   threshold. What sits under it follows it, and when scrolling ends part way it settles fully shown or fully hidden.
   For example, the Version 1 / Version 2 bar slid out on a 240ms ease after a threshold, which read as a jump.
2. **Choices behave like what they mean.** An option that stands for "none" or "any" replaces specific picks, and
   picking a specific item replaces it, so the two never mix. An option that adds to the picks (such as Every NSW match
   beside your teams, agreed 14 Dec 2026) sits alongside them and never clears them.
3. **Every multi-select can be cleared.** If people can pick several things, give them one action to clear them all
   and start again, shown only once two or more are picked; with one, unpicking it already starts again. For example,
   Clear teams on Home (agreed 3 Dec 2026).
4. **Walk every combination before handing over.** Pick, unpick, mix, clear, change your mind, reload, keyboard only and
   reduced motion. Use every control from every place it appears and in every starting state: inside sheets and stacked
   sheets as well as on the page, and before a team is picked as well as after. Check every instance and variation of
   what you touch. When a change or a check covers a component, first list every place it renders and every form it
   takes (phone and desktop, in the rail and enlarged, in a sheet and on the page, each zoom level or state, empty,
   short and long content), then check each one. Looking at one instance is not checking the component. For example, the
   timeline in the Your plan sheet, the desktop rail and the desktop full-width view; fixing its zoom levels in the
   sheet and rail left the full-width view as one empty card 1,300px wide. Press it twice to check it can be undone. Use
   each control again after it has been used, and treat a tap differently from keyboard focus: a tapped button keeps
   focus, and focus rules meant for the keyboard must not catch it (for example, tap the floating tab bar, then scroll;
   it must still shrink). Make several changes in a row and check that every status or summary line describes the latest
   one, not the one before. Fix the gaps you find rather than leaving them for the user to spot.
   Use it at a person's pace, not a script's. Drive it with real taps and clicks, with the delays a person has (reacting
   takes about 0.2 seconds), not with events fired at the ideal moment. Anything that asks for timing or skill must be
   winnable by someone reacting to what is on screen. For example, Drop goal's kick window closed before most people
   could see the ball bounce, so nobody could score, while tests that pressed at the perfect moment passed.
5. **The movement that matters is obvious, not just present.** A change the user should notice must be clear at real
   size and speed. When a whole group moves together (a fan turning, a list shifting), the item the user acted on
   gets lost, so single it out: lift it, scale it, bring it above its neighbours, then settle it. Judge it from a
   strip of frames at real size, not from numbers that only prove it moved.
6. **Content fits its window, with even breathing room.** Nothing the user is meant to see is cut off by its
   container at rest (a card corner, a shadow, a lifted item), and the space above and below it is even. Size the
   container from the content's real extremes in every state it can be in (dragged to either end, picked, lifted,
   focused), not from a guess, and measure the rendered result. Clip only the sides that are meant to run on (a fan
   or carousel running off the edge); let a brief lift or pull rise out of the box rather than reserving space for it.
   A carousel, or any row that scrolls sideways, is never clipped by the page margins or a column: on a phone it runs
   to the screen's edge, and on desktop to the window's edge, past a fixed-width column if it sits in one (agreed
   25 Nov 2026). The first item lines up with the margin or the column, and the next one peeks. For example, the
   Sydney on social posts stopped 24px short of the screen edge on a phone, and at the column's edge on desktop.
   Text meant to sit on one line (a tab label, a slogan line, a button) holds on one line in every theme and font,
   at 390 wide and on desktop, not only in the theme being worked in; the wireframe's system font is wider than the high
   fidelity one, and a page-wide rule can let text wrap.
   Anything pinned to the bottom of the screen (a bar, a sheet's foot, the Kick bar, the plan bar) has a faint 1px top
   rule in the soft line colour, so it reads as sitting above the content that scrolls under it.
   Nothing scrolls sideways unless it is meant to (a carousel, a fan that is dragged). Anything that reaches past the
   screen's sides on purpose, such as turned cards or a wide picture, is cut there, not scrolled to. Before handing
   over, sweep every screen the change touches at 390 wide for anything that can be dragged sideways, inside sheets
   and full-screen layers as well as on the page. For example, the team screen in the game could be dragged 16px
   sideways because its fan of cards was wider than the phone.
7. **Patterns go everywhere they apply, and the scope is agreed first.** When a brief changes one instance of something
   that appears in several places (a component such as a date picker or a match card, or a cue such as an icon, a
   confirm step or a focus rule), first list every place it appears and ask which to update. Then change them all in
   one pass, and say which were left and why. For example, the calendar icon belongs on every button that sets or
   changes dates, not only the prompts; the card-fan icon on every Pick your teams prompt, the hero button included;
   every close cross sits in the same corner (top right, 16px from the edge) on every sheet, stacked sheet and
   full-screen layer, except a full-screen layer that takes over the page (the game, and Your plan on a phone) and a
   step that takes over such a layer or the desktop plan panel (Sort your ideas opened from the plan), which use Back
   with an arrow, top left, so it isn't read as closing a card or sheet inside it (on phones, a card that fills the
   screen inside such a layer has its own close cross, top right, and Back steps aside while it is up); the same step
   opened over the page (Sort your ideas from Home's badge) is a sheet and keeps its cross; and the date picker
   updated to Figma 372:3060 on the page should have been checked against the days sheet and the plan before
   building.
8. **The page only moves when people expect it to.** A control never scrolls or jumps the page to another section
   unless its label says it will take you there (for example "See where to watch in NSW", "Skip the map"). Anything
   that asks for input or shows more detail opens where the person is, in a sheet or an expanding panel, and closing it
   returns focus to what opened it. When an action changes content above the person, hold the page so what they were
   looking at stays put. For example, "Staying longer? Set your days" used to scroll down to the date fields; it now
   opens the calendar in a sheet.
9. **Check the build against the whole brief before handing over.** Go through the brief line by line and say what is
   done, what is deliberately not done yet and why (a stop-and-show step, an open question, a conflict with these
   rules), and what is next. When a brief is built in steps, say at each stop which steps remain. For example,
   stopping after steps 1 and 2 of a five-step brief without saying so left the user to find "a lot is missing".
10. **One rule for more detail inside a sheet.** A tap inside a sheet does something people can predict.
    - **Inside a sheet, always drill down.** Any link to more detail (a venue, a match, a place, an idea, the next step
      of a choice) slides across inside the same sheet, with a back arrow.
    - **Stack only over a full-screen layer, or take it over.** A sheet opened from the open plan (full screen on a phone, the rail on desktop) or a full-screen map slides up over it,
      and the layer steps back. The layer counts as the first level, so there are never more than two. A task that
      works through several items in turn (Sort your ideas) takes over the layer's own box instead, with Back top left,
      so the plan never has a sheet and a second dark area over it (agreed 17 Dec 2026).
    - **The same thing opens the same content everywhere**, whether it is tapped on the page, in the open plan, on a map
      or in another sheet.
    - **Controls.** The close cross (check 7) closes the whole sheet, drill levels and all; over a layer it closes the
      sheet and leaves the layer open. A back arrow sits top left, only below the first drill level. Escape and the
      grabber go back one step. Focus returns to whatever opened the level just closed.
    - **A tap outside closes it.** A tap or click anywhere outside a sheet closes everything, whether or not a dark area
      sits behind it (a sheet inside a game or frame counts too); tapping another control closes the sheet and then does
      what that control does. Four exceptions:
      - **Unconfirmed input.** A sheet holding something the person hasn't confirmed yet (the days sheet before Use these
        dates, a half-typed field) never throws it away silently: it keeps the input for when the sheet reopens, or an
        outside tap does nothing.
      - **Confirm steps.** On a confirm step such as Clear plan, a tap outside only ever means Cancel, never the
        destructive action.
      - **Drags that end outside.** A press that starts inside the sheet (a slider handle, the grabber, a map pan) and
        ends outside it is not a tap outside. Judge by where the press started.
      - **Panels beside the page, and full-screen layers.** The desktop plan rail stays open while the page next to it
        is used, so clicking the page does not close it. A full-screen layer has no outside to tap.
      For example, the Drop goal result card had no backdrop and closed only with its cross or Escape.
    - **Changes say they're kept.** Where a change in a sheet applies at once (Add, a ticket, a team), the first change
      pins a bar to the sheet's foot with a line naming the latest change and a Save button. Save does exactly what the
      close cross does, so closing any other way loses nothing; it is there because on a phone the confirmation is often
      out of view and the cross reads as cancel. The bar stays while drilling down from that sheet and is gone when the
      sheet next opens. A sheet that holds changes until confirmed (the days sheet's Use these dates) keeps its own
      button instead. Save belongs on sheets where several changes build up and the confirmation can be out of view
      (the match sheet). A sheet whose one change is confirmed in place, such as the line on the Drop goal card, needs no
      Save. For example, adding a screening in a match sheet showed its line only below the fold. A step that takes over
      a layer pins its own foot instead of a Save bar: its main action (Put on) beside Done, which does what Back does,
      with the latest change named above them (the sorter, 17 Dec 2026).
    - **Grabbers work.** Every grabber on a sheet, stacked sheet or layer responds to a tap and to a drag. A tap, or a
      drag past a third of the height (or a flick), goes back one step, closing the sheet at its first level; a
      shorter drag springs back. A sheet with two heights is the exception: it opens full, a tap on its grabber switches
      between the heights, a drag down moves it to the short height and a further drag or a flick closes it. Use two
      heights only where the short height lets people see what the sheet is about (for example, the Drop goal result
      card on phones shrinks so the landing shows on the pitch). Nothing draws a grabber that does nothing. For example, the stacked sheets' grabbers
      ignored a tap, and page sheets drew a grabber that could not be dragged.
      Your plan on a phone is a full-screen layer, not a sheet: it grows up out of the plan bar, has no grabber, and Back
      (or Escape) folds it back into the bar (agreed 17 Dec 2026).
    - **Motion.** A drill-down pushes in from the right and goes back to the right. A stack slides up and the layer
      behind steps back. Reduced motion swaps in place. Announce "[name], details opened." and "Back to [title]."
      A sheet holds its height while drilling down. Each level fills the height the sheet opened at, so only the
      content moves, never the sheet's edge. A taller level scrolls inside it. Going back keeps the same height. The
      height changes only when the sheet first opens or closes. For example, a venue drilled from Where to watch
      shrank the sheet to its short content, which read as a jump.
      **Sideways between equals.** Previous and next between items of the same kind (stops on a route) is not a
      drill-down: the content slides in from the side it comes from (previous from the left, next from the right)
      inside the sheet, which holds its height. There is no back arrow; the buttons name where they go and hide at
      either end, and screen readers hear the item and its position ("Taree, stop 4 of 10").
    - For example, Escape on an idea's details closed the whole ideas sheet instead of going back to the list.
11. **A change that lands out of view is confirmed where the person is.** When something a person does changes a part
    of the page they can't see from where they are (another section, their plan, what's behind a sheet), confirm it
    with one toast. Run this check on every new or moved control, not only on toasts already there: ask what it
    changes beyond itself, and whether the person can see that from where they are. For example, I have tickets on a
    match row changes the plan, Where to watch and Around your matches, all out of view, so it needs a toast like the
    match sheet's. Don't use a toast when the change already shows itself where they acted, for example a pick that
    offers Undo, a marker settling on the plan, dates showing under the slider they are dragging, a sheet's Save bar
    naming the change, the sorter's foot naming what was put on, or an add on Home that flies on an arc into the 3rd
    half tab's badge (only the first save on the page also gets a toast, agreed 17 Dec 2026). A toast must never sit over the control someone is still using: if it would, leave it out. For
    example, setting your days on the page's date picker showed a toast that covered the slider before the page was
    scrolled down.
    - **Content.** One short sentence of body text saying what they did and, where it helps, where or when it landed
      ("Sydney Fish Market added to your plan, Sat 3 Oct."). No title and no second line: a toast is glanced at, not
      read. At most one link, and its label names where the change shows ("See Where to watch", "Open your plan"), so
      the sentence doesn't list sections and the page only moves when asked (check 8). A toast that repeats as someone
      adjusts something (setting days) updates in place rather than popping up again. No link inside a sheet that
      would open something over that sheet.
    - **Behaviour.** One at a time, and a new one replaces the old. It is small: it hugs its text, at body size. It
      stays 4 seconds, longer while hovered or focused, and a tap closes it. Its background is 90% opaque. It rises and
      fades in; reduced motion fades only. Don't make it a live region when screen readers already hear the change, so
      nothing is said twice.
    - **A toast belongs to the screen it appeared on.** When a sheet or layer opens over that screen, the toast goes
      away instead of sitting over the sheet. A toast raised inside a sheet stays with that sheet. For example, a
      ticket toast on the page disappears when a match sheet opens.
    - **Position.** Measured from the bottom of the screen: 16px on a phone, 24px on a desktop. It sits 12px above
      whatever is pinned to the bottom and showing on top there (a bar, a sheet's bottom row, a card, a prompt, the
      keyboard), and stacks above them when there are several. Anything covered by a sheet doesn't count. It follows
      these as they appear or go.
    - For example, setting your days from the days sheet or the plan shows "Your days are now 8 to 14 Oct." with a
      link, "See Where to watch". The toast sits above the Your plan bar, or above Save & share when the plan is open.
12. **Say what else a change will touch, before building.** When a brief changes shared behaviour (a state, a rule, a
    label, or a component used in several places), trace where else it shows up. With the scope check, list anything
    elsewhere on the site, the docs included (CLAUDE.md, annotations, the build log), that it will change, break or
    contradict. Do this before building, and add at hand-over anything more that turned up. For example, saving
    without a team changes the plan bar's copy and the Added labels and toasts on first-look saves, and its toast rule
    would silence toasts the page shows today.
13. **Look, don't only measure.** Check every change by eye from screenshots at 390 wide and on desktop, in each state
    the change touches. Use `?phone`: without `?phone` the phone frame stays 358 wide at any window size.
    Measurements back up the look but don't replace it. Optical alignment (centring, padding, indents, even gaps) is
    judged from the rendered pixels, because fonts and their metrics differ between themes and devices. For example,
    the Add buttons measured as centred but read low in one font, and the card text measured fine but sat 4px in from
    its title.
    A row is checked in the states where it has content, not only at rest: lines that appear after an action (a
    ticket marked, a team picked, something saved) are opened and looked at too. In any row that pairs an icon with
    text, the icon's centre sits on the first line's centre, and a link or button inside a sentence takes the
    sentence's line height, never a standalone button's minimum height. For example, the ticket lines in Where to
    watch sat 8px below their icons because the match name, a link inside the sentence, kept a button's 36px height.
14. **Following a team shows its matches; a ticket says they're going.** Every match of a followed team stays visible
    wherever matches are listed (Calendar, List, Where to watch), with or without tickets and whether it's in NSW or
    interstate, because people plan where to watch as much as what to attend. Ticking, a ticket or an explicit add marks
    attendance: only that changes counts, clashes, the route on the map and what is shared. Unticking a match never hides
    it; it goes back to being shown for reference. For example, unticking Japan v Samoa took it off the calendar entirely
    while Japan's interstate match stayed, so a fan couldn't plan a watch party for it (agreed 24 Dec 2026).

# Build notes

Implementation lessons that testing caught; they are about the code, not the experience.

- Code that measures layout (fitting text to a width, sizing a panel) skips anything hidden, where widths read as
  zero, and re-runs only when the measured width actually changes, never on its own height changes. For example, the
  slogan fit measured the planner while another tab was showing and shifted it 6px on every return.
- Find an element that can be lent to another part of the page (moved into a sheet or another tab while it shows
  there) by its id, never by the section it usually sits in. For example, Reset broke on Home because it looked for
  the team picker inside the planner while Home had borrowed it.

# Experience principles

Apply these to every flow in wireframes and prototypes, and flag any brief or design that breaks them,
even when not asked.

1. **Reward early, then build on it.** Give people something useful as soon as possible and let each
   extra input improve it, rather than holding results back until a form is finished. Reveal options
   and detail as they become relevant, not all up front. For example:
   - A trip planner shows suggestions from the first choice (a region, a date or an interest) and
     refines them as more is added, instead of opening with a long questionnaire.
   - Search and listing pages show results straight away and offer filters alongside them, rather than
     asking for filters before showing anything.
   - Product and event pages lead with what helps someone decide (when, where, price, why go) and keep
     the fine print behind an expand or further down.
2. **Don't make people do the work.** Ask only for what the next step needs. Prefer sensible defaults,
   inferring from what they have already done, and asking later over asking now. Make an input optional
   whenever the result still works without it. Before adding a required field or step, check whether it
   can be defaulted, inferred or deferred. For example:
   - Saving or shortlisting works without an account; ask people to sign in only when they want to keep
     or share the list.
   - Carry choices forward: a region or date picked on one page is already set on the next, not asked
     for again.
   - Newsletter or enquiry forms ask for the minimum (often just an email) and gather preferences later,
     once there is a reason to.
   **Exception, agreed 24 Nov 2026.** An input can be required up front when the result can't be worked out
   without it and there is no sensible default. Keep it to that one input, say why on the screen, and say what to
   do if the person has none. For example, Version 2's Drop goal asks for a team before playing, because what a
   goal lands on depends on the team: the button is off with "Pick a team to continue", and the screen says "No
   team? Pick the one you'd like to follow."
3. **Accessibility target: WCAG 2.2 AA, not AAA.** Size controls to AA: at least 24px to tap (2.5.8), with
   36px as the usual button height, rather than the 44px AAA size. Don't pad tap areas out to 44px. For example,
   buttons in the Pick your team prototype were moved from 44px to 36px.
4. **White space groups what belongs together.** Use one spacing rhythm on Figma's scale (4, 12, 16, 20, 28, 52, 100,
   plus 8 and 64 where Figma has no step; agreed 14 Dec 2026), so distance shows how things relate: tight inside a
   component (4 to 16px), 20 to 28px between parts of one family, 52px between families and before each section's rule,
   and the largest break after the hero. Pairs that belong together sit closer than their
   neighbours (a slogan and its event line). Prefer space to boxes and dividers for grouping. For example, the hand of
   cards, the map and the match cards read as one block until 48px separated them.
