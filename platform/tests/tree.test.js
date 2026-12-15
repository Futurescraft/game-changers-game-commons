import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { ownShare, stateOf, cardsToBranch, layoutTree, imagine, KINDS, OWN_MIN } from "../src/lib/tree.js";
import { readTree } from "../src/lib/server/tree.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));

test("an edition is a branch at half its own material, a bud while it grows, a leaf when it is only played", () => {
  assert.equal(OWN_MIN, 0.5);
  assert.equal(ownShare({ own: 6, reused: 18 }), 0.25);
  assert.equal(stateOf({ own: 12, reused: 12 }), "branch");
  assert.equal(stateOf({ own: 11, reused: 13, growing: true }), "bud");
  assert.equal(stateOf({ own: 2, reused: 22 }), "leaf");
  assert.equal(stateOf({ own: 24, reused: 0, pending: true }), "pending");
  assert.equal(stateOf({ own: 24, reused: 0, sessions: 0 }), "branch", "an edition nobody has played can still be a branch");
  assert.equal(cardsToBranch({ own: 4, reused: 12 }), 4);
  assert.equal(cardsToBranch({ own: 8, reused: 8 }), 0);
  assert.equal(stateOf({ own: 4, reused: 12, min_set: 24 }), "leaf", "half of the minimum set for the board is 12 new cards");
  assert.equal(stateOf({ own: 4, reused: 12, min_set: 24, growing: true }), "bud");
  assert.equal(cardsToBranch({ own: 4, reused: 12, min_set: 24 }), 8);
  assert.equal(stateOf({ own: 12, reused: 12, min_set: 24 }), "branch");
  assert.equal(stateOf({ own: 12, reused: 0, min_set: 12 }), "branch", "a smaller board needs fewer new cards");
});

test("the layout runs time across, gives every edition a row under the version it grows from, and keeps everything inside the picture", () => {
  const nodes = [
    { id: "root", parent: null, own: 10, reused: 0, from: 2017, to: 2019 },
    { id: "a", parent: "root", year: 2022, own: 5, reused: 5, sessions: 3 },
    { id: "b", parent: "root", year: 2024, own: 1, reused: 9 },
    { id: "a1", parent: "a", year: 2023, own: 6, reused: 4 },
    { id: "a2", parent: "a", year: 2025, own: 6, reused: 4 },
    { id: "late", parent: "root", own: 2, reused: 8, pending: true }
  ];
  const { nodes: placed, years, width, height, played } = layoutTree(nodes, { events: [{ id: "e1", date: "2018-03" }, { id: "e2", date: "2018-09" }] });
  const by = new Map(placed.map((n) => [n.id, n]));
  const rows = ["root", "a", "a1", "a2", "b", "late"].map((id) => by.get(id).row);
  assert.deepEqual(rows, [0, 1, 2, 3, 4, 5], "each edition comes right after the one it grows from, earlier forks first, the undated last");
  assert.equal(new Set(placed.map((n) => n.y)).size, placed.length, "no two editions share a row");
  assert.ok(by.get("a1").x > by.get("a").x && by.get("b").x > by.get("a").x, "later years are further right");
  for (const n of placed) assert.ok(n.x >= 0 && n.x <= width && n.y >= 0 && n.y <= height, n.id);
  assert.match(by.get("a").stem, /^M [\d.]+ [\d.]+ V [\d.]+ Q /);
  assert.deepEqual(years.map((y) => y.year), [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]);
  assert.deepEqual(played.map((p) => [p.year, p.events.length]), [[2018, 2]]);
  assert.equal(by.get("a1").lineage, by.get("a").lineage, "a fork keeps the colour of the line it grows from");
  assert.notEqual(by.get("a").lineage, by.get("b").lineage);
  assert.equal(by.get("root").state, "trunk");
  assert.equal(by.get("root").descendants, 5);
  assert.equal(by.get("root").uses, 3);
});

test("imagined growth is repeatable, marked as imagined and grows from versions that exist", () => {
  const base = [{ id: "root", parent: null, own: 10, reused: 0 }, { id: "x", parent: "root", own: 5, reused: 5 }];
  const a = imagine(base, { count: 30, seed: 5 });
  const b = imagine(base, { count: 30, seed: 5 });
  assert.deepEqual(a, b);
  assert.equal(a.length, 32);
  const ids = new Set(a.map((n) => n.id));
  for (const n of a.slice(2)) {
    assert.ok(n.fictional && ids.has(n.parent) && n.parent !== n.id, n.id);
    assert.ok(Object.keys(KINDS).includes(n.kind), n.kind);
  }
  assert.notDeepEqual(a, imagine(base, { count: 30, seed: 6 }));
});

