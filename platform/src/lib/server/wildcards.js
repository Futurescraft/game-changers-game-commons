import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));

// What regular wildcards can do, and the effect chosen for each wildcard card.
export const readMechanics = () => read("rules/wildcard-mechanics.json");
export const readWildcardEffects = () => read("cards/wildcard-effects.json");
