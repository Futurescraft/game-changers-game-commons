// Constellation maps: themes (clusters) with two kinds of members that answer or pair with each other, drawn as bubbles and, for one theme, as two columns joined by lines.
// Cards: challenges (a) are answered by interventions (b), wildcards (c) are shocks that strike a theme. Fields: buzzwords (a) are paired with playing fields (b).
// Pure functions, shared by the server loaders and the browser.

export const KIND_IDS = ["a", "b", "c"];

const unique = (list) => [...new Set(list)];

// ---- Assembling a map -----------------------------------------------------------------------------------------------------------------

// clusters: [{ id, name, blurb, ...rest }], nodes: [{ id, kind, cluster, label, ... }], links: [[aId, bId]] with a of kind "a" and b of kind "b".
// Adds each cluster's counts, the strength of the ties between clusters and a layout for the overview.
export function assemble({ clusters, nodes, links, width = 1000, height = 640 }) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const sound = links.filter(([a, b]) => byId.has(a) && byId.has(b));
  const counted = clusters.map((c) => {
    const mine = nodes.filter((n) => n.cluster === c.id);
    const counts = Object.fromEntries(KIND_IDS.map((k) => [k, mine.filter((n) => n.kind === k).length]));
    return { ...c, counts, size: mine.length };
  });

  const tie = new Map();
  for (const [a, b] of sound) {
    const ca = byId.get(a).cluster;
    const cb = byId.get(b).cluster;
    if (ca === cb) continue;
    const key = [ca, cb].sort().join("|");
    tie.set(key, (tie.get(key) ?? 0) + 1);
  }
  const ties = [...tie].map(([key, n]) => {
    const [a, b] = key.split("|");
    return { a, b, n };
  });
  const inside = sound.filter(([a, b]) => byId.get(a).cluster === byId.get(b).cluster).length;

  const placed = layoutClusters(counted, ties, { width, height });
  return { clusters: placed, nodes, links: sound, ties, inside, width, height };
}

// A card or buzzword that no cluster lists goes to the cluster whose listed members it resembles most, by shared tags, or is left out.
export function nearestCluster(tags, profiles) {
  let best = null;
  let bestScore = 0;
  for (const [id, counts] of profiles) {
    const score = tags.reduce((s, t) => s + (counts.get(t) ?? 0), 0) / Math.sqrt(1 + [...counts.values()].reduce((s, n) => s + n, 0));
    if (score > bestScore) {
      best = id;
      bestScore = score;
    }
  }
  return best;
}

// The tags that set a cluster's cards apart from the rest, most distinctive first: often in the cluster, rare outside it.
export function distinctTags(clusterCards, allCards, limit = 4) {
  const df = new Map();
  for (const c of allCards) for (const t of unique(c.tags ?? [])) df.set(t, (df.get(t) ?? 0) + 1);
  const here = new Map();
  for (const c of clusterCards) for (const t of unique(c.tags ?? [])) here.set(t, (here.get(t) ?? 0) + 1);
  return [...here]
    .filter(([, n]) => n >= 2)
    .map(([tag, n]) => ({ tag, n, score: n * Math.log((allCards.length + 1) / (df.get(tag) + 1)) }))
    .sort((x, y) => y.score - x.score || y.n - x.n || x.tag.localeCompare(y.tag))
    .slice(0, limit)
    .map((x) => x.tag);
}

// Cards: curation = { clusters: [{ id, name, blurb, challenges, interventions, wildcards }], answers: { interventionId: [challengeId] } }.
// cards: [{ id, type, title, text, image, tags }] (outcome cards of a scenario are not cards of their own and are left out).
export function buildCardMap({ cards, curation }) {
  const kindOf = { challenge: "a", intervention: "b", wildcard: "c" };
  const home = new Map();
  for (const c of curation.clusters) for (const id of [...c.challenges, ...c.interventions, ...c.wildcards]) home.set(id, c.id);

  const byId = new Map(cards.map((c) => [c.id, c]));
  const profiles = new Map(curation.clusters.map((c) => {
    const counts = new Map();
    for (const id of [...c.challenges, ...c.interventions, ...c.wildcards]) for (const t of byId.get(id)?.tags ?? []) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [c.id, counts];
  }));

  const nodes = [];
  for (const card of cards) {
    const cluster = home.get(card.id) ?? nearestCluster(card.tags ?? [], profiles);
    if (!cluster || !kindOf[card.type]) continue;
    nodes.push({ id: card.id, kind: kindOf[card.type], cluster, label: card.title, text: card.text, image: card.image, type: card.type, tags: card.tags ?? [], placed: !home.has(card.id) });
  }
  const links = Object.entries(curation.answers).flatMap(([intervention, challenges]) => challenges.map((challenge) => [challenge, intervention]));
  const clusters = curation.clusters.map((c) => ({
    id: c.id,
    name: c.name,
    blurb: c.blurb,
    tags: distinctTags(nodes.filter((n) => n.cluster === c.id), nodes)
  }));
  return assemble({ clusters, nodes, links });
}

