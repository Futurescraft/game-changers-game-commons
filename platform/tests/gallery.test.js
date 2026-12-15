import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
const gov = JSON.parse(fs.readFileSync(path.join(dataDir, "mock/governance.json"), "utf8"));
const cards = JSON.parse(fs.readFileSync(path.join(dataDir, "cards/cards.json"), "utf8"));
const list = Array.isArray(cards) ? cards : (cards.cards ?? Object.values(cards));

test("every patronage artwork carries its prompt, its author and source, and the artwork is separate from the text", () => {
  for (const p of gov.patronage) {
    assert.ok(p.text && ["challenge", "intervention", "wildcard"].includes(p.type), p.id);
    assert.ok(p.prompt?.by && p.prompt?.kind, `${p.id} names who wrote the prompt`);
    assert.ok(p.artist?.handle && p.image && p.artwork?.kind, `${p.id} names the artist and has artwork`);
    if (p.edition) assert.ok(p.prompt.quote && p.prompt.location, `${p.id} cites its source`);
  }
});

test("every gallery picture is an existing, credited work, found on disk, held inside a card-shaped frame, and used once", () => {
  const seen = new Set();
  const root = path.resolve(dataDir, "../assets");
  for (const p of gov.patronage) {
    assert.ok(p.showcase?.title && p.showcase?.creator && p.showcase?.licence && /^https:\/\//.test(p.showcase?.source_url ?? ""), `${p.id} credits its picture`);
    assert.ok(fs.existsSync(path.join(root, p.image)), `${p.id}: ${p.image} exists`);
    assert.ok(!seen.has(p.image), `${p.id} does not reuse a picture`);
    seen.add(p.image);
    assert.ok(!p.placeholder_art, `${p.id} is no longer a placeholder`);
    if (p.focus) assert.ok(p.focus.length === 2 && p.focus.every((n) => n >= 0 && n <= 100), `${p.id} focus is in percent`);
  }
});

test("every prompt in the gallery says where it comes from, from a few kinds of origin", () => {
  const kinds = new Set(gov.patronage.map((p) => p.prompt.kind));
  for (const k of ["book", "community", "commissioned", "curator", "event", "researcher"]) assert.ok(kinds.has(k), `an example from a ${k}`);
  for (const p of gov.patronage) assert.ok(!/^commissioned by|^community open call$/i.test(p.prompt.by), `${p.id}: the prompt is credited to someone, not to a process`);
});

test("every wildcard in the gallery proposes an effect that is one of the game's mechanics", () => {
  const mech = JSON.parse(fs.readFileSync(path.join(dataDir, "rules/wildcard-mechanics.json"), "utf8").replace(/^\uFEFF/, "")).mechanics;
  const wildcards = gov.patronage.filter((p) => p.type === "wildcard");
  assert.ok(wildcards.length >= 4);
  for (const p of wildcards) {
    const m = mech.find((x) => x.id === p.effect?.mechanic);
    assert.ok(m, `${p.id} proposes a real mechanic`);
    assert.equal(p.effect.name, m.name, p.id);
    assert.ok(p.effect.text && p.effect.why, `${p.id} says what it does and why`);
  }
});

test("the Radical vs. Liberal Abundance Edition set has two challenges and two interventions from the book", () => {
  const set = gov.patronage.filter((p) => p.edition?.includes("Games Transformed 2026"));
  assert.equal(set.filter((p) => p.type === "challenge").length, 2);
  assert.equal(set.filter((p) => p.type === "intervention").length, 2);
  for (const p of set) {
    assert.match(p.prompt.note, /Keir Milburn/);
    assert.match(p.prompt.label, /Radical Abundance/);
    assert.equal(p.branch_fund, "radical-abundance");
  }
});

test("the Pekko card has a commissioned rendition waiting, tied to the published card", () => {
  const target = gov.patronage.find((p) => p.for_card === "intervention-19");
  assert.ok(target, "a rendition is waiting");
  const card = list.find((c) => c.id === "intervention-19");
  assert.equal(card.author, "Pekko Koskinen");
  assert.equal(target.text, card.text);
  assert.equal(target.prompt.by, "Pekko Koskinen");
});
