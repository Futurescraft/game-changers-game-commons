import { error } from "@sveltejs/kit";
import { readKnowledge } from "#lib/server/knowledge.js";

export const entries = () => readKnowledge("en").map((d) => ({ slug: d.slug }));

export function load({ params, locals }) {
  const docs = readKnowledge(locals.lang);
  const page = docs.find((d) => d.slug === params.slug);
  if (!page) error(404, "No such page");
  return { tabs: docs.map(({ slug, tab }) => ({ slug, tab })), page };
}
