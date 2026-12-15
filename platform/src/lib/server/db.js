import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { seedDatabase } from "./seed.js";

let db = null;
let stamp = 0;
let checkedAt = 0;

function newestChange(dir) {
  let newest = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    newest = Math.max(newest, entry.isDirectory() ? newestChange(full) : fs.statSync(full).mtimeMs);
  }
  return newest;
}

// The database is a read model of data/, built in memory when the server starts, so it can never be stale
// or locked. In development it rebuilds itself within a second of any change under data/.
export function getDb() {
  const dev = process.env.NODE_ENV !== "production";
  if (db && dev && Date.now() - checkedAt > 1000) {
    checkedAt = Date.now();
    if (newestChange(config.dataDir) > stamp) {
      db.close();
      db = null;
    }
  }
  if (!db) {
    stamp = dev ? newestChange(config.dataDir) : 0;
    checkedAt = Date.now();
    db = seedDatabase(":memory:", config.dataDir);
  }
  return db;
}
