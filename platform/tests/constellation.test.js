import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { readCardMap, readFieldMap } from "../src/lib/server/constellation.js";
import { buildCardMap, detailLayout, distinctTags, layoutClusters, nearestCluster } from "../src/lib/constellation.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));

const overlaps = (clusters) => clusters.flatMap((a, i) => clusters.slice(i + 1).filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r).map((b) => `${a.id}/${b.id}`));

test("every card sits in exactly one theme of the constellation, and the theme matches its type", () => {
  const cards = [...read("cards/cards.json"), ...read("cards/scenarios.json")];
  const type = new Map(cards.map((c) => [c.id, c.type ?? "wildcard"]));
  const curation = read("cards/constellation.json");
  const seen = new Map();
  for (const c of curation.clusters) {
    for (const [key, want] of [["challenges", "challenge"], ["interventions", "intervention"], ["wildcards", "wildcard"]]) {
      for (const id of c[key]) {
        assert.equal(type.get(id), want, `${id} is listed under ${key} of ${c.id}`);
        assert.ok(!seen.has(id), `${id} is in two themes`);
        seen.set(id, c.id);
      }
    }
  }
  const missing = [...type.keys()].filter((id) => !seen.has(id));
  assert.deepEqual(missing, [], "every card has a theme");
});

test("every intervention answers a challenge and every challenge has an answer, or the gap is written down", () => {
  const curation = read("cards/constellation.json");
  const cards = read("cards/cards.json");
  const kind = new Map(cards.map((c) => [c.id, c.type]));
  const answered = new Set();
  for (const [intervention, challenges] of Object.entries(curation.answers)) {
    assert.equal(kind.get(intervention), "intervention", `${intervention} is an intervention`);
    assert.ok(challenges.length >= 1 && challenges.length <= 6, `${intervention} answers one to six challenges`);
    assert.equal(new Set(challenges).size, challenges.length, `${intervention} lists no challenge twice`);
    for (const c of challenges) {
      assert.equal(kind.get(c), "challenge", `${intervention} answers ${c}, which is a challenge`);
      answered.add(c);
    }
  }
  assert.deepEqual(cards.filter((c) => c.type === "intervention" && !curation.answers[c.id]).map((c) => c.id), []);
  assert.deepEqual(cards.filter((c) => c.type === "challenge" && !answered.has(c.id)).map((c) => c.id), []);
});

test("every buzzword and every playing field sits in exactly one theme", () => {
  const curation = read("vocabulary/clusters.json");
  const count = (list) => list.reduce((m, id) => m.set(id, (m.get(id) ?? 0) + 1), new Map());
  const buzz = count(curation.clusters.flatMap((c) => c.buzzwords));
  const fields = count(curation.clusters.flatMap((c) => c.fields));
  assert.deepEqual(read("vocabulary/buzzwords.json").filter((b) => buzz.get(b.id) !== 1).map((b) => b.id), []);
  assert.deepEqual(read("vocabulary/arenas.json").filter((a) => fields.get(a.id) !== 1).map((a) => a.id), []);
  assert.equal(buzz.size, read("vocabulary/buzzwords.json").length, "no theme lists a buzzword that does not exist");
  assert.equal(fields.size, read("vocabulary/arenas.json").length, "no theme lists a field that does not exist");
});

test("the card map has every card, the answers as lines, ties between themes and a layout where nothing overlaps", () => {
  const map = readCardMap("en");
  assert.equal(map.nodes.length, read("cards/cards.json").length + read("cards/scenarios.json").length, "a card is added to the map with every new card");
  assert.equal(map.links.length, Object.values(read("cards/constellation.json").answers).flat().length);
  assert.ok(map.nodes.every((n) => n.placed === false), "no card had to be placed by its tags");
  const ties = map.ties.reduce((s, x) => s + x.n, 0);
  assert.equal(ties + map.inside, map.links.length, "each answer is inside a theme or a tie between two");
  assert.deepEqual(overlaps(map.clusters), []);
  for (const c of map.clusters) assert.ok(c.x - c.r >= 0 && c.x + c.r <= map.width && c.y - c.r >= 0 && c.y + c.r <= map.height, `${c.id} is inside the picture`);
  assert.deepEqual(readCardMap("en").clusters, map.clusters, "the same data gives the same picture");
  assert.ok(map.clusters.every((c) => c.tags.length >= 2), "each theme has tags that set it apart");
});

