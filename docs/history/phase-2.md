# Phase 2 (public/wireframes/v1/): history

What changed and when, moved out of `public/wireframes/v1/README.md` on 2 Dec 2026 so the README says how things are now and
sessions add their dated notes here, at the end, instead of to the README. Newest last. Paths are as the README wrote them,
from the prototype's folder.

## Version 1 became the sandbox's work (29 Nov 2026)

**29 Nov 2026: Version 1 is the sandbox's work, in its own files.** The sandbox's version replaced Version 1, and the earlier
Version 1 is archived at `../archive/2026-11-29/v1/`. Version 1 now loads its own copies of what it used to share:
`shared.css`, `hifi.css` (was `themes/hifi.css`), `concepts-fixtures.js`, `concepts-geo.js`, `concepts-home.js` and
`concepts-social.js`, all in this folder, and its Drop goal game in `drop-goal-v2/` (from Version 2's, trimmed in the
sandbox). Version 2 and Options A to C still use the shared ones, unchanged. Seven new pictures were added to `../assets/images/`
and `../assets/images/map/` (new names only). Saved state is still filed under `flow-c:`, and the game saves to the same keys.
The sandbox (`../sandbox/`) is kept as it was.

## Retired parts removed, not hidden (1 Dec 2026)

Retired parts of Home are deleted from the page and their code rather than hidden: the first planner sections (`#tp-home-plan`,
an old team hand, and `#tp-home-where`, an old Where the matches are), All matches (`#tp-all`, an old list of every match that
showed under Sydney on social), the old Play section (`#tp-kick`, with its game-frame messages in `v1-teams.js`) and the old
Around the matches in NSW map (`#tp-ov` in `v1-map.js`, always hidden since the narrative plan page). On desktop, `shared.css`
gave the two planner sections `display: grid`, which beat the `hidden` attribute. Git history and `../archive/` keep the old
versions.

## Where the matches are: the matches as cards with dots (2 Dec 2026)

- The match list under the map is a row of cards that scrolls sideways, running to the screen's edge with the next card
  peeking, and a dot per card underneath showing how many there are and which is in view. The dots only show position
  (17 tappable dots would not fit on a phone). On desktop Previous and Next sit beside the dots, and the map now runs across
  the column, wider than tall, with the cards under it, where it used to sit beside a long list. A change to the shared
  component (`masters/where-the-matches`), so the same in Phase 1, Phase 2 and Experimental.
- Every pool match card shows both teams' flags, team picked or not; later rounds have none, as their teams are not known.
  The picked team's matches are marked with a heavier line. Same in all three, as asked (2 Dec 2026). Phase 1 keeps its map
  layers.

## Where the matches are: the map full screen (2 Dec 2026)

- The map opens full screen from an icon in its top right corner, the same pattern as Phase 2's trip map. It grows from where
  it sits to fill the screen and shrinks back into its place; the cross (top right, 16px in), Escape or the icon close it.
  Pins work as before, and in Phase 1 a layer pin's sheet stacks over it. A change to the shared component, so the same in
  Phase 1, Phase 2 and Experimental.

## An idea's details sheet, shared (2 Dec 2026)

- An idea's details sheet is now one master component, `masters/idea-sheet`, made from Phase 2's sheet: its top bar and what it
  holds (picture, Add on the right, name, Practical details, description, See more and Get directions). Phase 2's sheet looks exactly as before (checked pixel for pixel); its sheets' top bar comes from the master too.

## Some Post-Match Highlights: the new articles (2 Dec 2026)

- The article grid is a master component, `masters/articles`, the same in all three prototypes: the nine heads and sells
  supplied on 2 Dec 2026, each tile with its sell under the title, and the seven pictures supplied so far (Newcastle pubs and
  Roy and HG show an empty frame until theirs come). The full articles are to come, and each says so when opened.

## Go beyond the match: pictures (2 Dec 2026)

