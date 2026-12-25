# Docs

What is here, and where a new document goes. The prototypes' own READMEs (`public/wireframes/v2/`, `v1/`, `experimental/`,
`masters/`) say how each one works now; these are the briefs, the data contract, history and handovers.

## UX copy editing

Keep all prototype copy unchanged except for these sections, as set out in the [working agreement](working-together.md).

- **“Plan your 3rd half” through to the FAQs**, including the team picker, all intervening sections and the FAQs themselves.
- **“Going with friends?”**
- **“Get Rugby World Cup updates”**

Each section keeps its original editing permissions wherever it moves on the page. UX may add a new factual placeholder for content review without changing any supplied text.

## Social content

The homepage must include social content. UX can change its placement and presentation, including integrating it into another section. Keep the supplied social copy unchanged.

## Reference

| Document | What it is |
| --- | --- |
| `phase-1/architecture.md` | How Phase 1 is built today: page sections, components, saved state, links, events and data status. Step 3 of the Phase 1 handoff plan; read it first. |
| `phase-1/content-model.md` | Phase 1's editorial content (articles, FAQs, At a glance) and every integration point (newsletter, share link, calendar, CMS and feeds). Fan zones and pubs are in the data contract, §22. |
| `phase-1/tokens.md` | Phase 1's design tokens: the two layers (brand variables and roles), each group and what it is for, and what changes when the final visual design lands. Values live in `public/wireframes/v2/tokens.css`. Step 6 of the handoff plan. |
| [Phase 2 shared itineraries](../public/wireframes/experimental/README.md#phase-2-shared-itineraries) | Developer handover for cross-device sharing, saved-plan protection and recovery (P05, P06, P82). |
| [Phase 2 future product tagging](../public/wireframes/experimental/README.md#p21-future-product-tagging) | Deferred ideas for families, rainy-day backups, price guides and activity suitability (P21). |
| [Phase 2 weak signal at the stadium](../public/wireframes/experimental/README.md#p51-weak-signal-at-the-stadium) | Open developer investigation into saved plan loading on slow mobile data (P51). |
| `handovers/handover-phase-1-tightening-3-dec.md` | Phase 1 tightening and pill buttons, 3 Dec 2026 |
| `product-data-contract.md` | The source of truth for every product page field: what exists in live data, what is a `gap` (fixtures only) and what is `unverified` (CLAUDE.md). |
| `jtbd-itinerary.md` | Jobs to be done for building a Rugby World Cup itinerary; changes are checked against it. |
| `drop-goal-brief.md`, `drop-goal-style.png` | The Drop goal brief and its style reference. |
| `proposal-curated-trips.md` | A proposal for curated trips (Around your matches). |
| `wireframe-architecture-report.md` | How `public/wireframes/` and `src/` are organised, and why they stay apart. |
| `archive-options-a-b.md` | Options A and B, archived on 25 Nov 2026. |
| `report-27-nov-session-updates.md` | What the 27 Nov session changed, and in which prototype. |

## History (`history/`)

What changed in each prototype and when, newest last. A session that changes a prototype adds its dated note here, not to
the prototype's README, which keeps to how things are now.

- `history/phase-1.md`: Phase 1 (`public/wireframes/v2/`)
- `history/phase-2.md`: Phase 2 (`public/wireframes/v1/`)
- `history/experimental.md`: Experimental (`public/wireframes/experimental/`)

## Handovers (`handovers/`)

`handovers/current.md` is the live handover: read it first, and update it before a session ends (`AGENTS.md`, "Handing
over"). The dated files below are older handovers, kept as a record, newest first.

| Handover | Covers |
| --- | --- |
| `handovers/handover-home-components-2-dec.md` | Home's shared components in all three prototypes, 2 Dec 2026 |
| `handovers/handover-viewer-experimental-1-dec.md` | The viewer and Experimental, 1 Dec 2026 (session started 30 Nov) |
| `handovers/handover-1-dec.md` | 1 Dec 2026 |
| `handovers/handover-30-nov.md` | 30 Nov 2026 |
| `handovers/handover-experimental-30-nov.md` | The Experimental tab, 30 Nov 2026 |
| `handovers/handover-viewer-nav-29-nov.md` | The viewer's nav and default tab, 29 Nov 2026 |
| `handovers/handover-sandbox-28-nov.md` | Sandbox: the three questions on desktop and the narrative plan page |
| `handovers/handover-sandbox-drop-goal-28-nov.md` | Sandbox: Drop goal from Version 2, Copy link and the plan's full-width button |
| `handovers/handover-sandbox-trip-map-28-nov.md` | Sandbox: the trip map, links, Home and type sizes |
| `handovers/handover-26-nov.md` | 26 Nov 2026: Version 2 on a desktop, Version 1's motion, and a header test that was undone |
| `handovers/handover-25-nov.md` | 25 Nov 2026: Figma export, toasts, pictures and polish |
| `handovers/handover-version-2.md` | Version 2 and Drop goal |
| `handovers/session-handover.md` | The Pick your team prototype, the Home tab and the planner (the first handover) |

Moved into `handovers/` on 2 Dec 2026. The sandbox's README still names two of them at their old paths
(`docs/handover-sandbox-*.md`); the sandbox is not edited, so look for them here.