test("the field map joins buzzwords to the fields the board suggests, and some of those pairings cross themes", () => {
  const map = readFieldMap();
  const pairings = Object.values(read("vocabulary/battlegrounds.json")).flat().length;
  assert.equal(map.links.length, pairings);
  assert.equal(map.nodes.filter((n) => n.kind === "a").length, read("vocabulary/buzzwords.json").length);
  assert.equal(map.nodes.filter((n) => n.kind === "b").length, read("vocabulary/arenas.json").length);
  assert.ok(map.ties.length > 10 && map.inside > map.ties.reduce((s, x) => s + x.n, 0), "most pairings stay in a theme, some cross");
  assert.deepEqual(overlaps(map.clusters), []);
});

test("a theme in detail has its columns a row apart, its lines between members, and the same order every time", () => {
  for (const [map, id] of [[readCardMap("en"), "voice"], [readCardMap("en"), "stories"], [readFieldMap(), "sharing-making"]]) {
    const a = detailLayout(map, id);
    for (const column of [a.left, a.right]) for (let i = 1; i < column.length; i++) assert.ok(column[i].y - column[i - 1].y >= 29.99, `${id} rows do not touch`);
    const ids = new Set([...a.left, ...a.right].map((r) => r.node.id));
    assert.ok(a.lines.length > 0 && a.lines.every((l) => ids.has(l.a) && ids.has(l.b)));
    assert.ok([...a.left, ...a.right].every((r) => r.y > 0 && r.y < a.height));
    assert.deepEqual(detailLayout(map, id), a);
  }
});

test("a card nobody has written into the curation is placed by the tags it shares, and left out when it shares none", () => {
  const curation = read("cards/constellation.json");
  const cards = [
    { id: "challenge-09", type: "challenge", title: "Growth Lock-In", text: "", tags: ["growth", "economy"] },
    { id: "ra-c12", type: "challenge", title: "The Rebound Trap", text: "", tags: ["economy", "growth", "policy"] },
    { id: "new-1", type: "challenge", title: "A new one", text: "", tags: ["growth", "economy", "policy"] },
    { id: "new-2", type: "challenge", title: "Unrelated", text: "", tags: ["zzz-no-such-tag"] }
  ];
  const only = { clusters: curation.clusters.map((c) => ({ ...c, challenges: c.challenges.filter((id) => ["challenge-09", "ra-c12"].includes(id)), interventions: [], wildcards: [] })), answers: {} };
  const map = buildCardMap({ cards, curation: only });
  const placed = map.nodes.find((n) => n.id === "new-1");
  assert.equal(placed.cluster, "growth");
  assert.equal(placed.placed, true);
  assert.ok(!map.nodes.some((n) => n.id === "new-2"));
  assert.equal(nearestCluster(["a"], new Map()), null);
});

test("the layout keeps themes apart even when they are tied, and the tags that set a theme apart are rare outside it", () => {
  const clusters = ["a", "b", "c", "d"].map((id) => ({ id, size: 10 }));
  const placed = layoutClusters(clusters, [{ a: "a", b: "b", n: 9 }, { a: "c", b: "d", n: 1 }]);
  assert.deepEqual(overlaps(placed), []);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const by = Object.fromEntries(placed.map((c) => [c.id, c]));
  assert.ok(dist(by.a, by.b) < dist(by.a, by.c), "the strongly tied pair sits closer");
  const all = [...Array(10)].map((_, i) => ({ tags: i < 3 ? ["rare", "common"] : ["common"] }));
  assert.equal(distinctTags(all.slice(0, 3), all, 2)[0], "rare");
});
