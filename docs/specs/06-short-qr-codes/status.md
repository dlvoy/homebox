# 06 Short QR codes: status

**State:** in progress (built and checked locally, not deployed yet)

Release: none yet.

## Done

- `lib/short-qr/`, `App/QrVariantToggle.vue`, edits to `LabelMaker.vue`, `PageQRCode.vue` and the
  location page; `fork.qr` in en and pl.
- Unit tests `frontend/lib/short-qr/index.test.ts` (4 passing).
- Checked in a production frontend build against the official v0.27.1 backend with demo data:
  - item and location: Short is the default in both dialogs, Long shows upstream's label and code,
    the address under the code follows the switch;
  - tag page: no switch, the page address is shown under the code;
  - printing Short opens a popup with only the code; as PDF it fills a 40×30 mm and a 50×50 mm
    page on one sheet;
  - a location's short address opens the location (on upstream's `/item/<id>` page).

## Known gaps

- Not tried on a real label printer. The code is printed up to the edge of the paper, so a printer
  that cannot print to the edge may cut it, and a scanner needs some light space around it.
- The Download label button still downloads the long label.
- "Print on server" is hidden while Short is selected.

## Open questions

- None.
