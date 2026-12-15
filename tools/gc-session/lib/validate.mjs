import fs from "node:fs";
import path from "node:path";
import Ajv from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { normalizeText } from "./text.mjs";

function loadSchema(root, name) {
  return JSON.parse(fs.readFileSync(path.join(root, "schemas", name), "utf8"));
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
}

export function loadReference(root) {
  const cards = readJson(path.join(root, "data/cards/cards.json"));
  const buzzwords = readJson(path.join(root, "data/vocabulary/buzzwords.json"));
  const arenas = readJson(path.join(root, "data/vocabulary/arenas.json"));
  return {
    cardIds: new Set(cards.map((c) => c.id)),
    buzzwordIds: new Set(buzzwords.map((b) => b.id)),
    arenaIds: new Set(arenas.map((a) => a.id))
  };
}

// Returns { errors, warnings } for one session bundle directory.
export function validateBundle(root, bundleDir, reference = loadReference(root)) {
  const errors = [];
  const warnings = [];
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const checkSession = ajv.compile(loadSchema(root, "session.schema.json"));
  const checkMoves = ajv.compile(loadSchema(root, "moves.schema.json"));

  const sessionFile = path.join(bundleDir, "session.json");
  const movesFile = path.join(bundleDir, "moves.json");
  if (!fs.existsSync(sessionFile)) return { errors: ["session.json missing"], warnings };
  if (!fs.existsSync(movesFile)) return { errors: ["moves.json missing"], warnings };

  const session = readJson(sessionFile);
  const movesDoc = readJson(movesFile);
  const fmt = (errs) => errs.map((e) => `${e.instancePath || "/"} ${e.message}`);
  if (!checkSession(session)) errors.push(...fmt(checkSession.errors).map((e) => `session.json: ${e}`));
  if (!checkMoves(movesDoc)) errors.push(...fmt(checkMoves.errors).map((e) => `moves.json: ${e}`));
  if (errors.length) return { errors, warnings };

  if (movesDoc.session !== session.slug) errors.push(`moves.json session "${movesDoc.session}" does not match slug "${session.slug}"`);
  if (path.basename(bundleDir) !== session.slug) warnings.push(`folder name "${path.basename(bundleDir)}" differs from slug "${session.slug}"`);

  if (session.board.wedges.length !== session.board.size_wedges) {
    errors.push(`board has ${session.board.wedges.length} wedges but size_wedges is ${session.board.size_wedges}`);
  }
  const boardArenas = new Set();
  session.board.wedges.forEach((w, i) => {
    if (!reference.buzzwordIds.has(w.buzzword)) errors.push(`wedge ${i + 1}: unknown buzzword "${w.buzzword}"`);
    w.arenas.forEach((a) => {
      boardArenas.add(a);
      if (!reference.arenaIds.has(a)) errors.push(`wedge ${i + 1}: unknown arena "${a}"`);
    });
  });

  const teamIds = new Set(session.teams.map((t) => t.id));
  const recordingIds = new Set(session.recordings.map((r) => r.id));
  const rosterNames = new Set(session.teams.flatMap((t) => t.players.flatMap((p) => [p.name, ...(p.aliases || [])]).map(normalizeText)));
  session.recordings.forEach((r) => {
    for (const key of ["transcript", "transcript_untimed"]) {
      if (r[key] && !fs.existsSync(path.join(bundleDir, r[key]))) errors.push(`recording ${r.id}: ${key} file "${r[key]}" missing`);
    }
    if (r.needs_verification) warnings.push(`recording ${r.id}: URL flagged needs_verification`);
  });
  Object.entries(session.assets || {}).forEach(([k, f]) => {
    if (!fs.existsSync(path.join(bundleDir, f))) errors.push(`asset ${k}: "${f}" missing`);
  });

  const seenIds = new Set();
  let previous = -1;
  movesDoc.moves.forEach((m, i) => {
    const label = `${m.id}`;
    if (seenIds.has(m.id)) errors.push(`${label}: duplicate id`);
    seenIds.add(m.id);
    if (m.order !== i + 1) errors.push(`${label}: order ${m.order} should be ${i + 1}`);
    if (!recordingIds.has(m.recording)) errors.push(`${label}: unknown recording "${m.recording}"`);
    if (m.card && !reference.cardIds.has(m.card)) errors.push(`${label}: unknown card "${m.card}"`);
    if (!m.card && !m.card_unknown) warnings.push(`${label}: no card resolved${m.card_hint ? ` (hint: "${m.card_hint}")` : ""}`);
    if (m.team && !teamIds.has(m.team)) errors.push(`${label}: unknown team "${m.team}"`);
    if (m.player && !rosterNames.has(normalizeText(m.player))) warnings.push(`${label}: player "${m.player}" not on roster`);
    if (m.field?.arena && !reference.arenaIds.has(m.field.arena)) errors.push(`${label}: unknown arena "${m.field.arena}"`);
    if (m.field?.arena && !boardArenas.has(m.field.arena)) errors.push(`${label}: arena "${m.field.arena}" is not on the session board`);
    if (m.field?.buzzword && !reference.buzzwordIds.has(m.field.buzzword)) errors.push(`${label}: unknown buzzword "${m.field.buzzword}"`);
    if (m.start_seconds == null) {
      warnings.push(`${label}: no timestamp yet`);
    } else {
      if (m.start_seconds < previous) warnings.push(`${label}: start time goes backwards`);
      previous = m.start_seconds;
    }
    if (m.end_seconds != null && (m.start_seconds == null || m.end_seconds <= m.start_seconds)) errors.push(`${label}: end_seconds must be after a known start_seconds`);
    if (m.status === "confirmed") {
      for (const key of ["card", "player", "team", "score"]) {
        if (m[key] == null && !(key === "card" && m.card_unknown)) warnings.push(`${label}: confirmed but ${key} is empty`);
      }
    }
  });

  (movesDoc.events || []).forEach((e, i) => {
    const label = `event ${i + 1} (${e.type})`;
    if (e.winner && !teamIds.has(e.winner)) errors.push(`${label}: unknown team "${e.winner}"`);
    if (e.field?.arena && !boardArenas.has(e.field.arena)) errors.push(`${label}: arena "${e.field.arena}" is not on the session board`);
    if (e.recording && !recordingIds.has(e.recording)) errors.push(`${label}: unknown recording "${e.recording}"`);
  });

  return { errors, warnings };
}

export function validateAll(root, sessionsDir = path.join(root, "data/sessions")) {
  const reference = loadReference(root);
  return fs.readdirSync(sessionsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
    .map((d) => ({ slug: d.name, ...validateBundle(root, path.join(sessionsDir, d.name), reference) }));
}
