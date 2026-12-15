import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { localise } from "./translate.js";

export function readGovernance(lang) {
  return localise(JSON.parse(fs.readFileSync(path.join(config.dataDir, "mock/governance.json"), "utf8")), "governance.json", lang);
}
