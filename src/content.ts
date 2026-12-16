import base from "./content.json";

export type Content = typeof base;
export type Drawing = Content["drawings"][number];
export type Project = Content["projects"][number];

export const STORAGE_KEY = "portfolio-content-edits";
export type Edits = Record<string, string>;

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<any>((o, k) => (o == null ? o : o[k]), obj);
}

function setPath(obj: any, path: string, value: string) {
  const keys = path.split(".");
  let o = obj;
  for (let i = 0; i < keys.length - 1; i++) o = o?.[keys[i]];
  if (o && typeof o === "object") o[keys[keys.length - 1]] = value;
}

export function merge(edits: Edits): Content {
  const copy = JSON.parse(JSON.stringify(base)) as Content;
  for (const [path, value] of Object.entries(edits)) setPath(copy, path, value);
  return copy;
}

export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export const baseContent: Content = base;

/** Counts are always computed from the data, never typed. */
export function counts(c: Content) {
  const projects = c.projects.length;
  const drawings = c.drawings.length;
  // Work categories are the project categories (the Projects-page filters),
  // not the gallery drawing tags: withheld projects have no drawings shown.
  const categories = new Set(c.projects.map((p) => p.category)).size;
  return { projects, drawings, categories } as Record<string, number>;
}

export function drawingsOf(c: Content, slug: string) {
  return c.drawings.map((d, i) => ({ d, i })).filter((x) => x.d.project === slug);
}
