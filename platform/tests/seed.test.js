import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { seedDatabase } from "../src/lib/server/seed.js";

const dataDir = path.resolve("../data");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gc-test-"));
const db = seedDatabase(path.join(dir, "gc.db"), dataDir);
const get = (sql, ...p) => db.prepare(sql).get(...p);
const all = (sql, ...p) => db.prepare(sql).all(...p);

test("every move in the bundles is in the database", () => {
  const expected = fs.readdirSync(path.join(dataDir, "sessions"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .reduce((n, d) => n + JSON.parse(fs.readFileSync(path.join(dataDir, "sessions", d.name, "moves.json"), "utf8")).moves.length, 0);
  assert.equal(get("SELECT COUNT(*) AS n FROM moves").n, expected);
});

test("moves point at real cards and arenas", () => {
  assert.equal(get("SELECT COUNT(*) AS n FROM moves WHERE card_id IS NOT NULL AND card_id NOT IN (SELECT id FROM cards)").n, 0);
  assert.equal(get("SELECT COUNT(*) AS n FROM moves WHERE arena_id IS NOT NULL AND arena_id NOT IN (SELECT id FROM arenas)").n, 0);
});

test("a card's performances come from moves, with the timestamp from the legacy site", () => {
  const rows = all("SELECT session, start_seconds, score FROM moves WHERE card_id = 'challenge-03' ORDER BY start_seconds");
  assert.deepEqual(rows.map((r) => [r.session, r.start_seconds, r.score]), [
    ["commons-to-nfts-2022", 1033, 3],
    ["regen-alliances-edition", 3753, 5],
    ["panke-gallery-edition", 7080, 3]
  ]);
});

test("panke sides: Yael played Capitalism, Philip Commonism", () => {
  const side = (player) => get("SELECT DISTINCT team_id FROM moves WHERE session = 'panke-gallery-edition' AND player = ?", player).team_id;
  assert.equal(side("Yael Sherill"), "capitalism");
  assert.equal(side("Philip Horst"), "commonism");
});

test("transcript cues are stored in time order", () => {
  const cues = all("SELECT start FROM cues WHERE session = 'regen-alliances-edition' ORDER BY idx");
  assert.ok(cues.length > 600);
  assert.ok(cues.every((c, i) => i === 0 || c.start >= cues[i - 1].start));
});

test("the player pool is exactly the people on session rosters", () => {
  const names = all("SELECT DISTINCT name FROM session_players ORDER BY name").map((r) => r.name);
  assert.deepEqual(names, [
    "Anja Blaj", "Anonymous local councillor", "Beth McCarthy", "Ela Kagel", "Esben Holk", "Felix Fritsch", "Filip Dobranić", "Gregor Žavcer", "Jeff Emmett", "Keir Milburn", "Laura Lotti", "Luiz Fernando", "Mac Andre Arboleda", "Max Haiven",
    "Max Semenchuk", "Nadia J. Armstrong", "Nestor Sire", "Pablo Somonte Ruano", "Pekko Koskinen", "Philip Horst", "Sarah Stein Lubrano", "Steffen Kohn", "Sune", "Yael Sherill", "Yinesy Mota"
  ]);
});

test("every move's player is on that session's roster", () => {
  const stray = all(
    `SELECT m.id, m.player FROM moves m WHERE m.player IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM session_players p WHERE p.session = m.session AND p.name = m.player)`
  );
  assert.deepEqual(stray, []);
});

test("done", () => {
  db.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
