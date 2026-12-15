import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedDatabase } from "../src/lib/server/seed.js";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
const { profiles } = JSON.parse(fs.readFileSync(path.join(dataDir, "players/profiles.json"), "utf8").replace(/^\uFEFF/, ""));
const roster = new Set(seedDatabase(":memory:", dataDir).prepare("SELECT DISTINCT name FROM session_players").all().map((r) => r.name));
const FIELDS = ["name", "bio", "image", "plays_as", "statement", "statement_source", "links", "consent"];

test("every profile belongs to someone who has played and records the person's agreement", () => {
  for (const p of profiles) {
    assert.ok(roster.has(p.name), `${p.name} is not on any session roster`);
    assert.match(p.consent ?? "", /^Confirmed/, `${p.name} has no recorded consent`);
    assert.deepEqual(Object.keys(p).sort(), [...FIELDS].sort(), `${p.name} has unexpected or missing fields`);
    if (p.statement) assert.ok(p.statement_source, `${p.name}'s statement needs a source`);
    p.links.forEach((l) => assert.match(l.url, /^https:\/\//));
  }
  assert.equal(new Set(profiles.map((p) => p.name)).size, profiles.length, "no duplicate profiles");
});
