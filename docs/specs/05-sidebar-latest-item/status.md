# 05 Newest item's picture in the sidebar: status

**State:** done

Release: deployed to box.dzienia.pl on 2026-12-21 in `v0.27.1+custom.af85bfa7`
(`registry.dzienia.pl/homebox:af85bfa7-amd64`).

## Done

- `App/SidebarLatestItem.vue`, used by `layouts/default.vue` in place of the logo badge's link;
  `fork.sidebar.latest_item` in en and pl.
- First version kept the circle; changed on request to a full-width 4:3 picture.
- Checked in a local build with the demo data:
  - no item with a photo: upstream's round logo, unchanged;
  - a photo on the third-newest item: the picture shows it (240×180, full sidebar width), skipping
    the two newer items without photos; tooltip "Najnowszy przedmiot: …";
  - a photo added through the API (no server event) appears after moving to another page;
  - deleting the shown item through the API (server event, no navigation) switches to the next
    item with a photo, and back to the logo when none is left;
  - clicking the picture opens `/home`; collapsing the sidebar hides it.

## Known gaps

- Adding, replacing or removing a photo sends no server event (upstream), so the picture follows
  only on the next page change or the next item change. Photos changed on another device show
  up the same way.
- Right after an upload the thumbnail may not exist yet; the picture then loads the full photo
  until the next refresh.

## Open questions

- None.
