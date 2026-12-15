import { readProgram, readInvited } from "#lib/server/program.js";
import { readGovernance } from "#lib/server/governance.js";
import { listPlayers } from "#lib/server/queries.js";

export function load({ locals }) {
  const program = readProgram(locals.lang);
  const { themes, budgets, moderation, patronage } = readGovernance(locals.lang);
  const eventCards = Object.fromEntries(program.upcoming.map((e) => [e.id, patronage.filter((p) => p.edition_id === e.id).map((p) => ({ id: p.id, title: p.title, type: p.type, image: p.image, focus: p.focus, local: false }))]));
  const played = new Map(listPlayers().map((p) => [p.name, p]));
  const invited = readInvited().map((p) => ({ ...p, played: played.has(p.name) ? { slug: played.get(p.name).slug, sessions: played.get(p.name).sessions } : null }));
  return { program, themes, budgets, invited, eventCards, moderationEmail: moderation?.email ?? null };
}