// Fields: curation = { clusters: [{ id, name, blurb, buzzwords, fields }] }, pairings = { buzzwordId: [fieldId] } (the suggested pairings of the board).
export function buildFieldMap({ buzzwords, fields, pairings, curation }) {
  const buzzHome = new Map();
  const fieldHome = new Map();
  for (const c of curation.clusters) {
    c.buzzwords.forEach((id) => buzzHome.set(id, c.id));
    c.fields.forEach((id) => fieldHome.set(id, c.id));
  }
  const links = Object.entries(pairings).flatMap(([b, list]) => list.map((f) => [`b:${b}`, `f:${f}`]));

  // Whatever the curation does not list goes with the cluster it is most often paired with.
  const vote = (partners, homes) => {
    const tally = new Map();
    for (const p of partners) if (homes.has(p)) tally.set(homes.get(p), (tally.get(homes.get(p)) ?? 0) + 1);
    return [...tally].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))[0]?.[0] ?? null;
  };
  const nodes = [];
  for (const b of buzzwords) {
    const cluster = buzzHome.get(b.id) ?? vote(pairings[b.id] ?? [], fieldHome);
    if (cluster) nodes.push({ id: `b:${b.id}`, kind: "a", cluster, label: b.name, slug: b.id, status: b.status, image: b.image, placed: !buzzHome.has(b.id) });
  }
  for (const f of fields) {
    const partners = Object.entries(pairings).filter(([, list]) => list.includes(f.id)).map(([b]) => b);
    const cluster = fieldHome.get(f.id) ?? vote(partners, buzzHome);
    if (cluster) nodes.push({ id: `f:${f.id}`, kind: "b", cluster, label: f.full_name ?? f.name, short: f.name, slug: f.id, status: f.status, image: f.image, placed: !fieldHome.has(f.id) });
  }
  const clusters = curation.clusters.map(({ id, name, blurb }) => ({ id, name, blurb, tags: [] }));
  return assemble({ clusters, nodes, links });
}

// ---- Layout of the overview -----------------------------------------------------------------------------------------------------------

export const radiusOf = (size) => Math.round(58 + 3.2 * Math.sqrt(size));

// Themes that are tied by many links sit near each other. A force layout without chance in it, so the same data always gives the same picture.
export function layoutClusters(clusters, ties, { width = 1000, height = 640, pad = 24 } = {}) {
  const n = clusters.length;
  const idx = new Map(clusters.map((c, i) => [c.id, i]));
  const r = clusters.map((c) => radiusOf(c.size));
  const pos = clusters.map((c, i) => ({ x: width / 2 + Math.cos((i / n) * Math.PI * 2) * width * 0.3, y: height / 2 + Math.sin((i / n) * Math.PI * 2) * height * 0.3 }));
  const pull = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const t of ties) {
    const i = idx.get(t.a);
    const j = idx.get(t.b);
    if (i !== undefined && j !== undefined) pull[i][j] = pull[j][i] = t.n;
  }
  const gap = 26;
  const steps = 700;
  for (let s = 0; s < steps; s++) {
    const cool = 1 - s / steps;
    const move = clusters.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = pos[j].x - pos[i].x;
        let dy = pos[j].y - pos[i].y;
        let d = Math.hypot(dx, dy);
        if (d < 0.01) { dx = 0.01 * (i + 1); dy = 0.01 * (j + 1); d = Math.hypot(dx, dy); }
        const touching = r[i] + r[j] + gap;
        // Away from each other, hard when they would overlap. Toward each other as far as the ties ask, up to a distance that fits their circles.
        let f = (touching * touching * 0.9) / d / 60;
        if (d < touching) f += (touching - d) * 0.9;
        const want = touching + 90 / (1 + pull[i][j]);
        if (pull[i][j]) f -= Math.min(Math.sqrt(pull[i][j]), 3.2) * Math.max(0, d - want) * 0.03;
        const ux = dx / d;
        const uy = dy / d;
        move[i].x -= ux * f; move[i].y -= uy * f;
        move[j].x += ux * f; move[j].y += uy * f;
      }
      move[i].x += (width / 2 - pos[i].x) * 0.012;
      move[i].y += (height / 2 - pos[i].y) * 0.02;
    }
    for (let i = 0; i < n; i++) {
      const len = Math.hypot(move[i].x, move[i].y) || 1;
      const cap = 14 * cool + 0.5;
      const k = Math.min(1, cap / len);
      pos[i].x = Math.min(width - pad - r[i], Math.max(pad + r[i], pos[i].x + move[i].x * k));
      pos[i].y = Math.min(height - pad - r[i], Math.max(pad + r[i], pos[i].y + move[i].y * k));
    }
  }
  // Spread the result over the whole picture. Moving the centres further apart cannot make two circles overlap.
  const rMax = Math.max(...r);
  const span = (axis, size) => {
    const lo = Math.min(...pos.map((p) => p[axis]));
    const hi = Math.max(...pos.map((p) => p[axis]));
    return hi - lo < 1 ? () => size / 2 : (v) => pad + rMax + ((v - lo) / (hi - lo)) * (size - 2 * (pad + rMax));
  };
  const sx = span("x", width);
  const sy = span("y", height);
  return clusters.map((c, i) => ({ ...c, x: Math.round(sx(pos[i].x)), y: Math.round(sy(pos[i].y)), r: r[i] }));
}

