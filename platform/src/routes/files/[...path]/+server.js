import fs from "node:fs";
import path from "node:path";
import { error } from "@sveltejs/kit";
import { config } from "#lib/server/config.js";

const TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };

// Serves images from assets/ and from session bundles. Nothing else is exposed.
export function GET({ params, request }) {
  const [root, ...rest] = params.path.split("/");
  const base = root === "assets" ? config.assetsDir : root === "sessions" ? path.join(config.dataDir, "sessions") : null;
  const type = TYPES[path.extname(params.path).toLowerCase()];
  if (!base || !type || rest.length === 0) error(404, "Not found");

  const file = path.resolve(base, ...rest);
  if (!file.startsWith(base + path.sep) || !fs.existsSync(file)) error(404, "Not found");

  // Revalidate on every request so a replaced image shows up immediately; unchanged files answer 304.
  const stat = fs.statSync(file);
  const etag = `W/"${stat.size}-${Math.round(stat.mtimeMs)}"`;
  const headers = { etag, "cache-control": "public, max-age=0, must-revalidate" };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });

  return new Response(fs.readFileSync(file), { headers: { ...headers, "content-type": type } });
}

// The static site gets its images copied in by scripts/build-static.mjs, so this route is not prerendered.
export const prerender = false;

