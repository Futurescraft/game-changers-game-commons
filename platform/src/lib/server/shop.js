import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { getDb } from "./db.js";
import { localise, localiseCards } from "./translate.js";

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));
const all = (sql, ...params) => getDb().prepare(sql).all(...params);

export function readShop(lang) {
  return localise(readJson("shop/shop.json"), "shop.json", lang);
}

// What the Card edition holds today, counted from the data: every card of the archive, and the published buzzwords and playing fields.
export function readContents() {
  return {
    cards: all("SELECT COUNT(*) AS n FROM cards WHERE scenario_of IS NULL")[0].n,
    buzzwords: all("SELECT COUNT(*) AS n FROM buzzwords WHERE status = 'published'")[0].n,
    fields: all("SELECT COUNT(*) AS n FROM arenas WHERE status = 'published'")[0].n
  };
}

// Cards each playing field is linked to: the cards of the edition sets that name it, and the cards played on it in documented sessions.
function fieldCards(cardIds, fieldIds) {
  const links = {};
  const add = (field, card) => {
    if (!fieldIds.has(field) || !cardIds.has(card)) return;
    const list = (links[field] ||= []);
    if (!list.includes(card)) list.push(card);
  };
  const dir = path.join(config.dataDir, "program/sets");
  for (const file of fs.readdirSync(dir).filter((f) => /^[^.]+\.json$/.test(f)).sort()) {
    const set = readJson(`program/sets/${file}`);
    for (const f of set.fields ?? []) for (const list of Object.values(f.cards ?? {})) for (const ref of list) add(f.id, ref.id);
    for (const [card, fields] of Object.entries(set.related_fields ?? {})) for (const f of fields) add(f, card);
  }
  for (const m of all("SELECT arena_id, card_id FROM moves WHERE arena_id IS NOT NULL AND card_id IS NOT NULL ORDER BY session, ord")) add(m.arena_id, m.card_id);
  return links;
}

// Everything the set builder needs on the page, so a static copy needs nothing from the address: all cards, the buzzwords with their published fields, the presets and the minimums.
export function readMix(lang) {
  const tags = all("SELECT card_id, tag FROM card_tags ORDER BY tag");
  const cards = localiseCards(
    all("SELECT id, type, title, text, image, origin_edition, wildcard_kind FROM cards WHERE scenario_of IS NULL ORDER BY type, id").map((c) => ({ ...c, tags: tags.filter((t) => t.card_id === c.id).map((t) => t.tag) })),
    lang
  ).map(({ id, type, title, text, image, origin_edition: edition, tags: cardTags }) => ({ id, type, title, text, image, edition, tags: cardTags }));
  const fields = all("SELECT id, name, image FROM arenas WHERE status = 'published' ORDER BY name");
  const fieldIds = new Set(fields.map((f) => f.id));
  const buzzwords = all("SELECT id, name, image FROM buzzwords WHERE status = 'published' ORDER BY name")
    .map((b) => ({ ...b, fields: all("SELECT arena_id FROM battlegrounds WHERE buzzword_id = ? ORDER BY position", b.id).map((r) => r.arena_id).filter((id) => fieldIds.has(id)) }))
    .filter((b) => b.fields.length >= 2);
  const offered = new Set(buzzwords.flatMap((b) => b.fields));
  return {
    cards,
    buzzwords,
    fields: fields.filter((f) => offered.has(f.id)),
    fieldCards: fieldCards(new Set(cards.map((c) => c.id)), offered),
    presets: readJson("shop/presets.json").presets,
    minimums: readJson("rules/deck-minimums.json")
  };
}

