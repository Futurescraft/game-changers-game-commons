import { error } from "@sveltejs/kit";
import { getEdition, editionIds, printWildcards, scenarioOutcomes } from "#lib/server/editions.js";

export const entries = () => editionIds().map((id) => ({ id }));

export function load({ params, locals }) {
  const edition = getEdition(params.id, locals.lang);
  if (!edition) error(404, "No such edition");
  const wildcards = edition.kind === "branch" ? printWildcards(edition.wedges.length, locals.lang) : [];
  const scenarios = [...edition.cards, ...wildcards].filter((c) => c.wildcard_kind === "scenario").map((c) => c.id);
  return { edition, wildcards, outcomes: scenarioOutcomes(scenarios, locals.lang) };
}
