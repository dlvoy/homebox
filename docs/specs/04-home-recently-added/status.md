# 04 Recently added on the home page: views and pagination: status

**State:** done

Release: first deployed with intent 01 (2026-12-21).

## Done

- `Home/RecentlyAdded.vue`, used by `pages/home/index.vue`; `homeRecentView` preference.
- Checked in the built image with 20 items: Icons is the default, 12 per page over two pages;
  Table shows 5 per page over three pages and switching resets to page 1; the choice is
  remembered after a reload.

## Known gaps

- Page sizes are fixed (12 for icons, 5 for table).

## Open questions

- None.
