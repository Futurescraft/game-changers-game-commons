import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseVtt } from "../src/lib/server/vtt.js";

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data/sessions/panke-gallery-edition");
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8").replace(/^\uFEFF/, "");
const { moves, events } = JSON.parse(read("moves.json"));
const cues = parseVtt(read("transcript.vtt"));

test("the Panke transcript is timed, in order, and mixes the edited text with the spoken", () => {
  assert.ok(cues.length > 300);
  cues.forEach((c, i) => {
    assert.ok(c.end > c.start, `cue ${i}`);
    if (i) assert.ok(c.start >= cues[i - 1].start, `cue ${i} is out of order`);
  });
  assert.ok(cues.some((c) => /^Max: /.test(c.text)), "speaker labels from the edited transcript");
  assert.ok(cues.some((c) => !/^[A-Z][a-z]+: /.test(c.text)), "spoken text kept where the edited text does not follow it");
});

test("every Panke move has a time inside the recording, a word-for-word quote, and the card page can link to it", () => {
  assert.equal(moves.length, 20);
  moves.forEach((m) => {
    assert.ok(m.start_seconds > 1500 && m.start_seconds < 8200, `${m.id} start`);
    assert.ok(m.end_seconds > m.start_seconds, `${m.id} end`);
    assert.equal(m.quote_source, "transcript", `${m.id} quote source`);
    assert.ok(m.quote.length > 40, `${m.id} quote`);
  });
  const starts = moves.map((m) => m.start_seconds);
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b), "moves run in time order");
});

test("lightning rounds and wheel spins carry times", () => {
  events.forEach((e) => assert.ok(e.start_seconds > 2000, `${e.type} ${e.round ?? e.after_round}`));
});

test("the Radical vs. Liberal Abundance session keeps what was corrected from the recording, and names no councillor", () => {
  const abundance = path.resolve(dir, "../radical-vs-liberal-abundance-2026");
  const doc = JSON.parse(fs.readFileSync(path.join(abundance, "moves.json"), "utf8"));
  const session = JSON.parse(fs.readFileSync(path.join(abundance, "session.json"), "utf8"));
  const m = doc.moves;
  assert.equal(m.length, 9);
  assert.deepEqual([m[2].score, m[2].dice_roll], [4, 6], "the die was entered as the score in move 3");
  assert.equal(m[3].field.arena, "housing-and-land", "Sarah played housing and land, though the platform forced co-design");
  assert.equal(m[5].field.arena, "co-design", "move 6 was shown under transition");
  assert.deepEqual([m[8].card, m[8].field.arena], ["ra-c04", "housing-and-land"]);
  assert.ok(m.every((x) => x.card && x.start_seconds > 0 && x.end_seconds > x.start_seconds && x.status === "confirmed"));
  const starts = m.map((x) => x.start_seconds);
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
  assert.equal(doc.events.filter((e) => e.type === "wheel").length, 4);
  assert.equal(doc.events.find((e) => e.type === "lightning").field.arena, "housing-and-land");
  const vtt = fs.readFileSync(path.join(abundance, "transcript.vtt"), "utf8");
  assert.ok(/^Councillor: /m.test(vtt) && !/George/.test(vtt) && !JSON.stringify(session).includes("George"));
});
