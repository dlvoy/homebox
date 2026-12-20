# 02 Any Material Design icon for tags

## Goal

A tag's icon can be any Material Design Icon, not only one of the 16 presets, and the right icon
is easy to find by searching and previewing it in the tag dialogs.

## Behaviour

- The Tag Icon field (Create tag dialog, Edit tag dialog on the tag page) keeps the 16 presets as
  one-click buttons, exactly as before.
- Under them a "Browse all icons" button opens an inline icon browser:
  - a search field (focused on open) and a category list taken from the MDI metadata
    ("All categories" by default);
  - a grid of matching icons, each shown as its preview with the icon name as tooltip and
    accessible label; clicking one selects it;
  - the first 120 matches are shown, with "Show more" adding 120 at a time, and the number of
    matches is shown;
  - search ignores case; every space-separated word must appear in the icon name or in one of
    its aliases (MDI's alternative and former names);
    names that equal or start with the query come first;
  - deprecated MDI icons are not offered.
- When the selected icon is not one of the presets, it is shown next to the browse button with
  its name, highlighted like a selected preset. Clicking the selected icon (preset, custom or in
  the browser) clears the choice, as clicking a selected preset does today.
- The tag's `icon` value is the plain MDI icon name (for example `hammer-screwdriver`), the same
  format the presets already use.
- Every place that shows a tag icon (tag chips on cards and item pages, the tag tree, the tag
  page header) shows any MDI icon. An unknown name shows the default tag icon, as before.
- Icons are bundled with the app (MDI from `@iconify-json/mdi`); nothing is fetched from an
  external icon service.
- Preset icons render instantly as before. Other icons are loaded on demand in small parts (one
  part per first letter of the name); the full set is loaded only when the browser is opened.

## Rules

- Fork rules from [01](../01-fork-build-and-deploy/intent.md) apply: no backend or schema
  change (the `icon` column already takes 255 characters), fork strings in
  `frontend/locales-fork/`.
- Existing tags keep their exact look. The preset `file-cabinet-outline` keeps rendering
  `mdi:folder-outline` (an upstream quirk; MDI has no `file-cabinet-outline`).
- Icon names are only used as lookup keys; icon markup comes only from the bundled set, never
  from the stored value.
- An official Homebox image reading the same data shows presets as before and the default tag
  icon for other names.

## Out of scope

- Icons for locations or items.
- Icon sets other than MDI, uploaded custom icons, icon colours per tag (tags already have a
  colour).
