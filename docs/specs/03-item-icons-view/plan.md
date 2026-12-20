# 03 Icons view mode for item lists: plan

## Approach

The tile is a new component; the list plumbing reuses the card view. `card-view.vue` already
owns the selection header that it teleports into the list title, so instead of copying it the
card view gets a `compact` flag that swaps `ItemCard` for `ItemIconTile` and the grid classes.
Edits to upstream files are a few lines each.

## Components

- `frontend/components/Item/IconTile.vue` (new)
  - Props as `ItemCard`: `item`, `locationFlatTree`, `tableRow`.
  - Image URL, image fit and location strings computed as in `Item/Card.vue` (copied, not
    shared, to keep the upstream card untouched).
  - `aspect-1` image area (the `@tailwindcss/aspect-ratio` plugin replaces `aspect-square`),
    checkbox top left, name top right (`text-xs font-semibold line-clamp-2`,
    `bg-background/80 backdrop-blur-sm`), parent badge bottom (`truncate`), outside the tile
    link so links do not nest.
  - Rebase checklist: `IconTile.vue` copies `Item/Card.vue` of the base release, so compare
    them after each rebase. Known upcoming changes: the placeholder becomes `./no-image.jpg`
    once the base serves a `<base href>` (sub-path support, #1600), and the own-location badge
    arrives with `EntitySummary.location` (#1809); a version with both is on branch
    `custom-on-main`.
- `frontend/composables/use-preferences.ts` (upstream, small edit): `ViewType` adds `"icons"`.
- `frontend/components/Item/View/Selectable.vue` (upstream, small edit): third button in the
  `ButtonGroup`, icon `mdi:view-grid-outline`, label `fork.item_view.icons`.
- `frontend/components/Item/View/table/data-table.vue` (upstream, small edit): `view` prop typed
  as `ViewType`; passes `compact` to `CardView` when the view is `icons`.
- `frontend/components/Item/View/table/card-view.vue` (upstream, small edit): `compact` prop,
  grid `grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2` and `ItemIconTile` when
  set.
- `frontend/locales-fork/en.json`, `pl.json`: `fork.item_view.icons`.

## Steps

1. `ViewType` and the Selectable button.
2. `IconTile.vue`.
3. `compact` in `card-view.vue`, wired from `data-table.vue`.
4. Lint, typecheck; check by hand on a location, a tag and the search page.

## Tests

- By hand: switch views on a location page; select tiles and run a bulk action; page through
  results; reload and see the view kept; an item without a photo shows the placeholder.
