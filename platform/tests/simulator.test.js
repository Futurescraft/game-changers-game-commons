import { test } from "node:test";
import assert from "node:assert/strict";
import Ajv from "../../tools/gc-session/node_modules/ajv/dist/2020.js";
import fs from "node:fs";
import {
  setup, playCard, finishPerformance, setScore, rollDie, resolveLightning, spinWheel, skipWheel, useToken, pass,
  scores, lockedIn, toSessionDraft, availableFields, PROFILES, suggestedSetup, activePlayer, playableHands, dismissEffect, openingOdds, mixDecks, addComment, drawLabel, owedDraws, offerDraw, pickOffer, drawAtRandom
} from "../src/lib/simulator.js";

const wedge = (b, a1, a2) => ({ buzzword: { id: b, name: b }, arenas: [{ id: a1, name: a1 }, { id: a2, name: a2 }] });
const board = { size: 2, wedges: [wedge("sharing", "time-bank", "skill-sharing"), wedge("care", "happiness", "unpaid-care-work")] };
const ids = (t, n) => Array.from({ length: n }, (_, i) => `${t}-${i + 1}`);
const cards = Object.fromEntries([...ids("c", 20), ...ids("i", 20), ...ids("w", 6)].map((id) => [id, { id, title: id, text: id }]));
const rng = () => 0.5;

function newGame(extra = {}) {
  return setup({
    title: "Test game",
    board,
    cards,
    decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) },
    teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1", "B2"] }],
    profile: { start: 2, shared: 0, draw: "none", ...extra },
    rng
  });
}

// Plays one full turn: card from the player's hand, a field, an audience score, and a die.
function turn(g, { field, score, roll }) {
  const playerKey = activePlayer(g).key;
  g = playCard(g, { playerKey, cardId: g.hands[playerKey][0], fieldId: field });
  g = finishPerformance(g);
  g = setScore(g, score);
  return rollDie(g, { value: roll });
}

test("setup deals the profile and the first team opens", () => {
  const g = newGame();
  assert.equal(g.active, "a");
  assert.equal(g.phase, "choose");
  assert.equal(g.hands.a1.length, 2);
  assert.equal(g.hands.b2.length, 2);
  assert.ok(g.hands.a1.every((c) => c.startsWith("c-")), "first team plays challenge cards");
  assert.ok(g.hands.b1.every((c) => c.startsWith("i-")), "second team plays intervention cards");
  assert.equal(g.fields.length, 4);
});

function openedBy(opening, r) {
  return setup({ title: "Opening", board, cards, decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) }, teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1", "B2"] }], profile: { start: 2, shared: 0, draw: "none" }, opening, rng: () => r });
}

test("the opening of round one can be a coin flip, and the team that opened keeps opening", () => {
  assert.equal(openedBy(null, 0.9).active, "a", "the standard: the first team");
  assert.equal(openedBy({ mode: "coin" }, 0.2).active, "a");
  let g = openedBy({ mode: "coin" }, 0.9);
  assert.equal(g.active, "b");
  assert.ok(g.log.some((l) => /coin flip gives the opening to Com/.test(l.text ?? l)), "the flip is in the log");
  g = turn(g, { field: "f0-0", score: 3, roll: 5 });
  g = turn(g, { field: "f0-0", score: 3, roll: 5 });
  assert.equal(g.phase, "wheel");
  g = skipWheel(g, () => 0.9);
  assert.equal(g.round, 2);
  assert.equal(g.active, "b", "level after the first round, so the team that opened opens again");
});

