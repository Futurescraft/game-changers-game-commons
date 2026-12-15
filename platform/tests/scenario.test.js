import { test } from "node:test";
import assert from "node:assert/strict";
import { scenarioChances, scenarioOutcome, needsDie } from "../src/lib/scenario.js";
import { setup, playCard, finishPerformance, setScore, rollDie, spinWheel, activeEffects, moveLimit } from "../src/lib/simulator.js";

test("the chance of each scenario follows who leads: certain from two points, 4 in 6 for a narrow lead, 3 in 6 when level", () => {
  const rows = [[3, 0, 6, 0], [2, 0, 6, 0], [1.5, 0, 4, 2], [1, 0, 4, 2], [0, 0, 3, 3], [0, 1, 2, 4], [0, 1.5, 2, 4], [0, 2, 0, 6], [0, 5, 0, 6]];
  for (const [a, b, first, second] of rows) {
    const c = scenarioChances(a, b);
    assert.deepEqual([c.a, c.b], [first, second], `${a} to ${b}`);
    assert.equal(c.a + c.b, 6);
  }
});

test("a die of up to the first team's sixths gives the first team's scenario, and a certain scenario needs no die", () => {
  const narrow = scenarioChances(1, 0);
  assert.equal(scenarioOutcome(narrow, 4), "a");
  assert.equal(scenarioOutcome(narrow, 5), "b");
  const level = scenarioChances(0, 0);
  assert.equal(scenarioOutcome(level, 3), "a");
  assert.equal(scenarioOutcome(level, 4), "b");
  assert.equal(scenarioOutcome(scenarioChances(0, 3), 1), "b");
  assert.equal(needsDie(scenarioChances(3, 0)), false);
  assert.equal(needsDie(level), true);
});

const wedge = (b, a1, a2) => ({ buzzword: { id: b, name: b }, arenas: [{ id: a1, name: a1 }, { id: a2, name: a2 }] });
const board = { size: 2, wedges: [wedge("sharing", "time-bank", "skill-sharing"), wedge("care", "happiness", "unpaid-care-work")] };
const ids = (t, n) => Array.from({ length: n }, (_, i) => `${t}-${i + 1}`);
const side = (id, label, text, mechanic = null, in_game_effect = null) => ({ id, title: label, text, label, image: null, mechanic, in_game_effect });
const cards = Object.fromEntries([...ids("c", 20), ...ids("i", 20), ...ids("w", 6)].map((id) => [id, { id, title: id, text: id, kind: id === "w-1" ? "scenario" : "regular", ...(id === "w-1" ? { scenario: { a: side("w-1-a", "Covid: Capitalism scenario", "Techno-capital sells the cure", { id: "time-gift", params: { target: "first", seconds: 20, rounds: 2 } }, "The first team gains 20 seconds."), b: side("w-1-b", "Covid: Commonism scenario", "Public services come first", { id: "token-gift", params: { target: "second", token: "trojan-horse" } }, "The second team gains a Trojan Horse token.") } } : {}) }]));
const rng = () => 0.5;

// A game at the wheel with the fields set as the test needs them.
function atWheel(statuses) {
  let g = setup({
    title: "Scenario", board, cards,
    decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) },
    teams: [{ name: "Cap", players: ["A1"] }, { name: "Com", players: ["B1"] }], profile: { start: 2, shared: 0, draw: "none" }, rng
  });
  for (const f of ["f0-0", "f0-1"]) {
    const team = g.teams.find((t) => t.id === g.active);
    const key = team.players[0].key;
    g = playCard(g, { playerKey: key, cardId: g.hands[key][0], fieldId: f });
    g = finishPerformance(g);
    g = setScore(g, 1);
    g = rollDie(g, { value: 6 });
  }
  g.fields.forEach((f, i) => { f.status = statuses[i] ?? "unclaimed"; });
  return g;
}

