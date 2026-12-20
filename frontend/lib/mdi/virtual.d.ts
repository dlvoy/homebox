// Fork (docs/specs/02-mdi-tag-icons): types of the virtual modules made by modules/mdi-icons.ts.

declare module "virtual:mdi-icons/chunks" {
  /** First letter of an icon name -> loader of the chunk holding every icon starting with it. */
  export const chunks: Record<string, () => Promise<{ default: Record<string, string> }>>;
}

declare module "virtual:mdi-icons/search" {
  const index: import("./search").MdiSearchIndex;
  export default index;
}
