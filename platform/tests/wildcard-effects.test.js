import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { setup, playCard, finishPerformance, setScore, rollDie, spinWheel, useToken, activeEffects, moveLimit, chooseEffectField, activePlayer, playableHands, dismissEffect, lastsText, howItPlays, clockLeft } from "../src/lib/simulator.js";
import { ENFORCED, tokenBlocked } from "../src/lib/wildcard-effects.js";

const wedge = (b, a1, a2) => ({ buzzword: { id: b, name: b }, arenas: [{ id: a1, name: a1 }, { id: a2, name: a2 }] });
const board = { size: 2, wedges: [wedge("sharing", "time-bank", "skill-sharing"), wedge("care", "happiness", "unpaid-care-work")] };
const ids = (t, n) => Array.from({ length: n }, (_, i) => `${t}-${i + 1}`);
const rng = () => 0.5;

// Wildcard w-1 carries the mechanic under test; every other card is tagged technology.
function newGame(mechanic, { tag = "technology", clock = null } = {}) {
  const cards = Object.fromEntries([...ids("c", 20), ...ids("i", 20)].map((id) => [id, { id, title: id, text: id, tags: [tag] }]));
  cards["w-1"] = { id: "w-1", title: "w-1", text: "w-1", kind: "regular", in_game_effect: "The effect text.", tags: [], mechanic };
  return setup({
    title: "Effects", board, cards,
    decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ["w-1"] },
    teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1", "B2"] }],
    profile: { start: 2, shared: 0, draw: "none" }, clock, rng
  });
}

function turn(g, { field, score, roll }) {
  const key = activePlayer(g).key;
  g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: field });
  g = finishPerformance(g);
  g = setScore(g, score);
  return rollDie(g, { value: roll });
}

// Both teams fail a move, so the round ends in the wheel; the wheel then lands on the wildcard.
function withEffect(mechanic, opts) {
  let g = newGame(mechanic, opts);
  g = turn(g, { field: "f0-0", score: 1, roll: 6 });
  g = turn(g, { field: "f0-0", score: 1, roll: 6 });
  return spinWheel(g, { value: 5 });
}

test("time squeeze and time gift change the move limit for the teams they name, for the rounds they last", () => {
  const g = withEffect({ id: "time-squeeze", params: { target: "both", seconds: 20, rounds: 2 } });
  assert.equal(moveLimit(g, "a"), 100);
  assert.equal(moveLimit({ ...g, round: g.round + 5 }, "a"), 120, "it has run its course");
  const gift = withEffect({ id: "time-gift", params: { target: "second", seconds: 30, rounds: 2 } });
  assert.equal(moveLimit(gift, "a"), 120);
  assert.equal(moveLimit(gift, "b"), 150);
});

test("with team clocks, time gift and squeeze move the team's whole clock at once, instead of the limit of each move", () => {
  const squeeze = withEffect({ id: "time-squeeze", params: { target: "both", seconds: 20, rounds: 2 } }, { clock: { seconds: 600 } });
  assert.equal(clockLeft(squeeze, "a"), 560);
  assert.equal(clockLeft(squeeze, "b"), 560);
  assert.ok(squeeze.log.some((l) => /Team clock: Cap and Com loses 40 seconds/.test(l.text)));
  const gift = withEffect({ id: "time-gift", params: { target: "second", seconds: 30, rounds: 2 } }, { clock: { seconds: 600 } });
  assert.equal(clockLeft(gift, "a"), 600);
  assert.equal(clockLeft(gift, "b"), 660);
  assert.equal(activeEffects(gift).length, 0, "it is done at once and does not linger");
});

test("a team's clock runs down by the time its moves take, and shows overtime", () => {
  let g = newGame(null, { clock: { seconds: 300 } });
  assert.equal(clockLeft(g, "a"), 300);
  assert.equal(clockLeft(newGame(null), "a"), null, "no clock unless the game has team clocks");
  const key = activePlayer(g).key;
  g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0" });
  assert.equal(clockLeft(g, "a", 45), 255, "the move being performed counts as it runs");
  g = finishPerformance(g, { seconds: 100 });
  assert.equal(clockLeft(g, "a"), 200);
  g = rollDie(setScore(g, 1), { value: 6 });
  assert.equal(clockLeft(g, "a"), 200);
  assert.equal(clockLeft(g, "b"), 300, "the other team's clock is untouched");
  assert.equal(clockLeft(g, "a", 250), -50, "below zero is overtime");
});

test("power-up raises the score a tagged card rolls against, and the roll is made against the new score", () => {
  let g = withEffect({ id: "power-up", params: { target: "both", tag: "technology", amount: 1, rounds: 2 } });
  const key = activePlayer(g).key;
  g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0" });
  g = setScore(finishPerformance(g), 3);
  assert.equal(g.pending.score, 4);
  assert.equal(g.pending.audience_score, 3);
  g = rollDie(g, { value: 4 });
  assert.equal(g.moves.at(-1).success, true);
  assert.equal(g.moves.at(-1).score, 3, "the record keeps what the audience gave");
});

test("power-down and momentum lower a score, never below zero or above six", () => {
  let g = withEffect({ id: "power-down", params: { target: "both", tag: "technology", amount: 2, rounds: 2 } });
  const key = activePlayer(g).key;
  g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0" });
  g = setScore(finishPerformance(g), 1);
  assert.equal(g.pending.score, 0);
  const m = withEffect({ id: "momentum", params: { target: "first", moves: 1, amount: 2 } });
  const k2 = activePlayer(m, "a").key;
  let h = playCard(m, { playerKey: k2, cardId: m.hands[k2][0], fieldId: "f0-0" });
  h = setScore(finishPerformance(h), 5);
  assert.equal(h.pending.score, 6);
  assert.equal(activeEffects(h).length, 0, "one move, then it is over");
});

