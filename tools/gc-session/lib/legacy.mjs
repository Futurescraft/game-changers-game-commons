import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

// Reads data out of the frozen legacy app (legacy/src). It evaluates only literal arrays/maps sliced from the file.
function slice(src, startMarker, endMarker) {
  const s = src.indexOf(startMarker);
  if (s < 0) throw new Error(`Legacy marker not found: ${startMarker}`);
  const from = s + startMarker.length;
  const e = src.indexOf(endMarker, from);
  if (e < 0) throw new Error(`Legacy end marker not found after: ${startMarker}`);
  return src.slice(from, e);
}

export function loadLegacy(root) {
  const appSrc = fs.readFileSync(path.join(root, "legacy/src/app.js"), "utf8").replace(/\r\n/g, "\n");
  const run = (code) => vm.runInNewContext(code, {}, { timeout: 2000 });

  const cards = run(`[${slice(appSrc, "const builtInCardManifest = [", "\n];")}]`);
  const regenMoves = run(`[${slice(appSrc, "const REGEN_MOVE_MAPPING = [", "\n];")}]`);
  const regenQuotes = run(`new Map([${slice(appSrc, "const REGEN_QUOTE_MAP = new Map([", "\n]);")}])`);
  const regenEventUrl = run(slice(appSrc, "const REGEN_EVENT_URL = ", ";\n"));
  const structuredFiles = run(`[${slice(appSrc, "const STRUCTURED_SESSION_FILES = [", "\n];")}]`);

  const win = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, "legacy/src/shared-vocabulary.js"), "utf8"), win);
  vm.runInNewContext(fs.readFileSync(path.join(root, "legacy/src/discursive-battleground-mapping.js"), "utf8"), win);

  return {
    cards,
    regenMoves,
    regenQuotes,
    regenEventUrl,
    structuredFiles,
    vocabulary: win.window.GC_SHARED_VOCABULARY,
    battlegroundMap: win.window.GC_DISCURSIVE_BATTLEGROUND_MAP
  };
}
