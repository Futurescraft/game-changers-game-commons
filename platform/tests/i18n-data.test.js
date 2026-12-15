import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { overlay, readTranslation, readLock, hash, OVERLAYS, readEnglishData, cardSources, localiseCards, wordLeaves } from "../src/lib/server/translate.js";
import { config } from "../src/lib/server/config.js";

const dataDir = config.dataDir;
const LANGS = ["es", "zh-Hant"];

// English leads and translations catch up in batches: nothing here requires a translation to exist or to be current.
// What must hold is that whatever exists is well-formed, never lands on the wrong English, and never changes logic fields.

test("a translated Learn document keeps the English slug and has a title", () => {
  const slug = (file) => fs.readFileSync(file, "utf8").match(/^slug:\s*(.+)$/m)?.[1].trim();
  for (const lang of LANGS) {
    const dir = path.join(dataDir, "knowledge", lang);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md"))) {
      const english = path.join(dataDir, "knowledge", f);
      if (!fs.existsSync(english)) continue; // the English page was removed; the status report lists it as an orphan
      assert.equal(slug(path.join(dir, f)), slug(english), `${lang}/${f} slug`);
      assert.match(fs.readFileSync(path.join(dir, f), "utf8"), /^title:\s*\S/m, `${lang}/${f} has a title`);
    }
  }
});

test("card translations are strings in known fields", () => {
  for (const lang of LANGS) {
    const tr = readTranslation("cards.json", lang) ?? {};
    for (const [id, fields] of Object.entries(tr)) {
      for (const [field, value] of Object.entries(fields)) {
        assert.ok(["title", "text", "in_game_effect", "scenario_label"].includes(field), `${lang} ${id}: unknown field ${field}`);
        assert.equal(typeof value, "string", `${lang} ${id}.${field}`);
      }
    }
  }
});

test("data overlays never add keys and leave the fields that code compares alone", () => {
  const keys = (v, base = "") => (v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => keys(x, `${base}/${k}`)) : [base]);
  const logic = {
    "program.json": (d) => d.editions.map((e) => e.status),
    "governance.json": (d) => [d.proposals.map((p) => p.decided_by), d.patronage.map((p) => p.prompt?.kind), d.patronage.map((p) => p.edition_id)]
  };
  for (const lang of LANGS) {
    for (const file of Object.keys(OVERLAYS)) {
      const base = readEnglishData(file);
      const merged = overlay(base, readTranslation(file, lang), readLock(lang)?.data?.[file]);
      assert.deepEqual(keys(merged).sort(), keys(base).sort(), `${lang}/${file} keeps the English shape`);
      if (logic[file]) assert.deepEqual(logic[file](merged), logic[file](base), `${lang}/${file}: logic fields are untouched`);
    }
  }
});

test("a translated word is shown only while the English it was written for is unchanged", () => {
  const base = { title: "New title", items: ["inserted", "one", "two"], keep: "same" };
  const tr = { title: "Título", items: ["uno", "dos"] };
  const locked = { ".title": hash("Old title"), ".items[0]": hash("one"), ".items[1]": hash("two") };
  const out = overlay(base, tr, locked);
  assert.equal(out.title, "New title", "changed English wins over the old translation");
  assert.deepEqual(out.items, ["inserted", "one", "two"], "a shifted list does not put words on the wrong item");
  assert.equal(overlay({ a: "x" }, { a: "y" }, {}).a, "y", "a translation not yet in the lock is shown");
  assert.equal(overlay({ a: "x" }, { a: "y" }).a, "y", "no lock at all means every translation is shown");
  assert.equal(hash("a\r\nb "), hash("a\nb"), "line endings and trailing space do not count as a change");
});

test("a card word is shown only while its English is unchanged", () => {
  const [first] = cardSources().filter((s) => s.field === "title");
  const lang = "es";
  const tr = readTranslation("cards.json", lang);
  const fresh = localiseCards([{ id: first.id, title: first.en }], lang)[0];
  assert.equal(fresh.title, tr[first.id].title);
  const changed = localiseCards([{ id: first.id, title: `${first.en} (edited)` }], lang)[0];
  assert.equal(changed.title, `${first.en} (edited)`, "edited English shows as it is");
  assert.ok(!changed.translated);
});

test("data files that hold words are registered for translation", () => {
  for (const [file, src] of Object.entries(OVERLAYS)) {
    assert.ok(fs.existsSync(path.join(dataDir, src)), `${file} points at ${src}`);
    assert.ok(wordLeaves(readEnglishData(file)).length > 0, `${src} has words to translate`);
  }
});
