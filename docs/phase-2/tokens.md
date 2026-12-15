# Phase 2 design tokens

13 Dec 2026, groundwork for the high fidelity design. Phase 2's look is named in one file,
`public/wireframes/experimental/v1/tokens.css`, laid out as Phase 1's `v2/tokens.css` is
([docs/phase-1/tokens.md](../phase-1/tokens.md)). **The file is the source of truth for values**; this page explains the
layers, maps each Figma variable to what it drives today, and lists what is still to decide.

The file was moved out of `hifi.css` section 2 with no change to what the page shows: every role token computes to the same
value as before, and all 70 screenshots in `experimental.visual.spec.js` and `masters.visual.spec.js` match pixel for pixel.

## Three layers

1. **`--rwc-*`, the high fidelity Figma file** "Rugby World Cup" (`eWdZgcDTH8jnRMbkj0ocMV`; desktop `136:8567`, mobile
   `414:268`, Colour page `526:5614`), named as in Figma. Each is set to **today's value**, with the Figma value in its
   comment. Switching to high fidelity is a PR that changes these values alone, checked screen by screen.
2. **`--tth-*`, the earlier Landor draft** ("The Third Half design guidelines", file `LwBKfIftpu8erI6WGOi4W1`). The
   component styles still read these, so they stay, each pointed at layer 1.
3. **Role tokens** (`--c-*`, `--font-*`, `--fs-*`, `--fw-*`, `--radius-*`, ...): what components use, named for the job.

## Figma variable to role

| Figma variable | `--rwc-*` | Today | Figma | Drives today |
| --- | --- | --- | --- | --- |
| Off White | `--rwc-off-white` | `#faf7f0` | same | page and cards (`--c-surface`) |
| Black | `--rwc-black` | `#111111` | `#282926` | text, primary button, hero, outlines (`--c-ink`, `--c-btn`, `--c-line-ink`, `--c-focus`) |
| Black 70 | `--rwc-black-70` | `#2e2b27` | Black at 70% | secondary text (`--c-ink-2`) |
| Grey | `--rwc-grey` | `#625d55` | `#606060` | tertiary text (`--c-ink-3`) |
| Black 20% | `--rwc-black-20` | `#d6cfc1` | Black at 20% | dividers, soft fills (`--c-line`, `--c-fill-soft`) |
| Black 5% | `--rwc-black-5` | `#f1ece1` | Black at 5% | hover and subtle fills (`--c-surface-2`) |
| Yellow | `--rwc-yellow` | `#ecfe54` | same | tags, highlights (`--c-flash`) |
| Orange | `--rwc-orange` | `#ff4802` | same | the colourway (`--c-accent`) |
| Green, Purple, Taupe | `--rwc-green`, `--rwc-purple`, `--rwc-taupe` | same | same | other colourways |
| White | `--rwc-white` | `#ffffff` | same | nothing yet |
| Blue | `--rwc-blue` | `#0088ff` | same | nothing yet (Figma: Find out more links, the Plan your Third Half bar) |
| ABC Social Condensed, Social Mono | `--rwc-font-condensed`, `--rwc-font-mono` | IBM Plex stand-ins | ABC Social (trial) | all text (`--font-*`) |
| Bold | `--rwc-weight-bold` | 600 | 700 | headings and labels (`--fw-*`) |
| 16, 20, 40 | `--rwc-text-16`, `-20`, `-40` | same sizes | same | body, 20 headings, hero (`--fs-*`) |
| 14, 22, 30, 60, 70 | `--rwc-text-*` | Figma values | | nothing yet |
| spacing-3XS to 4XL | `--rwc-spacing-*` | Figma values | 4, 12, 16, 20, 28, 52, 100 | nothing yet |
| (no radius variables) | `--rwc-radius-none` | 0 | | square corners (`--radius-*`) |

## Decided for the switch (Mopo, 14 Dec 2026)

Switched on 14 Dec 2026 (the PR after PR 871), with these calls:

- Spacing: each `--space-*` step moved to the nearest Figma step: 4, **8**, 12, 16, 20 (was 24), 28 (was 32), 52 (was 48),
  **64**, 100 (was 96). Figma has no 8 or 64, so those stay. Raw pixel values in component styles are not touched yet.
- Type: 13 → 14 (`--fs-2xs`, `--fs-xs`), 18 → 20 (`--fs-lg-2`), 28 → 30 (`--fs-2xl`), Bold 600 → 700. Figma's line
  heights are in layer 1 but not yet read by the components.
- Black `#282926`; `--c-btn-hover` now a lighter mix of it (it was `#2b2b2b`, next to `#111`).
- Blue: Figma's `#0088FF` is 3.3:1 on Off White, below AA for text, so text links read `--c-link` `#0068c9` (5.1:1).
  Rule (agreed 14 Dec 2026): links are blue, actions are ink. A text link that takes you somewhere or opens more detail
  (a site, a sheet, a place, a match, a day, the map) is blue; a text button that acts in place (Remove, Move, Change,
  Clear, Undo, More ideas) stays ink. Both keep their underline. The selector list is in `hifi.css`.
- Buttons: `--radius-btn` is 0 in `tokens.css`. The top navigation's rounded segmented control is not a button and is
  unchanged.
