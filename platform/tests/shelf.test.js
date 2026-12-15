import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { getEdition, editionIds, editionsUsing } from "../src/lib/server/editions.js";
import { getCard } from "../src/lib/server/queries.js";
import { readShelf, collectionResolver } from "../src/lib/server/shelf.js";
import { readTree } from "../src/lib/server/tree.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));

test("Loose Cards is a pile with no board: every card dated, the newest first, and each with its picture", () => {
  assert.ok(editionIds().includes("loose-cards"));
  const e = getEdition("loose-cards", "en");
  assert.equal(e.kind, "pile");
  assert.deepEqual(e.wedges, []);
  const made = read("cards/cards.json").filter((c) => c.origin_edition === "Loose Cards");
  assert.ok(made.length >= 1);
  assert.deepEqual(e.cards.map((c) => c.id).sort(), made.map((c) => c.id).sort(), "the pile is every card of its origin");
  const days = e.cards.map((c) => c.added);
  assert.ok(days.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)), "each card has the day it was added");
  assert.deepEqual(days, [...days].sort().reverse(), "newest first");
  for (const c of e.cards) assert.ok(c.image && fs.existsSync(path.join(config.assetsDir, c.image.replace(/^assets\//, ""))), `${c.id} has its picture`);
  const grannies = getCard("lc-i01", "en");
  assert.equal(grannies.title, "Army of Grannies");
  assert.equal(grannies.added, "2026-12-08");
  assert.ok(grannies.sources.some((s) => /euronews/.test(s.url)), "the recent case is a reference, with no photograph of it");
  assert.equal(grannies.artworks.find((a) => a.is_default).status, "open");
});

test("a card page says which editions and piles use the card", () => {
  assert.deepEqual(editionsUsing("lc-i01", "Loose Cards").map((x) => x.id), ["loose-cards"]);
  assert.ok(editionsUsing("ra-c04", "Radical vs. Liberal Abundance Edition").some((x) => x.id === "radical-abundance"), "an edition's own card");
  assert.ok(editionsUsing("intervention-19", "From Commons to NFTs Edition").some((x) => x.id === "radical-abundance"), "a card borrowed into an edition");
});

test("the Reading Shelf lists the three readings and the editions made from books, and only the cards of From Commons to NFTs that come from its book", () => {
  const shelf = readShelf("en");
  assert.deepEqual(shelf.readings.map((b) => b.id), ["governable-spaces", "pluriverse", "dismantling-green-colonialism"]);
  assert.deepEqual(shelf.editions.map((b) => b.id), ["radical-abundance", "stuck-on-the-platform", "commons-to-nfts-2022"]);
  for (const b of [...shelf.readings, ...shelf.editions]) {
    assert.ok(b.book?.title && b.book.authors.length && b.book.publisher && b.book.year, `${b.id} says which book it is`);
    assert.ok(fs.existsSync(path.join(config.assetsDir, b.book.cover.replace(/^assets\//, ""))), `${b.id} has its cover`);
    assert.ok(b.counts.total > 0 && b.href === `/editions/${b.id}`);
  }
  assert.ok(shelf.readings.every((b) => b.counts.total === 8), "eight cards from each book");
  const nfts = shelf.editions.find((b) => b.id === "commons-to-nfts-2022");
  assert.equal(nfts.counts.fromBook, 3);
  const e = getEdition("commons-to-nfts-2022", "en");
  assert.deepEqual(e.cards.filter((c) => c.fromBook).map((c) => c.id).sort(), ["challenge-20", "challenge-21", "intervention-22"], "the cards the players wrote are not tagged as from the book");
});

test("a reading has every card of its book in the order of the book, each with a page, a source and a credited picture", () => {
  for (const [id, first] of [["governable-spaces", "gs-c01"], ["pluriverse", "pl-c06"], ["dismantling-green-colonialism", "dg-c06"]]) {
    const e = getEdition(id, "en");
    assert.equal(e.kind, "pile");
    assert.equal(e.pileKind, "reading");
    assert.equal(e.cards[0].id, first, "the order of the book");
    assert.ok(e.book.cover && e.book.authors.length);
    for (const c of e.cards) {
      assert.match(c.where, /\bpp?\. /, `${c.id} says where in the book`);
      const card = getCard(c.id, "en");
      assert.ok(card.sources.some((s) => s.type === "book"), `${c.id} links its book`);
      const art = card.artworks.find((a) => a.is_default);
      assert.ok(art && art.creator && art.rights && art.source_url && art.status === "open", `${c.id} has a credited picture`);
    }
  }
});

test("a card's collection comes from the edition it was written for, and an edition with cards from elsewhere puts only its book's cards on the shelf", () => {
  const of = collectionResolver();
  const origin = (origin_edition, id = "x") => of({ id, origin_edition });
  assert.equal(origin("Base Game Edition"), "original");
  assert.equal(origin("Loose Cards"), "loose");
  for (const o of ["Stuck on the Platform Edition", "Radical vs. Liberal Abundance Edition", "Governable Spaces", "Pluriverse", "Dismantling Green Colonialism"]) assert.equal(origin(o), "books", o);
  for (const o of ["panke.gallery Edition", "Matadero Medialab Edition", "Peerticipatory Worldplay Edition", "From Commons to NFTs Edition"]) assert.equal(origin(o), "editions", o);
  assert.equal(origin("From Commons to NFTs Edition", "challenge-21"), "books");
  assert.equal(origin("From Commons to NFTs Edition", "challenge-18"), "editions", "written by a player");
});

test("Loose Cards is a thread on the tree, not an edition", () => {
  const node = readTree("en").now.nodes.find((n) => n.id === "loose-cards");
  assert.equal(node.state, "thread");
  assert.equal(node.parent, "game-changers");
});
