// Prices and the split of a sale, in whole cents so nothing drifts. Figures come from data/shop/shop.json.
const cents = (n) => Math.round(n * 100);
const euros = (c) => c / 100;

// The patron perk: anyone who has given at least `patron.from` BREAD, to any card or to the pool, gets `patron.percent`% off printed sets, once per order.
// The prototype's totals have no dates, so the `patron.months` rule is stated on the page but not applied here.
export function discountFor(given, patron) {
  const earned = given >= patron.from;
  return { earned, percent: earned ? patron.percent : 0, left: Math.max(0, patron.from - given) };
}

// An example code for the supporter, made from what they gave. Real codes come from the shared version.
export function codeFor(given, patron, seed = "") {
  if (!discountFor(given, patron).earned) return null;
  let h = 0;
  for (const ch of `${seed}|${Math.floor(given)}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `GC-PATRON-${h.toString(36).toUpperCase().padStart(5, "0").slice(-5)}`;
}

// What a price pays, in this order: the cost to make and send it, the payment fee, the platform's share of the price, and the pool gets what is left.
// `short` is true when the price does not cover those three, and the pool then gets nothing.
export function split(price, cost, { fees_rate: feesRate, platform_rate: platformRate }) {
  const p = cents(price);
  const costC = Math.min(cents(cost), p);
  const fees = Math.min(Math.round(p * feesRate), p - costC);
  const platform = Math.min(Math.round(p * platformRate), p - costC - fees);
  return { cost: euros(costC), fees: euros(fees), platform: euros(platform), pool: euros(p - costC - fees - platform), margin: euros(p - costC - fees), short: cents(cost) + Math.round(p * feesRate) + Math.round(p * platformRate) > p };
}

// The sale of anything with a list price and a cost: the price after the patron's discount, and where it goes.
export function priced(list, cost, { percent = 0, discountable = true } = {}, shop) {
  const listC = cents(list);
  const priceC = discountable ? Math.round(listC * (1 - percent / 100)) : listC;
  return { list: euros(listC), price: euros(priceC), saved: euros(listC - priceC), ...split(euros(priceC), cost, shop) };
}

export function sale(product, { percent = 0 } = {}, shop) {
  return priced(product.price, product.cost, { percent, discountable: product.discountable }, shop);
}

// A set built one by one. A sized set costs its tier price plus the picking fee, and extra cards beyond the minimum cost a little each.
// An expansion is priced by what is in it. Nothing ever costs more than the Card edition. `cost` is what it takes to make and send it.
export function setPrice(shop, { size = null, cards = 0, pieces = 0, extraCards = 0 }) {
  const { mix, products } = shop;
  const cap = cents(products.find((p) => p.id === "card-edition").price);
  const tier = size ? mix.sizes.find((s) => s.id === size) : null;
  const raw = tier
    ? cents(tier.price + mix.picking_fee) + cents(mix.extra_card) * extraCards
    : cents(mix.expansion.start) + cents(mix.expansion.per_card) * cards + cents(mix.expansion.per_piece) * pieces;
  const cost = cents(tier ? mix.cost.base : mix.cost.expansion_base) + cents(mix.cost.per_card) * cards + cents(mix.cost.per_piece) * pieces;
  return { list: euros(Math.min(cap, raw)), raw: euros(raw), cap: euros(cap), cost: euros(cost), capped: raw >= cap };
}

