import { readTree } from "#lib/server/tree.js";
import { readGovernance } from "#lib/server/governance.js";

// The versions an edition can be based on: the trunk and the editions on the tree today, and the example team pairs from the theme proposals.
export function load({ locals }) {
  return {
    treeNodes: readTree(locals.lang).now.nodes.map((n) => ({ id: n.id, title: n.title })),
    pairs: readGovernance(locals.lang).themes.filter((th) => th.teams).map((th) => ({ id: th.id, title: th.title, teams: th.teams }))
  };
}
