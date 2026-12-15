import { error } from "@sveltejs/kit";
import { getCard, relatedCards, sameSessionCards, allCardIds } from "#lib/server/queries.js";
import { readGovernance } from "#lib/server/governance.js";
import { readMechanics, readWildcardEffects } from "#lib/server/wildcards.js";
import { fillRule } from "#lib/mechanics.js";
import { editionsUsing } from "#lib/server/editions.js";

// The default effect of a regular wildcard and the others that could fit, each with its mechanic's name and rule.
function effectsFor(card) {
  const entry = readWildcardEffects()[card.id];
  if (!entry) return null;
  const data = readMechanics();
  const byId = new Map(data.mechanics.map((m) => [m.id, m]));
  const describe = (x) => {
    const m = byId.get(x.mechanic);
    return { mechanic: m.name, group: data.groups[m.group], status: m.status, text: x.text, rule: fillRule(data, m, x.params), why: x.why ?? m.why, whyCard: Boolean(x.why) };
  };
  return { default: describe(entry.default), candidates: entry.candidates.map(describe) };
}

export const entries = () => allCardIds().map((id) => ({ id }));

export function load({ params, locals }) {
  const card = getCard(params.id, locals.lang);
  if (!card) error(404, "No such card");
  const inProgress = readGovernance()
    .patronage.filter((p) => p.for_card === card.id)
    .map((p) => ({ id: p.id, artist: p.artist.handle }));
  const related = relatedCards(card.id, 5, locals.lang);
  const together = sameSessionCards(card.id, related.map((r) => r.id), 5, locals.lang);
  return { card, related, together, inProgress, editions: editionsUsing(card.id, card.origin_edition), effects: card.type === "wildcard" ? effectsFor(card) : null };
}
