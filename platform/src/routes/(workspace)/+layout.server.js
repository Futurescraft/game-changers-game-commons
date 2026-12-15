import { builderData } from "#lib/server/queries.js";
import { readProgram } from "#lib/server/program.js";
import { readPlayableSets } from "#lib/server/editions.js";

// Shared by the builders and My gallery; other pages do not load this.
// The cards of the proposed sets are part of the catalogue, marked `proposed`, so that decks and Play can use them.
export function load() {
  const edition = readProgram().editions.find((e) => e.status === "planning" && e.layers?.cards?.startsWith("open-call"));
  const playable = readPlayableSets();
  const catalogue = builderData();
  // A proposed card that has since joined the archive is already in the catalogue.
  const known = new Set(catalogue.cards.map((c) => c.id));
  catalogue.cards = [...catalogue.cards, ...playable.flatMap((p) => p.cards).filter((c) => !known.has(c.id))];
  return {
    catalogue,
    playable: playable.map(({ cards, ...rest }) => rest),
    openCall: edition ? { id: edition.id, title: edition.title } : null
  };
}
