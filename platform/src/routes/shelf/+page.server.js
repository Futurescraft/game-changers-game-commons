import { readShelf } from "#lib/server/shelf.js";

export function load({ locals }) {
  return { shelf: readShelf(locals.lang) };
}
