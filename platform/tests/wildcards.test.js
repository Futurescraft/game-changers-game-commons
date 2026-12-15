import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { fillRule, paramsFor } from "../src/lib/mechanics.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));
const data = read("rules/wildcard-mechanics.json");
const effects = read("cards/wildcard-effects.json");
const cards = read("cards/cards.json");
const kinds = read("cards/wildcard-kinds.json");
const byId = new Map(data.mechanics.map((m) => [m.id, m]));
const tags = new Set(cards.flatMap((c) => c.tags ?? []));

test("there are about twenty mechanics, each with a rule, a group, a reason and a place in the data", () => {
  assert.ok(data.mechanics.length >= 20 && data.mechanics.length <= 26, `${data.mechanics.length} mechanics`);
  assert.equal(byId.size, data.mechanics.length, "ids are unique");
  for (const m of data.mechanics) {
    assert.ok(data.groups[m.group], `${m.id} group`);
    assert.ok(m.name && m.summary && m.why, `${m.id} words`);
    assert.ok(m.rule || m.variants, `${m.id} has a rule`);
    for (const t of m.params?.target?.options ?? []) assert.ok(data.targets[t], `${m.id} target ${t}`);
  }
});

test("every rule fills in completely, with its defaults and in every variant", () => {
  for (const m of data.mechanics) {
    const variants = m.variants ? Object.keys(m.variants) : [undefined];
    for (const v of variants) {
      const text = fillRule(data, m, v ? { variant: v } : {});
      assert.ok(text.length > 20, `${m.id} ${v ?? ""}`);
      assert.ok(!/[{}]/.test(text), `${m.id} ${v ?? ""} leaves a placeholder: ${text}`);
    }
  }
  assert.match(fillRule(data, byId.get("power-down"), { tag: "ecology", amount: 1 }), /-1 to the average score of cards tagged ecology/);
  assert.ok(fillRule(data, byId.get("momentum"), { target: "second", amount: -1 }).includes(`${data.targets.second} changes by -1`));
  const outlawed = fillRule(data, byId.get("outlaw"), { target: "second", field: "one chosen field" });
  assert.ok(outlawed.includes("one chosen field") && !outlawed.includes("futures"), outlawed);
});

test("the old spreadsheet is accounted for: every old effect becomes a mechanic or is dropped with a reason", () => {
  assert.ok(data.old_list.length >= 23);
  for (const o of data.old_list) {
    assert.ok(o.old && o.note, o.old);
    if (o.becomes) assert.ok(byId.has(o.becomes), `${o.old} becomes ${o.becomes}`);
  }
  const used = new Set(data.old_list.map((o) => o.becomes).filter(Boolean));
  for (const m of data.mechanics) if (m.old_names.length) assert.ok(used.has(m.id), `${m.id} is reached from the old list`);
});

const scenarios = read("cards/scenarios.json");

// A default and its candidates: known mechanics, parameters that exist, targets and tags that are real.
function checkEffects(id, e, minCandidates) {
  assert.ok(e.candidates.length >= minCandidates, `${id} candidates`);
  for (const x of [e.default, ...e.candidates]) {
    const m = byId.get(x.mechanic);
    assert.ok(m, `${id}: unknown mechanic ${x.mechanic}`);
    assert.ok(x.text.length > 20, `${id}: ${x.mechanic} text`);
    for (const [name, value] of Object.entries(x.params)) {
      assert.ok(name in m.params, `${id}/${x.mechanic}: unknown parameter ${name}`);
      const options = m.params[name].options;
      if (options) assert.ok(options.includes(value), `${id}/${x.mechanic}: ${name}=${value}`);
      if (m.params[name].type === "tag") assert.ok(tags.has(value), `${id}/${x.mechanic}: no card has the tag ${value}`);
    }
    assert.ok(Object.keys(paramsFor(m, x.params)).length > 0);
  }
  for (const x of e.candidates) assert.ok(x.why, `${id}/${x.mechanic} says why it fits`);
  assert.ok(new Set(e.candidates.map((x) => JSON.stringify([x.mechanic, x.params]))).size === e.candidates.length, `${id}: candidates differ`);
}

test("each regular wildcard has a default effect that is its in-game effect, and a few candidates that make sense", () => {
  const regular = cards.filter((c) => c.type === "wildcard" && kinds[c.id] === "regular");
  assert.equal(regular.length, cards.filter((c) => c.type === "wildcard").length, "every wildcard in the cards file is classified");
  for (const c of regular) {
    const e = effects[c.id];
    assert.ok(e, `${c.id} has effects`);
    assert.equal(e.default.text, c.in_game_effect, `${c.id}: the default text is the card's in-game effect`);
    checkEffects(c.id, e, 3);
  }
});

test("each scenario outcome has an effect of its own, a default that is its in-game effect and a few candidates; the general card has none", () => {
  assert.equal(scenarios.length, 5);
  for (const s of scenarios) {
    assert.equal(effects[s.id], undefined, `${s.id} is the general card and has no mechanic`);
    for (const side of ["a", "b"]) {
      const id = `${s.id}-${side}`;
      const e = effects[id];
      assert.ok(e, `${id} has effects`);
      assert.equal(e.default.text, s.outcomes[side].in_game_effect, `${id}: the default text is the outcome's in-game effect`);
      checkEffects(id, e, 2);
      // An outcome is read for a particular team, so what it names is that team or both, never "the team that drew it".
      for (const x of [e.default, ...e.candidates]) assert.ok(!["drawing", "other"].includes(x.params.target), `${id}/${x.mechanic} names ${x.params.target}`);
    }
  }
});
