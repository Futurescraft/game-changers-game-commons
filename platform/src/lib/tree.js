// The tree of Game-Changers editions: descent (who forked from whom) drawn as a timeline, with relations (shared cards and players) shown for the edition you select.
// Pure functions, shared by the server loader and the browser.

// A branch has at least half of the minimum set of challenges and interventions for its board new, that is its own. Wildcards and fields do not count.
// `min_set` is that minimum when it is known; otherwise the cards counted are the edition's own and reused ones together.
export const OWN_MIN = 0.5;

export const KINDS = {
  book: "A book",
  quest: "A side quest with a local co-op or movement",
  movement: "A movement's research",
  research: "A research collaboration",
  thread: "A card-making thread, not an edition yet",
  solo: "One person's research",
  meme: "A meme edition of current events",
  event: "An edition played at an event"
};

export const STATES = {
  trunk: "Trunk: the original deck",
  branch: "Branch: at least half of its cards are new",
  bud: "Bud: growing, not yet half new",
  thread: "Thread: a card-making experiment, not an edition yet",
  leaf: "Leaf: an edition played with mostly borrowed material",
  pending: "Not processed yet"
};

export const minSet = (n) => n.min_set ?? (n.own ?? 0) + (n.reused ?? 0);
export const ownNeeded = (n) => Math.ceil(OWN_MIN * minSet(n));

export const ownShare = (n) => {
  const total = minSet(n);
  return total ? (n.own ?? 0) / total : 0;
};

export function stateOf(n) {
  if (n.pending) return "pending";
  if (n.thread) return "thread";
  if (ownNeeded(n) > 0 && (n.own ?? 0) >= ownNeeded(n)) return "branch";
  return n.growing ? "bud" : "leaf";
}

// How many more own cards a node needs to count as a branch.
export function cardsToBranch(n) {
  return Math.max(0, ownNeeded(n) - (n.own ?? 0));
}

// Counts of children and descendants and the sessions played down each line.
export function prepare(list) {
  const byId = new Map(list.map((n) => [n.id, { ...n, kids: [] }]));
  for (const n of byId.values()) if (n.parent && byId.has(n.parent)) byId.get(n.parent).kids.push(n);
  const walk = (n, depth) => {
    n.depth = depth;
    n.state = depth === 0 ? "trunk" : stateOf(n);
    n.descendants = 0;
    n.uses = n.sessions ?? 0;
    for (const k of n.kids) {
      walk(k, depth + 1);
      n.descendants += 1 + k.descendants;
      n.uses += k.uses;
    }
    n.forks = n.kids.length;
  };
  const root = [...byId.values()].find((n) => !n.parent);
  walk(root, 0);
  return { byId, root };
}

// Places the nodes on a timeline. Time runs left to right, one column for each year, and every edition has a row of its own, listed under the version it grows from,
// so nothing overlaps and every edition can carry its name. The original deck is a bar over the years it was made, and the first generation grows from its right end.
// Options: events (where the game was played, for the years and the strip along the top), minRow and maxRow (how tall a row may be).
export function layoutTree(list, { events = [], width = 1000, left = 16, right = 235, top = 78, bottom = 28, minRow = 16, maxRow = 40 } = {}) {
  const { byId, root } = prepare(list);
  const from = root.from ?? 2017;
  const to = root.to ?? from;
  const nodes = [...byId.values()];
  const years = [...nodes.map((n) => n.year), ...nodes.flatMap((n) => (n.plays ?? []).map((p) => p.year)), ...events.map((e) => Number(String(e.date ?? "").slice(0, 4))), to].filter(Number.isFinite);
  const last = Math.max(...years);
  const count = last - from + 1;
  const colW = (width - left - right) / count;
  const X = (year) => left + (year - from) * colW + colW / 2;
  const spine = X(to) + colW / 2 - 14;

  // Rows: each node comes right after the version it grows from, its own forks below it, the earlier ones first.
  const order = [];
  const sorted = (n) => [...n.kids].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.id.localeCompare(b.id));
  const visit = (n) => {
    n.row = order.push(n) - 1;
    sorted(n).forEach(visit);
  };
  visit(root);
  const rowH = Math.max(minRow, Math.min(maxRow, 700 / order.length));
  const y0 = top + 12;

  // A lineage is the first-generation edition a node grows from. The ones that are real come first, so their colours do not change from one view to the next.
  const firsts = [...root.kids].sort((a, b) => Number(Boolean(a.fictional)) - Number(Boolean(b.fictional)) || (a.year ?? 9999) - (b.year ?? 9999) || a.id.localeCompare(b.id));
  const inherit = (n, lineage) => {
    n.lineage = lineage;
    n.kids.forEach((k) => inherit(k, lineage));
  };
  firsts.forEach(inherit);
  root.lineage = null;
  const place = (n) => {
    n.y = y0 + n.row * rowH;
    if (n.depth === 0) {
      n.x = spine;
      n.r = 0;
    } else {
      const p = n.parent === root.id ? { x: spine } : byId.get(n.parent);
      n.x = Number.isFinite(n.year) ? Math.max(X(n.year), p.x + 16) : p.x + 22;
      const cap = rowH * 0.42;
      n.r = Math.min(cap, n.state === "branch" ? 8 + Math.min(3, Math.sqrt(n.uses) / 2) : n.state === "bud" ? 7 : n.state === "pending" ? 6 : 5.5);
    }
    n.kids.forEach(place);
  };
  place(root);

  // Events played with an edition's cards sit on its row, at their year, and its name moves past them.
  for (const n of nodes) {
    n.plays = (n.plays ?? []).filter((p) => Number.isFinite(p.year)).map((p) => ({ ...p, x: Math.max(X(p.year), n.x + 14) }));
    n.labelX = Math.max(n.x + n.r + 9, ...n.plays.map((p) => p.x + 9));
  }
  // The line from an edition to the one it grows from: down from the parent, then along to the edition.
  for (const n of nodes) {
    if (!n.parent) continue;
    const p = n.parent === root.id ? { x: spine, y: root.y + 8 } : byId.get(n.parent);
    const r = Math.max(0, Math.min(8, n.x - p.x, n.y - p.y));
    n.stem = `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} V ${(n.y - r).toFixed(1)} Q ${p.x.toFixed(1)} ${n.y.toFixed(1)} ${(p.x + r).toFixed(1)} ${n.y.toFixed(1)} H ${n.x.toFixed(1)}`;
  }

  const lastReal = Math.max(...nodes.filter((n) => !n.fictional && Number.isFinite(n.year)).map((n) => n.year), ...events.map((e) => Number(String(e.date ?? "").slice(0, 4))).filter(Number.isFinite), to);
  const played = new Map();
  for (const e of events) {
    const y = Number(String(e.date ?? "").slice(0, 4));
    if (Number.isFinite(y)) played.set(y, [...(played.get(y) ?? []), e]);
  }
  return {
    nodes,
    root,
    width,
    height: Math.round(y0 + (order.length - 1) * rowH + bottom + 12),
    rowH,
    colW,
    top,
    years: Array.from({ length: count }, (_, i) => ({ year: from + i, x: X(from + i), edge: left + i * colW })),
    edge: width - right,
    today: last > lastReal ? X(lastReal) + colW / 2 : null,
    bar: { x1: left + 6, x2: spine + 14, y: root.y },
    played: [...played].sort((a, b) => a[0] - b[0]).map(([year, list]) => ({ year, x: X(year), events: list.map((e) => ({ id: e.id, name: e.name, place: e.place, date: e.date })) }))
  };
}

