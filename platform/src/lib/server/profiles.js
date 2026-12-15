import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";

// Profiles are optional and opt-in; players without one still appear through their documented moves.
export function readProfiles() {
  const file = path.join(config.dataDir, "players/profiles.json");
  if (!fs.existsSync(file)) return new Map();
  const { profiles } = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  return new Map(profiles.map((p) => [p.name, p]));
}