// ---- One theme in detail --------------------------------------------------------------------------------------------------------------

export function adjacency(links) {
  const adj = new Map();
  for (const [a, b] of links) {
    (adj.get(a) ?? adj.set(a, []).get(a)).push(b);
    (adj.get(b) ?? adj.set(b, []).get(b)).push(a);
  }
  return adj;
}

// The two columns of a theme: kind "a" on the left, kind "b" on the right. Above, the members that are joined to each other inside the theme, ordered so the lines cross
// as little as they can. Below a divider, the members with no line inside the theme (their links are in other themes, or not made yet), each with room for a note.
export function detailLayout(map, clusterId, { rowH = 30, looseH = 42, top = 8, capH = 40 } = {}) {
  const here = (kind) => map.nodes.filter((n) => n.cluster === clusterId && n.kind === kind).sort((x, y) => x.label.localeCompare(y.label));
  const all = { a: here("a"), b: here("b") };
  const inLeft = new Set(all.a.map((n) => n.id));
  const inRight = new Set(all.b.map((n) => n.id));
  const pairs = map.links.filter(([a, b]) => inLeft.has(a) && inRight.has(b));
  const adj = adjacency(pairs);
  let left = all.a.filter((n) => adj.has(n.id));
  let right = all.b.filter((n) => adj.has(n.id));
  const looseLeft = all.a.filter((n) => !adj.has(n.id));
  const looseRight = all.b.filter((n) => !adj.has(n.id));

  const order = (list, other) => {
    const rank = new Map(other.map((n, i) => [n.id, i]));
    const centre = (n) => {
      const ranks = (adj.get(n.id) ?? []).map((id) => rank.get(id)).filter((v) => v !== undefined);
      return ranks.length ? ranks.reduce((s, v) => s + v, 0) / ranks.length : Infinity;
    };
    return [...list].map((n, i) => ({ n, c: centre(n), i })).sort((x, y) => x.c - y.c || x.i - y.i).map((x) => x.n);
  };
  for (let i = 0; i < 6; i++) {
    right = order(right, left);
    left = order(left, right);
  }

  const rows = Math.max(left.length, right.length);
  const inner = Math.max(0, (rows - 1) * rowH);
  const first = top + rowH / 2;
  // The longer column is spread evenly. The shorter one sits level with the middle of what each of its members is joined to, kept a row apart.
  const even = (list) => list.map((n, i) => ({ node: n, y: first + (list.length > 1 ? (i * inner) / (list.length - 1) : inner / 2) }));
  const level = (list, fixed) => {
    const want = list.map((n) => {
      const ys = (adj.get(n.id) ?? []).map((id) => fixed.get(id)).filter((v) => v !== undefined);
      return ys.length ? ys.reduce((s, v) => s + v, 0) / ys.length : null;
    });
    let prev = first - rowH;
    const ys = want.map((w) => (prev = Math.max(w ?? prev + rowH, prev + rowH)));
    const last = first + inner;
    for (let i = ys.length - 1; i >= 0; i--) ys[i] = Math.min(ys[i], last - (ys.length - 1 - i) * rowH);
    return list.map((n, i) => ({ node: n, y: ys[i] }));
  };
  const anchorLeft = left.length >= right.length;
  const anchored = even(anchorLeft ? left : right);
  const fixed = new Map(anchored.map((r) => [r.node.id, r.y]));
  const moved = level(anchorLeft ? right : left, fixed);
  const linkedLeft = anchorLeft ? anchored : moved;
  const linkedRight = anchorLeft ? moved : anchored;

  const blockEnd = rows ? top + rows * rowH : top;
  const hasLoose = looseLeft.length + looseRight.length > 0;
  const dividerY = hasLoose ? blockEnd + 8 : null;
  const captionY = hasLoose ? blockEnd + 26 : null;
  const looseTop = hasLoose ? blockEnd + capH : blockEnd;
  const spread = (list) => list.map((n, i) => ({ node: n, y: looseTop + i * looseH + looseH / 2 - 4, loose: true }));
  const l = [...linkedLeft, ...spread(looseLeft)];
  const r = [...linkedRight, ...spread(looseRight)];
  const y = new Map([...l, ...r].map((row) => [row.node.id, row.y]));
  const bottom = hasLoose ? looseTop + Math.max(looseLeft.length, looseRight.length) * looseH : blockEnd;
  return { left: l, right: r, lines: pairs.map(([a, b]) => ({ a, b, y1: y.get(a), y2: y.get(b) })), height: bottom + top, dividerY, captionY, hasLoose };
}

