import { error } from "@sveltejs/kit";
import { getPlayer, listPlayers } from "#lib/server/queries.js";
import { readProfiles } from "#lib/server/profiles.js";

export const entries = () => listPlayers().map((p) => ({ slug: p.slug }));

export function load({ params }) {
  const player = getPlayer(params.slug);
  if (!player) error(404, "No such player");
  return { player, profile: readProfiles().get(player.name) ?? null };
}
