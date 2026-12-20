import { describe, expect, test } from "vitest";
import { resolveIconEntry, searchIcons, type MdiSearchIndex } from "./search";

const index: MdiSearchIndex = {
  names: ["car", "car-side", "hammer", "hammer-screwdriver", "lamp", "racecar", "toolbox"],
  aliases: { car: ["automobile"], "hammer-screwdriver": ["tools"], toolbox: ["tools-box"] },
  categories: { Automotive: ["car", "car-side", "racecar"], Tools: ["hammer", "hammer-screwdriver", "toolbox"] },
};

describe("searchIcons", () => {
  test("empty query returns the whole pool, sorted", () => {
    expect(searchIcons(index, "  ")).toEqual(index.names);
    expect(searchIcons(index, "", "Tools")).toEqual(["hammer", "hammer-screwdriver", "toolbox"]);
  });

  test("ranks exact, then prefix, then contains, then alias-only matches", () => {
    expect(searchIcons(index, "car")).toEqual(["car", "car-side", "racecar"]);
    expect(searchIcons(index, "tools")).toEqual(["hammer-screwdriver", "toolbox"]);
  });

  test("every word must match the name or an alias, ignoring case", () => {
    expect(searchIcons(index, "Hammer  SCREW")).toEqual(["hammer-screwdriver"]);
    expect(searchIcons(index, "auto car")).toEqual(["car"]);
    expect(searchIcons(index, "hammer lamp")).toEqual([]);
  });

  test("a category limits the pool; an unknown category is empty", () => {
    expect(searchIcons(index, "car", "Tools")).toEqual([]);
    expect(searchIcons(index, "a", "Automotive")).toEqual(["car", "car-side", "racecar"]);
    expect(searchIcons(index, "", "Nope")).toEqual([]);
  });

  test("words joined by spaces rank like the dashed name", () => {
    expect(searchIcons(index, "car side")[0]).toBe("car-side");
  });
});

describe("resolveIconEntry", () => {
  const chunk: Record<string, string | null | undefined> = {
    plain: "M0 0h24v24H0z",
    full: '<g fill="currentColor"><path d="M1 1"/></g>',
    "old-name": "=plain",
    "older-name": "=old-name",
    "loop-a": "=loop-b",
    "loop-b": "=loop-a",
    "to-unloaded": "=zzz",
  };
  const lookup = (name: string) => (name === "zzz" ? undefined : (chunk[name] ?? null));

  test("path data becomes a single path body", () => {
    expect(resolveIconEntry("plain", lookup)).toBe('<path fill="currentColor" d="M0 0h24v24H0z"/>');
  });

  test("full bodies are returned as they are", () => {
    expect(resolveIconEntry("full", lookup)).toBe(chunk.full);
  });

  test("aliases resolve, also through other aliases", () => {
    expect(resolveIconEntry("old-name", lookup)).toBe(resolveIconEntry("plain", lookup));
    expect(resolveIconEntry("older-name", lookup)).toBe(resolveIconEntry("plain", lookup));
  });

  test("unknown names and alias loops give null; an unloaded target gives undefined", () => {
    expect(resolveIconEntry("missing", lookup)).toBeNull();
    expect(resolveIconEntry("loop-a", lookup)).toBeNull();
    expect(resolveIconEntry("to-unloaded", lookup)).toBeUndefined();
  });
});
