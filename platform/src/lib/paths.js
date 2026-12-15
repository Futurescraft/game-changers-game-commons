// Where the site lives. At the root of a domain the base is empty. Under a subfolder (for example gamechangers.wiki/game-commons-platform-prototype)
// it is set at build time with VITE_GC_BASE, and every internal link goes through url().
export const BASE = String(import.meta.env?.VITE_GC_BASE ?? "").replace(/\/+$/, "");

// An internal path ("/cards") gets the base put in front. Anything else (a full address, a mailto link, an anchor) stays as it is.
export function url(path) {
  if (!BASE || typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) return path;
  return path === BASE || path.startsWith(`${BASE}/`) ? path : BASE + path;
}

// The path the visitor sees, without the base and without a trailing slash, so it can be compared with a route.
export function unbase(pathname) {
  let p = pathname;
  if (BASE && (p === BASE || p.startsWith(`${BASE}/`))) p = p.slice(BASE.length) || "/";
  return p.length > 1 ? p.replace(/\/+$/, "") : p;
}

export const STATIC = import.meta.env?.VITE_GC_STATIC === "1";

// The static site comes in one copy per language: English at the root of the site folder, the others in a subfolder named by the language code.
// ROOT is the site folder itself, LANG the language this copy is built in, and pictures are shared, so they always load from the English copy.
export const ROOT = String(import.meta.env?.VITE_GC_ROOT ?? BASE).replace(/\/+$/, "");
export const BUILD_LANG = import.meta.env?.VITE_GC_LANG || "en";
// The languages the static site offers in its switch (the build has a copy of each).
export const OFFERED_LANGS = String(import.meta.env?.VITE_GC_LANGS ?? "").split(",").filter(Boolean);

export function assetUrl(path) {
  return ROOT ? ROOT + path : path;
}

// The same page in another language: the other copy's folder, then the path of this page, with any search and anchor.
export function pageInLang(code, { pathname, search = "", hash = "" }) {
  let rest = pathname;
  if (BASE && (rest === BASE || rest.startsWith(`${BASE}/`))) rest = rest.slice(BASE.length) || "/";
  return `${ROOT}${code === "en" ? "" : `/${code}`}${rest}${search}${hash}`;
}
