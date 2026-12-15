import { sveltekit } from "@sveltejs/kit/vite";
import nodeAdapter from "@sveltejs/adapter-node";
import staticAdapter from "@sveltejs/adapter-static";
import { defineConfig } from "vite";
import { buildVersion } from "./scripts/build-version.mjs";

// GC_STATIC=1 builds a prerendered copy of the site that any web host can serve (see scripts/build-static.mjs).
// GC_BASE is the folder it lives in, for example /game-commons-platform-prototype.
const isStatic = process.env.GC_STATIC === "1";
const base = (process.env.GC_BASE || "").replace(/\/+$/, "");
// The static site has one copy per language. GC_OUT is where this copy is written, GC_ROOT the site folder that holds all copies,
// and GC_LANG the language it is built in (English at the root, the others in a subfolder).
const outDir = process.env.GC_OUT || "build-static";
if (isStatic) {
  process.env.VITE_GC_STATIC = "1";
  process.env.VITE_GC_BASE = base;
  process.env.VITE_GC_ROOT = (process.env.GC_ROOT ?? base).replace(/\/+$/, "");
  process.env.VITE_GC_LANG = process.env.GC_LANG || "en";
  process.env.VITE_GC_LANGS = process.env.GC_LANGS || "en";
}

export default defineConfig({
  plugins: [
    sveltekit(
      isStatic
        ? {
            adapter: staticAdapter({ pages: outDir, assets: outDir, fallback: "404.html", strict: false }),
            paths: { base },
            version: { name: buildVersion() },
            prerender: { handleHttpError: "warn", handleMissingId: "warn", handleUnseenRoutes: "ignore" }
          }
        : { adapter: nodeAdapter() }
    )
  ]
});
