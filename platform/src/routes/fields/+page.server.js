import { listAllFields } from "#lib/server/queries.js";
import { readFieldMap } from "#lib/server/constellation.js";

export function load() {
  return { ...listAllFields(), constellation: readFieldMap() };
}
