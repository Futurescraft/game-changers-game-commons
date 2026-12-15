import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));

// The canonical session files, as written by gc-session. The review screen edits a copy of moves.json.
export function readBundle(slug) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const dir = path.join(config.dataDir, "sessions", slug);
  if (!fs.existsSync(path.join(dir, "session.json"))) return null;
  return { session: readJson(path.join(dir, "session.json")), moves: readJson(path.join(dir, "moves.json")) };
}
