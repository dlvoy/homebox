# 05 Newest item's picture in the sidebar: plan

## Approach

A new component draws the link to `/home` with either the picture or upstream's logo badge, so the
upstream layout only swaps its `NuxtLink` block for the component. The component owns the link
because the two states need different link classes: the sidebar header centres its children, so
the full-width picture needs a `w-full` link, while the badge keeps upstream's shrink-to-fit one.

The component asks the API for one item: `api.items.getAll({ page: 1, pageSize: 1, orderBy:
"createdAt", orderDirection: "desc", onlyWithPhoto: true })`. `/entities` returns items only
when `isLocation` is absent, and `onlyWithPhoto` matches entities with a primary photo, which is
what `imageId` points to. The picture URL is built as in `Item/IconTile.vue`: the thumbnail if
there is one, the photo otherwise, through `api.authURL`.

Switching collection reloads the page (`Collection/Selector.vue`), so the component does not need
to watch the collection.

## Components

- `frontend/components/App/SidebarLatestItem.vue` (new)
  - `useAsyncData("sidebar-latest-item", …)`, refreshed on `ServerEvent.EntityMutation` and when
    `route.path` changes. Attachment uploads and edits publish no event (only entity create,
    update and delete do, in `repo_entities.go`); the create dialog uploads photos after creating
    the item and then navigates to it, and the edit page is left by navigating, so the route
    watch picks those up.
  - Picture: `NuxtLink` (`block w-full`, `title` from `fork.sidebar.latest_item`) around an `img`
    (`aspect-[4/3] w-full rounded-lg object-cover`, `alt=""`). Fallback: upstream's `NuxtLink`
    and badge markup, unchanged. Both keep `group-data-[collapsible=icon]:hidden`.
  - `failed` ref set by the image's `error` event (falls back to the logo), cleared when the URL
    changes.
- `frontend/layouts/default.vue` (upstream, small edit): the `NuxtLink` block with the badge
  becomes `<AppSidebarLatestItem />`; the `AppLogo` import is replaced by the new component's.
- `frontend/locales-fork/en.json`, `pl.json`: `fork.sidebar.latest_item`.

## Steps

1. Component and locale strings.
2. Swap it into the layout.
3. Lint, typecheck the touched files.
4. Build the image and check by hand.

## Tests

- By hand: the badge shows the newest item with a photo and links to `/home`; hovering shows its
  name; create an item with a photo in another tab and see the badge change; with no items with
  photos the logo shows; collapsed sidebar hides the badge.
