import { readGovernance } from "#lib/server/governance.js";
import { listPlayers } from "#lib/server/queries.js";
import { readProfiles } from "#lib/server/profiles.js";
import { readMaintenance, readProgram, readInvited } from "#lib/server/program.js";
import { readShop } from "#lib/server/shop.js";

export function load({ locals }) {
  const gov = readGovernance(locals.lang);
  const program = readProgram(locals.lang);
  const session = program.editions.find((e) => e.status === "planning") ?? program.editions[0];
  const invited = readInvited();
  const profiles = readProfiles();
  const players = listPlayers().map((p) => ({ ...p, image: profiles.get(p.name)?.image ?? null }));
  const candidates = gov.candidates;
  return {
    maintenance: readMaintenance(locals.lang),
    treasury: gov.treasury,
    budgets: gov.budgets,
    cycle: gov.cycle,
    steps: session.steps,
    fees: { ...session.session_fee_eur, ...session.commission.fee_eur },
    themes: gov.themes,
    playedThemes: gov.played_themes,
    candidates,
    candidatesNote: gov.candidates_note,
    poolSize: invited.length,
    proposals: gov.proposals,
    fundedLastMonth: gov.fundedLastMonth,
    players,
    economy: gov.economy,
    patron: readShop(locals.lang).patron,
    moderationEmail: gov.moderation?.email ?? null
  };
}
