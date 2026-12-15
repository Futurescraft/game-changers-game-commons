import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sizesOf, check, quote, blankSet, startFromPreset, fillFromSuggested, suggestedIds, clean, encodeSet, decodeSet, setFromHash, plainList, EXPANSION } from "../src/lib/mix.js";
import { readMix } from "../src/lib/server/shop.js";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
const read = (rel) => JSON.parse(fs.readFileSync(path.join(dataDir, rel), "utf8"));
const shop = read("shop/shop.json");
const minimums = read("rules/deck-minimums.json");
const sizes = sizesOf(shop, minimums);
const mix = readMix("en");
const byId = new Map(mix.cards.map((c) => [c.id, c]));
const ctx = { sizes, byId };
const catalogue = { ...mix, sizes };
const ofType = (type) => mix.cards.filter((c) => c.type === type).map((c) => c.id);

// A complete set of a size, built from the first buzzwords that offer two fields not yet used.
function completeSet(sizeId) {
  const size = sizes.find((s) => s.id === sizeId);
  const used = new Set();
  const wedges = [];
  for (const b of mix.buzzwords) {
    const fields = b.fields.filter((f) => !used.has(f)).slice(0, 2);
    if (fields.length < 2) continue;
    fields.forEach((f) => used.add(f));
    wedges.push({ buzzword: b.id, fields });
    if (wedges.length === size.wedges) break;
  }
  return { size: sizeId, wedges, cards: [...ofType("challenge").slice(0, size.challenge), ...ofType("intervention").slice(0, size.intervention)], random: true };
}

test("the four sizes read their cards from deck-minimums.json and match the manual's buzzwords, fields and cards", () => {
  assert.deepEqual(sizes.map((s) => [s.wedges, s.fields, s.challenge, s.intervention, s.wildcard, s.cards]), [[2, 4, 8, 8, 4, 20], [3, 6, 12, 12, 8, 32], [4, 8, 16, 16, 8, 40], [6, 12, 24, 24, 8, 56]]);
  const changed = structuredClone(minimums);
  changed.by_wedges["3"].challenge = 15;
  assert.equal(sizesOf(shop, changed).find((s) => s.id === "workshop").challenge, 15);
  assert.equal(sizesOf(shop, changed).find((s) => s.id === "workshop").cards, 35);
});

test("the builder offers only published buzzwords with two or more published fields, and each field belongs to its buzzword", () => {
  const fieldIds = new Set(mix.fields.map((f) => f.id));
  assert.ok(mix.buzzwords.length >= 6);
  const links = read("vocabulary/battlegrounds.json");
  const published = new Set(read("vocabulary/arenas.json").filter((a) => a.status === "published").map((a) => a.id));
  for (const b of mix.buzzwords) {
    assert.ok(b.fields.length >= 2, b.id);
    for (const f of b.fields) assert.ok(fieldIds.has(f) && published.has(f) && links[b.id].includes(f), `${b.id} ${f}`);
  }
});

test("a set is playable only with the buzzwords, fields and cards of its size, and the check says what is missing", () => {
  const set = completeSet("workshop");
  assert.equal(check(set, ctx).ok, true);
  assert.deepEqual(check(blankSet("workshop"), ctx).problems.map((p) => p.code), ["buzzwords", "cards", "cards"]);
  const noField = structuredClone(set);
  noField.wedges[0].fields.pop();
  assert.deepEqual(check(noField, ctx).problems, [{ code: "fields", buzzword: set.wedges[0].buzzword, n: 1 }]);
  const short = { ...set, cards: set.cards.slice(0, -1) };
  assert.deepEqual(check(short, ctx).problems, [{ code: "cards", type: "intervention", n: 1 }]);
  const four = { ...set, wedges: [...set.wedges, completeSet("event").wedges[3]] };
  assert.deepEqual(check(four, ctx).problems, [{ code: "buzzwords", n: -1 }]);
  const none = check({ ...set, random: false }, ctx);
  assert.deepEqual(none.problems, [{ code: "cards", type: "wildcard", n: 8 }]);
  assert.deepEqual(check({ ...set, random: false, cards: [...set.cards, ...ofType("wildcard").slice(0, 8)] }, ctx).problems, []);
});

test("every size can be completed from the catalogue, and its counter reads like '12 of 12'", () => {
  for (const size of sizes) {
    const c = check(completeSet(size.id), ctx);
    assert.equal(c.ok, true, size.id);
    assert.deepEqual(c.rows.map((r) => [r.key, r.have, r.need]), [["buzzwords", size.wedges, size.wedges], ["fields", size.fields, size.fields], ["challenge", size.challenge, size.challenge], ["intervention", size.intervention, size.intervention], ["wildcard", size.wildcard, size.wildcard]]);
  }
});

test("an expansion has no minimums, but it needs at least one item", () => {
  assert.equal(check({ ...blankSet(EXPANSION), random: false }, ctx).ok, false);
  assert.equal(check({ size: EXPANSION, wedges: [], cards: ofType("challenge").slice(0, 3), random: false }, ctx).ok, true);
  assert.equal(check({ size: EXPANSION, wedges: [{ buzzword: mix.buzzwords[0].id, fields: [] }], cards: [], random: false }, ctx).ok, true);
});

