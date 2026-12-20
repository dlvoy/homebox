# 02 Any Material Design icon for tags: status

**State:** done

Release: first deployed with intent 01 (2026-12-21).

## Done

- Nuxt module `frontend/modules/mdi-icons.ts` with the per-letter chunks and search index;
  `lib/mdi/`, `MdiIcon.vue`, `getIconComponent` change, `MdiIconBrowser.vue` in `IconSelector`.
- Unit tests `frontend/lib/mdi/search.test.ts` (9 passing).
- Checked in the built image: searching "hammer" lists 5 icons; selecting `hammer-screwdriver`
  and saving shows it on the tag page header, the tag chip and the tag tree; a page with that
  chip loads only the "h" chunk (107 KB), not the whole set; no console errors.

## Known gaps

- Search works on MDI's English names and aliases only.
- The service worker precaches JS files under 2 MB by default, so the icon chunks (about 2.7 MB
  together) are probably downloaded once at install. Not measured.
- The preset buttons' accessible names ("Select … icon") are upstream's, English only.

## Open questions

- None.
