# Phase 1: editorial content model and integration points

Agreed 9 Dec 2026, step 4 of the [Phase 1 handoff plan](https://claude.ai/artifact/7fmPFjuSsD8K7DRU2oLt1h). Articles, FAQs and
the At a glance cards are editorial content, not products, so they are kept here rather than in the product data contract
(`docs/product-data-contract.md`, which holds matches, places, watch parties, social posts and fan zones). The CMS team maps
these to their own content types. Field names are the prototype's, so each maps one to one to its data file.

## Article

File: `public/wireframes/v2/concepts-articles.js` (`window.TP_ARTICLES`, a copy of `masters/articles/`). Shown in Some
Post-Match Highlights (the grid) and opened at `?a=<slug>`.

| Field | Type | Shown as | Empty state |
| --- | --- | --- | --- |
| `slug` | string | the address (`?a=`) and the key Your plan saves (`v2art`) | not offered |
| `cat` | string | category label on the tile | left out |
| `title` | string | tile heading, page `h1` of the article | not offered |
| `dek` | string | the sell: under the title on the tile, and the standfirst | left out. **Official copy: always shown in full, never trimmed or rewritten to fit.** |
| `img` | image key | tile and article picture | an empty frame |
| `r` | aspect ratio, e.g. `'4 / 3'` | the tile picture's shape in the desktop masonry grid (phones show every picture at 4:3) | `'4 / 3'` |
| `body` | list of `[kind, ...]`: `h` heading, `p` paragraph, `i` picture with `[i, key, what it shows]` | the article | the page says the article is to come |
| `q`, `answer` | string, string | the reading block's question and short answer (for search and answer engines) | left out |
| `facts` | list of `[label, value]` | key facts table (Where, Getting there, Cost, Good for) | left out |
| `faqs` | list of `[question, answer]` | the article's own FAQs | left out |
| `places` | list of places, below | Places in this article, each with Add | the list is left out |

**Place in an article:** `id`, `name`, `kind` (Landmark, Bar, Lookout), `area`, `city` (the nearest host city, `sydney` or
`newcastle`), `ll` (`[lat, lng]`, for the maps links) and `sample: true` where the name is made up so that no real business
is favoured or misdescribed. Add puts it in Your plan as `v2place`. A place with no `ll` has no maps link.

## FAQ

File: `public/wireframes/v2/v2-faqs.js` (a copy of `masters/faqs/`). Shown in the FAQs section, each opening on its own.

| Field | Type | Empty state |
| --- | --- | --- |
| question | string | not shown |
| answer | list of paragraphs; `[text](url)` marks a link, which opens in a new tab and says so to screen readers | not shown |

Order is editorial. Stadium names come from the venue lookup (`cnVenue`), so a renamed stadium changes everywhere at once.
With no FAQs the section is left out.

## At a glance card

Today in the page markup (`#tp-home-glance`), three cards.

| Field | Type | Empty state |
| --- | --- | --- |
| title | string | the card is left out |
| body | string; may hold live numbers drawn from the fixtures (the count of pool matches) | left out |
| image | image key | an empty frame |
| link | label and target (a section on the page or an article) | left out |
| needs_fans | flag | the card shows only while `window.v2Fans` is on (the fan zones card) |

## Integration points

These are calls to other systems. In the prototype each is stubbed or links out, and is listed here so the rollout plan
can cost it.

| Integration | Where | Today | What the build needs |
| --- | --- | --- | --- |
| Newsletter sign-up | Get updates (`#tp-news`) | Checks the email field and shows a thank-you; sends nothing. The consent line is a placeholder. | The CRM or email platform's subscribe call; consent and privacy wording; success, error and already-subscribed states. |
| Share link | Take your plan with you, Copy link | `?plan=` carries the whole plan in the address (`docs/phase-1/architecture.md` §7). | A version number and validation (handoff step 5); a decision on a short link or a saved plan with an id. |
| Calendar | Take your plan with you | Google and Outlook compose links, built in the page. | Optionally an `.ics` file for Apple Calendar. |
| Maps | Take your plan with you, place sheets | Links to map apps by coordinates. | None beyond correct coordinates. |
| Tickets | Stadium sheets, FAQs | Links to `rwc2027.rugbyworldcup.com`. | The official ticketing deep links, if offered. |
| Content | Articles, FAQs, At a glance | Data files above. | The CMS, mapped to the content model above. |
| Products and places | Map, Drop goal, Go beyond | Fixtures under the data contract. | ATDW or the destination feed, per the contract. |
| Fan zones and pubs | Map layer (off in Phase 1) | Sample data (`v2-fanspots.js`). | A feed in the contract's §22 shape, then the switch. |
| Social | Sydney on social | Sample posts (contract §21). | The platforms' embeds or API. |
| Analytics | Every control | None. | An event plan (not in scope of the prototype). |
