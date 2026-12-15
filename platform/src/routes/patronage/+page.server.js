import { readGovernance } from "#lib/server/governance.js";
import { readProgram } from "#lib/server/program.js";

export function load({ locals }) {
  const { patronage, economy } = readGovernance(locals.lang);
  const program = readProgram(locals.lang);
  const upcoming = new Set(program.upcoming.map((e) => e.id));
  const events = Object.fromEntries((program.events ?? []).map((e) => [e.id, { ...e, upcoming: upcoming.has(e.id) }]));
  return { patronage, economy, events };
}
