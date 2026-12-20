# 04 Recently added on the home page: views and pagination: plan

## Approach

The section moves into a new component, so `pages/home/index.vue` only swaps the old section
markup for it. The component fetches pages itself (`api.items.getAll` with `page`, `pageSize`,
`orderBy: "createdAt"`, `orderDirection: "desc"`), so pagination is server side and the total
comes from the API. `pages/home/table.ts` stays in place, unused, to keep the upstream file
untouched.

## Components

- `frontend/components/Home/RecentlyAdded.vue` (new)
  - `view` from `preferences.homeRecentView`; `pageSize` 12 (icons) or 5 (table); `page` ref,
    reset to 1 when the view changes.
  - `useAsyncData("home-recently-added", …, { watch: [page, pageSize] })`; refresh on
    `ServerEvent.EntityMutation`; if a refresh leaves the page past the last one, go to the last.
  - Title row: `Subtitle` with the `ButtonGroup` (icons `mdi:view-grid-outline`, table
    `mdi:table`) at the end.
  - Icons: grid of `ItemIconTile` (from [03](../03-item-icons-view/plan.md)). Table: `BaseCard`
    with `ItemViewTable` on `lg`, `ItemCard` grid below.
  - Pagination: `components/ui/pagination`, buttons as in `data-table-controls.vue`.
- `frontend/pages/home/index.vue` (upstream, small edit): the Recently Added section becomes
  `<HomeRecentlyAdded />`; imports it no longer needs are removed.
- `frontend/composables/use-preferences.ts` (upstream, small edit):
  `homeRecentView: "icons" | "table"`, default `"icons"`, excluded from server sync.
- `frontend/locales-fork/en.json`, `pl.json`: `fork.home.recent_view_*`, pagination label.

## Steps

1. Preference field.
2. `RecentlyAdded.vue`.
3. Swap it into the home page.
4. Lint, typecheck; check by hand with more than 12 items.

## Tests

- By hand: default view is Icons; switch to Table and back (page resets); page through; add an
  item in another tab and see it appear on page 1; reload keeps the view.
