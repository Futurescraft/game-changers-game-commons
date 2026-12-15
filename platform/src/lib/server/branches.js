import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { getCard } from "./queries.js";
import { readGovernance } from "./governance.js";

// Branches with their proposed set counted: the cards already in the archive and the ones proposed from the book.
export function readBranches(lang) {
  const doc = JSON.parse(fs.readFileSync(path.join(config.dataDir, "program/branches.json"), "utf8").replace(/^\uFEFF/, ""));
  const gov = readGovernance();
  const patronage = gov.patronage;
  const perField = doc.rule.cards_per_field;
  const branches = doc.branches.map((b) => {
    const set = JSON.parse(fs.readFileSync(path.join(config.dataDir, `program/sets/${b.set}.json`), "utf8").replace(/^\uFEFF/, ""));
    const proposed = new Map(set.cards.map((c) => [c.id, c]));
    const slots = set.fields.flatMap((f) => ["challenge", "intervention"].flatMap((type) => f.cards[type].map((r) => ({ id: r.id, type }))));
    const archive = slots.filter((s) => !proposed.has(s.id)).map((s) => getCard(s.id, lang)).filter(Boolean).map((c) => ({ id: c.id, type: c.type, title: c.title, href: `/cards/${c.id}` }));
    const sourced = slots.filter((s) => proposed.has(s.id)).map((s) => ({ id: s.id, type: s.type, title: proposed.get(s.id).title, href: proposed.get(s.id).patronage ? `/patronage/${proposed.get(s.id).patronage}` : null }));
    const count = (list, type) => list.filter((c) => c.type === type).length;
    const fundItems = patronage.filter((p) => p.branch_fund === b.id);
    const fields = b.board_fields ?? 6;
    const min_set = fields * perField * 2;
    const need = Math.ceil(min_set * (1 - doc.rule.archive_share));
    const have = count(sourced, "challenge") + count(sourced, "intervention");
    return {
      ...b,
      min_set,
      fund: b.fund ? { ...b.fund, share: fundItems[0]?.branch_share ?? gov.economy.branch.default_share, limits: { ...gov.economy.branch, platform_rate: gov.economy.platform_rate }, qualify: { fields, need, have, min: min_set }, items: fundItems.map((p) => ({ id: p.id, title: p.title, raised: Math.round(p.raised * (p.branch_share ?? gov.economy.branch.default_share) * 100) / 100, ask: p.ask })) } : null,
      archive_cards: archive,
      sourced_cards: sourced,
      set_counts: { fields: set.fields.length, buzzwords: new Set(set.fields.map((f) => f.buzzword)).size, challenges: count(slots, "challenge"), interventions: count(slots, "intervention"), proposed: sourced.length, archive: archive.length },
      missing: Math.max(0, need - have)
    };
  });
  return { root: doc.root, rule: doc.rule, branches };
}
