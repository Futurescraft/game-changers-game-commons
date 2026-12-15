import { listPlayers } from "#lib/server/queries.js";
import { readProfiles } from "#lib/server/profiles.js";
import { readGovernance } from "#lib/server/governance.js";
import { readProgram, readPeople } from "#lib/server/program.js";

export function load({ locals }) {
  const profiles = readProfiles();
  const program = readProgram(locals.lang);
  return {
    moderationEmail: readGovernance().moderation?.email ?? null,
    curators: program.curators,
    people: readPeople(),
    players: listPlayers().map((p) => ({ ...p, bio: profiles.get(p.name)?.bio ?? null, image: profiles.get(p.name)?.image ?? null }))
  };
}
