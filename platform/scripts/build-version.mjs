import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

// SvelteKit stamps every build with a version name, by default the time of the build. That stamp ends up in every
// page and in the main script, so a rebuild made only to change a picture or a line of data made all ~350 pages look
// changed and the whole lot was uploaded again. Here the name stays the same until the code (src/ and package.json)
// changes, so such a rebuild leaves the pages that did not change byte for byte the same.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stateFile = path.join(root, ".build-version.json");

function sourceHash() {
  const hash = crypto.createHash("sha1");
  const files = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else files.push(p);
    }
  })(path.join(root, "src"));
  files.push(path.join(root, "package.json"));
  for (const f of files) hash.update(path.relative(root, f).split(path.sep).join("/")).update(fs.readFileSync(f));
  return hash.digest("hex");
}

// seed: the version name to keep for the code as it is now (used once, for the build that is already live).
export function buildVersion({ seed } = {}) {
  const hash = sourceHash();
  let state = null;
  try { state = JSON.parse(fs.readFileSync(stateFile, "utf8")); } catch { /* no state yet */ }
  if (state?.hash === hash && !seed) return state.name;
  const name = seed ?? String(Date.now());
  fs.writeFileSync(stateFile, JSON.stringify({ hash, name }));
  return name;
}
