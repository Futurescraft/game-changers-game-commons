import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { discountFor, codeFor, sale, split, setPrice } from "../src/lib/shop.js";
import { readContents } from "../src/lib/server/shop.js";

const shop = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data/shop/shop.json"), "utf8"));
const product = (id) => shop.products.find((p) => p.id === id);
const cents = (n) => Math.round(n * 100);
const sum = (s) => cents(s.cost) + cents(s.fees) + cents(s.platform) + cents(s.pool);

test("a patron perk starts at the amount in shop.json: below it gives nothing, at or above it gives the same percent however much more", () => {
  const { from, percent } = shop.patron;
  assert.deepEqual(discountFor(0, shop.patron), { earned: false, percent: 0, left: from });
  assert.equal(discountFor(0.01, shop.patron).percent, 0);
  assert.equal(discountFor(from - 0.01, shop.patron).percent, 0);
  assert.equal(discountFor(from, shop.patron).percent, percent);
  assert.equal(discountFor(from * 500, shop.patron).percent, percent);
  assert.equal(discountFor(from * 500, shop.patron).left, 0);
});

test("an example code exists only for a patron and does not change with how much more they give above the amount", () => {
  assert.equal(codeFor(0, shop.patron), null);
  assert.equal(codeFor(shop.patron.from - 1, shop.patron, "x"), null);
  assert.match(codeFor(shop.patron.from, shop.patron, "x"), /^GC-PATRON-[0-9A-Z]{5}$/);
});

test("a sale pays cost, then the payment fee, then the platform's share of the price, and the pool gets what is left", () => {
  const card = product("card-edition");
  const s = sale(card, {}, shop);
  assert.equal(s.price, 24);
  assert.deepEqual([s.cost, s.fees, s.platform, s.pool], [9, 0.96, 2.4, 11.64]);
  assert.equal(sum(s), cents(s.price));
  assert.equal(s.short, false);
});

test("a price that cannot cover cost, fee and the platform leaves the pool nothing, and the parts still add up", () => {
  for (const [price, cost] of [[10, 9.5], [10, 12], [0, 0], [1, 0]]) {
    const s = split(price, cost, shop);
    assert.ok(s.pool >= 0 && s.platform >= 0 && s.fees >= 0);
    assert.equal(sum(s), cents(price));
  }
  assert.equal(split(10, 12, shop).short, true);
  assert.equal(split(10, 12, shop).pool, 0);
  assert.equal(split(10, 5, shop).short, false);
});

test("the patron discount is taken once, comes out of the pool's part and never touches the free files or the organisation edition", () => {
  const modular = product("modular-edition");
  const full = sale(modular, {}, shop);
  const off = sale(modular, { percent: shop.patron.percent }, shop);
  assert.equal(off.price, 35.1);
  assert.equal(off.saved, 3.9);
  assert.equal(off.cost, full.cost);
  assert.ok(off.pool < full.pool && off.pool > 0);
  assert.equal(sum(off), cents(off.price));
  assert.equal(sale(product("organisation-edition"), { percent: 10 }, shop).price, 150);
  const free = sale(product("print-and-play"), { percent: 10 }, shop);
  assert.deepEqual([free.price, free.pool, free.platform], [0, 0, 0]);
});

test("the platform's share is the platform_rate of the price, and no old margin rule is left in the data", () => {
  const org = sale(product("organisation-edition"), {}, shop);
  assert.equal(org.platform, 15);
  for (const key of ["margin_split", "margin_stage", "margin_stages", "discount_tiers"]) assert.ok(!(key in shop), key);
});

test("a custom set never costs more than the Card edition, and the Duel is the cheapest and the Deep dive reaches the cap", () => {
  const cap = product("card-edition").price;
  const sizes = shop.mix.sizes;
  const prices = sizes.map((s) => setPrice(shop, { size: s.id, cards: 40, pieces: 10 }).list);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
  assert.equal(new Set(prices).size, prices.length);
  assert.equal(prices.at(-1), cap);
  assert.ok(prices.every((p) => p <= cap));
  for (const extra of [0, 5, 50, 500]) assert.equal(setPrice(shop, { size: "deep-dive", cards: 56 + extra, pieces: 18, extraCards: extra }).list, cap);
  assert.equal(setPrice(shop, { cards: 10000, pieces: 1000 }).list, cap);
});

test("an expansion costs more for more items and is priced from the first item", () => {
  const one = setPrice(shop, { cards: 1, pieces: 0 });
  const ten = setPrice(shop, { cards: 10, pieces: 0 });
  assert.ok(one.list > 0 && ten.list > one.list);
  assert.equal(setPrice(shop, { cards: 10, pieces: 2 }).list > ten.list, true);
});

test("a custom set costs more per card than the Card edition, because it is printed and packed one by one", () => {
  const edition = product("card-edition");
  const cards = readContents().cards;
  const deep = setPrice(shop, { size: "deep-dive", cards: 56, pieces: 18 });
  assert.ok(deep.cost / 56 > edition.cost / cards);
  const duel = setPrice(shop, { size: "duel", cards: 20, pieces: 6 });
  assert.ok(duel.list / 20 > edition.price / cards);
});