test("the price of any set is at most the Card edition's, its split adds up, and an orderable set never loses money", () => {
  const cap = shop.products.find((p) => p.id === "card-edition").price;
  const patron = shop.patron.percent;
  for (const percent of [0, patron]) {
    const prices = sizes.map((s) => quote(completeSet(s.id), { shop, ...ctx }, percent));
    prices.forEach((q) => {
      assert.ok(q.price <= cap && q.list <= cap);
      assert.ok(q.pool >= 0 && q.orderable);
      assert.equal(Math.round((q.cost + q.fees + q.platform + q.pool) * 100), Math.round(q.price * 100));
    });
    assert.deepEqual(prices.map((q) => q.list), [...prices.map((q) => q.list)].sort((a, b) => a - b));
    assert.equal(prices[0].list, Math.min(...prices.map((q) => q.list)));
    assert.equal(prices.at(-1).list, cap);
  }
  const extras = [...ofType("challenge"), ...ofType("intervention")];
  for (const n of [0, 5, 20, 60, 120]) {
    const q = quote({ ...completeSet("deep-dive"), cards: [...completeSet("deep-dive").cards, ...extras.slice(60, 60 + n)] }, { shop, ...ctx });
    assert.ok(q.price <= cap);
    assert.equal(q.orderable, !q.short);
  }
  for (let cards = 1; cards <= mix.cards.length; cards += 5) {
    for (const buzz of [0, 3, 10]) {
      const sel = { size: EXPANSION, random: false, cards: mix.cards.slice(0, cards).map((c) => c.id), wedges: mix.buzzwords.slice(0, buzz).map((b) => ({ buzzword: b.id, fields: b.fields.slice(0, 2) })) };
      const q = quote(sel, { shop, ...ctx });
      assert.ok(q.price <= cap, `${cards} cards, ${buzz} buzzwords`);
      assert.ok(q.pool >= 0);
      if (q.orderable) assert.ok(q.price - q.cost - q.fees - q.platform >= 0);
    }
  }
});

test("the presets use real published buzzwords, fields and cards, and each reaches a playable Workshop set", () => {
  assert.equal(mix.presets.length, 4);
  for (const p of mix.presets) {
    assert.ok(p.name && p.text, p.id);
    const sel = startFromPreset(p, "workshop", sizes, byId);
    const cleaned = clean(sel, { ...catalogue });
    assert.deepEqual(cleaned, { ...sel, size: "workshop", random: true }, `${p.id} has nothing the catalogue does not know`);
    const c = check(cleaned, ctx);
    assert.deepEqual(c.problems, [], p.id);
    assert.equal(c.ok, true, p.id);
    assert.ok(quote(cleaned, { shop, ...ctx }).orderable, p.id);
    for (const w of p.wedges) assert.equal(w.fields.length, 2);
  }
});

test("suggested cards come first from the chosen fields, and filling up reaches the minimum as far as suggestions go", () => {
  const sel = { ...startFromPreset(mix.presets[0], "workshop", sizes, byId), cards: [] };
  const suggested = suggestedIds(sel, catalogue);
  assert.ok(suggested.length > 0);
  assert.ok(suggested.every((id) => byId.has(id)));
  const filled = fillFromSuggested(sel, catalogue, sizes);
  const have = check(filled, ctx).have;
  assert.ok(have.challenge <= 12 && have.intervention <= 12 && have.wildcard === 0);
  assert.ok(filled.cards.length > 0);
});

test("a selection survives a round trip through a link, and a bad link gives nothing", () => {
  const sel = startFromPreset(mix.presets[1], "event", sizes, byId);
  const code = encodeSet({ ...sel, random: false });
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeSet(code), { size: "event", wedges: sel.wedges, cards: sel.cards, random: false });
  assert.deepEqual(setFromHash(`#set=${code}`), decodeSet(code));
  assert.deepEqual(decodeSet(encodeSet(blankSet("duel"))), { size: "duel", wedges: [], cards: [], random: true });
  for (const bad of ["", "nonsense", "e30", "!!!", code.slice(0, 12)]) assert.equal(decodeSet(bad), null);
  assert.equal(setFromHash("#other=1"), null);
});

test("opening a link with unknown things in it keeps only what the catalogue knows, and an unknown size becomes a Workshop", () => {
  const dirty = decodeSet(encodeSet({ size: "mega", random: true, wedges: [{ buzzword: "nope", fields: [] }, { buzzword: mix.buzzwords[0].id, fields: [mix.buzzwords[0].fields[0], "invented", mix.buzzwords[0].fields[0]] }], cards: ["challenge-02", "ghost", "challenge-02"] }));
  const out = clean(dirty, catalogue);
  assert.equal(out.size, "workshop");
  assert.deepEqual(out.wedges, [{ buzzword: mix.buzzwords[0].id, fields: [mix.buzzwords[0].fields[0]] }]);
  assert.deepEqual(out.cards, ["challenge-02"]);
});

test("the plain list names every buzzword, field and card, and says when the wildcards are left to us", () => {
  const sel = startFromPreset(mix.presets[0], "workshop", sizes, byId);
  const name = (id) => mix.buzzwords.find((b) => b.id === id)?.name ?? id;
  const text = plainList(sel, { byId, buzzwordName: name, fieldName: (id) => mix.fields.find((f) => f.id === id)?.name ?? id }, { title: "Set", size: "Workshop", buzzwords: "Buzzwords and fields", challenge: "Challenges", intervention: "Interventions", wildcard: "Wildcards", randomWildcards: "Wildcards: chosen by us" }, "https://example.org/#set=x");
  for (const c of sel.cards) assert.ok(text.includes(byId.get(c).title), c);
  assert.ok(text.includes("Wildcards: chosen by us") && text.includes("https://example.org/#set=x"));
});
