import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { layoutTree, imagine, imagineLinks, ownShare, ownNeeded, cardsToBranch } from "../tree.js";
import { readBranches } from "./branches.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));

// What each documented session shows: the cards played and the people who played.
function sessionFacts(slug) {
  const dir = `sessions/${slug}`;
  const session = read(`${dir}/session.json`);
  const moves = read(`${dir}/moves.json`).moves ?? [];
  return {
    cards: new Set(moves.map((m) => m.card).filter(Boolean)),
    players: new Set(session.teams.flatMap((t) => t.players.map((p) => p.name))),
    moves: moves.length,
    date: session.date
  };
}

const overlap = (a, b) => [...a].filter((x) => b.has(x)).length;

function finish(nodes, links, events, view) {
  const { nodes: placed, root, ...frame } = layoutTree(nodes, { events });
  const ids = new Set(placed.map((n) => n.id));
  const plain = placed.map(({ kids, ...n }) => ({ ...n, share: Math.round(ownShare(n) * 100), needed: ownNeeded(n), to_branch: cardsToBranch(n) }));
  return { label: view.label, nodes: plain, links: links.filter((l) => ids.has(l.a) && ids.has(l.b)), ...frame };
}

export function readTree(lang) {
  const doc = read("program/tree.json");
  const cards = read("cards/cards.json");
  const events = read("program/past-events.json").events;
  const branches = readBranches(lang).branches;
  const baseCount = cards.filter((c) => c.origin_edition === doc.trunk.base_origin).length;
  const ownFrom = (origins) => cards.filter((c) => origins.includes(c.origin_edition) && ["challenge", "intervention"].includes(c.type)).length;
  const loose = events.filter((e) => e.status === "undocumented");

  const facts = {};
  const years = String(doc.trunk.years).match(/\d{4}/g) ?? [];
  const base = [{
    id: doc.trunk.id, title: doc.trunk.title, parent: null, kind: "trunk", own: baseCount, reused: 0, sessions: loose.length, link: doc.trunk.link,
    from: Number(years[0]) || undefined, to: Number(years[years.length - 1]) || undefined,
    note: `Made by ${doc.trunk.by} from research and interviews, ${doc.trunk.years}. The cards of the ${doc.trunk.base_origin} with no special credit.`
  }];
  for (const n of doc.nodes.filter((x) => !x.event_of)) {
    let own = n.own ?? ownFrom(n.origin_editions ?? []);
    let reused = n.reused ?? baseCount;
    let min_set;
    if (n.branch) {
      const b = branches.find((x) => x.id === n.branch);
      own = b.sourced_cards.length;
      reused = b.archive_cards.length;
      min_set = b.min_set;
    }
    if (n.session) facts[n.id] = sessionFacts(n.session);
    base.push({ ...n, own, reused, ...(min_set ? { min_set } : {}) });
  }
  // An event played with an edition's cards is not an edition. It is drawn on that edition's row, and its cards and players count as the edition's own use.
  for (const e of doc.nodes.filter((x) => x.event_of)) {
    const host = base.find((b) => b.id === e.event_of);
    host.plays = [...(host.plays ?? []), { id: e.id, title: e.title, year: e.year, place: e.place, note: e.note, link: e.link }];
    host.sessions = (host.sessions ?? 0) + (e.sessions ?? 1);
    if (e.session && facts[host.id]) {
      const extra = sessionFacts(e.session);
      facts[host.id].cards = new Set([...facts[host.id].cards, ...extra.cards]);
      facts[host.id].players = new Set([...facts[host.id].players, ...extra.players]);
    }
  }

  const links = [];
  const ids = Object.keys(facts);
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const c = overlap(facts[ids[i]].cards, facts[ids[j]].cards);
      const p = overlap(facts[ids[i]].players, facts[ids[j]].players);
      if (c || p) links.push({ a: ids[i], b: ids[j], cards: c, players: p });
    }
  }
  const now = finish(base, links, loose, { label: "Now" });

  // Imagined: the processed sessions are in, and the branch that is growing has its own half.
  const y1 = doc.one_year;
  const processed = base.map((n) => ({ ...n, pending: false, ...(y1.changes[n.id] ?? {}) }));
  const oneNodes = [...processed, ...y1.nodes.map((n) => ({ ...n, fictional: true }))];
  const oneYear = finish(oneNodes, y1.links.map((l) => ({ ...l, cards: l.kind === "cards" ? l.n : 0, players: l.kind === "players" ? l.n : 0 })), loose, y1);

  const y5 = doc.five_year;
  const fiveNodes = imagine(oneNodes, { count: y5.count, seed: y5.seed, from: 2028 });
  const fiveLinks = [...y1.links, ...imagineLinks(fiveNodes, { count: y5.link_count, seed: y5.seed })].map((l) => ({ ...l, cards: l.kind === "cards" ? l.n : 0, players: l.kind === "players" ? l.n : 0 }));
  const fiveYear = finish(fiveNodes, fiveLinks, loose, y5);

  return { trunk: doc.trunk, now, one_year: oneYear, five_year: fiveYear };
}
