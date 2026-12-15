import { readBranches } from "#lib/server/branches.js";
import { readTree } from "#lib/server/tree.js";

export function load({ locals }) {
  return { branches: readBranches(locals.lang), tree: readTree(locals.lang) };
}
