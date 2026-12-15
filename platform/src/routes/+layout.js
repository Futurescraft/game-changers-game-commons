// For the static site (a prerendered copy that any web host can serve) every page is built ahead of time and every link ends with a slash.
// The normal server build ignores this: VITE_GC_STATIC is only set by scripts/build-static.mjs.
const STATIC = import.meta.env.VITE_GC_STATIC === "1";

export const prerender = STATIC;
export const trailingSlash = STATIC ? "always" : "never";