- Each Go beyond the match card leads with a picture of the place (the master component; no Add, as Phase 2's plan keeps days and ideas).

## The hero's match count line removed (2 Dec 2026)

- "17 matches in NSW, in Sydney and Newcastle" under the hero's dates is gone, with its code, style and test check.

## The home page map: Ideas and Fan zones layers everywhere (2 Dec 2026)

- The home page map now has Phase 1's layers: the Ideas and Fan zones and pubs switches, their pins (ideas with a lightbulb) and a pin's details sheet (the idea-sheet component). No Add on a pin's sheet: Phase 2's plan keeps ideas against days.

## Drop goal: no nation table in the homepage demo (2 Dec 2026)

- The homepage demo showed the nation table (and the game's other full-game parts) once a team was picked, because the page then wrote its address as ?demo= and the game only knew ?demo. The game now reads both (masters/drop-goal), so the table only shows in the full-screen game.

## Take your plan with you and updates, above the footer (2 Dec 2026)

- The share section (Take your plan with you, or Going with friends? while nothing is planned) and Get Rugby World Cup updates moved from under the FAQs to below Sydney on social, just above the footer.

## Fan zones and fan villages in At a glance (2 Dec 2026)

- At a glance's second card, Tickets come first., is now Fan zones and fan villages., as in Experimental, opening the fan zones article (now in the articles component).

## The home page map zooms out for the outer ideas (3 Dec 2026)

- While Ideas is on, Where the matches are zooms out to take in the ideas around the host cities on show (Seal Rocks, Port Stephens, Nelson Bay and Hawkesbury now sit on the small map); turning Ideas off zooms back in to the stadiums. Kiama, Bowral and Katoomba stay off the base map's edge, and full screen keeps the same limit. Idea pins also step aside from a stadium pin's whole tap area. A change to the master, masters/where-the-matches.

## Seal Rocks and eight more places from the trip planner spreadsheet (3 Dec 2026)

- New day ideas: Seal Rocks, Port Stephens (beside the old Nelson Bay idea), The Entrance, Hawkesbury, Ku-ring-gai Chase, Sydney Zoo and Sydney Action Park (the last three idea cards only). Bowral's wording replaced from the sheet. New longer trips: Seal Rocks (1 night from Newcastle, 2 from Sydney), Port Stephens, The Entrance, Hawkesbury, Byron Bay, Bellingen and Bowral. Pictures from the sheet's links. Data still to confirm: picture rights, Port Stephens and Sydney Zoo bus details, Sydney Action Park's open days and the days the sheet marks Check (noted at the end of concepts-destinations.js).
- Longer trips still lead a stretch only when the stay has 3 to 5 free nights; trips not yet shown come first.

## Drop goal: Share the game (3 Dec 2026)

- Asked for: a Share button in the game, top right (beside How to play when the game is open over the page), in all three
  prototypes through the master (`masters/drop-goal`). It shares a link to the game on its own, in the kicker's team
  (`index.html?team=Wales`), with a line to send with it that follows the goals ("I just slotted 2 drop goals for Wales. The
  last one landed on The Rocks. Think you can beat that? 🏉"). On a phone it opens the phone's share options; with a mouse
  the line and link are copied (Link copied), or shown selected if copying is blocked. The game's page has og tags, so the
  link shows a preview card with `assets/images/drop-goal-share-preview.png`, loaded from dnsw-phi.vercel.app (agreed). It
  replaced Share the table in Phase 2 and Experimental (agreed). Hidden for the practice kick, the result card and the demo.

## Drop goal: Kick again in Back's place on phones (3 Dec 2026)

- Asked for: on a phone, once the result card has pushed the field up, the green strip with a large Kick again is gone. Kick
  again is a white pill with an arrow, in the Back button's style and position (top left, 16px in), and it takes the person
  back to the field. The card fills the screen under it, its coloured frame leaving room at the top. Desktop is unchanged.
- The result card's own close cross (phones, top right) was removed the same day, as asked: Kick again is the way back.

## Home: no Play now or Or see all the places (3 Dec 2026)

- Asked for: Play now and Or see all the places are gone from Home's Play section, as "click to drop" is call to action
  enough. The how-to-play picture is now a button (Play Drop goal) that opens the game, and focus goes back to it when the
  game closes. Changed in the Play section master and copied to Phase 1, Phase 2 and Experimental.

## Drop goal: Invite your mates to play (3 Dec 2026)

- Asked for: Share the game is a major feature but looked like a utility. It now reads Invite your mates to play, a pill in
  the game's own yellow with a mates icon, top right. On a phone in the page it wraps to two short lines beside the logo,
  centred on Back's row; on desktop and the game's own page it is one line. The first time the field comes back after a
  goal it gives one small pop. What it does is unchanged (the phone's share options, or the link copied).

## Drop goal: Tap at phone size (3 Dec 2026)

- Asked for: on mobile the game says Tap, not Click. It said Click wherever there was a mouse, so the phone view looked at
  on a computer said Click. Click now needs a mouse and a screen at least 700px wide (where the game takes its desktop
  layout); everything smaller says Tap, in the game, its demo on Home and Home's How to play line. In the masters.

## Home: the Play section is headed Play Drop Goal (3 Dec 2026)

- Asked for: the game's heading on Home is Play Drop Goal on phones and desktop, in place of Play on phones and Drop Goal
  on desktop. Set in the Play section master; each page's words no longer overwrite it (the capsule tab still says Play
  on phones).

## Where the matches are: a stadium pin opens its details (3 Dec 2026)

- Asked for: on Where the matches are's map, a tap on a stadium pin opens a sheet with the stadium's picture, its host city and its NSW matches by date (teams, kick-off in Sydney time, Tickets on the official site), the team picked's marked Your team. It no longer narrows the list; the city and later-rounds filters stay. Made in the master and copied to every prototype.

## Drop goal: an invite link opens the team pick, then the practice kick (3 Dec 2026)

- Asked for: a shared link must not drop a friend straight into the game in the sharer's team. Invite your mates to play
  now shares the game's address with ?invite and no team. Opened by a person, it goes on to the prototype's page with the
  game up (?phase=…&view=kick): a newcomer is asked Who are you kicking for?, then gets the practice kick, as on a first
  visit. Messaging apps still show the game's preview picture, as they read it from the game's own page. Set in the
  Drop goal master and copied to every prototype.

## Share and export options: a shared master (3 Dec 2026)

- Asked for: share made a master (`masters/share-options`), from this prototype's own. Nothing changes on screen (checked against
  screenshots at 390 wide and on desktop). The options' markup left the page and `v1-third-half.js` now hands over what the plan
  holds; the `tp-ss` ids and classes stay. The sheet keeps its own toast (`#tp-ss-toast`, handed over as `src.toast`), so it
  sits exactly where it did (asked for: Phase 2 must not change). The old `tp-ss` styles left `v1/shared.css` and the desktop rule
  left `v1-ribbon.css`.

## Maps links: unchanged (3 Dec 2026)

- Phase 1 and Experimental now build their maps links from coordinates (masters/maps-links). Phase 2 must not change (asked for),
  so it has no copy of that master. The masters it shares took small changes that fall back to its own links: the idea sheet and
  the map layers build their old Get directions when `window.v1Maps` is missing, and Share and export options searches for `q`,
  which Phase 2 still passes. Checked against the previous version: the same links, character for character.

## Drop goal: the practice caption clears once the kick is taken (3 Dec 2026)

- Asked for: after the practice kick the caption still said Still waiting. Tap to kick. under Kicked. It now clears as
  soon as the kick is taken. Set in the Drop goal master and copied to every prototype.

## Drop goal: the practice kick's frame in all three prototypes (3 Dec 2026)

- Asked for: "Apply this update to the master component so it rolls out to all versions." The practice kick's frame, first
  built for Experimental, is now how the Drop goal master works in Phase 1, Phase 2 and Experimental: the full-width Practice
  kick banner with Skip practice and "Doesn't count. The ball waits for you." under it, the dashed yellow border, Step 1 of 2
  and Step 2 of 2 in the headline, the finger (a pointer with a mouse) on where to press, and the dim pitch whose floodlights
  come on with Now for real.
- The `PRACFRAME` setting is retired, along with the small yellow Practice panel it switched back to. The test bed's
  toggle is now "The practice kick", which starts the practice in any prototype.

## One name per venue: unchanged (3 Dec 2026)

- Phase 1 and Experimental only. The masters Phase 2 shares take a `VENUE` token
  (prototypes.json: where-the-matches, faqs, drop-goal), `null` in Phase 2, so its pins keep Olympic Park, Moore Park and
  Newcastle, its FAQ keeps "Accor Stadium (Stadium Australia)" and Drop goal its own names. The fixtures master gained
  `cnVenueName` and a `venue: true` flag on the Accor Stadium highlight, which Phase 2's code does not read. Checked against
  the previous version: every string and label on the page the same, with and without a team.
## Pill buttons and fewer card outlines (3 Dec 2026)

- Asked for with Phase 1's tightening: action buttons are pills (`--radius-btn` in `hifi.css` and the where-the-matches,
  share-options and social masters); cards, tags and fields stay square, and Drop goal is unchanged. From the shared masters,
  Go beyond regions and Where the matches are cards lose their outlines (match cards are tinted, your team's keeps a 2px ink
  ring), and Social's Visit buttons are underlined text links.
- Phase 2 is frozen: the full-screen map's cross fix (hidden while the map moves) is switched off here by the
  where-the-matches master's `WMCROSS` token, so Phase 2's cross shows and behaves as it did. Its map test now presses
  close once the map has finished opening.

### 3 Dec 2026: Home teams, the map, Drop goal (catch-up)

- Asked for despite the freeze: the team grid stays after a pick; several teams can be followed, with Clear teams; on phones, Pick another team opens the grid in a sheet with a Save bar. The map and list follow every team (`WMMULTI`).
- Pinch and the Later rounds change are off here (`WMPINCH` false, `WMSPLIT` false).
- Handover: `docs/handovers/handover-home-teams-map-drop-goal-3-dec.md`.

## Phase 2 archived and retired (4 Dec 2026)

**4 Dec 2026: Phase 2 is archived.** A frozen copy is at `../archive/2026-12-04/phase-2/` (from main at `b23b349`, listed
on the archive page), and Phase 2 is gone from the live prototype: its tab and frame in the viewer, its page
(`prototype-pick-your-team-v1-frame.html`), this folder (`v1/`), its entries in `masters/prototypes.json` and the components
page, and its tests (`v1-phase2`, `behaviour`, `stay` and `visual` specs, and its cases in the shared specs). Old `?phase=2`
and `?version=1` links open Experimental, the copy of Phase 2 that is still worked on. Phase 1's Open Version 1 block went
too. A master change is now copied to Phase 1 and Experimental only. To bring Phase 2 back, restore the snapshot onto a branch
(`npm run archive:restore -- 2026-12-04/phase-2`). The restore will report one file that differs from `b23b349`:
`v1/drop-goal-v2/index.html`, whose invite link the snapshot points at the viewer by a relative path, `../../`, instead of
one from the site root. It opens the same page either way.

**4 Dec 2026, later: Experimental is now Phase 2.** In the viewer the Experimental tab is named Phase 2, with the old Phase 2's
line, "Contains the full functionality of the trip planner", and `?phase=2` opens it; `?phase=experimental` links open it
too. Its folder, files, `ex-` and `v1-` names and `exp:` storage keep the name Experimental. The settings in
`masters/prototypes.json` that only the archived Phase 2 used were taken out with the code they switched (where-the-matches:
`WMADD`, `VENUE`, `WMSPLIT`, `WMCROSS`, `WMPINCH`, and the one row of filters `WMSPLIT` kept; Drop goal: `VENUE`, `LOGOFOOT`,
`DGFILL`; FAQs: `VENUE`; articles: `TEXT`, with the components page's Empty frames switch). `scripts/archive-snapshot.mjs`
now takes either tab: `npm run archive:snapshot -- <date>/<name> --phase 1` or `--phase 2`.