test("by power: even is a coin flip, and each point of difference is one chance in twelve", () => {
  assert.equal(openingOdds({ a: 3, b: 3 }), 6);
  assert.equal(openingOdds({ a: 5, b: 2 }), 9);
  assert.equal(openingOdds({ a: 6, b: 0 }), 12);
  assert.equal(openingOdds({ a: 0, b: 6 }), 0);
  assert.equal(openingOdds({ a: 9, b: -2 }), 12, "scores outside 0 to 6 are held to it");
  const power = (a, b, r) => openedBy({ mode: "power", power: { a, b } }, r);
  assert.equal(power(3, 3, 0.4).active, "a", "a roll of 5 on an even split");
  assert.equal(power(3, 3, 0.5).active, "b", "a roll of 7 on an even split");
  assert.equal(power(4, 3, 0.5).active, "a", "7 chances in 12 take a roll of 7");
  assert.equal(power(2, 3, 0.4).active, "a", "the weaker team still opens on a low roll");
  assert.equal(power(2, 3, 0.5).active, "b");
  assert.equal(power(6, 0, 0.99).active, "a", "overwhelming power opens with no roll");
  assert.equal(power(0, 6, 0).active, "b");
  assert.ok(power(5, 2, 0.5).log.some((l) => /Power Cap 5, Com 2/.test(l.text ?? l)));
});

