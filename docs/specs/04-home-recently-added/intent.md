# 04 Recently added on the home page: views and pagination

## Goal

The home page's Recently Added section shows what was added, as pictures, instead of a table of
insurance and price columns, and lets the user page back through older additions.

## Behaviour

- The section title row ends with a two-button switch: Icons and Table (same button group style
  as the item list switch from [03](../03-item-icons-view/intent.md)).
- Icons (the default) shows the most recently created items as the tiles from
  [03](../03-item-icons-view/intent.md), newest first, 12 per page, without selection
  checkboxes.
- Table is the section as it was before: a table on large screens and item cards on smaller
  ones, 5 items per page.
- A pagination bar (first, page numbers, last) sits at the bottom of the section and is hidden
  when everything fits on one page. Switching between Icons and Table goes back to page 1.
- The chosen view is remembered per device and is not synced to the server, like the item list
  view.
- The list refreshes when items change elsewhere (server events), staying on the current page.
- With no items, the section shows the existing "no results" text and no pagination.

## Rules

- Fork rules from [01](../01-fork-build-and-deploy/intent.md) apply.
- Order is by creation time, newest first, as before.

## Out of scope

- Selection and bulk actions on the home page.
- Changing other home page sections.
