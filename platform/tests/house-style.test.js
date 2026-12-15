import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
const read = (...p) => fs.readFileSync(path.join(dataDir, ...p), "utf8").replace(/^\uFEFF/, "");
const json = (...p) => JSON.parse(read(...p));

// Learn pages written by hand. The funding page and the license draft keep their own register.
const DOCS = ["01-pitch.md", "02-platform-manual.md", "03-game-manual.md", "04-layers.md", "06-vision.md", "08-prompts-and-artwork.md"];
const UI = ["home", "learn", "program", "layout", "browse", "editions", "me", "cards", "shelf"];
const SESSIONS = ["commons-to-nfts-2022", "matadero-medialab-2025", "panke-gallery-edition", "regen-alliances-edition", "radical-vs-liberal-abundance-2026"];

async function uiStrings() {
  const out = [];
  for (const name of UI) {
    const mod = (await import(`../src/lib/i18n/ui/${name}.js`)).default;
    for (const [key, text] of Object.entries(mod.en)) out.push([`${name}.js ${key}`, text]);
  }
  return out;
}

function strings(value, at = "") {
  if (typeof value === "string") return [[at, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${at}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => (k === "_comment" ? [] : strings(v, `${at}.${k}`)));
  return [];
}

async function authoredText() {
  const docs = DOCS.map((f) => [f, read("knowledge", f)]);
  const series = strings(json("program", "series.json"), "series.json");
  const sessions = SESSIONS.flatMap((slug) => {
    const s = json("sessions", slug, "session.json");
    return ["location", "blurb", "summary", "notes", "credits"].map((k) => [`${slug} ${k}`, s[k] ?? ""]);
  });
  return [...docs, ...series, ...sessions, ...(await uiStrings())];
}

test("authored English text has no semicolons", async () => {
  const hits = (await authoredText()).filter(([, text]) => text.includes(";")).map(([where]) => where);
  assert.deepEqual(hits, []);
});

test("the two teams are the status quo team and the transformation team, never the first and the second", async () => {
  const ruleText = [
    ...Object.entries(json("rules", "wildcard-mechanics.json").targets),
    ...[...read("cards", "scenarios.json").matchAll(/"in_game_effect": "([^"]*)"/g)].map((m) => ["scenarios", m[1]]),
    ...strings(json("cards", "wildcard-effects.json"), "wildcard-effects")
  ];
  const hits = [...(await authoredText()), ...ruleText].filter(([, text]) => /\b(first|second) team/i.test(text)).map(([where]) => where);
  assert.deepEqual(hits, []);
});

test("the Radical vs. Liberal Abundance session was at Proposition Bethnal Green, and its prose claims nothing about the lightning round", () => {
  const s = json("sessions", "radical-vs-liberal-abundance-2026", "session.json");
  assert.match(s.location, /^Proposition Bethnal Green, London/);
  assert.doesNotMatch([s.blurb, s.summary, s.notes].join(" "), /East London|could not call|lightning/);
  assert.match(s.blurb, /Team Liberal Abundance .* against Team Radical Abundance/);
});

test("the event on the landing page has its poster, with a description, and no drinks and snacks", () => {
  const event = json("program", "series.json").events.find((e) => e.id === "another-world-is-playable-2026-12-11");
  assert.ok(event.image_alt.length > 20);
  assert.ok(fs.existsSync(path.resolve(dataDir, "..", event.image)), "the poster file exists");
  assert.doesNotMatch(`${event.blurb} ${event.text}`, /drinks/);
  assert.match(event.text, /世界還有別的玩法 \(There are other ways to play the game of life\)/);
});
