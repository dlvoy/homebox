// Fork (docs/specs/02-mdi-tag-icons): on-demand loading of Material Design Icons.
import { shallowReactive } from "vue";
import { chunks } from "virtual:mdi-icons/chunks";
import { MAX_ALIAS_DEPTH, resolveIconEntry, type MdiChunk, type MdiSearchIndex } from "./search";

export { searchIcons, type MdiSearchIndex } from "./search";

const loaded = shallowReactive(new Map<string, MdiChunk>());
const pending = new Map<string, Promise<void>>();

function chunkKeyOf(name: string): string | null {
  const key = /^[a-z0-9]/.test(name) ? name.charAt(0) : "_";
  return key in chunks ? key : null;
}

function loadChunk(key: string): Promise<void> {
  if (loaded.has(key)) {
    return Promise.resolve();
  }
  let promise = pending.get(key);
  if (!promise) {
    promise = chunks[key]!()
      .then(mod => {
        loaded.set(key, mod.default);
      })
      .finally(() => {
        pending.delete(key);
      });
    pending.set(key, promise);
  }
  return promise;
}

function lookup(name: string): string | null | undefined {
  const key = chunkKeyOf(name);
  if (!key) {
    return null;
  }
  const chunk = loaded.get(key);
  if (!chunk) {
    return undefined;
  }
  return chunk[name] ?? null;
}

/**
 * SVG body (24x24 viewBox) of an MDI icon: `undefined` while its chunk is not loaded, `null` when
 * there is no such icon. Reactive: re-evaluates when chunks arrive.
 */
export function iconBody(name: string): string | null | undefined {
  return resolveIconEntry(name, lookup);
}

/** Loads what `iconBody(name)` needs, following aliases into other chunks. */
export async function loadIcon(name: string): Promise<void> {
  let current = name;
  for (let depth = 0; depth <= MAX_ALIAS_DEPTH; depth++) {
    const key = chunkKeyOf(current);
    if (!key) {
      return;
    }
    await loadChunk(key);
    const entry = loaded.get(key)?.[current];
    if (!entry?.startsWith("=")) {
      return;
    }
    current = entry.slice(1);
  }
}

/** Loads every chunk (used by the icon browser, which previews icons of all letters). */
export function loadAllIcons(): Promise<void> {
  return Promise.all(Object.keys(chunks).map(loadChunk)).then(() => undefined);
}

let searchIndex: Promise<MdiSearchIndex> | null = null;

export function loadSearchIndex(): Promise<MdiSearchIndex> {
  searchIndex ??= import("virtual:mdi-icons/search")
    .then(mod => mod.default)
    .catch(err => {
      searchIndex = null;
      throw err;
    });
  return searchIndex;
}
