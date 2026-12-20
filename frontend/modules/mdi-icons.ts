// Fork (docs/specs/02-mdi-tag-icons): serves the whole Material Design Icons set as lazy
// virtual modules, so a tag can use any MDI icon without loading 3 MB for every page.
//
//   virtual:mdi-icons/chunks        `chunks`: first letter of an icon name -> loader of its chunk
//   virtual:mdi-icons/chunk/<key>   name -> path data, full SVG body ("<..."), or "=parent" (alias)
//   virtual:mdi-icons/search        { names, aliases, categories } for the icon browser
//
// Nuxt registers modules in this folder by itself, so nuxt.config.ts stays as upstream has it.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { addVitePlugin, defineNuxtModule } from "nuxt/kit";
import type { Plugin } from "vite";

const PREFIX = "virtual:mdi-icons/";
const RESOLVED = "\0" + PREFIX;
// MDI's icon bodies are almost all one path; those are stored as path data only.
const SINGLE_PATH = /^<path fill="currentColor" d="([^"]*)"\/>$/;

type IconifyJSON = {
  icons: Record<string, { body: string; hidden?: boolean }>;
  aliases?: Record<string, { parent: string }>;
};

type IconData = {
  chunks: Map<string, Record<string, string>>;
  search: { names: string[]; aliases: Record<string, string[]>; categories: Record<string, string[]> };
};

function chunkKey(name: string): string {
  return /^[a-z0-9]/.test(name) ? name.charAt(0) : "_";
}

function buildIconData(): IconData {
  const require = createRequire(import.meta.url);
  const set = JSON.parse(readFileSync(require.resolve("@iconify-json/mdi/icons.json"), "utf8")) as IconifyJSON;
  const metadata = JSON.parse(readFileSync(require.resolve("@iconify-json/mdi/metadata.json"), "utf8")) as {
    categories?: Record<string, string[]>;
  };

  const chunks = new Map<string, Record<string, string>>();
  const put = (name: string, value: string) => {
    const key = chunkKey(name);
    let chunk = chunks.get(key);
    if (!chunk) {
      chunk = {};
      chunks.set(key, chunk);
    }
    chunk[name] = value;
  };

  const visible = new Set<string>();
  for (const [name, icon] of Object.entries(set.icons)) {
    const path = SINGLE_PATH.exec(icon.body);
    put(name, path ? path[1]! : icon.body);
    if (!icon.hidden) {
      visible.add(name);
    }
  }

  const aliases: Record<string, string[]> = {};
  for (const [alias, { parent }] of Object.entries(set.aliases ?? {})) {
    put(alias, "=" + parent);
    if (visible.has(parent)) {
      (aliases[parent] ??= []).push(alias);
    }
  }

  const categories: Record<string, string[]> = {};
  for (const [category, names] of Object.entries(metadata.categories ?? {})) {
    const shown = names.filter(n => visible.has(n));
    if (shown.length > 0) {
      categories[category] = shown;
    }
  }

  return {
    chunks,
    search: { names: [...visible].sort(), aliases, categories },
  };
}

// JSON.parse of a string literal parses faster than the same data as an object literal.
function jsonModule(value: unknown): string {
  return `export default JSON.parse(${JSON.stringify(JSON.stringify(value))});`;
}

export function mdiIconsVitePlugin(): Plugin {
  let data: IconData | undefined;
  const getData = () => (data ??= buildIconData());

  return {
    name: "homebox-fork-mdi-icons",
    enforce: "pre",
    resolveId(id) {
      return id.startsWith(PREFIX) ? "\0" + id : undefined;
    },
    load(id) {
      if (!id.startsWith(RESOLVED)) {
        return undefined;
      }
      const sub = id.slice(RESOLVED.length);
      const { chunks, search } = getData();
      if (sub === "chunks") {
        const entries = [...chunks.keys()]
          .sort()
          .map(key => `${JSON.stringify(key)}: () => import(${JSON.stringify(PREFIX + "chunk/" + key)})`);
        return `export const chunks = {\n${entries.join(",\n")}\n};`;
      }
      if (sub.startsWith("chunk/")) {
        return jsonModule(chunks.get(sub.slice("chunk/".length)) ?? {});
      }
      if (sub === "search") {
        return jsonModule(search);
      }
      return undefined;
    },
  };
}

export default defineNuxtModule({
  meta: { name: "homebox-fork-mdi-icons" },
  setup() {
    addVitePlugin(mdiIconsVitePlugin());
  },
});
