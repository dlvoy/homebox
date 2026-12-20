// Fork (docs/specs/02-mdi-tag-icons): pure helpers for MDI icon data, kept free of the virtual
// modules so they can be unit tested.

export type MdiSearchIndex = {
  /** Names of all non-deprecated icons, sorted. */
  names: string[];
  /** Icon name -> its aliases (alternative and former names). */
  aliases: Record<string, string[]>;
  /** MDI category -> icon names in it. */
  categories: Record<string, string[]>;
};

/** A chunk entry: path data, a full SVG body (starts with "<"), or "=parent" for an alias. */
export type MdiChunk = Record<string, string>;

export const MAX_ALIAS_DEPTH = 4;

/**
 * Turns the entry for `name` into an SVG body.
 * `lookup` returns the chunk entry of a name, `undefined` when its chunk is not loaded yet, or
 * `null` when the name is not in the set. The result follows the same convention.
 */
export function resolveIconEntry(
  name: string,
  lookup: (name: string) => string | null | undefined
): string | null | undefined {
  let current = name;
  for (let depth = 0; depth <= MAX_ALIAS_DEPTH; depth++) {
    const entry = lookup(current);
    if (entry === undefined || entry === null) {
      return entry;
    }
    if (entry.startsWith("=")) {
      current = entry.slice(1);
      continue;
    }
    if (entry.startsWith("<")) {
      return entry;
    }
    return `<path fill="currentColor" d="${entry}"/>`;
  }
  return null;
}

/**
 * Icons matching `query` (every space-separated word in the name or in one of its aliases,
 * ignoring case), optionally only from `category`. Exact name first, then names starting with
 * the query, then names containing it, then the rest (alias matches); alphabetical within each.
 */
export function searchIcons(index: MdiSearchIndex, query: string, category?: string | null): string[] {
  const pool = category ? (index.categories[category] ?? []) : index.names;
  const q = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) {
    return [...pool].sort();
  }

  const words = q.split(" ");
  const dashed = q.replace(/ /g, "-");
  const ranked: { name: string; rank: number }[] = [];

  for (const name of pool) {
    const aliases = index.aliases[name] ?? [];
    const matches = words.every(w => name.includes(w) || aliases.some(a => a.includes(w)));
    if (!matches) {
      continue;
    }
    let rank = 3;
    if (name === dashed) {
      rank = 0;
    } else if (name.startsWith(dashed)) {
      rank = 1;
    } else if (name.includes(dashed)) {
      rank = 2;
    }
    ranked.push({ name, rank });
  }

  ranked.sort((a, b) => a.rank - b.rank || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return ranked.map(r => r.name);
}
