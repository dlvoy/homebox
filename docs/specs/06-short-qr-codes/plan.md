# 06 Short QR codes: plan

## Approach

The code is made in the browser with `@zxing/library`, which the scanner already uses, so the
backend stays upstream's. Error correction is M, as on upstream's label; the address of
box.dzienia.pl gives a 29×29 code.

## Components

- `frontend/lib/short-qr/index.ts` (new): `shortAssetUrl`, `qrModules` (the matrix without a quiet
  zone), `qrPngDataUrl` (canvas PNG), `printQrImage` (popup with only the image, `@page` margin 0).
- `frontend/components/App/QrVariantToggle.vue` (new): the Short | Long button group.
- `frontend/components/global/LabelMaker.vue` (upstream, small edits): optional `assetId` prop,
  switch in the header, short image, printing; passes the short address to `PageQRCode`.
- `frontend/components/global/PageQRCode.vue` (upstream, small edits): optional `shortUrl` prop,
  switch, short image, address under the code.
- `frontend/pages/location/[id]/index/index.vue` (upstream, one line): passes `asset-id`.
- `frontend/locales-fork/en.json`, `pl.json`: `fork.qr`.

## Tests

- `frontend/lib/short-qr/index.test.ts`: address building, no quiet zone, the code decodes back to
  the address.
- By hand: both dialogs with both variants on an item, a location and a tag page; printing each
  variant.