- Cards (14 Dec 2026, Mopo chose Figma's layout): the article grid uses Figma's editorial card (`--card-*` in
  `tokens.css`): one column edge to edge on a phone, three columns on desktop, 2px Black rules between cards and columns,
  square pictures at 353:400, title 30 Bold, sell and read time 16/22. The At a glance cards' text panels are Figma's
  takeover card (`--takeover-*`): Yellow, Black text, title 40 Bold, 40px padding on a phone and 60px on desktop. Not in
  Figma, so unchanged: highlights, match day precincts, Go beyond, the team grid, match cards, plan cards.
- Accordion (14 Dec 2026, Figma Accordion 8:11): the Home FAQs (`--acc-*` in `tokens.css`). A 1px Black 20% rule under
  each question, Black and 3px (phone) or 4px (desktop) when open or hovered, drawn inside the item so nothing moves.
  Phone: question 18 Bold (Figma's one 18), answer 16/22. Desktop: 876 wide, question 30 Bold, answer 20/28. The master
  (`masters/faqs`) is unchanged; the styles are Phase 2's own, so Phase 1 keeps its FAQs as they were.
- Navigation (15 Dec 2026, Mopo chose Figma's bar, Figma Navigation 526:711): one row of colour blocks replaces the header
  (host city lockup and logo) and the dark capsule nav. Yellow logo block (stacked logo on a phone, wordmark on desktop),
  then Home purple, Plan your 3rd half orange, Play green, 22 Bold white capitals; 56px on a phone, 65px on desktop. The
  section showing has a 4px Black rule along its foot (Figma has none). It moves with the scroll and settles shown or
  hidden. Phase 2 no longer uses `masters/header`; Phase 1 still does.
- Trip planner primitives (15 Dec 2026, Mopo chose primitives first). Chips (stay picker, ideas filters, map switches):
  Figma's Pill, rounded, 1px Black 20%, Regular 16, 32px; picked fills Black. Tags: Figma's Tag, Black 5%, square,
  Regular 14 (chalk on an idea card's tinted panel). Add: outline button at 32px, 2px Black; Added fills Black. Close:
  square, Black 5%. Checkbox: square, 2px Black, ticked fills Black. Search field unchanged (its 1px Black edge keeps the
  3:1 a field needs). Tokens `--chip-*`, `--tag-bg`, `--add-h`, `--icon-btn`, `--check`. Phase 2 styles only.
- Sheet frame, toast and Save bar (15 Dec 2026, no Figma part; drawn from Figma's rules). Sheets, stacked sheets and
  desktop dialogs square; 1px Black 20% under the bar and over the Save bar (no shadow on the Save bar); grabber 40 x 4,
  square, Black 20%; scrim Black at 40%. Toast Black at 90%, square, white 16, link Bold, no shadow. A toast raised in a
  sheet now goes when that sheet closes (check 11). Tokens `--sheet-radius`, `--sheet-rule`, `--scrim`, `--toast-bg`.
  The open plan's own rounded top goes with the plan bar.
- Plan day (15 Dec 2026, no Figma part; the List row and day sheet from the plan-day master). List row dates and the day
  sheet's headings 20 Bold; Morning/Daytime/Night labels 14 (was 13); rows split by 1px Black 20%; the empty slot, added
  things, pictures, fan zone panel (Black 5%), menu and day marks square; Show more ideas a chip (Figma Pill). Idea rows
  inside a day go with the idea cards. Tokens `--pd-*`.
- Plan bar and tabs (15 Dec 2026, no Figma part). Bar square, 1px Black 20% top rule, no shadow; Your plan the sm outline
  button. Calendar / List / Map one segmented control (2px Black, Bold 16, picked view filled Black), made more prominent
  as round 2 testing asked.
- Idea cards and sheets (15 Dec 2026). Cards already took the tokens. Sheets' section headings (`.cn-pp-h`) 20 Bold; a
  sheet's kind line (`.tp-pm-type`) is the Tag; the match sheet's team buttons the 2px Black outline, square.

1. **Spacing matches Figma**: 4, 12, 16, 20, 28, 52, 100, in place of today's 4px scale (4, 8, 12, 16, 24, 32, 48, 64, 96).
   CLAUDE.md principle 4 (24 inside a family, 48 between families) needs rewording to the new steps when it lands.
2. **Type matches Figma**: 14, 16, 20, 22, 30, 40, 60 and 70, Bold 700, with Figma's line heights (100% for headings,
   22 and 28 for 16 and 20 body). Today's 13, 18 and 28 go.
3. **Black matches Figma**: `#282926` in place of `#111`. Black 70, 20% and 5% read as `#282926` through the Figma API,
   so their opacity still needs confirming in the file.
4. **Blue as Figma**: `#0088FF` for links (Find out more) and the Plan your Third Half bar.
5. **Buttons are square**, as Figma (replaces the pill buttons agreed on 3 Dec 2026, `--radius-btn` in `hifi.css`).
   Chips follow Figma's Pill component.

Not taken: Figma's Who's in? and Duration questions. Phase 2's four questions stay.

## Raw values still in the component styles

Tokens only move what reads them. Phase 2's component styles still hold raw values, mostly in `shared.css` (the
wireframe's base): about 690 colours there and 140 across the other files, about 440 font sizes and 170 radii. Each
component restyle replaces its own raw values with tokens, so the switch reaches it.
