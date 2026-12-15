import { readMechanics } from "#lib/server/wildcards.js";

// The menu of wildcard mechanics for the effect of a wildcard.
export function load() {
  const { targets, groups, mechanics } = readMechanics();
  return { mechanics: { targets, groups, mechanics: mechanics.map(({ id, name, group, summary, why, rule, variants, params }) => ({ id, name, group, summary, why, rule, variants, params })) } };
}
