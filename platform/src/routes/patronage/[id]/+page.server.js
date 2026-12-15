import { readGovernance } from "#lib/server/governance.js";
import { readProgram } from "#lib/server/program.js";
import { readShop } from "#lib/server/shop.js";

export const entries = () => readGovernance("en").patronage.map((p) => ({ id: p.id }));

export function load({ params, locals }) {
  const { patronage, economy } = readGovernance(locals.lang);
  const item = patronage.find((p) => p.id === params.id) ?? null;
  const program = readProgram(locals.lang);
  const found = item?.edition_id ? (program.events ?? []).find((e) => e.id === item.edition_id) ?? null : null;
  const event = found ? { ...found, upcoming: program.upcoming.some((e) => e.id === found.id) } : null;
  return { item, id: params.id, economy, event, patron: readShop(locals.lang).patron };
}
