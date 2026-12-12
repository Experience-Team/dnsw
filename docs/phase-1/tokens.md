# Phase 1 design tokens

Handoff step 6 (9 Dec 2026). Phase 1's look is named in one file, `public/wireframes/v2/tokens.css`. Component styles use
these tokens, not raw colours, so applying the final visual design means changing values in that file, not hunting
through the stylesheets. The values themselves are placeholders (agreed 9 Dec 2026): the Figma draft from Landor plus
"derived" values where the guidelines have none. **The file is the source of truth for values**; this page explains
the structure and what each group is for.

## Two layers

1. **Brand variables, `--tth-*`.** The Figma variables of "The Third Half design guidelines" (draft v0.1, Figma file
   Rugby World Cup, page Styling), named as in Figma: the palette (chalk, ink, volt and the four colourways), surfaces,
   text, borders, goal lines, a few spaces and the two fonts (stand-ins until Landor supplies Social Condensed and
   Social Mono).
2. **Role tokens.** What the components use, named for the job, not the look: `--c-ink-2` is "secondary text", not
   "dark grey". Each points at a brand variable, or holds a derived value marked as such in the file.

When the final design lands: update the `--tth-*` values first, then check the derived values (each notes its contrast
on chalk), then the few component rules in `hifi.css` section 4.

## Role groups

| Group | Tokens | For |
| --- | --- | --- |
| Text | `--c-ink`, `--c-ink-2`, `--c-ink-3`, `--c-on-dark`, `--c-on-dark-2` | Body and headings, secondary and tertiary text (each 4.5:1 or more on chalk), text on dark fills. |
| Surfaces and fills | `--c-surface`, `--c-surface-2`, `--c-surface-3`, `--c-btn`, `--c-btn-hover`, `--c-hero`, `--c-fill-strong`, `--c-fill-mid`, `--c-fill-soft`, `--c-hover`, `--c-placeholder` | The page, panels and tints, the primary button, markers and tracks, hover on a clear button, a picture not yet loaded or sourced. |
| Lines | `--c-line-ink`, `--c-line-strong`, `--c-line`, `--c-line-soft`, `--c-flag-edge`, `--c-flag-edge-strong` | Outlined buttons and cards, field borders, dividers, the hairline round a flag. |
| States | `--c-accent`, `--c-accent-soft`, `--c-accent-line`, `--c-accent-ink`, `--c-on-accent`, `--c-focus`, `--c-danger`, `--c-danger-soft`, `--c-flash` | The colourway and its tints, text on it (ink, as chalk on a colourway fails below 24px), focus, clashes, volt highlights. |
| Overlays | `--c-scrim`, `--c-scrim-soft`, `--c-scrim-strong`, `--c-btn-edge` | Behind sheets and layers; the hairline that keeps the dark plan button visible over the hero. |
| Media and floating controls | `--c-media`, `--c-media-panel`, `--c-on-image`, `--c-float`, `--c-float-edge`, `--c-ring-seen` | Full-screen photo viewers (social posts), badges and text on photos, round controls, pins and labels over a picture, the pitch or the map, a social ring once seen. |
| Drop goal's pitch | `--c-pitch`, `--c-on-pitch`, `--c-pitch-panel`, `--c-pitch-panel-strong` | The pitch colour shown before the game draws (the demo, the game layer, its team screen) and text panels on it. The game's own drawing is in `drop-goal/`, a self-contained `iframe`. |
| Map | `--c-map-water`, `--c-map-water-ink` | Sea and lakes on the NSW map, and their names. Pin shadows and the coastline stay in the map's own styles: production will draw the map with a mapping library. |
| Type | `--font-body`, `--font-display`, `--font-label`, `--fs-2xs` to `--fs-hero`, `--fw-regular`, `--fw-semi`, `--fw-bold`, `--fw-heavy` | Condensed for body and headings, Mono for short caps labels; the size scale (13 to 40px, 16px minimum for body); weights. |
| Space | `--space-1` (4px) to `--space-9` (96px) | One 4px rhythm: 4 to 16px inside a component, 24px (`--space-5`) between parts of one family, 48px (`--space-7`) between families. |
| Shape | `--radius-*`, `--bw-1` to `--bw-3`, `--border-loose` | Square corners throughout (the guidelines have no rounding); 1px lines, 2px for a selected state. |
| Elevation | `--shadow-1` to `--shadow-3`, `--shadow-control`, `--shadow-float`, `--shadow-pop`, `--shadow-sheet` | The guidelines have no shadows, so the general ones are none and a sheet's top edge is an ink line; the four named ones are for things that float (a control over a picture, the plan button, a prompt on the pitch, a rising sheet). |
| Motion | `--dur-micro`, `--dur-small`, `--dur-large`, `--dur-exit-factor`, `--ease-out`, `--ease-in`, `--ease-in-out`, `--ease-spring` | Durations and curves. Reduced motion is handled per component (step 7 checks it). |

## Colourways

`data-colourway` on `<html>` (green, violet, clay; orange by default) swaps `--tth-surface-brand` only, so every
accent follows. One colourway per layout, always paired with chalk.

## Scope and what is left

- The tokens sit on `.cn-phone`, the phone frame, so the prototype viewer around it keeps its own look. In production
  they go on `:root`.
- `shared.css` still opens with the old wireframe token values on `:root`, which `tokens.css` overrides. They, and the
  rest of the unused shared styles, go in handoff step 8.
- Focus styles still use a few raw colours (white and ink rings over the pitch and photos, a blue ring on social
  posts). They are rebuilt in step 7. `no-focus-ring.css`, which hid them for the videos, was removed on 12 Dec 2026.
- Shared components (the masters, also used by Phase 2) refer to the new tokens with today's value as a fallback,
  for example `var(--c-pitch, #5f9c50)`, because Phase 2 doesn't define them. Phase 1 always has the token.
- `--c-ink-soft` and `--c-paper` were used but never defined; their uses now point at `--c-ink-2` (secondary text)
  and `--c-surface` (chalk). Secondary text on the map, match cards and region cards moved from `#444` to `#3d3a35`,
  the only visible change.
