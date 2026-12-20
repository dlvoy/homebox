# 02 Any Material Design icon for tags: plan

## Approach

`@iconify-json/mdi` (already a dev dependency, used by `unplugin-icons` for static `~icons/mdi/*`
imports) holds every MDI icon, 3 MB of JSON. Loading it whole for every page that shows a tag
chip would be heavy, and the Go server sends static files without compression or cache headers.
A local Nuxt module adds a Vite plugin that turns the set, at build time, into virtual modules:

- one lazy chunk per first letter of the icon name (26 chunks, 2.2 MB in total, the largest
  about 330 KB), mapping name to path data (`d`), to the full SVG body for the few icons that are
  not a single path, or to `=parent` for aliases (so renamed icons keep working);
- a search index (names of non-deprecated icons, aliases by icon, categories) loaded only by the
  icon browser.

A local module in `frontend/modules/` is registered by Nuxt automatically, so `nuxt.config.ts`
stays untouched. `getIconComponent` in `lib/icons.ts` keeps its signature and returns, for a
non-preset name, a cached component that renders the icon from the loaded chunk, so the three
call sites (`Tag/Chip.vue`, `Tag/Tree/Node.vue`, `pages/tag/[id].vue`) do not change.

## Components

- `frontend/modules/mdi-icons.ts` (new)
  - Nuxt module `mdi-icons`: `addVitePlugin(mdiIconsVitePlugin())`.
  - Virtual modules `virtual:mdi-icons/chunks` (exports `chunks`: first letter → loader),
    `virtual:mdi-icons/chunk/<letter>` (default export: name → `d` | `<svg body>` | `=parent`),
    `virtual:mdi-icons/search` (default export: `{ names, aliases, categories }`).
- `frontend/lib/mdi/virtual.d.ts` (new): module declarations for the virtual ids.
- `frontend/lib/mdi/search.ts` (new, no virtual imports, so unit-testable)
  - `resolveIconEntry(name, lookup)`: chunk entry to SVG body, following aliases (depth 4).
  - `searchIcons(index, query, category)`: ranked search as described in the intent.
- `frontend/lib/mdi/index.ts` (new)
  - `loadIcon(name)`, `loadAllIcons()`: load the chunk(s) into a `shallowReactive` cache.
  - `iconBody(name)`: SVG body, `undefined` while its chunk is loading, `null` when unknown.
  - `loadSearchIndex()`: the search index, loaded once.
- `frontend/components/global/MdiIcon.vue` (new): `<svg viewBox="0 0 24 24" width="1.2em"
  height="1.2em">` with the body (same box as `unplugin-icons` components, so size classes like
  `size-5` behave the same); an empty box while loading; `defaultIcon` when unknown.
- `frontend/lib/icons.ts` (upstream, small edit)
  - `getIconComponent`: presets first, then a memoised functional component per name rendering
    `MdiIcon`.
  - `isPresetIcon(name)` (new export).
- `frontend/components/Form/MdiIconBrowser.vue` (new): selected custom icon, "Browse all icons"
  toggle, search field, category select, results grid, "Show more".
- `frontend/components/Form/IconSelector.vue` (upstream, small edit): renders
  `MdiIconBrowser` under the preset grid with the same `v-model`.
- `frontend/locales-fork/en.json`, `pl.json` (new): `fork.icon_browser.*`.
- `frontend/plugins/i18n.ts` (upstream, small edit): `messages()` merges
  `locales-fork/<locale>.json` into the upstream messages of the same locale.

## Steps

1. Fork locale files and the `messages()` merge.
2. Nuxt module with the Vite plugin and the virtual module types.
3. `lib/mdi/search.ts` and `lib/mdi/index.ts`, with unit tests for search ranking and alias
   resolution.
4. `MdiIcon.vue` and the `getIconComponent` change.
5. `MdiIconBrowser.vue` and its use in `IconSelector.vue`.
6. Lint, typecheck, unit tests; check by hand in the built image.

## Tests

- `frontend/lib/mdi/search.test.ts`: `searchIcons` (word matching, aliases, ranking, category
  filter), `resolveIconEntry` (path, full body, alias chains, alias loop, unknown, unloaded).
  Run: `npx vitest --run --config ./test/vitest.config.ts lib/mdi` in `frontend/`. Deprecated
  icons are dropped by the Vite plugin when it builds the index, so they never reach the search.
- By hand: create a tag with a searched icon, see it on the tag chip, in the tag tree and on the
  tag page; an existing preset tag looks unchanged; the network panel shows only the needed
  letter chunk on a page with chips.
