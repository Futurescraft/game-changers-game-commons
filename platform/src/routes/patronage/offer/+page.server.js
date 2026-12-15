import { listCards } from "#lib/server/queries.js";
import { readGovernance } from "#lib/server/governance.js";

export function load({ locals }) {
  return { cards: listCards({ lang: locals.lang }).map((c) => ({ id: c.id, title: c.title, type: c.type })), platformRate: readGovernance(locals.lang).economy.platform_rate };
}