test("with an endless supply, hands refill after every card and a deck that runs out is made again from its own discards", () => {
  let g = setup({ title: "Endless", board, cards, decks: { challenge: ids("c", 5), intervention: ids("i", 5), wildcard: ids("w", 2) }, teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1", "B2"] }], profile: { start: 2, shared: 0, draw: "none" }, endless: true, rng });
  assert.equal(g.config.draws, "all");
  assert.equal(g.piles.challenge.length, 1);
  g = turn(g, { field: "f0-0", score: 1, roll: 6 });
  assert.equal(g.piles.challenge.length, 0, "the last card was drawn");
  g = turn(g, { field: "f0-0", score: 1, roll: 6 });
  g = skipWheel(g, rng);
  g = turn(g, { field: "f0-0", score: 1, roll: 6 });
  assert.ok(g.log.some((l) => /Cap's deck has run out: its discards are shuffled back in/.test(l.text)));
  const held = Object.values(g.hands).flat().length + g.piles.challenge.length + g.piles.intervention.length + g.discards.length;
  assert.equal(held, 10, "every card is somewhere and none was lost");
});

test("mixed hands give each team half of each deck, with no card in both", () => {
  const decks = { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) };
  const m = mixDecks(decks, Math.random);
  assert.equal(m.challenge.length, 20);
  assert.equal(m.intervention.length, 20);
  assert.deepEqual([...m.challenge, ...m.intervention].sort(), [...decks.challenge, ...decks.intervention].sort());
  for (const team of [m.challenge, m.intervention]) {
    assert.equal(team.filter((id) => id.startsWith("c-")).length, 10);
    assert.equal(team.filter((id) => id.startsWith("i-")).length, 10);
  }
  assert.deepEqual(m.wildcard, decks.wildcard);
});

test("anyone can comment on any move, whether it landed or not, and the comment goes in the draft", () => {
  let g = newGame();
  g = turn(g, { field: "f0-0", score: 4, roll: 4 });
  assert.equal(g.moves[0].success, true);
  g = addComment(g, 0, { by: "Maya", kind: "peerticipant", text: "That one landed for me." });
  g = addComment(g, 0, { by: "A1", kind: "player", text: "In character: I would say that again." });
  assert.equal(g.moves[0].comments.length, 2);
  assert.ok(g.log.at(-1).text.includes("A1 (player, in character)"));
  assert.throws(() => addComment(g, 0, { text: "  " }), /Write a line/);
  assert.throws(() => addComment(g, 0, { text: "x", kind: "king" }), /peerticipant, a commentator or a player/);
  assert.throws(() => addComment(g, 5, { text: "x" }), /no such move/);
  const draft = toSessionDraft(g, { date: "2026-10-24" });
  assert.equal(draft.moves.moves[0].comments[1].kind, "player");
});

test("a failed roll discards the card and leaves the field open", () => {
  let g = newGame();
  const card = g.hands.a1[0];
  g = turn(g, { field: "f0-0", score: 3, roll: 5 });
  assert.equal(g.fields[0].status, "unclaimed");
  assert.deepEqual(g.discards, [card]);
  assert.equal(g.active, "b");
  assert.equal(g.forced, null);
});

test("a success claims the field and forces the other team to respond there", () => {
  let g = newGame();
  g = turn(g, { field: "f0-0", score: 4, roll: 4 });
  assert.equal(g.fields[0].status, "a");
  assert.deepEqual(g.forced, { field_id: "f0-0", team: "b" });
  assert.deepEqual(availableFields(g).map((f) => f.id), ["f0-0"]);
  assert.throws(() => playCard(g, { playerKey: "b1", cardId: g.hands.b1[0], fieldId: "f1-0" }), /must respond/);
});

test("when the first team fails, the second team may take any open field and keeps it: no response is owed", () => {
  let g = newGame();
  g = turn(g, { field: "f0-0", score: 3, roll: 5 });
  assert.equal(g.active, "b");
  assert.equal(g.forced, null);
  g = turn(g, { field: "f1-0", score: 4, roll: 2 });
  assert.equal(g.fields.find((f) => f.id === "f1-0").status, "b");
  assert.equal(g.forced, null, "the first team has had its turn and may not claim it back");
  assert.equal(g.phase, "wheel");
  g = skipWheel(g, () => 0.1);
  assert.equal(g.round, 2);
  assert.equal(g.active, "a", "a lead of one gives the other team a small chance, and a roll of 1 does not open");
  assert.equal(g.forced, null);
  assert.ok(availableFields(g).length > 1, "any open field can be chosen");
});

test("a lead of one gives the other team a roll of 6 to open, two a 50:50 roll, three the opening", () => {
  const ahead = (n) => {
    let g = newGame();
    g.fields.forEach((f, i) => { if (i < n) f.status = "b"; });
    g.fields.forEach((f, i) => { if (i < n) f.wedge = i; });
    return g;
  };
  const opens = (n, r) => {
    const g = ahead(n);
    g.phase = "wheel";
    return skipWheel(g, () => r).active;
  };
  assert.equal(opens(1, 0.5), "a");
  assert.equal(opens(1, 0.99), "b");
  assert.equal(opens(2, 0.4), "b");
  assert.equal(opens(2, 0.6), "a");
  assert.equal(opens(3, 0.1), "b");
});

test("if the response fails, the opener holds the field and the round ends in the wheel", () => {
  let g = newGame();
  g = turn(g, { field: "f0-0", score: 4, roll: 4 });
  g = turn(g, { field: "f0-0", score: 2, roll: 6 });
  assert.equal(g.fields[0].status, "a");
  assert.equal(g.phase, "wheel");
  assert.equal(g.moves.length, 2);
  assert.deepEqual(g.moves.map((m) => m.success), [true, false]);
});

test("if both succeed there is a lightning round, and a tie leaves the field contested", () => {
  let g = newGame();
  g = turn(g, { field: "f0-0", score: 4, roll: 1 });
  g = turn(g, { field: "f0-0", score: 5, roll: 5 });
  assert.equal(g.phase, "lightning");
  g = resolveLightning(g, "tie");
  assert.equal(g.fields[0].status, "contested");
  assert.deepEqual(scores(g), { a: 1, b: 1 });
  assert.equal(g.phase, "wheel");
  assert.equal(g.events[0].type, "lightning");
});

test("a lightning winner takes the field alone, and the other team's card is discarded", () => {
  let g = newGame();
  g = turn(g, { field: "f0-0", score: 6, roll: 1 });
  g = turn(g, { field: "f0-0", score: 6, roll: 1 });
  const losing = g.fields[0].cards.find((c) => c.team === "a").card_id;
  g = resolveLightning(g, "b");
  assert.equal(g.fields[0].status, "b");
  assert.deepEqual(g.fields[0].cards.map((c) => c.team), ["b"]);
  assert.ok(g.discards.includes(losing), "the losing card is discarded");
});

test("in the variation where tokens need shared cards, a token alone is refused and the shared card is spent", () => {
  let g = newGame();
  g.config.tokenCards = true;
  g = turn(g, { field: "f0-0", score: 4, roll: 4 });
  g = turn(g, { field: "f0-0", score: 2, roll: 6 });
  g = spinWheel(g, { value: 4 });
  if (g.active !== "b") g = pass(g);
  g.teams[1].shared = ["i-19"];
  assert.throws(() => useToken(g, { team: "b", fieldId: "f0-0" }), /shared card/);
  const used = useToken(g, { team: "b", fieldId: "f0-0", cardId: "i-19" });
  assert.equal(used.fields[0].status, "b");
  assert.deepEqual(used.teams[1].shared, []);
  assert.equal(used.fields[0].cards[0].card_id, "i-19");
});

test("holding both fields of a buzzword locks it in and scores them at 2 each", () => {
  let g = newGame();
  g.fields[0].status = "a";
  g.fields[1].status = "a";
  g.fields[2].status = "a";
  g.fields[3].status = "b";
  assert.deepEqual(scores(g), { a: 4 + 1, b: 1 });
  assert.equal(lockedIn(g).get(g.fields[0].wedge), "a");
});

test("a token against a locked-in wedge must win a flip: blank side up the lock holds and the token is lost", () => {
  let g = newGame();
  g.fields[0].status = "b";
  g.fields[1].status = "b";
  g.teams[0].tokens = ["trojan-horse", "trojan-horse"];
  const held = useToken(g, { team: "a", fieldId: g.fields[0].id, flip: "blank" });
  assert.equal(held.fields[0].status, "b");
  assert.equal(held.teams[0].tokens.length, 1);
  const open = useToken(g, { team: "a", fieldId: g.fields[0].id, flip: "icon" });
  assert.equal(open.fields[0].status, "a");
  assert.equal(lockedIn(open).size, 0);
  const random = useToken(g, { team: "a", fieldId: g.fields[0].id, rng: () => 0.9 });
  assert.equal(random.fields[0].status, "b");
});

test("a token against a field that is not locked in needs no flip", () => {
  let g = newGame();
  g.fields[0].status = "b";
  g.teams[0].tokens = ["co-optation"];
  const taken = useToken(g, { team: "a", fieldId: g.fields[0].id });
  assert.equal(taken.fields[0].status, "a");
});

test("a score outside 0 to 6, or a die outside 1 to 6, is refused", () => {
  let g = newGame();
  g = playCard(g, { playerKey: "a1", cardId: g.hands.a1[0], fieldId: "f0-0" });
  g = finishPerformance(g);
  assert.throws(() => setScore(g, 7), /0 to 6/);
  g = setScore(g, 0);
  assert.throws(() => rollDie(g, { value: 7 }), /1 to 6/);
  g = rollDie(g, { value: 1 });
  assert.equal(g.fields[0].status, "unclaimed", "a score of 0 always fails");
});

test("the wheel hands out shared cards and tokens, and a token can retake a field", () => {
  let g = newGame();
  g = turn(g, { field: "f0-0", score: 4, roll: 4 });
  g = turn(g, { field: "f0-0", score: 2, roll: 6 });
  g = spinWheel(g, { value: 4 });
  assert.deepEqual(g.teams[1].tokens, ["trojan-horse"]);
  assert.equal(g.round, 2);
  const secondTeamActive = g.active === "b";
  if (!secondTeamActive) g = pass(g);
  assert.equal(g.active, "b");
  g = useToken(g, { team: "b", fieldId: "f0-0" });
  assert.equal(g.fields[0].status, "b");
  assert.deepEqual(g.teams[1].tokens, []);
});

test("the draw rule gives the playing team an extra card after its first play", () => {
  let g = newGame({ draw: "draw_after_first" });
  const before = g.hands.a1.length;
  g = playCard(g, { playerKey: "a1", cardId: g.hands.a1[0], fieldId: "f0-0" });
  assert.equal(g.hands.a1.length, before);
  g = finishPerformance(g);
  g = setScore(g, 1);
  g = rollDie(g, { value: 6 });
  g = turn(g, { field: "f1-0", score: 1, roll: 6 });
  assert.equal(g.phase, "wheel");
  g = skipWheel(g);
  assert.equal(g.round, 2);
  assert.equal(g.hands.a1.length, before);
});

test("a numeric draw count draws after that many plays, and \"all\" draws after every play", () => {
  const handAfterPlays = (extra, plays) => {
    let g = newGame(extra);
    for (let i = 0; i < plays; i += 1) {
      g = playCard(g, { playerKey: "a1", cardId: g.hands.a1[0], fieldId: "f0-0" });
      // Skip the performance and vote: only the draw after the play is under test.
      g.phase = "choose";
      g.pending = null;
      g.active = "a";
    }
    return g.hands.a1.length;
  };
  assert.equal(handAfterPlays({ draws: 0 }, 2), 0);
  assert.equal(handAfterPlays({ draws: 1 }, 2), 1);
  assert.equal(handAfterPlays({ draws: 3 }, 3), 2);
  assert.equal(handAfterPlays({ draws: "all" }, 4), 2);
});

test("the suggested setup adds a shared card and keeps the Playbook draw count", () => {
  assert.deepEqual(suggestedSetup(PROFILES[8]["2v2"]), { start: 3, shared: 2, draws: 6 });
  assert.deepEqual(suggestedSetup(PROFILES[8]["3v3"]), { start: 3, shared: 2, draws: 3 });
  assert.deepEqual(suggestedSetup(null), { start: 2, shared: 1, draws: 1 });
});

test("wheel 5 draws a regular wildcard and wheel 6 a scenario one", () => {
  const kinds = Object.fromEntries(Object.entries(cards).map(([id, c]) => [id, id.startsWith("w-") ? { ...c, kind: id === "w-3" ? "scenario" : "regular" } : c]));
  const start = () => {
    let g = setup({
      title: "Kinds", board, cards: kinds,
      decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) },
      teams: [{ name: "Cap", players: ["A1"] }, { name: "Com", players: ["B1"] }], profile: { start: 2, shared: 0, draw: "none" }, rng
    });
    g = turn(g, { field: "f0-0", score: 1, roll: 6 });
    return turn(g, { field: "f0-1", score: 1, roll: 6 });
  };
  assert.equal(kinds[spinWheel(start(), { value: 6 }).wheel.card_id].kind, "scenario");
  assert.equal(kinds[spinWheel(start(), { value: 5 }).wheel.card_id].kind, "regular");
});

test("the game ends when every field is decided", () => {
  let g = newGame();
  g.fields.forEach((f, i) => { if (i < 3) f.status = "a"; });
  g = turn(g, { field: "f1-1", score: 6, roll: 1 });
  g = turn(g, { field: "f1-1", score: 0, roll: 6 });
  g = skipWheel(g);
  assert.equal(g.phase, "over");
  assert.equal(g.winner, "a");
});

test("each round belongs to one player of each team in turn, and only that player's cards or a shared card can be played", () => {
  let g = newGame({ shared: 1 });
  assert.equal(activePlayer(g).key, "a1");
  assert.throws(() => playCard(g, { playerKey: "a2", cardId: g.hands.a2[0], fieldId: "f0-0" }), /Round 1 belongs to A1/);
  assert.doesNotThrow(() => playCard(g, { playerKey: "a2", cardId: g.teams[0].shared[0], fieldId: "f0-0" }), "a shared card is for any teammate");
  g = turn(g, { field: "f0-0", score: 1, roll: 6 });
  assert.equal(activePlayer(g).key, "b1");
  g = skipWheel(turn(g, { field: "f0-0", score: 1, roll: 6 }));
  assert.equal(g.round, 2);
  assert.equal(activePlayer(g, "a").key, "a2");
  assert.throws(() => playCard(g, { playerKey: "a1", cardId: g.hands.a1[0], fieldId: "f0-0" }), /Round 2 belongs to A2/);
  g = skipWheel(turn(turn(g, { field: "f0-0", score: 1, roll: 6 }), { field: "f0-0", score: 1, roll: 6 }));
  assert.equal(activePlayer(g, "a").key, "a1", "back to player 1 in a team of two");
});

test("a team of three goes through all three players before it comes back to the first", () => {
  const g = setup({ title: "Three", board, cards, decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) }, teams: [{ name: "Cap", players: ["A1", "A2", "A3"] }, { name: "Com", players: ["B1", "B2"] }], profile: { start: 2, shared: 0, draw: "none" }, rng });
  const at = (round) => [activePlayer({ ...g, round }, "a").key, activePlayer({ ...g, round }, "b").key];
  assert.deepEqual([1, 2, 3, 4, 5].map(at), [["a1", "b1"], ["a2", "b2"], ["a3", "b1"], ["a1", "b2"], ["a2", "b1"]]);
});

