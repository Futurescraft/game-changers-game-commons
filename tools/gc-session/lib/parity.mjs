import fs from "node:fs";
import path from "node:path";
import { loadLegacy } from "./legacy.mjs";
import { youtubeId, timestampFromUrl } from "./text.mjs";

// Asserts every use recorded in the legacy app also exists, unchanged, in the migrated bundles.
export function checkParity(root) {
  const legacy = loadLegacy(root);
  const read = (slug) => ({
    session: JSON.parse(fs.readFileSync(path.join(root, "data/sessions", slug, "session.json"), "utf8")),
    moves: JSON.parse(fs.readFileSync(path.join(root, "data/sessions", slug, "moves.json"), "utf8")).moves
  });
  const failures = [];
  let checked = 0;

  const panke = read("panke-gallery-edition");
  legacy.cards.forEach((card) => {
    (card.documentedUses || []).filter((u) => /panke/i.test(u.context)).forEach((use) => {
      checked += 1;
      const seconds = timestampFromUrl(use.watchUrl);
      const move = panke.moves.find((m) => m.card === card.id && m.start_seconds === seconds);
      if (!move) return failures.push(`panke ${card.id}@${seconds}s: move missing`);
      if (youtubeId(use.watchUrl) !== panke.session.recordings[0].video_id) failures.push(`panke ${card.id}: video id differs`);
      if (move.quote_source !== "transcript" && move.quote !== use.quote) failures.push(`panke ${card.id}: quote differs`);
      if (move.score !== use.score) failures.push(`panke ${card.id}: score differs`);
      if (move.player !== use.playedBy) failures.push(`panke ${card.id}: player "${move.player}" vs "${use.playedBy}"`);
      if (`team-${move.team}` !== `team-${use.team.replace(/^Team\s+/i, "").toLowerCase()}`) failures.push(`panke ${card.id}: team differs`);
    });
  });

  const regen = read("regen-alliances-edition");
  legacy.regenMoves.forEach((m) => {
    checked += 1;
    const move = regen.moves.find((x) => x.start_seconds === m.seconds);
    if (!move) return failures.push(`regen ${m.timestamp}: move missing`);
    if (typeof m.score === "number" && move.score !== m.score) failures.push(`regen ${m.timestamp}: score differs`);
    if (m.player && move.player !== m.player) {
      failures.push(`regen ${m.timestamp}: player "${move.player}" vs "${m.player}"`);
    }
    const quote = legacy.regenQuotes.get(`${m.timestamp}|${m.prefix}`);
    if (quote && move.quote !== quote) failures.push(`regen ${m.timestamp}: quote differs`);
    if (!move.card) failures.push(`regen ${m.timestamp}: card unresolved`);
  });
  if (regen.session.recordings[0].url !== legacy.regenEventUrl) failures.push("regen: recording URL differs from the app's");

  return { checked, failures };
}
