import { error } from "@sveltejs/kit";
import { listSessions } from "#lib/server/queries.js";
import { readBundle } from "#lib/server/bundles.js";

export const entries = () => listSessions().map((s) => ({ slug: s.slug }));

export function load({ params }) {
  const bundle = readBundle(params.slug);
  if (!bundle) error(404, "No such session");
  return { bundle };
}
