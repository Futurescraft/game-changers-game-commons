import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";

// Events where the game was played, from the wiki. Those with a documented session are listed on the Sessions page itself.
// An event can name the edition made for it (`edition`, the id of a node on the tree), which is linked from the list.
export function readPastEvents() {
  const doc = JSON.parse(fs.readFileSync(path.join(config.dataDir, "program/past-events.json"), "utf8").replace(/^\uFEFF/, ""));
  const nodes = JSON.parse(fs.readFileSync(path.join(config.dataDir, "program/tree.json"), "utf8").replace(/^\uFEFF/, "")).nodes;
  const open = doc.events.filter((e) => e.status !== "documented").map((e) => (e.edition ? { ...e, edition_title: nodes.find((n) => n.id === e.edition)?.title ?? null } : e));
  const next = open.filter((e) => e.status === "next");
  const byYear = new Map();
  open.filter((e) => e.status !== "next").forEach((e) => {
    const y = String(e.date ?? "").slice(0, 4) || "Other";
    byYear.set(y, [...(byYear.get(y) ?? []), e]);
  });
  return { next, years: [...byYear].map(([year, events]) => ({ year, events })), total: open.length };
}