test("when the player who is up has no cards left, a teammate's cards can be played", () => {
  const g = newGame();
  assert.deepEqual(playableHands(g), ["a1"]);
  g.hands.a1 = [];
  assert.deepEqual(playableHands(g), ["a1", "a2"]);
  assert.doesNotThrow(() => playCard(g, { playerKey: "a2", cardId: g.hands.a2[0], fieldId: "f0-0" }));
});

test("a card drawn after a play goes to the teammate with the fewest cards, so hands stay level", () => {
  const g = newGame({ draw: "draw_after_first" });
  g.hands.a2 = [];
  const next = playCard(g, { playerKey: "a1", cardId: g.hands.a1[0], fieldId: "f0-0" });
  assert.equal(next.hands.a1.length, 1);
  assert.equal(next.hands.a2.length, 1, "the empty hand got the card");
});

test("standard profiles match the Playbook table", () => {
  assert.deepEqual(PROFILES[8]["3v3"], { start: 3, shared: 2, draws: 3 });
  assert.deepEqual(PROFILES[12]["2v2"], { start: 3, shared: 2, draws: 11 });
  // About 1.7 cards per field: more than the 1.25 a team plays in a typical game and the 1.6 of one game in ten, and no more than its deck holds (2 per field).
  for (const [fields, byTeam] of Object.entries(PROFILES)) {
    for (const [size, p] of Object.entries(byTeam)) {
      const cap = p.start * Number(size[0]) + p.shared + p.draws;
      assert.ok(cap >= 1.5 * fields && cap <= 2 * fields, `${fields} fields ${size}: ${cap} cards`);
    }
  }
  assert.equal(drawLabel(0), "no extra draws");
  assert.equal(drawLabel(1), "draw one after the team's first card");
  assert.equal(drawLabel(4), "draw one after each of the team's first 4 cards");
});

