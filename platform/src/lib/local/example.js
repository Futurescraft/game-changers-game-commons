import { workspace } from "./workspace.svelte.js";
import { deckMinimum } from "../rules.js";

const PREFERRED = ["sharing", "care", "circular", "participatory", "solidarity", "regenerative"];

// Each board takes the first wedges of this list, so the smaller boards are cuts of the 6-wedge one.
const SHOWCASE = [
  { buzzword: "solidarity", arenas: ["ubs", "community-currency"] },
  { buzzword: "crypto", arenas: ["de-fi", "something-dao"] },
  { buzzword: "post-growth", arenas: ["beyond-gdp", "doughnut"] },
  { buzzword: "open-source", arenas: ["copyleft", "wikihouse"] },
  { buzzword: "care", arenas: ["unpaid-care-work", "wellbeing-budget"] },
  { buzzword: "cooperative", arenas: ["platform-coop", "housing-coop"] }
];
const SIZES = [2, 3, 4, 6];
const TYPES = ["challenge", "intervention", "wildcard"];

function showcaseWedges(catalogue, size) {
  const buzzIds = new Set(catalogue.buzzwords.map((b) => b.id));
  const arenaIds = new Set(catalogue.arenas.map((a) => a.id));
  const wedges = SHOWCASE.filter((w) => buzzIds.has(w.buzzword) && w.arenas.every((a) => arenaIds.has(a))).slice(0, size);
  const used = new Set(wedges.flatMap((w) => w.arenas));
  const spare = [...PREFERRED, ...catalogue.buzzwords.map((b) => b.id)]
    .filter((id, i, all) => all.indexOf(id) === i && !SHOWCASE.some((w) => w.buzzword === id) && (catalogue.suggestions[id]?.length ?? 0) >= 2);
  while (wedges.length < size && spare.length) {
    const buzzword = spare.shift();
    const arenas = catalogue.suggestions[buzzword].filter((a) => !used.has(a)).slice(0, 2);
    arenas.forEach((a) => used.add(a));
    wedges.push({ buzzword, arenas });
  }
  return wedges;
}

// The proposed set of a branch (see readPlayableSets) as a board, three decks and an edition of the workspace, ready for Play.
// The proposed set has no wildcards yet, so the wildcard deck comes from the archive: half regular, half scenario.
// Fixed ids make it idempotent, like the example edition.
export async function createBranchEdition(catalogue, proposal) {
  const size = proposal.wedges.length;
  const board = await workspace.boards.save({ id: `board-${proposal.id}`, name: `${proposal.name}, board`, size, wedges: proposal.wedges.map((w) => ({ buzzword: w.buzzword, arenas: [...w.arenas] })) });

  const need = deckMinimum(catalogue.minimums, "wildcard", size);
  const pool = catalogue.cards.filter((c) => c.type === "wildcard" && !c.proposed);
  const scenario = pool.filter((c) => c.wildcard_kind === "scenario").slice(0, Math.floor(need / 2));
  const regular = pool.filter((c) => c.wildcard_kind !== "scenario").slice(0, need - scenario.length);
  const cardIds = { challenge: proposal.challenge, intervention: proposal.intervention, wildcard: [...regular, ...scenario].map((c) => c.id) };

  const decks = {};
  for (const type of TYPES) {
    decks[type] = await workspace.decks.save({ id: `deck-${proposal.id}-${type}`, name: `${proposal.name}, ${type} deck`, type, board_size: size, card_ids: cardIds[type] });
  }
  return workspace.editions.save({
    id: `edition-${proposal.id}`,
    name: proposal.name,
    description: proposal.description,
    team_a: proposal.team_a,
    team_b: proposal.team_b,
    board: board.id,
    challenge: decks.challenge.id,
    intervention: decks.intervention.id,
    wildcard: decks.wildcard.id
  });
}

// A ready-to-play sample (boards of 2, 3, 4 and 6 wedges, three full decks, two teams) so a new visitor can try Play at once.
// The decks are big enough for the largest board the archive can fill, and Play's Board size menu offers every board they fit.
// Fixed ids make it idempotent: running it again refreshes the same items instead of adding copies.
export async function createExampleEdition(catalogue) {
  const pools = Object.fromEntries(TYPES.map((t) => [t, catalogue.cards.filter((c) => c.type === t && !c.proposed)]));
  const sizes = SIZES.filter((n) => TYPES.every((t) => pools[t].length >= deckMinimum(catalogue.minimums, t, n)));
  if (!sizes.includes(3)) sizes.push(3);

  const boards = {};
  for (const size of sizes) {
    boards[size] = await workspace.boards.save({
      id: size === 3 ? "board-example" : `board-example-${size}`,
      name: size === 3 ? "Example board" : `Example board, ${size * 2} fields`,
      size,
      wedges: showcaseWedges(catalogue, size)
    });
  }

  const biggest = Math.max(...sizes);
  const decks = {};
  for (const type of TYPES) {
    const need = deckMinimum(catalogue.minimums, type, biggest);
    const pool = pools[type];
    // Wildcards are half regular and half scenario, as the standard rules suggest, when scenario cards exist.
    const scenario = type === "wildcard" ? pool.filter((c) => c.wildcard_kind === "scenario").slice(0, Math.floor(need / 2)) : [];
    const rest = pool.filter((c) => c.wildcard_kind !== "scenario").slice(0, need - scenario.length);
    const ids = [...rest, ...scenario].map((c) => c.id);
    decks[type] = await workspace.decks.save({
      id: `deck-example-${type}`,
      name: `Example ${type} deck`,
      type,
      board_size: biggest,
      card_ids: ids
    });
  }

  return workspace.editions.save({
    id: "edition-example",
    name: "Example edition",
    description: "A ready-made setup to try the simulator.",
    team_a: "Capitalism",
    team_b: "Commonism",
    board: boards[3].id,
    challenge: decks.challenge.id,
    intervention: decks.intervention.id,
    wildcard: decks.wildcard.id
  });
}