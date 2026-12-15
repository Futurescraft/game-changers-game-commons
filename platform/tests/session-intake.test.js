import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setup, playCard, finishPerformance, setScore, rollDie, startSession, stopSession, toSessionDraft, toSubmission } from "../src/lib/simulator.js";
import { initFromDraft } from "../../tools/gc-session/lib/intake.mjs";
import { validateBundle } from "../../tools/gc-session/lib/validate.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const wedge = (b, a1, a2) => ({ buzzword: { id: b, name: b }, arenas: [{ id: a1, name: a1 }, { id: a2, name: a2 }] });
const board = { size: 2, wedges: [wedge("sharing", "time-bank", "skill-sharing"), wedge("care", "happiness", "unpaid-care-work")] };
const ids = (t, from, n) => Array.from({ length: n }, (_, i) => `${t}-${String(from + i).padStart(2, "0")}`);
const challenge = ids("challenge", 2, 8);
const intervention = ids("intervention", 2, 8);
const cards = Object.fromEntries([...challenge, ...intervention].map((id) => [id, { id, type: id.startsWith("challenge") ? "challenge" : "intervention", title: id, text: id }]));
const T0 = Date.UTC(2025, 10, 20, 17, 0, 0);

function timedGame() {
  let g = setup({ title: "Matadero test", board, cards, decks: { challenge, intervention, wildcard: [] }, teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1", "B2"] }], profile: { start: 2, shared: 0, draw: "none" }, rng: () => 0.5 });
  g = startSession(g, { at: T0 });
  const key = g.teams[0].players[0].key;
  g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0", at: T0 + 125000 });
  g = finishPerformance(g, { seconds: 90, at: T0 + 215000 });
  g = rollDie(setScore(g, 4), { value: 2, at: T0 + 240000 });
  return stopSession(g, { at: T0 + 3600000 });
}

test("a timed Play submission becomes a session bundle that validates, with its times, notes and transcript", () => {
  const g = timedGame();
  const pack = toSubmission(g, { date: "2025-11-20", transcript: "Edited transcript.", notes: "Recorded in the room." });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gc-intake-"));
  const file = path.join(tmp, "submission.json");
  fs.writeFileSync(file, JSON.stringify(pack));
  const r = initFromDraft(tmp, file, { slug: "matadero-medialab-2025" });
  assert.deepEqual(r.written.sort(), ["moves.json", "session.json", "transcript.txt"]);
  assert.equal(r.moves, 1);
  assert.equal(r.timed, 1);

  const moves = JSON.parse(fs.readFileSync(path.join(r.dir, "moves.json"), "utf8"));
  assert.equal(moves.session, "matadero-medialab-2025");
  assert.equal(moves.moves[0].id, "matadero-medialab-2025-m01");
  assert.equal(moves.moves[0].start_seconds, 125);
  assert.equal(moves.moves[0].end_seconds, 215);
  const session = JSON.parse(fs.readFileSync(path.join(r.dir, "session.json"), "utf8"));
  assert.equal(session.notes, "Recorded in the room.");
  assert.equal(session.provenance.timing.source, "facilitator-clock");
  assert.equal(session.recordings[0].transcript_untimed, "transcript.txt");

  const { errors, warnings } = validateBundle(root, r.dir);
  assert.deepEqual(errors, []);
  assert.ok(warnings.some((w) => /needs_verification/.test(w)), "the placeholder recording link is flagged for the person who adds the real one");
});

test("an untimed draft still makes a bundle, and an existing folder is never overwritten", () => {
  let g = timedGame();
  g = { ...g, session: { started_at: null, ended_at: null, recording: null } };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gc-intake-"));
  const file = path.join(tmp, "draft.json");
  fs.writeFileSync(file, JSON.stringify(toSessionDraft(g, { date: "2025-11-20" })));
  const r = initFromDraft(tmp, file, { slug: "an-untimed-game" });
  assert.equal(r.timed, 0);
  assert.throws(() => initFromDraft(tmp, file, { slug: "an-untimed-game" }), /already exists/);
  assert.throws(() => initFromDraft(tmp, file, { slug: "Not A Slug" }), /not a usable slug/);
  fs.writeFileSync(file, JSON.stringify({ format: "something-else" }));
  assert.throws(() => initFromDraft(tmp, file, { slug: "x" }), /not a Play session draft/);
});
