// Game rules that the builders enforce. Pure functions, no browser or server dependencies.

export const BOARD_SIZES = [2, 3, 4, 6];
export const CARD_TYPES = ["challenge", "intervention", "wildcard"];

export function fieldCount(wedges) {
  return wedges * 2;
}

// minimums comes from data/rules/deck-minimums.json
export function deckMinimum(minimums, type, wedges) {
  const row = minimums?.by_wedges?.[String(wedges)];
  return row ? row[type] ?? 0 : 0;
}

export function boardProblems(board) {
  const problems = [];
  if (!board) return ["No board selected."];
  board.wedges.forEach((w, i) => {
    if (!w.buzzword) problems.push(`Wedge ${i + 1} has no buzzword.`);
    if (!w.arenas[0] || !w.arenas[1]) problems.push(`Wedge ${i + 1} needs two playing fields.`);
    if (w.arenas[0] && w.arenas[0] === w.arenas[1]) problems.push(`Wedge ${i + 1} uses the same field twice.`);
  });
  const arenas = board.wedges.flatMap((w) => w.arenas).filter(Boolean);
  const dupes = arenas.filter((a, i) => arenas.indexOf(a) !== i);
  if (dupes.length) problems.push(`A field appears more than once on the board (${[...new Set(dupes)].join(", ")}).`);
  return problems;
}

// Returns [{ ok, label, detail }] for the edition builder's validation panel.
export function editionChecks({ edition, board, decks, minimums }) {
  const checks = [];
  const add = (ok, label, detail = "") => checks.push({ ok, label, detail });

  add(Boolean(edition.name?.trim()), "Has a name");
  add(Boolean(edition.team_a?.trim() && edition.team_b?.trim()), "Both teams are named");

  if (!board) {
    add(false, "Board chosen");
  } else {
    const problems = boardProblems(board);
    add(problems.length === 0, "Board is complete", problems.join(" "));
  }

  for (const type of CARD_TYPES) {
    const deck = decks[type];
    if (!deck) {
      add(false, `${type[0].toUpperCase()}${type.slice(1)} deck chosen`);
      continue;
    }
    const need = board ? deckMinimum(minimums, type, board.size) : 0;
    const have = deck.card_ids.length;
    add(have >= need, `${type[0].toUpperCase()}${type.slice(1)} deck has enough cards`, `${have} of ${need} needed${board ? ` for ${board.size} wedges` : ""}`);
  }
  return checks;
}

export function isEditionValid(args) {
  return editionChecks(args).every((c) => c.ok);
}
