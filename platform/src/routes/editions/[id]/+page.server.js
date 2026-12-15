import { error } from "@sveltejs/kit";
import { getEdition, editionIds } from "#lib/server/editions.js";

export const entries = () => editionIds().map((id) => ({ id }));

export function load({ params, locals }) {
  const edition = getEdition(params.id, locals.lang);
  if (!edition) error(404, "No such edition");
  return { edition };
}
