import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { pictureAvailable } from "./withheld.js";

const dataDir = config.dataDir;
const assetsDir = path.resolve(dataDir, "../assets");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
const alternatives = readJson(path.join(dataDir, "cards/artworks.json"));
const cardIds = new Set([...readJson(path.join(dataDir, "cards/cards.json")).map((c) => c.id), ...readJson(path.join(dataDir, "cards/scenarios.json")).flatMap((s) => [s.id, `${s.id}-a`, `${s.id}-b`])]);

test("every researched alternative belongs to a card, has its picture and says where it comes from", () => {
  for (const [cardId, items] of Object.entries(alternatives)) {
    assert.ok(cardIds.has(cardId), `${cardId} is a card`);
    const seen = new Set();
    for (const a of items) {
      assert.ok(!seen.has(a.id), `${cardId}: duplicate ${a.id}`);
      seen.add(a.id);
      assert.ok(pictureAvailable(assetsDir, a.image), `${a.image} exists`);
      assert.ok(["open", "expected", "pending"].includes(a.status), `${cardId}/${a.id} status`);
      assert.ok(a.title && a.creator && a.source_url && a.rights, `${cardId}/${a.id} credits`);
      assert.notEqual(a.id, "default");
      assert.notEqual(a.id, "legacy");
    }
  }
});

test("a default is cleared for print or from an artist we expect to agree, and there is at most one per card", () => {
  for (const [cardId, items] of Object.entries(alternatives)) {
    const defaults = items.filter((a) => a.default);
    assert.ok(defaults.length <= 1, `${cardId}: one default`);
    for (const d of defaults) assert.ok(["open", "expected"].includes(d.status), `${cardId}: the default ${d.id} is only pending`);
  }
});

test("the original picture of every card and every scenario card is on disk, unless it is a text card made without one", () => {
  const pics = (list) => (list ?? []).slice(0, 1).map((a) => a.image);
  const files = [...readJson(path.join(dataDir, "cards/cards.json")).flatMap((c) => pics(c.artworks)), ...readJson(path.join(dataDir, "cards/scenarios.json")).flatMap((s) => [...pics(s.artworks), ...pics(s.outcomes.a.artworks), ...pics(s.outcomes.b.artworks)])];
  assert.ok(files.length > 60);
  for (const f of files) assert.ok(f && fs.existsSync(path.join(assetsDir, ...f.replace(/^assets\//, "").split("/"))), `${f} exists`);
});

test("a text card has no picture yet but still says who made it and where", () => {
  const textOnly = readJson(path.join(dataDir, "cards/cards.json")).filter((c) => !c.artworks?.length);
  assert.ok(textOnly.length >= 6);
  for (const c of textOnly) assert.ok(c.author && c.origin_edition && c.source_note, `${c.id} credits`);
});
