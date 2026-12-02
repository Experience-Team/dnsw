# Handover: sandbox, the trip map, links, Home and type sizes

27 to 28 November 2026 (Sydney). Repo `Experience-Team/dnsw`. Branch `claude/youthful-brahmagupta-yixtkx`. Merged this
session: #679 (trip map, Home's map), #680 (button under Home's map), #682 (links, stadium photos, Learn more, Show every
NSW match), #686 (desktop team fan, game photos), #688 (map switches and pin sheets), #689 (type sizes), and the wrap-up.
All prototype work is in `public/wireframes/sandbox/` only. Version 1, Version 2 and `archive/` were not touched. Pull main
before starting (`git fetch origin main`): another session was merging sandbox work to main during this one.

Previews: share links only from the Vercel project the user can open, `mopo123-gmailcoms-projects`. Desktop needs `?phone`
at a wide window. Link form: `.../wireframes/sandbox/?phone&theme=hifi`. This environment cannot open vercel.app,
sydney.com or transportnsw.info, so previews and outbound links were never load-tested from here.

## Start here

Nothing is half-built. Open items, most likely first:

1. **Darling Harbour photo.** The user supplied one, but the Version 2 Drop goal has no Darling Harbour place. It sits unused
   on the old game (`drop-goal/img/darling-harbour.webp`). Ask where it goes (the Darling Harbour idea on the plan page is
   the likely place).
2. **"Go to this day" left the map** when pins began opening the page's sheets. The user was told and has not asked for it
   back. If wanted, it belongs in the sheets.
3. **Country names read down the cards** on Home's desktop team fan. The user was offered the alternative (code and flag
   only, name on hover) and has not chosen.
4. **Labels left below 16px** (tags, kickers, calendar keys, match times in buttons, the hero's event line, the game's hint
   at 14px). The user was told and has not objected. The game hint wraps and touches the Kick label at 16px on a phone.
5. **Other placeholder links found and not fixed** (listed to the user): Buy tickets on the official site on Home ("#",
   the address is known: rugbyworldcup.com/2027/en/tickets), View on Instagram or TikTok on a single post, Privacy policy
   in the email form, Open the whole route in Google Maps, a product's own website. Home's getting-around FAQ links to
   `transportnsw.info/trip-planner` while the new link uses `transportnsw.info/trip`: one may be stale.
6. **The fan zone sheet's "Also shows" wording** was changed in code but the row could not be made to appear with an
   England, Sydney CBD trip, so it is untested on screen.

## What was done (sandbox only)

- **Trip map** (`v1/v1-narrative.js`, `v1/v1-narrative.css`, `v1/v1-basemap.js`): one drawn, interactive map, the same
  closed or expanded. Named pins only; pins whose names would overlap wait for a closer zoom ("Zoom in for more"). Drag,
  pinch, plus and minus. Three switches (My plan, Ideas, Fan zones and pubs), above the map when closed and inside it at the
  top left when expanded. A pin opens the page's own sheet for that thing (`opens`); fan zones and pubs have a new sheet
  (`pmFanSpot` in `v1/v1-third-half.js`). Show on map leaves a Back to [day] link. The guided day-by-day map no longer opens
  from anywhere, and the pubs map section is gone.
- **Base map:** open coast from Natural Earth 1:10m (public domain); Sydney Harbour, Dee Why to Cape Banks, Newcastle
  harbour, Lake Macquarie and Brisbane Water drawn by hand and approximate. The generator script was not kept in the repo;
  the file's header says how it was made.
- **Home:** the Where the matches are map in the same drawn style (no pan or zoom); the Plan your 3rd half button under it
  removed; stadium cards with photos (top on a phone, left on desktop) and a Learn more link; on desktop the team cards as
  one fanned row with the heading, line and button centred; Show every NSW match reads "Showing every NSW match. Undo"
  once on.
- **Links:** Visit Instagram and TikTok use the footer's addresses; the sentence's match opens its sheet (Show on map,
  Remove); More places and More ideas collapse again; Plan around your matches lands on the plan page with the sheet closed;
  place sheets have See more on sydney.com or visitnsw.com (sample where no page is known) and Get directions (Google Maps);
  match sheets for a match they are not going to link to official tickets; Getting there and back links to the Transport
  NSW trip planner and uses real stops (Lidcombe and Olympic Park, Moore Park light rail, Broadmeadow). Times are sample.
- **Drop goal:** the sandbox now uses the Version 2 game (another session's change). Cabramatta, Bondi to Coogee walk,
  Parramatta and The Rocks carry supplied photos (`drop-goal-v2/places.js`, `assets/images/dg-*.webp`).
- **Type sizes:** body copy 16px at least, nothing below 12px (`themes/hifi.css` and `shared.css` tokens, `v1/sb-type.css`,
  63 fixed sizes raised, the game's `font` shorthands).

## What the user said that matters next time

- All prototype work happens in the sandbox only.
- The supplied photos are for the prototype only and will not be public facing: do not keep raising usage rights.
- "As you choose" was the answer to a three-way question once; a recommendation with a default is welcome.

## Checks

- Catch-up done at the wrap-up: full behaviour suite (199 passed, 1 skipped; it does not open the sandbox), low fidelity
  with reduced motion on phone and desktop across what changed, annotations and README updated, unused code removed.
- No tests cover the sandbox, on purpose (see its README). None were added.
- Not checked at any point: a real phone, keyboard-only use of the map, the game with a real kick landing on each photo,
  screens outside the 12 measured for type sizes (articles, share and export, the game's result card), a 200% zoom
  run-through, and contrast of the small labels.
