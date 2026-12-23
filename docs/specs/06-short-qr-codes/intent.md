# 06 Short QR codes

## Goal

Print a bare QR code of an item's short address on a label printer, small and quick to scan,
instead of upstream's label with text beside the code.

## Behaviour

- The short address is `<origin>/a/<asset ID>`, for example `https://box.dzienia.pl/a/000-123`.
  The origin is the address the app is opened at.
- The Print label dialog has a Short | Long switch in its header; Short is the default.
  - Short shows only the QR code of the short address: no white margin, no logo, no text.
  - Long shows upstream's label, unchanged.
  - "Print from browser" prints the variant that is selected. The short code is printed as large
    as the paper allows, centred, with no page margin.
- The page QR code dialog has the same switch at the right end of its header, Short by default.
  - Short shows the QR code of the short address without the logo.
  - Long shows upstream's code (with the logo) of the current page address.
  - In both cases the address held in the code is shown centred under it.
- Both dialogs work the same for items and for locations that have an asset ID.
- Without an asset ID (none, or `000-000`) there is no short address: the switch is hidden and
  the dialogs show the long variant. Tag pages have only the long page code.
- The choice is not saved; opening another page starts with Short again.

## Rules

- Fork rules from [01](../01-fork-build-and-deploy/intent.md) apply; no backend change.
- In the page QR code dialog the short code sits on a white box, because scanners need a light
  edge around it on dark themes. The image itself has no margin.

## Out of scope

- Printing the short code through the server ("Print on server" is offered for Long only).
- The Download label button and the label generator report, which stay as they are.
