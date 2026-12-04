# Handover: 3 to 4 December 2026, fan data hidden, idea sheet, article tiles, focus states, toasts

4 December 2026 (Sydney). Repo `Experience-Team/dnsw`. Branch used: `claude/relaxed-turing-n7yhd9`. Merged this session:
#794, #795, #796, #798, #800, plus this handover's own PR. Pull main before starting (`git fetch origin main`).

## Start here

Nothing is half-built. Waiting on the user:

1. **Phase 2 focus rings.** Phase 2 is frozen, so it still shows focus rings. If it is filmed, they need hiding there too
   (a `no-focus-ring.css` of its own and `FOCUSRING` for Phase 2's Drop goal in `masters/prototypes.json`). Asked on
   4 Dec, no answer yet.
2. **Two sells still trimmed in Phase 1.** George Gregan's sell has no "sports pub" phrase and the day trips sell no
   "coastal villages" (`TRIM` in `masters/articles/articles.js`, under `FANS`). The Newcastle pubs article came back on
   4 Dec; the user may want these back too. Offered, not answered.
3. **Fan data in Phase 1.** When fan zone, village and pub data arrives: set `window.v2Fans = true` on the Phase 1 page
   and `FANS` to `"true"` for phase1 on drop-goal, faqs, articles, where-the-matches and social in
   `masters/prototypes.json`, then `npm run component:copy` for each.
4. **Before production:** delete `v2/no-focus-ring.css` and `experimental/v1/no-focus-ring.css`, their `<link>`s, and the
   `FOCUSRING` tokens (WCAG 2.4.7). Then delete the "tabbing shows no focus state" tests in `polish.behaviour.spec.js`.

## What changed

- **Phase 1 hides fan zones, villages and pubs to watch at** (#794), with a `FANS` token on five masters and
  `window.v2Fans` on the page. Phase 2 and Experimental keep them. The Newcastle pubs article was put back on 4 Dec (#796):
  only the fan zones article stays out.
- **Phase 1 idea sheet** (#795): the name sits level with Add, Getting there sits above its text, 40px under the last line
  (`STACK` and `ISFOOT` on `masters/idea-sheet`).
- **Text-only article tiles** (#796): a tile with no picture is text only with a 1px rule above it, in Phase 1 and
  Experimental (`TEXT` on `masters/articles`; Phase 2 keeps the To be sourced frame). The components page test bed draws
  the grid, with a switch for the frames.
- **Every focus state hidden** (#798) in Phase 1 and Experimental: outlines, rings drawn as shadows, the search field's
  focus border and the phone's tap flash. Experimental has its own copy of the sheet. CLAUDE.md's rule was widened (#800).
- **No toasts in Experimental's Plan questions** (#798): `toast()` in `experimental/v1/v1-teams.js` shows nothing while a
  question step is on screen, and closes one raised on Home when the questions open.
- **CLAUDE.md:** previews send one push notification with the link when ready; the focus rule above.

## Catch-up done

- Full behaviour suite: 460 passed, 4 skipped, none failed.
- Tests added: the idea sheet layout (`STACK`, `ISFOOT`), no toasts in Experimental's questions, no focus state in
  Phase 1 and Experimental. The text-only tiles were tested when built.
- Annotations and READMEs updated (Phase 1 and Experimental article notes, Experimental's questions, the focus sheets).
- Reduced motion: on hold (CLAUDE.md).

## Left as it is

- `v2/v2-fanspots.js` and Drop goal's `watch-parties.js` still load in Phase 1, unused while `FANS` is off. They wait for
  the data (item 3), so they are kept rather than removed.
- `.tp-read-img--none` stays in the articles master: Phase 2 still uses it.
- The Phase 1 watch-party annotations were trimmed, not fully rewritten.
