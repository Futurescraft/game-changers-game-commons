import { readMechanics, readWildcardEffects } from "#lib/server/wildcards.js";
import { wildcardTitles } from "#lib/server/queries.js";
import { fillRule, paramsFor } from "#lib/mechanics.js";

export function load({ locals }) {
  const data = readMechanics();
  const titles = wildcardTitles(locals.lang);
  const entries = Object.entries(readWildcardEffects()).filter(([id]) => id in titles);
  // The cards that have a mechanic as their default effect, and the ones where it is one of the other effects that could fit.
  const cardsUsing = (id, pick) => entries.filter(([, e]) => pick(e).some((x) => x.mechanic === id)).map(([cardId]) => ({ id: cardId, title: titles[cardId] }));
  const range = (spec) => (spec.type === "number" ? `${spec.min} to ${spec.max}` : null);
  const mechanics = data.mechanics.map((m) => ({
    id: m.id,
    name: m.name,
    group: m.group,
    summary: m.summary,
    why: m.why,
    old_names: m.old_names,
    status: m.status,
    // One example with the defaults, then one per version.
    example: fillRule(data, m, {}),
    versions: m.variants ? Object.entries(m.variants).map(([id, v]) => ({ id, label: v.label, rule: fillRule(data, m, { variant: id }) })) : [],
    numbers: Object.entries(m.params).filter(([, s]) => s.type === "number").map(([name, s]) => ({ name, range: range(s), default: paramsFor(m, {})[name] })),
    defaultFor: cardsUsing(m.id, (e) => [e.default]),
    optionFor: cardsUsing(m.id, (e) => e.candidates)
  }));
  return { groups: data.groups, mechanics, oldList: data.old_list };
}
