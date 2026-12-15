import { scenarioChances } from "./scenario.js";

// A scenario wildcard is a general card with two outcome cards, one for each team. In the gallery it is a set of its own.
// Every other card, regular wildcards included, is an ordinary tile.
export const SIDES = ["a", "b"];

export const isScenario = (card) => card.type === "wildcard" && (card.wildcard_kind === "scenario" || Boolean(card.scenario));

export function groupCards(cards) {
  return { tiles: cards.filter((c) => !isScenario(c)), scenarios: cards.filter(isScenario) };
}

// "Olympiad: Capitalism scenario" names the team "Capitalism". A label that does not follow this shape has no team name.
export function teamOf(label) {
  const m = /:\s*(.+?)\s+scenario\s*$/i.exec(label ?? "");
  return m ? m[1] : null;
}

// How far the first team leads, from the clearest lead to the clearest deficit. These are the rows of the odds table.
export const LEADS = [2, 1, 0, -1, -2];

// For one outcome (side "a" or "b"): its chance in sixths at each lead and the die rolls that give it.
// The first team's outcome takes the low rolls, the second team's the rest. Six sixths needs no die, none means it cannot happen.
export function chancesFor(side) {
  return LEADS.map((lead) => {
    const c = scenarioChances(lead, 0);
    const n = c[side];
    const from = side === "a" ? 1 : c.a + 1;
    return { lead, n, from: n > 0 && n < 6 ? from : null, to: n > 0 && n < 6 ? from + n - 1 : null };
  });
}
