import { test } from "node:test";
import assert from "node:assert/strict";
import { groupCards, isScenario, teamOf, chancesFor, LEADS } from "../src/lib/card-groups.js";
import { scenarioChances, scenarioOutcome } from "../src/lib/scenario.js";
import { listCards, getCard, overview } from "../src/lib/server/queries.js";

test("scenario wildcards are told apart from every other card, regular wildcards included", () => {
  const cards = [
    { id: "challenge-01", type: "challenge" },
    { id: "wildcard-02", type: "wildcard", wildcard_kind: "regular" },
    { id: "scenario-covid", type: "wildcard", wildcard_kind: "scenario", scenario: { a: {}, b: {} } }
  ];
  const { tiles, scenarios } = groupCards(cards);
  assert.deepEqual(tiles.map((c) => c.id), ["challenge-01", "wildcard-02"]);
  assert.deepEqual(scenarios.map((c) => c.id), ["scenario-covid"]);
  assert.equal(isScenario({ type: "challenge", wildcard_kind: "scenario" }), false);
});

test("the team an outcome belongs to is read from its label, and a label of another shape names none", () => {
  assert.equal(teamOf("Olympiad: Capitalism scenario"), "Capitalism");
  assert.equal(teamOf("Covid: Commonism scenario"), "Commonism");
  assert.equal(teamOf("Olimpiada: escenario Capitalismo"), null);
  assert.equal(teamOf(undefined), null);
});

test("the die rolls shown for an outcome are the ones scenarioOutcome gives it", () => {
  for (const side of ["a", "b"]) {
    chancesFor(side).forEach((row, i) => {
      assert.equal(row.lead, LEADS[i]);
      const chances = scenarioChances(row.lead, 0);
      assert.equal(row.n, chances[side]);
      const rolls = [1, 2, 3, 4, 5, 6].filter((die) => scenarioOutcome(chances, die) === side);
      assert.equal(rolls.length, row.n, `${side} at ${row.lead}`);
      if (row.from !== null) assert.deepEqual(rolls, Array.from({ length: row.to - row.from + 1 }, (_, k) => row.from + k));
      else assert.ok(row.n === 0 || row.n === 6, "no rolls are named when no die is needed");
    });
  }
});

test("the gallery holds the regular wildcards and five scenario sets, outcome cards are parts of their set, and the totals agree", () => {
  const cards = listCards({ lang: "en" });
  const { tiles, scenarios } = groupCards(cards.filter((c) => c.type === "wildcard"));
  assert.equal(tiles.length, 10);
  assert.equal(scenarios.length, 5);
  for (const s of scenarios) {
    assert.deepEqual(Object.keys(s.scenario).sort(), ["a", "b"], s.id);
    for (const side of ["a", "b"]) assert.equal(s.scenario[side].id, `${s.id}-${side}`);
  }
  assert.ok(!cards.some((c) => c.scenario_of), "no outcome card is listed on its own");
  assert.equal(overview().cards, cards.length, "the home page and the gallery count the same cards");
});

test("an outcome card knows its general card and its sibling, and a regular wildcard has neither", () => {
  const outcome = getCard("scenario-covid-b", "en");
  assert.equal(outcome.scenario_side, "b");
  assert.equal(outcome.scenario_parent.id, "scenario-covid");
  assert.equal(outcome.scenario_parent.scenario.a.id, "scenario-covid-a");
  const regular = getCard("wildcard-03", "en");
  assert.equal(regular.scenario_parent, null);
  assert.equal(regular.scenario, undefined);
});
