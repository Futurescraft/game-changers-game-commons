import { test } from "node:test";
import assert from "node:assert/strict";
import Ajv from "../../tools/gc-session/node_modules/ajv/dist/2020.js";
import fs from "node:fs";
import { setup, playCard, finishPerformance, setScore, rollDie, resolveLightning, startSession, stopSession, sessionState, toSessionDraft, endGame, activePlayer } from "../src/lib/simulator.js";

const wedge = (b, a1, a2) => ({ buzzword: { id: b, name: b }, arenas: [{ id: a1, name: a1 }, { id: a2, name: a2 }] });
const board = { size: 2, wedges: [wedge("sharing", "time-bank", "skill-sharing"), wedge("care", "happiness", "unpaid-care-work")] };
const ids = (t, n) => Array.from({ length: n }, (_, i) => `${t}-${i + 1}`);
const cards = Object.fromEntries([...ids("c", 20), ...ids("i", 20), ...ids("w", 6)].map((id) => [id, { id, type: id[0] === "c" ? "challenge" : id[0] === "i" ? "intervention" : "wildcard", title: id, text: id }]));
const base = { title: "Clock game", board, cards, decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) }, teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1", "B2"] }], profile: { start: 2, shared: 0, draw: "none" }, rng: () => 0.5 };
const moves = new Ajv({ allErrors: true, strict: false }).compile(JSON.parse(fs.readFileSync("../schemas/moves.schema.json", "utf8")));
const T0 = Date.UTC(2027, 2, 6, 18, 0, 0);

function play(g, team, field, at, { score = 4, roll = 2 } = {}) {
  const key = activePlayer(g, team).key;
  const card = g.hands[key][0];
  g = playCard(g, { playerKey: key, cardId: card, fieldId: field, at: T0 + at.start });
  g = finishPerformance(g, { seconds: (at.end - at.start) / 1000, at: T0 + at.end });
  return rollDie(setScore(g, score), { value: roll, at: T0 + at.end + 20000 });
}

test("the facilitator's clock turns each move's wall-clock stamps into seconds from the start of the session", () => {
  let g = setup(base);
  assert.equal(sessionState(g), "idle");
  g = startSession(g, { at: T0 });
  assert.equal(sessionState(g), "running");
  g = play(g, g.active, "f0-0", { start: 60000, end: 150000 });
  const draft = toSessionDraft(g, { date: "2027-03-06" });
  const m = draft.moves.moves[0];
  assert.equal(m.start_seconds, 60);
  assert.equal(m.end_seconds, 150);
  assert.equal(m.provenance.source, "simulator");
  assert.match(m.provenance.notes[0], /session clock/);
  assert.equal(draft.timing.source, "facilitator-clock");
  assert.equal(draft.timing.started_at, new Date(T0).toISOString());
  assert.equal(draft.timing.ended_at, null);
  assert.equal(draft.timing.recording, null);
  assert.ok(moves(draft.moves), JSON.stringify(moves.errors));
});

test("a recording started before the session clock shifts every time so the data matches the recording 1:1", () => {
  let g = setup(base);
  g = startSession(g, { at: T0, recording: { source: "browser", started_at: T0 - 12000, file: "clock-game-session.webm", mime: "audio/webm" } });
  g = play(g, g.active, "f0-0", { start: 60000, end: 150000 });
  const draft = toSessionDraft(g, { date: "2027-03-06" });
  assert.equal(draft.moves.moves[0].start_seconds, 72);
  assert.equal(draft.moves.moves[0].end_seconds, 162);
  assert.equal(draft.timing.recording.offset_seconds, 12);
  assert.equal(draft.timing.recording.file, "clock-game-session.webm");
});

test("moves before the session started have no time, and nothing is timed when the clock was never started", () => {
  let g = setup(base);
  g = play(g, g.active, "f0-0", { start: -30000, end: -5000 });
  let draft = toSessionDraft(g, { date: "2027-03-06" });
  assert.equal(draft.timing, null);
  assert.equal(draft.moves.moves[0].start_seconds, null);
  g = startSession(g, { at: T0 });
  draft = toSessionDraft(g, { date: "2027-03-06" });
  assert.equal(draft.moves.moves[0].start_seconds, null, "stamped before the start, so it has no time");
});

test("a lightning round is timed from the roll that caused it to the vote, and the export stays schema-valid", () => {
  let g = setup(base);
  g = startSession(g, { at: T0 });
  g = play(g, g.active, "f0-0", { start: 10000, end: 60000 });
  g = play(g, g.active, "f0-0", { start: 100000, end: 150000 });
  assert.equal(g.phase, "lightning");
  g = resolveLightning(g, "a", { at: T0 + 230000 });
  const draft = toSessionDraft(g, { date: "2027-03-06" });
  const e = draft.moves.events[0];
  assert.equal(e.type, "lightning");
  assert.equal(e.start_seconds, 170);
  assert.ok(!("at_start" in e) && !("at_end" in e));
  assert.ok(moves(draft.moves), JSON.stringify(moves.errors));
});

test("stopping the session, or ending the game, ends the clock, and a session starts only once", () => {
  let g = startSession(setup(base), { at: T0 });
  assert.throws(() => startSession(g, { at: T0 + 1 }), /already started/);
  g = stopSession(g, { at: T0 + 3600000 });
  assert.equal(sessionState(g), "stopped");
  assert.throws(() => stopSession(g), /no running session/);
  assert.equal(toSessionDraft(g, { date: "2027-03-06" }).timing.duration_seconds, 3600);
  let h = startSession(setup(base), { at: T0 });
  h = endGame(h);
  assert.equal(sessionState(h), "stopped");
});

test("a game saved before the clock existed still exports, with no times", () => {
  const g = setup(base);
  delete g.session;
  const draft = toSessionDraft(g, { date: "2027-03-06" });
  assert.equal(draft.timing, null);
});
