// Fork (docs/specs/06-short-qr-codes): plain QR codes of the short asset URL, made in the browser.
import { QRCodeDecoderErrorCorrectionLevel, QRCodeEncoder } from "@zxing/library";

export type QrVariant = "short" | "long";

/** `<origin>/a/000-123`, or null when the entity has no asset ID. */
export function shortAssetUrl(origin: string, assetId?: string | null): string | null {
  if (!assetId || !/[1-9]/.test(assetId)) {
    return null;
  }
  return `${origin.replace(/\/+$/, "")}/a/${encodeURIComponent(assetId)}`;
}

/** The modules of the QR code as rows of booleans (true = dark), without a quiet zone. */
export function qrModules(text: string): boolean[][] {
  const matrix = QRCodeEncoder.encode(text, QRCodeDecoderErrorCorrectionLevel.M).getMatrix();
  return matrix.getArray().map(row => Array.from(row, cell => cell === 1));
}

/** PNG data URL of the QR code: no margin, no logo, no text. */
export function qrPngDataUrl(text: string, moduleSize = 16): string {
  const modules = qrModules(text);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = modules.length * moduleSize;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("canvas is not available");
  }
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#000";
  modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) {
        ctx.fillRect(x * moduleSize, y * moduleSize, moduleSize, moduleSize);
      }
    })
  );
  return canvas.toDataURL("image/png");
}

/** Page holding only the image, as large as the paper allows and with no page margin. */
export function qrPrintHtml(imageUrl: string): string {
  return `<!DOCTYPE html><html><head><title>QR</title><style>
@page { margin: 0; }
html, body { margin: 0; height: 100%; overflow: hidden; }
img { display: block; width: 100%; height: 100%; object-fit: contain; image-rendering: pixelated; }
</style></head><body><img src="${imageUrl}"></body></html>`;
}

/** Opens the image in a popup and shows the browser's print dialog. */
export async function printQrImage(imageUrl: string): Promise<void> {
  const printWindow = window.open("", "_blank", "popup=true");
  if (!printWindow) {
    return;
  }
  printWindow.document.write(qrPrintHtml(imageUrl));
  printWindow.document.close();
  await printWindow.document.querySelector("img")?.decode();
  printWindow.focus();
  printWindow.print();
}
