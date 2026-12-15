// Wildcard mechanics: rule templates filled with parameters (data/rules/wildcard-mechanics.json).

export const signed = (n) => (n >= 0 ? `+${n}` : `${n}`);

export function targetLabel(mechanics, key) {
  return mechanics.targets?.[key] ?? key;
}

// The parameters a mechanic runs with: its defaults, then what was chosen.
// Where a rule takes "a tag or a field", choosing one means the other stays empty.
export function paramsFor(mech, chosen = {}) {
  const specs = Object.entries(mech.params ?? {});
  const optional = specs.filter(([, s]) => s.optional).map(([n]) => n);
  const picked = optional.some((n) => chosen[n] !== undefined && chosen[n] !== null && chosen[n] !== "");
  const out = {};
  for (const [name, spec] of specs) {
    const value = chosen[name];
    const set = value !== undefined && value !== null && value !== "";
    out[name] = set ? value : spec.optional && picked ? null : (spec.default ?? null);
  }
  return out;
}

// The rule as a sentence, for a card or a menu. `data` is the parsed mechanics file.
export function fillRule(data, mech, chosen = {}) {
  const p = paramsFor(mech, chosen);
  const template = (mech.variants?.[p.variant]?.rule ?? mech.rule) || "";
  const target = targetLabel(data, p.target ?? "drawing");
  const what = p.tag ? `cards tagged ${p.tag}` : `cards on ${p.field ?? "one chosen field"}`;
  const token = p.token === "co-optation" ? "Co-optation" : p.token === "trojan-horse" ? "Trojan Horse" : p.token;
  const values = { ...p, target, Target: target.charAt(0).toUpperCase() + target.slice(1), what, token, amount: signed(Number(p.amount ?? 0)), abs: Math.abs(Number(p.amount ?? 0)), field: p.field ?? "one chosen field" };
  return template.replace(/\{(\w+)\}/g, (all, key) => (key in values && values[key] !== null && values[key] !== undefined ? String(values[key]) : all));
}
