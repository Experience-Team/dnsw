# Shared prototype catalogue

Phase 1 and Phase 2 (Experimental) use the same source for places, activities, trips, articles, watch parties, stadiums and map points. The initial 364 entries include 17 location names without their own listing. An entry can supply several features. A reference alone does not make a listing visible.

## Before adding a place

1. Search [entries.json](entries.json) by name, suburb and source ID. Follow `links` to check related records. Follow `reuse` for a shared place while keeping feature-specific labels and copy.
2. Use the existing entry for a new appearance of the same place. Give a genuinely different outing its own key and link it to the place in both directions. Newtown and Newtown and King Street show this distinction.
3. Keep keys stable. The catalogue ID is `dnsw:` plus the entry key. Retain existing source IDs, slugs and watch-list positions. For example, `syd-newtown` refers to a destination and a separate planner idea. Resolve it within the relevant collection. Saved and shared plans continue to use their original IDs.
4. Update the relevant field in `fields`. A `$name` reference uses the named entry's display name. A `$entry` and `field` pair pulls in that entry's data, including individual trip stops and article places. Check maps and search keys before renaming a place.
5. Use [collections.json](collections.json) to include a field in a feature and set its order. Preserve phase visibility. Phase 2 uses its own board, sample prices, stay choices and planner ideas. The shared fan data does not enable the Phase 2 fan section in Phase 1.

## Generate and verify

Run these commands from the repository root with Node installed.

```sh
npm run catalogue:build
npm run catalogue:check
npm run component:check
```

Commit the sources and generated changes together. The build replaces only marked data blocks and uses the existing component copier for changed masters. Start with clean component copies. Changes inside generated blocks will be overwritten. Refreshing a master can refresh copy header dates for its companion files. CI checks generated data and component copies on every PR. Test the affected journeys in both phases, including an existing shared plan.

The prototypes load local scripts as before. There is no runtime catalogue fetch. The phase-specific map bounds and original coordinate roles are preserved. `pinUses` records preferred fields for new uses. Existing watch pins remain separate from the preferred fan pins so saved routes retain their positions.

## January handover

Treat sample businesses, events, screening schedules, times, prices and approximate pins as prototype content. The sample flag highlights known examples and is not an exhaustive verification status. Confirm details before publication. The [data contract](../docs/product-data-contract.md) and its TypeScript fixtures still govern live and target product examples. The catalogue links these via `contract`. Match schedules, social posts, presentation code and images remain in their existing sources. `standaloneRoute` indicates a reference in the older standalone game. Archives, the sandbox and that standalone game are outside the two active phases.
