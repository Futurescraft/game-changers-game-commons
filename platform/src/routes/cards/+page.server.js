import { building } from "$app/environment";
import { listCards, tagsFor, tagsOfCards } from "#lib/server/queries.js";
import { readCardMap } from "#lib/server/constellation.js";
import { collectionResolver, collectionTiles, COLLECTIONS } from "#lib/server/shelf.js";

const TYPES = ["challenge", "intervention", "wildcard"];

export function load({ url, locals }) {
  // The map is always of every card, whatever the filter says.
  const constellation = readCardMap(locals.lang);
  const collectionOf = collectionResolver();
  const tiles = collectionTiles(locals.lang);
  const withCollection = (c) => ({ ...c, collection: collectionOf(c) });
  // A prerendered (static) site has no query string to read: it sends every card with its tags and the page filters in the browser.
  if (building) {
    const tagsById = tagsOfCards();
    return {
      everything: true,
      type: null,
      tag: null,
      collection: null,
      cards: listCards({ lang: locals.lang }).map((c) => ({ ...withCollection(c), tags: tagsById.get(c.id) ?? [] })),
      tags: tagsFor(null),
      tagsByType: Object.fromEntries(TYPES.map((t) => [t, tagsFor(t)])),
      tiles,
      constellation
    };
  }
  const type = TYPES.includes(url.searchParams.get("type")) ? url.searchParams.get("type") : null;
  const tag = url.searchParams.get("tag") || null;
  const collection = COLLECTIONS.includes(url.searchParams.get("collection")) ? url.searchParams.get("collection") : null;
  const cards = listCards({ type, tag, lang: locals.lang }).map(withCollection).filter((c) => !collection || c.collection === collection);
  return { everything: false, type, tag, collection, cards, tags: tagsFor(type), tiles, constellation };
}
