import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { listCards, tagsOfCards, fieldMapData } from "./queries.js";
import { buildCardMap, buildFieldMap } from "../constellation.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));

// Every card in its theme, with the interventions that answer each challenge. Wildcards of a scenario count as one card, as on the Cards page.
export function readCardMap(lang) {
  const tags = tagsOfCards();
  const cards = listCards({ lang }).map((c) => ({ id: c.id, type: c.type, title: c.title, text: c.text, image: c.image, tags: tags.get(c.id) ?? [] }));
  return buildCardMap({ cards, curation: read("cards/constellation.json") });
}

// Every buzzword and playing field in its theme, joined by the pairings the board suggests.
export function readFieldMap() {
  return buildFieldMap({ ...fieldMapData(), curation: read("vocabulary/clusters.json") });
}
