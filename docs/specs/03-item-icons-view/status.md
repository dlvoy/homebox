# 03 Icons view mode for item lists: status

**State:** done

Release: first deployed with intent 01 (2026-12-21).

## Done

- `Item/IconTile.vue`; Icons button in `Item/View/Selectable.vue`; `compact` card view.
- Checked in the built image: Icons view on a location page (6 per row on a wide screen), name
  top right clamped to two lines, parent badge, selection count and bulk-action badge,
  pagination; the choice is remembered.

## Known gaps

- No own-location badge: v0.27.1 has no `EntitySummary.location` (upstream #1809). Add it after
  rebasing onto a release that has it (see the plan's rebase checklist).
- The tile copies image and location logic from `Item/Card.vue`, so it has to be compared with
  the card after each rebase.

## Open questions

- None.
