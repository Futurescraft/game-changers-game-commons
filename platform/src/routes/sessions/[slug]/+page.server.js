import { error } from "@sveltejs/kit";
import { getSession, listSessions } from "#lib/server/queries.js";
import { editionOfSession } from "#lib/server/editions.js";

export const entries = () => listSessions().map((s) => ({ slug: s.slug }));

export function load({ params }) {
  const session = getSession(params.slug);
  if (!session) error(404, "No such session");
  return { session, edition: editionOfSession(params.slug) };
}