test("a played game exports a draft that matches the moves schema", () => {
  let g = newGame();
  g = turn(g, { field: "f0-0", score: 4, roll: 4 });
  g = turn(g, { field: "f0-0", score: 2, roll: 6 });
  g = spinWheel(g, { value: 1 });
  const draft = toSessionDraft(g, { date: "2026-10-21" });
  const ajv = new Ajv({ allErrors: true, strict: false });
  const check = ajv.compile(JSON.parse(fs.readFileSync("../schemas/moves.schema.json", "utf8")));
  assert.ok(check(draft.moves), JSON.stringify(check.errors));
  assert.equal(draft.moves.moves.length, 2);
  assert.equal(draft.moves.events[0].type, "wheel");
});

test("chosen starting cards come off the pile and the rest of the hand is dealt at random", () => {
  const g = setup({
    title: "Picks", board, cards,
    decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) },
    teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1"] }],
    profile: { start: 2, shared: 1, draws: 0 },
    picks: { a1: ["c-7"], "shared-a": ["c-9"], b1: ["i-3", "i-4"] },
    rng
  });
  assert.equal(g.hands.a1[0], "c-7");
  assert.equal(g.hands.a1.length, 2);
  assert.deepEqual(g.hands.b1, ["i-3", "i-4"]);
  assert.deepEqual(g.teams[0].shared, ["c-9"]);
  const dealt = [...g.hands.a1, ...g.hands.a2, ...g.teams[0].shared];
  assert.equal(new Set(dealt).size, dealt.length, "no card is dealt twice");
  assert.throws(() => setup({
    title: "Dup", board, cards, decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) },
    teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1"] }],
    profile: { start: 2, shared: 0, draws: 0 }, picks: { a1: ["c-7"], a2: ["c-7"] }, rng
  }));
});

