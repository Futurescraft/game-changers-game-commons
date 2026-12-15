import fs from "node:fs";
import path from "node:path";
import { normalizeText, parseVtt } from "./text.mjs";

const WINDOW_SECONDS = 45;
const STOP = new Set("a an and are as at be been but by can for from had has have he her his how i if in into is it its just like more most no not of on one or our out so than that the their them then there these they this those to up us was we were what when which who will with would you your".split(" "));

// Crude stemmer so "fragmented"/"fragmentation" and "networks"/"network" meet.
function stem(word) {
  return word.replace(/(ations?|ation|ments?|ings?|ness|ities|ity|ally|ly|ed|es|s)$/, "");
}

function contentTokens(text) {
  return normalizeText(text).split(" ").filter((w) => w.length > 2 && !STOP.has(w)).map(stem).filter((w) => w.length > 2);
}

// Weighted coverage: how much of a card's rare vocabulary shows up in a window of speech.
// Players often paraphrase rather than read the card, so exact wording is not required.
export function detectMoves({ cues, cards, teams, recordingId = "main", offsetSeconds = 0, threshold = 0.5, minGapSeconds = 120 }) {
  const cueTokens = cues.map((c) => contentTokens(c.text));
  const windows = cues.map((c, i) => {
    const tokens = new Set();
    let first = new Map();
    for (let j = i; j < cues.length && cues[j].start <= c.start + WINDOW_SECONDS; j += 1) {
      cueTokens[j].forEach((t) => {
        tokens.add(t);
        if (!first.has(t)) first.set(t, j);
      });
    }
    return { tokens, first };
  });

  const df = new Map();
  windows.forEach((w) => w.tokens.forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  const idf = (t) => Math.log((windows.length + 1) / ((df.get(t) || 0) + 1));

  const hits = [];
  cards.filter((c) => c.type !== "wildcard").forEach((card) => {
    const target = [...new Set(contentTokens(card.text))];
    if (target.length < 3) return;
    const total = target.reduce((s, t) => s + idf(t), 0);
    let best = null;
    windows.forEach((w, i) => {
      const matched = target.filter((t) => w.tokens.has(t));
      const score = matched.reduce((s, t) => s + idf(t), 0) / total;
      if (!best || score > best.score) best = { score, cue: Math.min(...matched.map((t) => w.first.get(t))) , i };
    });
    if (best && best.score >= threshold && Number.isFinite(best.cue)) hits.push({ card, score: best.score, start: cues[best.cue].start + offsetSeconds });
  });

  // Moves are minutes long: when several cards match the same stretch, keep the strongest.
  hits.sort((a, b) => b.score - a.score);
  const kept = [];
  hits.forEach((h) => {
    if (!kept.some((k) => Math.abs(k.start - h.start) < minGapSeconds)) kept.push(h);
  });
  kept.sort((a, b) => a.start - b.start);

  const teamForType = { challenge: teams[0]?.id || null, intervention: teams[1]?.id || null };
  return kept.map((h, i) => ({
    id: `draft-m${String(i + 1).padStart(2, "0")}`,
    order: i + 1,
    round: null,
    recording: recordingId,
    start_seconds: Math.round(h.start),
    end_seconds: null,
    card: h.card.id,
    field: { buzzword: null, arena: null },
    player: null,
    team: teamForType[h.card.type] || null,
    score: null,
    quote: null,
    quote_source: null,
    status: "draft",
    provenance: {
      source: "detect",
      confidence: Number(h.score.toFixed(2)),
      inferred: ["team"],
      notes: ["card found by matching its text in the transcript; field, player and score need a human"]
    }
  }));
}

// Compares detected moves with a confirmed set. A match is the same card within `tolerance` seconds.
export function evaluateDetection(detected, confirmed, tolerance = 20) {
  const truth = confirmed.filter((m) => m.card && m.start_seconds != null);
  const matched = new Set();
  const errors = [];
  let truePositives = 0;
  detected.forEach((d) => {
    const hit = truth.find((t) => !matched.has(t.id) && t.card === d.card && Math.abs(t.start_seconds - d.start_seconds) <= tolerance);
    if (hit) {
      matched.add(hit.id);
      truePositives += 1;
      errors.push(d.start_seconds - hit.start_seconds);
    }
  });
  const sorted = errors.map(Math.abs).sort((a, b) => a - b);
  return {
    detected: detected.length,
    confirmed: truth.length,
    truePositives,
    precision: detected.length ? truePositives / detected.length : 0,
    recall: truth.length ? truePositives / truth.length : 0,
    medianAbsErrorSeconds: sorted.length ? sorted[Math.floor(sorted.length / 2)] : null,
    missed: truth.filter((t) => !matched.has(t.id)).map((t) => `${t.id} ${t.card} @${t.start_seconds}s`),
    extra: detected.filter((d) => !truth.some((t) => matched.has(t.id) && t.card === d.card && Math.abs(t.start_seconds - d.start_seconds) <= tolerance)).map((d) => `${d.card} @${d.start_seconds}s (${d.provenance.confidence})`)
  };
}

export function runDetect(root, bundleDir, { threshold = 0.5, out, compare = false } = {}) {
  const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
  const session = readJson(path.join(bundleDir, "session.json"));
  const recording = session.recordings.find((r) => r.transcript);
  if (!recording) throw new Error("No recording with a timed transcript (.vtt) in session.json");
  const cues = parseVtt(fs.readFileSync(path.join(bundleDir, recording.transcript), "utf8"));
  const cards = readJson(path.join(root, "data/cards/cards.json"));
  const detected = detectMoves({ cues, cards, teams: session.teams, recordingId: recording.id, offsetSeconds: recording.offset_seconds || 0, threshold });
  const target = out || path.join(bundleDir, "moves.draft.json");
  fs.writeFileSync(target, `${JSON.stringify({ schema_version: 1, session: session.slug, moves: detected }, null, 2)}\n`);
  const result = { target, detected: detected.length };
  if (compare) result.evaluation = evaluateDetection(detected, readJson(path.join(bundleDir, "moves.json")).moves);
  return result;
}
