import path from "node:path";

const here = process.cwd();

// Defaults assume the app runs from platform/ inside the repo; containers override these.
export const config = {
  dataDir: path.resolve(process.env.GC_DATA_DIR || path.join(here, "../data")),
  assetsDir: path.resolve(process.env.GC_ASSETS_DIR || path.join(here, "../assets")),
  dbPath: path.resolve(process.env.GC_DB_PATH || path.join(here, "var/gc.db"))
};
