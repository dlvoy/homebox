# 05 Newest item's picture in the sidebar

## Goal

In place of the round Homebox logo badge at the top of the side panel, show the picture of the
most recently added item, so the panel reflects what is in the inventory. It stays the link to
the home page.

## Behaviour

- The picture sits where the badge was, under the welcome line, and clicking it still opens
  `/home`.
- It fills the sidebar's width (no circle): a rounded rectangle in a fixed 4:3 frame, so the
  panel does not jump between pictures of different shapes; the picture is cropped to fill it.
- It shows the thumbnail (or, when there is none, the primary photo) of the newest item that has
  a primary photo.
- Items without a photo are skipped: if the newest item has no photo, the badge shows the newest
  one that does. Locations are not items and never show.
- Upstream's round logo badge stays as the fallback: while the item is loading, when no item has
  a photo, and when the picture fails to load.
- Hovering the picture shows the item's name ("Newest item: …").
- The picture follows changes: it is fetched again when items change elsewhere (server events,
  e.g. the shown item is deleted) and on every move to another page. Adding or changing a photo
  sends no server event, but the create dialog and the edit page both end on another page, so a
  new item with a photo shows up as soon as its page opens.
- The picture (like the badge before it) is hidden when the sidebar is collapsed to icons.

## Rules

- Fork rules from [01](../01-fork-build-and-deploy/intent.md) apply.
- "Newest" means latest creation time, as in Recently Added
  ([04](../04-home-recently-added/intent.md)).

## Out of scope

- Linking the badge to the item itself.
- A setting to turn the picture off or pick another item.