test("outlaw forbids a tagged card for the team it names", () => {
  const g = withEffect({ id: "outlaw", params: { target: "both", tag: "technology", rounds: 2 } });
  const key = activePlayer(g).key;
  assert.throws(() => playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0" }), /outlawed/);
});

test("an effect that names a field waits for the table to choose one, then applies to it", () => {
  let g = withEffect({ id: "outlaw", params: { target: "both", field: "one chosen field", rounds: 2 } });
  const e = activeEffects(g)[0];
  assert.equal(e.needs_field, true);
  g = chooseEffectField(g, e.id, "f0-0");
  const key = activePlayer(g).key;
  assert.throws(() => playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0" }), /outlawed|outlawed for this team/);
  assert.doesNotThrow(() => playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f1-0" }));
});

test("agenda setting makes the other team open on the chosen field", () => {
  let g = withEffect({ id: "agenda-setting", params: { target: "other" } });
  const e = activeEffects(g)[0];
  g = chooseEffectField(g, e.id, "f1-1");
  assert.deepEqual(g.forced, { field_id: "f1-1", team: "a" });
  assert.equal(g.active, "a");
});

test("token gift hands over a token, and immunity keeps a protected field from being taken with one", () => {
  const gift = withEffect({ id: "token-gift", params: { target: "second", token: "co-optation" } });
  assert.deepEqual(gift.teams[1].tokens, ["co-optation"]);
  const g = withEffect({ id: "immunity", params: { target: "second", tag: "technology", rounds: 2 } });
  const field = { id: "x", cards: [{ card_id: "i-1", team: "b" }] };
  assert.match(tokenBlocked(g, field, "a"), /immune/);
  assert.equal(tokenBlocked(g, field, "b"), null, "the protected team can still use its own tokens");
});

test("do-over lets a failed roll be rolled again once", () => {
  let g = withEffect({ id: "do-over", params: { target: "both" } });
  const key = activePlayer(g).key;
  g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: "f0-0" });
  g = setScore(finishPerformance(g), 2);
  g = rollDie(g, { value: 6 });
  assert.equal(g.phase, "roll", "still rolling");
  assert.equal(g.moves.length, 2, "the failed roll was not recorded as a move");
  g = rollDie(g, { value: 6 });
  assert.equal(g.moves.length, 3);
  assert.equal(g.moves.at(-1).success, false);
});

test("visibility shift closes the hands for a while and opens them again", () => {
  let g = withEffect({ id: "visibility-shift", params: { target: "both", variant: "closed", rounds: 1 } });
  assert.equal(g.config.visibility, "closed");
  g = { ...g, round: g.round + 3 };
  g = turn(g, { field: "f0-0", score: 1, roll: 6 });
  g = turn(g, { field: "f0-0", score: 1, roll: 6 });
  g = spinWheel(g, { value: 1 });
  assert.equal(g.config.visibility, "open");
});

test("a mechanic that is a rule for people stays on screen as a reminder and changes nothing", () => {
  const g = withEffect({ id: "on-our-own", params: { target: "both", rounds: 3 } });
  const e = activeEffects(g)[0];
  assert.equal(e.enforced, false);
  assert.equal(moveLimit(g, "a"), 120);
});

test("anyone's card lifts the lock on whose hand can be played, for the rounds it lasts", () => {
  const g = withEffect({ id: "anyones-card", params: { target: "both", rounds: 2 } });
  const up = activePlayer(g);
  const mate = g.teams.find((t) => t.id === g.active).players.find((p) => p.key !== up.key);
  assert.doesNotThrow(() => playCard(g, { playerKey: mate.key, cardId: g.hands[mate.key][0], fieldId: "f0-0" }));
  const plain = withEffect({ id: "on-our-own", params: { target: "both", rounds: 3 } });
  const mate2 = plain.teams.find((t) => t.id === plain.active).players.find((p) => p.key !== activePlayer(plain).key);
  assert.throws(() => playCard(plain, { playerKey: mate2.key, cardId: plain.hands[mate2.key][0], fieldId: "f0-0" }), /belongs to/);
  assert.equal(playableHands({ ...g, round: g.round + 5 }).length, 1, "it has run its course");
});

test("a held card stays until it is used, and a reminder can be marked done", () => {
  let g = withEffect({ id: "weak-ties", params: { target: "second" } });
  assert.equal(activeEffects({ ...g, round: g.round + 6 }).length, 1, "held, so no end date");
  assert.match(lastsText(g, activeEffects(g)[0]), /until it is used/);
  g = dismissEffect(g, activeEffects(g)[0].id);
  assert.equal(activeEffects(g).length, 0);
  const timed = withEffect({ id: "time-gift", params: { target: "second", seconds: 30, rounds: 2 } });
  assert.match(lastsText(timed, activeEffects(timed)[0]), /through round/);
  assert.match(howItPlays(activeEffects(timed)[0]), /timer/);
  assert.match(howItPlays({ mechanic: "leak" }), /rule for the table/i);
});

test("the mechanics the simulator enforces are the ones the data says are enforced", () => {
  const data = JSON.parse(fs.readFileSync(path.join(config.dataDir, "rules/wildcard-mechanics.json"), "utf8").replace(/^\uFEFF/, ""));
  for (const m of data.mechanics) assert.equal(m.status, ENFORCED.has(m.id) ? "enforced" : "reminder", m.id);
  assert.equal(ENFORCED.size, data.mechanics.filter((m) => m.status === "enforced").length);
});