function audienceGame() {
  return setup({ title: "Audience", board, cards, decks: { challenge: ids("c", 20), intervention: ids("i", 20), wildcard: ids("w", 6) }, teams: [{ name: "Cap", players: ["A1", "A2"] }, { name: "Com", players: ["B1", "B2"] }], profile: { start: 2, shared: 0, draws: 3 }, drawChoice: "audience", rng });
}

test("when the audience picks, a played card leaves a card to draw at the team's next turn, offered three at a time", () => {
  let g = audienceGame();
  const before = g.hands.a1.length + g.hands.a2.length;
  g = turn(g, { field: "f0-0", score: 3, roll: 5 });
  assert.equal(g.hands.a1.length + g.hands.a2.length, before - 1, "nothing was drawn at once");
  assert.equal(g.teams[0].owed.length, 1);
  g = turn(g, { field: "f0-1", score: 1, roll: 6 });
  g = skipWheel(g, rng);
  assert.equal(g.active, "a");
  assert.equal(owedDraws(g), 1);
  assert.throws(() => playCard(g, { playerKey: activePlayer(g).key, cardId: g.hands[activePlayer(g).key][0], fieldId: "f1-0" }), /new card to draw first/);

  const pile = g.piles.challenge.length;
  g = offerDraw(g);
  assert.equal(g.offer.options.length, 3);
  assert.equal(g.piles.challenge.length, pile - 3);
  assert.throws(() => pass(g), /offered card first/);
  const chosen = g.offer.options[1];
  const handsBefore = Object.values(g.hands).flat().length;
  g = pickOffer(g, chosen);
  assert.equal(Object.values(g.hands).flat().length, handsBefore + 1);
  assert.ok(Object.values(g.hands).flat().includes(chosen), "the chosen card is in a hand");
  assert.equal(g.piles.challenge.length, pile - 1, "the two others went back into the pile");
  assert.equal(g.offer, null);
  assert.equal(owedDraws(g), 0);
  assert.doesNotThrow(() => playCard(g, { playerKey: activePlayer(g).key, cardId: g.hands[activePlayer(g).key][0], fieldId: "f1-0" }));
});

test("the audience's card can be left to chance, with or without three on the table, and the standard is unchanged", () => {
  let g = audienceGame();
  g = turn(g, { field: "f0-0", score: 3, roll: 5 });
  g = turn(g, { field: "f0-1", score: 1, roll: 6 });
  g = skipWheel(g, rng);
  const hands = Object.values(g.hands).flat().length;
  g = drawAtRandom(g);
  assert.equal(Object.values(g.hands).flat().length, hands + 1);
  assert.equal(owedDraws(g), 0);

  let h = audienceGame();
  h = turn(h, { field: "f0-0", score: 3, roll: 5 });
  h = turn(h, { field: "f0-1", score: 1, roll: 6 });
  h = skipWheel(h, rng);
  h = offerDraw(h);
  h = drawAtRandom(h);
  assert.equal(h.offer, null, "choosing at random closes the offer");
  assert.equal(owedDraws(h), 0);

  const std = newGame({ draws: 3 });
  assert.equal(std.config.drawChoice, "random");
  const after = turn(std, { field: "f0-0", score: 3, roll: 5 });
  assert.equal(after.hands.a1.length + after.hands.a2.length, 4, "the standard draws at once");
});
