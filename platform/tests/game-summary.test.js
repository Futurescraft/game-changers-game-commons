import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize } from "../src/lib/game-summary.js";

const teams = [
  { id: "a", name: "Cap", players: [{ name: "Ana" }, { name: "Ben" }] },
  { id: "b", name: "Com", players: [{ name: "Bo" }, { name: "Cy" }] }
];
const move = (team, player, score, success, used_seconds, extra = {}) => ({ team, player, score, success, used_seconds, card: "c-1", ...extra });

function game(moves, extra = {}) {
  return { teams, moves, winner: "a", clock: null, ...extra };
}

test("a finished game is read for the audience's average, luck and time, side by side", () => {
  const s = summarize(game([
    move("a", "Ana", 6, true, 5),
    move("a", "Ben", 4, true, 90),
    move("b", "Bo", 3, false, 150),
    move("b", "Cy", 2, false, 140)
  ]));
  const [a, b] = s.teams;
  assert.equal(a.average, 5);
  assert.equal(b.average, 2.5);
  assert.equal(a.landed, 2);
  assert.equal(b.landed, 0);
  assert.equal(b.expected, 0.8);
  assert.equal(b.luck, -0.8);
  assert.equal(a.averageSeconds, 48);
  assert.equal(b.averageSeconds, 145);
  assert.ok(s.comments.some((c) => /Cap had the higher average from the audience, 5 against 2.5/.test(c)));
  assert.ok(s.comments.some((c) => /Com took longer over its moves, 2:25 on average against 0:48 for Cap\. Time is a currency/.test(c)), "time is described without calling short or long better");
  assert.ok(!s.comments.some((c) => /bad luck/.test(c)), "a shortfall of less than one landed move is not called luck");
});

test("when the board and the room disagree, the summary says so", () => {
  const s = summarize(game([
    move("a", "Ana", 2, true, 60),
    move("a", "Ben", 3, true, 60),
    move("b", "Bo", 5, false, 60),
    move("b", "Cy", 6, false, 60)
  ], { winner: "a" }));
  assert.ok(s.comments.some((c) => /Cap won the board and Com won the room/.test(c)));
  assert.ok(s.comments.some((c) => /Com had bad luck with the die/.test(c)));
});

test("the best moves are the highest rated, and the rewards go to players whatever their team", () => {
  const s = summarize(game([
    move("a", "Ana", 6, true, 5, { card: "c-7" }),
    move("a", "Ana", 5, true, 100),
    move("a", "Ben", 4, false, 120),
    move("b", "Bo", 6, true, 80, { card: "c-9" }),
    move("b", "Bo", 1, false, 30),
    move("b", "Cy", 3, true, 60)
  ]));
  assert.deepEqual(s.highlights.map((m) => [m.player, m.score]), [["Ana", 6], ["Bo", 6], ["Ana", 5]], "a tie on score goes to the move that took less time");
  const by = Object.fromEntries(s.awards.map((a) => [a.title, a]));
  assert.equal(by["Crowd favourite"].player, "Ana", "5.5 against 3.5 for Bo");
  assert.equal(by["Most said in the least time"].player, "Ana");
  assert.match(by["Most said in the least time"].why, /A 6 from the audience in 0:05/);
});

test("comments on moves count, a game with no timed moves is not compared on time, and a clock shows what was left", () => {
  const s = summarize(game([
    { team: "a", player: "Ana", score: 4, success: true, card: "c-1", used_seconds: null, comments: [{ by: "Maya", kind: "peerticipant", text: "Yes." }, { by: "Maya", kind: "peerticipant", text: "Again." }] },
    { team: "b", player: "Bo", score: 3, success: false, card: "c-1", used_seconds: null }
  ], { clock: { start: { a: 300, b: 300 }, adjust: { a: 40, b: 0 } } }));
  assert.ok(!s.comments.some((c) => /took longer|about the same time/.test(c)));
  assert.deepEqual(s.awards.find((a) => a.title === "Voice of the room"), { title: "Voice of the room", player: "Maya", team: null, why: "2 comments on the moves." });
  assert.ok(s.comments.some((c) => /Cap finished with 5:40 left on its clock/.test(c)));
});

test("an empty game has nothing to say", () => {
  const s = summarize(game([]));
  assert.equal(s.moves, 0);
  assert.deepEqual(s.awards, []);
  assert.deepEqual(s.highlights, []);
});
