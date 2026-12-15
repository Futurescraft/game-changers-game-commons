import fs from "node:fs";
import path from "node:path";

const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));

// Turns a file from Play (a session draft, or a submission that holds one) into a session bundle folder under data/sessions.
// The times already come from the facilitator's clock when it was started; the recording link, the transcript and the review are still to do.
export function initFromDraft(root, file, { slug } = {}) {
  const doc = readJson(file);
  const draft = doc.format === "gc-session-submission" ? doc.draft : doc;
  if (draft?.format !== "gc-session-draft") throw new Error("This is not a Play session draft or submission file.");

  const name = slug || draft.session.slug;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Error(`"${name}" is not a usable slug (lowercase words joined by hyphens).`);
  const dir = path.join(root, "data/sessions", name);
  if (fs.existsSync(dir)) throw new Error(`data/sessions/${name} already exists; choose another slug.`);

  const session = structuredClone(draft.session);
  const movesDoc = structuredClone(draft.moves);
  session.slug = name;
  movesDoc.session = name;
  movesDoc.moves.forEach((m, i) => { m.id = `${name}-m${String(i + 1).padStart(2, "0")}`; });

  const recording = { id: "main", platform: "other", url: "https://example.org/recording-to-be-added", needs_verification: true };
  const written = [];
  fs.mkdirSync(dir, { recursive: true });
  if (typeof doc.transcript === "string" && doc.transcript.trim()) {
    fs.writeFileSync(path.join(dir, "transcript.txt"), `${doc.transcript.trim()}\n`);
    recording.transcript_untimed = "transcript.txt";
    written.push("transcript.txt");
  }
  session.recordings = [recording];
  if (doc.notes) session.notes = String(doc.notes);
  session.provenance = {
    tool: "gc-session init",
    sources: ["a Play session draft"],
    mirror: doc.mirror?.by ?? null,
    timing: draft.timing ?? null,
    note: draft.timing
      ? "Move times come from the facilitator's session clock and count from the start of the recording, or of the session when there was none. Put the real recording link in recordings[0]."
      : "The clock was not started, so the moves have no times yet."
  };

  fs.writeFileSync(path.join(dir, "session.json"), `${JSON.stringify(session, null, 2)}\n`);
  fs.writeFileSync(path.join(dir, "moves.json"), `${JSON.stringify(movesDoc, null, 2)}\n`);
  written.unshift("session.json", "moves.json");
  return { dir, written, moves: movesDoc.moves.length, timed: movesDoc.moves.filter((m) => m.start_seconds != null).length };
}
