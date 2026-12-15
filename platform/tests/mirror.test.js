import { test } from "node:test";
import assert from "node:assert/strict";
import Ajv from "../../tools/gc-session/node_modules/ajv/dist/2020.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  setup, playCard, finishPerformance, setScore, rollDie, addFailureStory, failureReading, toSessionDraft, toSubmission, BOARD_GUIDE, MOVE_TIMING
} from "../src/lib/simulator.js";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
const wedge = (b, a1, a2) => ({ buzzword: { id: b, name: b }, arenas: [{ id: a1, name: a1 }, { id: a2, name: a2 }] });
const board = { size: 2, wedges: [wedge("sharing", "time-bank", "skill-sharing"), wedge("care", "happiness", "unpaid-care-work")] };
const ids = (t, n) => Array.from({ length: n }, (_, i) => `${t}-${i + 1}`);
const cards = Object.fromEntries([...ids("c", 20), ...ids("i", 20), ...ids("w", 6)].map((id) => [id, { id, type: id[0] === "c" ? "challenge" : id[0] === "i" ? "intervention" : "wildcard", title: id, text: id }]));
const base = { title: "Test game", board, cards, decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) }, teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1", "B2"] }], rng: () => 0.5 };
const moves = new Ajv({ allErrors: true, strict: false }).compile(JSON.parse(fs.readFileSync("../schemas/moves.schema.json", "utf8")));

function failedMove(extra = {}) {
  let g = setup({ ...base, profile: { start: 2, shared: 0, draw: "none" }, ...extra });
  const key = g.teams[0].players[0].key;
  g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0" });
  g = finishPerformance(g, { seconds: 95.4 });
  g = setScore(g, 5);
  return rollDie(g, { value: 6 });
}

test("a failed move can get a failure story, told by someone in the audience, and it travels with the move", () => {
  let g = failedMove();
  g = addFailureStory(g, 0, { by: "Maya, audience", text: "It was compelling but nobody believed the funding would come." });
  assert.equal(g.moves[0].failure_story.by, "Maya, audience");
  assert.match(g.log.at(-1).text, /Why it failed, told by Maya/);
  const draft = toSessionDraft(g, { date: "2027-01-15" });
  assert.deepEqual(draft.moves.moves[0].failure_story, g.moves[0].failure_story);
  assert.ok(moves(draft.moves), JSON.stringify(moves.errors));
});

test("only a failed move has a failure story, and it cannot be empty", () => {
  let g = setup({ ...base, profile: { start: 2, shared: 0, draw: "none" } });
  const key = g.teams[0].players[0].key;
  g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0" });
  g = rollDie(setScore(finishPerformance(g), 4), { value: 2 });
  assert.throws(() => addFailureStory(g, 0, { text: "x" }), /failed move/);
  const f = failedMove();
  assert.throws(() => addFailureStory(f, 0, { by: "A", text: "   " }), /Write a line/);
  assert.equal(addFailureStory(f, 0, { text: "Too abstract" }).moves[0].failure_story.by, "Someone in the audience");
});

test("the failure prompt depends on whether the score was high or low", () => {
  assert.equal(failureReading(5, 6).kind, "unlucky");
  assert.equal(failureReading(1, 4).kind, "unconvincing");
  assert.equal(failureReading(3, 4).kind, "close");
});

test("the time a move took is kept as a reference and never limits it", () => {
  const g = failedMove();
  assert.equal(g.moves[0].used_seconds, 95);
  assert.equal(MOVE_TIMING.limit, 120);
  let h = setup({ ...base, profile: { start: 2, shared: 0, draw: "none" } });
  const key = h.teams[0].players[0].key;
  h = playCard(h, { playerKey: key, cardId: h.hands[key][0], fieldId: "f0-0" });
  h = rollDie(setScore(finishPerformance(h, { seconds: 400 }), 3), { value: 1 });
  assert.equal(h.moves[0].used_seconds, 400, "a move can run well past two minutes");
});

test("a mirror follows a game played elsewhere: any card in the deck can be the one played, and nothing is dealt", () => {
  let g = setup({ ...base, profile: { start: 0, shared: 0, draws: 0 }, mirror: { by: "Ela" } });
  assert.equal(g.mirror.by, "Ela");
  assert.equal(g.hands.a1.length, 0);
  assert.equal(g.piles.challenge.length, 20);
  g = playCard(g, { playerKey: "a2", cardId: "c-7", fieldId: "f0-1" });
  assert.equal(g.piles.challenge.length, 19);
  assert.ok(!g.piles.challenge.includes("c-7"));
  const plain = setup({ ...base, profile: { start: 0, shared: 0, draws: 0 } });
  assert.throws(() => playCard(plain, { playerKey: "a1", cardId: "c-7", fieldId: "f0-0" }), /not available/);
  const fresh = setup({ ...base, profile: { start: 0, shared: 0, draws: 0 }, mirror: { by: "Ela" } });
  assert.throws(() => playCard(fresh, { playerKey: "a1", cardId: "i-3", fieldId: "f0-0" }), /not available/);
});

test("a mirror's submission carries the draft, the setup with its cards, and the recordings, waiting for moderators", () => {
  let g = setup({ ...base, profile: { start: 0, shared: 0, draws: 0 }, mirror: { by: "Ela" } });
  g = playCard(g, { playerKey: "a1", cardId: "c-2", fieldId: "f0-0" });
  g = rollDie(setScore(finishPerformance(g, { seconds: 80 }), 2), { value: 6 });
  g = addFailureStory(g, 0, { by: "Ela", text: "Not convincing yet." });
  const pack = toSubmission(g, { date: "2027-01-20", recordings: [{ kind: "audio", url: "https://example.org/a.mp3" }], transcript: "Edited transcript", notes: "Recorded in the room." });
  assert.equal(pack.format, "gc-session-submission");
  assert.equal(pack.status, "with moderators");
  assert.equal(pack.mirror.by, "Ela");
  assert.equal(pack.recordings[0].kind, "audio");
  assert.equal(pack.setup.cards.length, Object.keys(cards).length);
  assert.equal(pack.setup.decks.challenge.length, 20);
  assert.equal(pack.setup.board.size, 2);
  assert.equal(pack.draft.moves.moves[0].failure_story.text, "Not convincing yet.");
  assert.ok(moves(pack.draft.moves), JSON.stringify(moves.errors));
});

test("the duration guide matches what the documented sessions took, and is longer than the strict-timer figure", () => {
  for (const n of [4, 6, 8, 12]) assert.ok(BOARD_GUIDE[n].minutes > BOARD_GUIDE[n].brisk, String(n));
  const m = JSON.parse(fs.readFileSync(path.join(dataDir, "sessions/panke-gallery-edition/moves.json"), "utf8").replace(/^\uFEFF/, ""));
  const t = m.moves.map((x) => x.start_seconds).filter((x) => x != null);
  const minutes = (Math.max(...t) - Math.min(...t)) / 60 + 5;
  assert.ok(Math.abs(BOARD_GUIDE[12].minutes - minutes) <= 10, `12 fields: ${BOARD_GUIDE[12].minutes} against ${Math.round(minutes)} measured`);
});

