import fs from "node:fs";
import path from "node:path";
import { normalizeText, slugify, parseClock, formatClock } from "./text.mjs";
import { makeResolver } from "./vocab.mjs";

const COLUMNS = ["id", "round", "time", "card", "arena", "player", "team", "score", "dice_roll", "quote", "status"];

const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));

function cell(value) {
  const s = value == null ? "" : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// Minimal RFC 4180 parser: quoted fields, doubled quotes, embedded newlines.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i += 1;
      row.push(field); field = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

export function exportCsv(root, bundleDir, outFile) {
  const doc = readJson(path.join(bundleDir, "moves.json"));
  const arenas = new Map(readJson(path.join(root, "data/vocabulary/arenas.json")).map((a) => [a.id, a.name]));
  const lines = [COLUMNS.join(",")];
  doc.moves.forEach((m) => {
    lines.push([
      m.id, m.round ?? "", m.start_seconds == null ? "" : formatClock(m.start_seconds), m.card ?? "",
      m.field?.arena ? arenas.get(m.field.arena) || m.field.arena : "", m.player ?? "", m.team ?? "",
      m.score ?? "", m.dice_roll ?? "", m.quote ?? "", m.status
    ].map(cell).join(","));
  });
  fs.writeFileSync(outFile, `${lines.join("\n")}\n`);
  return doc.moves.length;
}

// Applies a reviewed CSV to moves.json. Rows with a known id update that move; rows without one add a move.
export function importCsv(root, bundleDir, csvFile) {
  const session = readJson(path.join(bundleDir, "session.json"));
  const movesPath = path.join(bundleDir, "moves.json");
  const doc = readJson(movesPath);
  const cards = readJson(path.join(root, "data/cards/cards.json"));
  const vocab = {
    buzzwords: readJson(path.join(root, "data/vocabulary/buzzwords.json")),
    arenas: readJson(path.join(root, "data/vocabulary/arenas.json")),
    aliases: readJson(path.join(root, "data/vocabulary/aliases.json"))
  };
  const resolver = makeResolver(vocab);
  const problems = [];

  const [header, ...rows] = parseCsv(fs.readFileSync(csvFile, "utf8"));
  const col = Object.fromEntries(header.map((h, i) => [h.trim().toLowerCase(), i]));
  if (col.id === undefined && col.time === undefined) throw new Error("CSV needs at least an 'id' or 'time' column");
  const get = (r, name) => (col[name] === undefined ? "" : (r[col[name]] || "").trim());

  const byId = new Map(doc.moves.map((m) => [m.id, m]));
  const resolveCard = (v) => {
    if (!v) return null;
    const hit = cards.find((c) => c.id === v) || cards.find((c) => normalizeText(c.title) === normalizeText(v));
    if (!hit) problems.push(`unknown card "${v}"`);
    return hit ? hit.id : null;
  };
  const resolveTeam = (v) => {
    if (!v) return null;
    const hit = session.teams.find((t) => t.id === slugify(v) || normalizeText(t.name) === normalizeText(v));
    if (!hit) problems.push(`unknown team "${v}"`);
    return hit ? hit.id : null;
  };
  const resolvePlayer = (v) => {
    if (!v) return null;
    const key = normalizeText(v);
    for (const t of session.teams) for (const p of t.players) if ([p.name, ...(p.aliases || [])].some((n) => normalizeText(n) === key)) return p.name;
    problems.push(`player "${v}" is not on the roster (kept as typed)`);
    return v;
  };

  let added = 0;
  let updated = 0;
  rows.forEach((r, i) => {
    const id = get(r, "id");
    const existing = id ? byId.get(id) : null;
    const time = get(r, "time");
    const seconds = time ? parseClock(time) : null;
    if (time && seconds === null) problems.push(`row ${i + 2}: cannot read time "${time}"`);
    const arenaName = get(r, "arena");
    const arena = arenaName ? resolver.arena(arenaName) : null;
    if (arenaName && !arena) problems.push(`row ${i + 2}: unknown arena "${arenaName}"`);
    const wedge = arena ? session.board.wedges.find((w) => w.arenas.includes(arena.id)) : null;
    if (arena && !wedge) problems.push(`row ${i + 2}: arena "${arenaName}" is not on this board`);
    const num = (name) => (get(r, name) === "" ? null : Number(get(r, name)));
    const quote = get(r, "quote") || null;

    const base = existing || {
      id: "", order: 0, round: null, recording: session.recordings[0].id, start_seconds: null, end_seconds: null, card: null,
      field: { buzzword: null, arena: null }, player: null, team: null, score: null, dice_roll: null, quote: null, quote_source: null,
      status: "draft", provenance: { source: "human", confidence: 1 }
    };
    const merged = {
      ...base,
      round: get(r, "round") === "" ? base.round : num("round"),
      start_seconds: time ? seconds : base.start_seconds,
      card: get(r, "card") === "" ? base.card : resolveCard(get(r, "card")),
      field: arenaName ? { buzzword: wedge?.buzzword || null, arena: arena?.id || null } : base.field,
      player: get(r, "player") === "" ? base.player : resolvePlayer(get(r, "player")),
      team: get(r, "team") === "" ? base.team : resolveTeam(get(r, "team")),
      score: get(r, "score") === "" ? base.score : num("score"),
      dice_roll: get(r, "dice_roll") === "" ? base.dice_roll : num("dice_roll"),
      quote: quote ?? base.quote,
      quote_source: quote && quote !== base.quote ? "manual" : base.quote_source,
      status: get(r, "status") || base.status
    };
    if (existing) {
      if (JSON.stringify(merged) !== JSON.stringify(base)) {
        merged.provenance = { ...base.provenance, notes: [...(base.provenance.notes || []), "edited via CSV"] };
        updated += 1;
      }
      byId.set(id, merged);
    } else {
      added += 1;
      byId.set(`new-${added}`, merged);
    }
  });

  // Existing moves keep their relative order within a round (untimed ones included); new rows follow them, by time.
  const slug = session.slug;
  const all = [...byId.values()].sort((a, b) => (a.round ?? 99) - (b.round ?? 99)
    || (a.id && b.id ? a.order - b.order : a.id ? -1 : b.id ? 1 : (a.start_seconds ?? 1e9) - (b.start_seconds ?? 1e9)));
  const used = new Set(all.map((m) => m.id).filter(Boolean));
  let next = 1;
  all.forEach((m, i) => {
    if (!m.id) {
      while (used.has(`${slug}-m${String(next).padStart(2, "0")}`)) next += 1;
      m.id = `${slug}-m${String(next).padStart(2, "0")}`;
      used.add(m.id);
    }
    m.order = i + 1;
  });

  fs.writeFileSync(movesPath, `${JSON.stringify({ ...doc, moves: all }, null, 2)}\n`);
  return { added, updated, total: all.length, problems };
}
