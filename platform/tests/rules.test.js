import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { deckMinimum, boardProblems, editionChecks, isEditionValid } from "../src/lib/rules.js";

const minimums = JSON.parse(fs.readFileSync("../data/rules/deck-minimums.json", "utf8"));
const wedge = (b, a1, a2) => ({ buzzword: b, arenas: [a1, a2] });
const board3 = { size: 3, wedges: [wedge("sharing", "time-bank", "skill-sharing"), wedge("care", "happiness", "unpaid-care-work"), wedge("circular", "zero-waste", "doughnut")] };
const deck = (n) => ({ card_ids: Array.from({ length: n }, (_, i) => `c${i}`) });

test("deck minimums follow data/rules", () => {
  assert.equal(deckMinimum(minimums, "challenge", 3), 12);
  assert.equal(deckMinimum(minimums, "wildcard", 3), 8);
  assert.equal(deckMinimum(minimums, "wildcard", 2), 4);
  assert.equal(deckMinimum(minimums, "challenge", 6), 24);
});

test("a complete board has no problems; gaps and repeats are reported", () => {
  assert.deepEqual(boardProblems(board3), []);
  const bad = { size: 2, wedges: [wedge("a", "x", "x"), wedge("", "y", "")] };
  const problems = boardProblems(bad);
  assert.ok(problems.some((p) => p.includes("same field twice")));
  assert.ok(problems.some((p) => p.includes("no buzzword")));
  assert.ok(problems.some((p) => p.includes("two playing fields")));
});

test("an edition is valid only when every deck meets the board's minimum", () => {
  const edition = { name: "Test", team_a: "A", team_b: "B" };
  const ok = { edition, board: board3, decks: { challenge: deck(12), intervention: deck(12), wildcard: deck(8) }, minimums };
  assert.equal(isEditionValid(ok), true);
  const short = { ...ok, decks: { ...ok.decks, intervention: deck(11) } };
  assert.equal(isEditionValid(short), false);
  assert.match(editionChecks(short).find((c) => !c.ok).detail, /11 of 12/);
});
