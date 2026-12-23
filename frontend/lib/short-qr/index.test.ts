import { BinaryBitmap, DecodeHintType, HybridBinarizer, QRCodeReader, RGBLuminanceSource } from "@zxing/library";
import { describe, expect, test } from "vitest";
import { qrModules, shortAssetUrl } from "./index";

describe("shortAssetUrl", () => {
  test("joins the origin and the asset ID", () => {
    expect(shortAssetUrl("https://box.dzienia.pl", "000-123")).toBe("https://box.dzienia.pl/a/000-123");
    expect(shortAssetUrl("http://localhost:7745/", "012-000")).toBe("http://localhost:7745/a/012-000");
  });

  test("is null without a real asset ID", () => {
    expect(shortAssetUrl("https://box.dzienia.pl", "")).toBeNull();
    expect(shortAssetUrl("https://box.dzienia.pl", undefined)).toBeNull();
    expect(shortAssetUrl("https://box.dzienia.pl", "000-000")).toBeNull();
  });
});

describe("qrModules", () => {
  const url = "https://box.dzienia.pl/a/000-123";

  test("has no quiet zone", () => {
    const modules = qrModules(url);
    // The finder patterns touch the top, left, right and bottom edges.
    expect(modules).toHaveLength(29);
    expect(modules[0]!.slice(0, 7).every(Boolean)).toBe(true);
    expect(modules[0]!.slice(-7).every(Boolean)).toBe(true);
    expect(modules.at(-1)!.slice(0, 7).every(Boolean)).toBe(true);
  });

  test("decodes back to the URL", () => {
    const modules = qrModules(url);
    const scale = 4;
    const size = modules.length * scale;
    const pixels = new Uint8ClampedArray(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        pixels[y * size + x] = modules[Math.floor(y / scale)]![Math.floor(x / scale)] ? 0 : 255;
      }
    }
    const bitmap = new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(pixels, size, size)));
    const result = new QRCodeReader().decode(bitmap, new Map([[DecodeHintType.PURE_BARCODE, true]]));
    expect(result.getText()).toBe(url);
  });
});
