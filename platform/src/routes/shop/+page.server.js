import { readShop, readContents } from "#lib/server/shop.js";

export function load({ locals }) {
  return { shop: readShop(locals.lang), contents: readContents() };
}