test("when the scenario wildcard comes up, the leader's scenario happens and the move is logged", () => {
  const clear = spinWheel(atWheel(["a", "a", "a"]), { value: 6, scenarioDie: 6 });
  assert.equal(clear.wheel.card_id, "w-1");
  assert.equal(clear.wheel.scenario.side, "a");
  assert.equal(clear.wheel.scenario.die, null);
  assert.match(clear.wheel.scenario.outcome.text, /Techno-capital/);
  assert.ok(clear.log.some((l) => /Cap's scenario happens: Techno-capital/.test(l.text)));
  assert.match(clear.events.at(-1).effect, /Techno-capital sells the cure/);

  const behind = spinWheel(atWheel(["b", "b", "b"]), { value: 6, scenarioDie: 1 });
  assert.equal(behind.wheel.scenario.side, "b");

  const narrow = (die) => spinWheel(atWheel(["a"]), { value: 6, scenarioDie: die }).wheel.scenario;
  assert.equal(narrow(4).side, "a");
  assert.equal(narrow(5).side, "b");
  assert.deepEqual(narrow(5).chances, { a: 4, b: 2 });

  const level = (die) => spinWheel(atWheel([]), { value: 6, scenarioDie: die }).wheel.scenario;
  assert.equal(level(3).side, "a");
  assert.equal(level(4).side, "b");
});

test("a regular wildcard has no scenario", () => {
  const g = spinWheel(atWheel([]), { value: 5 });
  assert.equal(g.wheel.scenario, undefined);
});

test("the scenario that happens starts its own effect, aimed at the team it names, and a scenario without a mechanic starts none", () => {
  const first = spinWheel(atWheel(["a", "a", "a"]), { value: 6, scenarioDie: 6 });
  assert.equal(first.wheel.scenario.side, "a");
  assert.equal(first.wheel.scenario.effect.text, "The first team gains 20 seconds.");
  assert.equal(first.wheel.scenario.effect.enforced, true);
  const [gift] = activeEffects(first);
  assert.deepEqual([gift.mechanic, gift.teams, gift.title], ["time-gift", ["a"], "Covid: Capitalism scenario"]);
  assert.equal(moveLimit(first, "a"), 140);
  assert.equal(moveLimit(first, "b"), 120);
  assert.ok(first.log.some((l) => /^Effect: The first team gains 20 seconds/.test(l.text)));
  assert.match(first.events.at(-1).effect, /Techno-capital sells the cure \(The first team gains 20 seconds\.\)/);

  const second = spinWheel(atWheel(["b", "b", "b"]), { value: 6, scenarioDie: 1 });
  assert.equal(second.wheel.scenario.side, "b");
  assert.deepEqual(second.teams[1].tokens, ["trojan-horse"]);
  assert.deepEqual(second.teams[0].tokens, []);

  const bare = atWheel(["a", "a", "a"]);
  bare.cards["w-1"] = { ...bare.cards["w-1"], scenario: { a: side("w-1-a", "A", "No rule"), b: side("w-1-b", "B", "No rule") } };
  const none = spinWheel(bare, { value: 6, scenarioDie: 6 });
  assert.equal(none.wheel.scenario.effect, null);
  assert.equal(activeEffects(none).length, 0);
});

test("effects started one after another never share an id, even after an earlier one has run out", () => {
  let g = spinWheel(atWheel(["a", "a", "a"]), { value: 6, scenarioDie: 6 });
  const firstId = activeEffects(g)[0].id;
  // The first effect has run out and a held one with the next id is still there.
  g.effects = [{ id: firstId + 1, mechanic: "weak-ties", teams: ["a"], params: {}, until_round: 999, moves: null, uses: null }];
  g.cards["w-2"] = { ...g.cards["w-2"], mechanic: { id: "momentum", params: { target: "both", moves: 1, amount: 1 } } };
  g.piles.wildcard = ["w-2"];
  g.phase = "wheel";
  g = spinWheel(g, { value: 5 });
  const ids = g.effects.map((e) => e.id);
  assert.equal(ids.length, 2);
  assert.equal(new Set(ids).size, 2, `ids ${ids}`);
});

import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedDatabase } from "../src/lib/server/seed.js";

test("the scenario wildcards are one general card each, with two outcome cards that the gallery does not list on their own", () => {
  const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
  const db = seedDatabase(":memory:", dataDir);
  const general = db.prepare("SELECT id, title FROM cards WHERE wildcard_kind = 'scenario' ORDER BY id").all();
  assert.deepEqual(general.map((c) => c.id), ["scenario-automation", "scenario-covid", "scenario-government", "scenario-olympiad", "scenario-rioters"]);
  const outcomes = db.prepare("SELECT id, scenario_of, scenario_side, scenario_label, text FROM cards WHERE scenario_of IS NOT NULL").all();
  assert.equal(outcomes.length, 10);
  for (const g of general) {
    const mine = outcomes.filter((o) => o.scenario_of === g.id);
    assert.deepEqual(mine.map((o) => o.scenario_side).sort(), ["a", "b"]);
    assert.ok(mine.every((o) => o.text && o.scenario_label));
  }
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM cards WHERE scenario_of IS NULL AND type = 'wildcard'").get().n, 15);
});
