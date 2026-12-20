# 03 Icons view mode for item lists

## Goal

A compact, picture-first way to browse items: a grid of small tiles showing each item's photo
with its name, so many more items fit on screen than in the card view.

## Behaviour

- Every item list with the Card / Table switch (location page, tag page, search page, the child
  items on an item page) gets a third button, Icons, after Table.
- Icons view shows one tile per item. A tile is the upper, image part of the item card only:
  - the item's image (thumbnail when there is one, `no-image.jpg` otherwise), fitted the same way
    as on cards (contain with a blurred backdrop, or cover when the "legacy image fit" preference
    is on);
  - the selection checkbox in the top left corner when quick actions are on;
  - the item's name in the top right corner, in small text (at most two lines) on a translucent
    background;
  - the parent badge along the bottom edge, as on cards, cut to one line (once the base release
    has upstream's own-location badge on cards, #1809, the tile shows it too);
  - no description, tags, quantity, insured or archived marks.
- Tiles are square and smaller than cards: 2 per row on phones, then 3, 4 and 6 per row as the
  screen gets wider.
- The whole tile opens the item (or the location, for location entities); the parent badge
  opens the parent, as on cards.
- Selection, the bulk actions menu, page size and pagination work as in card view.
- The chosen view is remembered per device, like Card and Table today.

## Rules

- Fork rules from [01](../01-fork-build-and-deploy/intent.md) apply.
- A device that has "icons" saved and later runs an official image falls back to card view
  (upstream renders anything but `table` as cards), so the preference is safe to keep.

## Out of scope

- Sorting or filtering changes, a size slider for tiles.
- The home page, which gets its own switch in [04](../04-home-recently-added/intent.md) and
  reuses the tile.
