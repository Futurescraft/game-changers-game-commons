import { error } from "@sveltejs/kit";
import { getArena, allArenaIds } from "#lib/server/queries.js";

export const entries = () => allArenaIds().map((id) => ({ id }));

export function load({ params }) {
  const arena = getArena(params.id);
  if (!arena) error(404, "No such playing field");
  return { arena };
}
