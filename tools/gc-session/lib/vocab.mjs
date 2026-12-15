import { normalizeText, slugify } from "./text.mjs";

// Names that appear in the legacy session JSON/JS but differ from shared-vocabulary names.
// status "needs_review" = a guess a human should confirm; "proposed_new" = not in the vocabulary yet.
const ARENA_ALIASES = [
  { alias: "Universal Basic Something", arena: "ubs", status: "needs_review", note: "App shows this arena as 'UBS'." },
  { alias: "Doughnut Economics", arena: "doughnut", status: "confirmed" },
  { alias: "Platform Cooperative", arena: "platform-coop", status: "confirmed" },
  { alias: "Skill-Sharing Platform", arena: "skill-sharing", status: "needs_review", note: "Vocabulary has 'Skill Sharing'; may be a distinct arena." },
  { alias: "Self-Care", arena: "self-care", status: "proposed_new" },
  { alias: "Renewable Energy", arena: "renewable-energy", status: "proposed_new" },
  { alias: "Balanced Job Complex", arena: "balanced-job-complex", status: "proposed_new" }
];

export function buildVocabulary(legacy) {
  const clean = (p) => decodeURIComponent(String(p || "").replace(/^\.\.\//, ""));
  const buzzwords = legacy.vocabulary.buzzwords.map((b) => ({ id: b.id, name: b.name, image: clean(b.imagePath), status: "published" }));
  const arenas = legacy.vocabulary.arenas.map((a) => ({ id: a.id, name: a.name, image: clean(a.imagePath), status: "published" }));

  for (const entry of ARENA_ALIASES) {
    if (entry.status === "proposed_new" && !arenas.some((a) => a.id === entry.arena)) {
      arenas.push({ id: entry.arena, name: entry.alias, image: null, status: "proposed" });
    }
  }

  return {
    buzzwords,
    arenas,
    battlegrounds: legacy.battlegroundMap,
    aliases: ARENA_ALIASES.map((a) => ({ kind: "arena", alias: a.alias, target: a.arena, status: a.status, ...(a.note ? { note: a.note } : {}) }))
  };
}

export function makeResolver(vocab) {
  const arenaByKey = new Map();
  vocab.arenas.forEach((a) => {
    arenaByKey.set(normalizeText(a.name), a);
    arenaByKey.set(a.id, a);
  });
  const buzzByKey = new Map();
  vocab.buzzwords.forEach((b) => {
    buzzByKey.set(normalizeText(b.name), b);
    buzzByKey.set(b.id, b);
  });
  const aliasByKey = new Map(vocab.aliases.map((a) => [normalizeText(a.alias), a]));

  return {
    arena(name) {
      if (!name) return null;
      const alias = aliasByKey.get(normalizeText(name));
      if (alias) return { id: alias.target, status: alias.status, via: "alias" };
      const hit = arenaByKey.get(normalizeText(name)) || arenaByKey.get(slugify(name));
      return hit ? { id: hit.id, status: "confirmed", via: "name" } : null;
    },
    buzzword(name) {
      if (!name) return null;
      const hit = buzzByKey.get(normalizeText(name)) || buzzByKey.get(slugify(name));
      return hit ? { id: hit.id, status: "confirmed", via: "name" } : null;
    }
  };
}
