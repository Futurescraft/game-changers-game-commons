import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { translate, merge } from "../src/lib/i18n/translate.js";
import { chooseLang, fromAcceptLanguage } from "../src/lib/i18n/languages.js";
import { namespaces as registered } from "../src/lib/i18n/messages.js";
import { overlay } from "../src/lib/server/translate.js";

const uiDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/lib/i18n/ui");
const files = fs.readdirSync(uiDir).filter((f) => f.endsWith(".js"));
const namespaces = await Promise.all(files.map(async (f) => [f, (await import(path.join(uiDir, f).replace(/\\/g, "/").replace(/^([A-Za-z]):/, "file:///$1:"))).default]));

// English leads and translations catch up in batches, so a translation may be missing or old. What must hold is that a gap never breaks a page.
test("every message file is registered, and no key is defined twice", () => {
  assert.equal(registered.length, namespaces.length, "a file in ui/ is missing from messages.js");
  namespaces.forEach(([file, ns]) => assert.ok(registered.includes(ns), `${file} is registered in messages.js`));
  const seen = new Map();
  for (const [file, ns] of namespaces) {
    for (const key of Object.keys(ns.en)) {
      assert.ok(!seen.has(key), `${key} is in both ${seen.get(key)} and ${file}`);
      seen.set(key, file);
    }
  }
});

test("a translation that has gone out of step with the English falls back to it", () => {
  const m = merge([{ en: { a: "Hello {name}, {n} new", b: "Plain" }, es: { a: "Hola {name}", b: "Sencillo", c: "Huérfano" } }]);
  assert.equal(translate(m, "es", "a", { name: "Ana", n: 3 }), "Hello Ana, 3 new");
  assert.equal(translate(m, "es", "b"), "Sencillo");
  assert.equal(translate(m, "es", "c"), "Huérfano");
});

test("plural messages come in pairs, and no message is empty", () => {
  for (const [file, ns] of namespaces) {
    for (const lang of Object.keys(ns)) {
      for (const [key, text] of Object.entries(ns[lang])) {
        assert.ok(typeof text === "string" && text.length > 0, `${file} ${lang} ${key}`);
        if (key.endsWith(".one")) assert.ok(`${key.slice(0, -4)}.other` in ns[lang], `${file} ${lang} ${key} needs .other`);
      }
    }
  }
});

test("a message falls back to English and then to its key; placeholders are filled in", () => {
  const m = merge([{ en: { a: "Hello {name}", b: "Only English" }, es: { a: "Hola {name}" } }]);
  assert.equal(translate(m, "es", "a", { name: "Ana" }), "Hola Ana");
  assert.equal(translate(m, "es", "b"), "Only English");
  assert.equal(translate(m, "es", "zzz"), "zzz");
  assert.equal(translate(m, "es", "a", {}), "Hola {name}");
});

test("the language is the visitor's cookie, or the best match for their browser", () => {
  assert.equal(chooseLang("es", "en"), "es");
  assert.equal(chooseLang(undefined, "es-MX,es;q=0.9,en;q=0.8"), "es");
  assert.equal(chooseLang(undefined, "zh-TW,zh;q=0.9"), "zh-Hant");
  assert.equal(chooseLang(undefined, "zh-Hant-HK"), "zh-Hant");
  assert.equal(chooseLang(undefined, "fr-FR,fr;q=0.9"), "en");
  assert.equal(chooseLang("xx", "es"), "es");
  assert.equal(fromAcceptLanguage(""), "en");
});

test("translated data lies over English by id and position, and what is not translated stays English", () => {
  const base = { title: "T", list: [{ id: "a", text: "A", n: 1 }, { id: "b", text: "B" }], steps: ["one", "two"], keep: "same" };
  const tr = { title: "Título", list: [{ id: "b", text: "Be" }], steps: ["uno"], extra: "ignored" };
  const out = overlay(base, tr);
  assert.equal(out.title, "Título");
  assert.deepEqual(out.list, [{ id: "a", text: "A", n: 1 }, { id: "b", text: "Be" }]);
  assert.deepEqual(out.steps, ["uno", "two"]);
  assert.equal(out.keep, "same");
  assert.ok(!("extra" in out));
  assert.equal(overlay(base, null), base);
});
