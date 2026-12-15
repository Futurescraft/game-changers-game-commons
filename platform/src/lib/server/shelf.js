import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { getEdition } from "./editions.js";
import { listCards } from "./queries.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));

// The collections a card can belong to, for the filter on the cards page.
export const COLLECTIONS = ["original", "books", "loose", "editions"];

// What the tiles at the top of the cards page show: how many cards each collection holds, the newest loose card and the book covers.
export function collectionTiles(lang) {
  const of = collectionResolver();
  const cards = listCards({ lang }).map((c) => ({ ...c, collection: of(c) }));
  const count = (id) => cards.filter((c) => c.collection === id).length;
  const loose = cards.filter((c) => c.collection === "loose").sort((a, b) => (b.added ?? "").localeCompare(a.added ?? "") || b.id.localeCompare(a.id));
  const shelf = readShelf(lang);
  return {
    original: count("original"),
    editions: count("editions"),
    loose: { n: loose.length, latest: loose[0] ? { id: loose[0].id, title: loose[0].title, image: loose[0].image } : null },
    shelf: { n: count("books"), covers: [...shelf.readings, ...shelf.editions].filter((b) => b.book?.cover).map((b) => ({ title: b.book.title, cover: b.book.cover })) }
  };
}

// Which collection a card is in. It follows the edition the card was written for, except that an edition with cards
// from elsewhere (book_cards in threads.json) puts only the cards that really come from its book on the shelf.
export function collectionResolver() {
  const tree = read("program/tree.json");
  const { threads, book_cards: partial } = read("program/threads.json");
  const branches = read("program/branches.json").branches;
  const readings = new Set(threads.filter((t) => t.kind === "reading").map((t) => t.id));
  const byOrigin = { [tree.trunk.base_origin]: "original" };
  for (const n of tree.nodes) {
    const origins = [...(n.origin_editions ?? [])];
    if (n.branch) {
      const title = branches.find((b) => b.id === n.branch).title;
      origins.push(/\bEdition$/.test(title) ? title : `${title} Edition`);
    }
    const id = n.pile ? (readings.has(n.id) ? "books" : "loose") : n.kind === "book" && !partial[n.id] ? "books" : "editions";
    for (const origin of origins) byOrigin[origin] = id;
  }
  const byCard = Object.fromEntries(Object.values(partial).flat().map((id) => [id, "books"]));
  return (card) => byCard[card.id] ?? byOrigin[card.origin_edition] ?? null;
}

// The books on the shelf: readings still being made, and the editions that went all the way from a book to a board.
export function readShelf(lang) {
  const tree = read("program/tree.json");
  const { books, threads, book_cards: partial } = read("program/threads.json");
  const entry = (node, stage, book) => {
    const e = getEdition(node.id, lang);
    return {
      id: node.id, stage, title: e.title, year: node.year ?? null, book: book ?? e.book ?? books[node.id] ?? null, text: e.text,
      counts: partial[node.id] ? { ...e.counts, fromBook: partial[node.id].length } : e.counts, when: e.when ?? null, where: e.where ?? e.place ?? null, href: `/editions/${node.id}`
    };
  };
  const readings = threads.filter((t) => t.kind === "reading").map((t) => entry(tree.nodes.find((n) => n.id === t.id), "reading", t.book));
  const editions = tree.nodes.filter((n) => n.kind === "book" && !n.pile && (n.session || n.branch)).map((n) => entry(n, "edition")).sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  return { readings, editions };
}