// ---- Imagined trees -------------------------------------------------------------------------------------------------------------------

const THEMES = ["housing", "care", "energy", "food", "data", "work", "land", "water", "schools", "transport", "money", "migration", "health", "culture", "streets", "seeds", "repair", "platforms"];
const NAMES = {
  book: (t) => `Reading group edition on ${t}`,
  quest: (t) => `${cap(t)} side quest with a local co-op`,
  movement: (t) => `${cap(t)} research branch for a movement`,
  solo: (t) => `A researcher's ${t} edition`,
  meme: (t) => `Headlines Edition: ${t}`,
  event: (t) => `${cap(t)} edition at a local event`
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// An imagined tree: new nodes grow from the existing ones, and the more a version has been forked, the more likely it is forked again.
// It shows where the practice could go. It is not a forecast and not a target.
export function imagine(base, { count, seed, from = 2027 }) {
  const rand = rng(seed);
  const nodes = base.map((n) => ({ ...n }));
  const weights = new Map(nodes.filter((n) => !n.pending).map((n) => [n.id, n.parent ? 1 : 2]));
  const kinds = ["book", "quest", "movement", "solo", "meme", "event", "event", "movement", "book"];
  for (let i = 0; i < count; i++) {
    const total = [...weights.values()].reduce((s, w) => s + w, 0);
    let pick = rand() * total;
    let parent = nodes[0].id;
    for (const [id, w] of weights) {
      pick -= w;
      if (pick <= 0) {
        parent = id;
        break;
      }
    }
    const kind = kinds[Math.floor(rand() * kinds.length)];
    const theme = THEMES[Math.floor(rand() * THEMES.length)];
    const reused = 8 + Math.floor(rand() * 20);
    const own = kind === "event" ? Math.floor(rand() * 0.4 * reused) : Math.floor(reused * (0.45 + rand() * 0.9));
    const id = `imagined-${seed}-${i}`;
    nodes.push({
      id, title: NAMES[kind](theme), parent, kind, year: from + Math.floor((i / count) * 4.5), own, reused, sessions: Math.floor(rand() * rand() * 14),
      growing: kind !== "event" && own < reused, fictional: true
    });
    weights.set(id, 1 + (own >= reused ? 1.5 : 0));
    weights.set(parent, (weights.get(parent) ?? 1) + 0.6);
  }
  return nodes;
}

// Random relations between imagined nodes: editions that share cards or players.
export function imagineLinks(nodes, { count, seed }) {
  const rand = rng(seed + 7);
  const real = nodes.filter((n) => n.parent);
  const links = [];
  for (let i = 0; i < count && real.length > 3; i++) {
    const a = real[Math.floor(rand() * real.length)];
    const b = real[Math.floor(rand() * real.length)];
    if (a.id !== b.id && a.parent !== b.id && b.parent !== a.id) links.push({ a: a.id, b: b.id, kind: rand() < 0.5 ? "cards" : "players", n: 1 + Math.floor(rand() * 4) });
  }
  return links;
}
