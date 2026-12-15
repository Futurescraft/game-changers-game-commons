import { readShop, readMix } from "#lib/server/shop.js";

// Everything the builder needs comes with the page, so the static copy works without reading the address.
export function load({ locals }) {
  return { shop: readShop(locals.lang), mix: readMix(locals.lang) };
}