test("the tree of today comes from the data: the trunk, the editions we have, and what is still to be processed", () => {
  const doc = read("program/tree.json");
  const ids = new Set([doc.trunk.id, ...doc.nodes.map((n) => n.id)]);
  for (const n of doc.nodes) {
    assert.ok(ids.has(n.parent), `${n.id} has a parent`);
    assert.ok(Object.keys(KINDS).includes(n.kind), `${n.id} kind`);
    if (n.session) assert.ok(fs.existsSync(path.join(config.dataDir, "sessions", n.session)), `${n.id} session`);
  }
  const t = readTree("en");
  const now = new Map(t.now.nodes.map((n) => [n.id, n]));
  assert.equal(now.get("game-changers").state, "trunk");
  assert.equal(now.get("game-changers").own, 39, "the Base Game Edition cards, Rok Kranjc's, with no special credit");
  assert.equal(now.get("radical-abundance").state, "branch");
  assert.equal(now.get("radical-abundance").own, 24, "the cards of the proposed set that come from the book");
  assert.equal(now.get("radical-abundance").reused, 24, "and the ones that are in the archive already");
  assert.equal(now.get("radical-abundance").needed, 16, "half of the 32 challenges and interventions an eight-field board needs");
  assert.equal(now.get("radical-abundance").to_branch, 0);
  assert.equal(now.get("panke-gallery-2023").state, "leaf");
  assert.equal(now.get("matadero-medialab-2025").state, "leaf");
  assert.equal(now.get("commons-to-nfts-2022").state, "leaf");
  assert.equal(now.get("commons-to-nfts-2022").session, "commons-to-nfts-2022");
  assert.ok(!now.has("regen-alliances-2024"), "the Regen Alliances Unconference is an event, not an edition on the tree");
  const panke = now.get("panke-gallery-2023");
  assert.equal(panke.parent, "commons-to-nfts-2022", "panke.gallery builds on From Commons to NFTs");
  assert.deepEqual(panke.plays.map((p) => p.id), ["regen-alliances-2024"], "the event played with its cards sits on its row");
  assert.equal(panke.sessions, 2);
  assert.ok(panke.plays[0].x > panke.x && panke.labelX > panke.plays[0].x, "the marker is to the right at its year and the name moves past it");
  assert.ok(t.now.links.some((l) => [l.a, l.b].sort().join() === "matadero-medialab-2025,panke-gallery-2023" && l.cards > 0), "panke.gallery and its event share cards with Matadero");
  const hub = now.get("commons-hub");
  assert.equal(hub.year, 2024, "the 4th Crypto Commons Gathering");
  assert.ok(hub.row > now.get("panke-gallery-2023").row && hub.row < now.get("matadero-medialab-2025").row, "in time order, not left hanging at the bottom");
  assert.equal(now.get("peerticipatory-worldplay").state, "thread", "a card-making experiment, not an edition");
  for (const n of now.values()) if (n.parent && n.state !== "thread") assert.match(n.title, /Edition$/, n.title);
  assert.ok(t.now.nodes.every((n) => !n.fictional), "today's tree has nothing imagined");
  assert.ok(t.now.played.reduce((s, p) => s + p.events.length, 0) > 30, "the events from the wiki are dots along the top");
  assert.equal(t.now.today, null, "nothing today is imagined, so there is no line between what is and what might be");
});

test("the imagined trees contain today's tree, count their own cards, and say they are imagined", () => {
  const t = readTree("en");
  const nowIds = t.now.nodes.map((n) => n.id);
  for (const view of [t.one_year, t.five_year]) {
    const ids = new Set(view.nodes.map((n) => n.id));
    for (const id of nowIds) assert.ok(ids.has(id), `${id} is still there`);
    assert.ok(view.nodes.filter((n) => n.fictional).length >= 10);
    assert.ok(view.nodes.every((n) => !n.fictional || n.stem), "imagined nodes are drawn");
    assert.equal(new Set(view.nodes.map((n) => n.y)).size, view.nodes.length, "every edition has a row of its own");
    assert.ok(view.today > 0 && view.today < view.edge, "a line between what is and what might be");
    const was = new Map(t.now.nodes.map((n) => [n.id, n.lineage]));
    for (const n of view.nodes.filter((n) => was.has(n.id))) assert.equal(n.lineage, was.get(n.id), `${n.id} keeps its colour`);
    assert.ok(!view.nodes.some((n) => n.state === "pending"), "the sessions are processed by then");
  }
  assert.equal(new Map(t.one_year.nodes.map((n) => [n.id, n])).get("radical-abundance").state, "branch");
  assert.ok(t.five_year.nodes.length > 60 && t.five_year.nodes.length > t.one_year.nodes.length);
  assert.ok(t.five_year.nodes.filter((n) => n.state === "branch").length > t.one_year.nodes.filter((n) => n.state === "branch").length);
});
