// English first, translations in batches.
//   npm run i18n                       what is missing, stale or new in each language
//   npm run i18n -- status es --all    the same for one language, every item listed
//   npm run i18n -- accept es [ui|docs|cards|data ...]   after a batch: record the English each translation was checked against
//   npm run i18n -- status --strict    exit 1 if anything is missing or stale (for a release check)
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { OVERLAYS, hash, readTranslation, readLock, walk, wordLeaves, readEnglishData, cardSources } from "../src/lib/server/translate.js";
import { namespaces } from "../src/lib/i18n/messages.js";
import { merge } from "../src/lib/i18n/translate.js";
import { LANGS } from "../src/lib/i18n/languages.js";

const SECTIONS = ["ui", "docs", "cards", "data"];
const targets = LANGS.map((l) => l.code).filter((c) => c !== "en");
const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
const knowledgeDir = path.join(config.dataDir, "knowledge");
const englishDocs = () => fs.readdirSync(knowledgeDir).filter((f) => f.endsWith(".md")).sort();
const docsOf = (lang) => (fs.existsSync(path.join(knowledgeDir, lang)) ? fs.readdirSync(path.join(knowledgeDir, lang)).filter((f) => f.endsWith(".md")) : []);

function dataParts(file, lang) {
  const english = readEnglishData(file);
  const translated = {};
  const orphans = [];
  const tr = readTranslation(file, lang);
  if (tr) walk(english, tr, "", { leaf: (p, en, t) => ((translated[p] = en), t), orphan: (p) => orphans.push(p) });
  return { english, translated, orphans };
}

function inspect(lang) {
  const lock = readLock(lang) ?? {};
  const out = {};
  const en = merge(namespaces).en;
  const own = merge(namespaces)[lang] ?? {};
  out.ui = {
    missing: Object.keys(en).filter((k) => !(k in own)),
    stale: Object.keys(own).filter((k) => k in en && lock.ui?.[k] !== undefined && lock.ui[k] !== hash(en[k])),
    placeholders: Object.keys(own).filter((k) => k in en && holes(own[k]) !== holes(en[k])),
    orphan: Object.keys(own).filter((k) => !(k in en))
  };

  const have = new Set(docsOf(lang));
  const docs = englishDocs();
  out.docs = {
    missing: docs.filter((f) => !have.has(f)),
    stale: docs.filter((f) => have.has(f) && lock.docs?.[f] !== undefined && lock.docs[f] !== hash(fs.readFileSync(path.join(knowledgeDir, f), "utf8"))),
    orphan: [...have].filter((f) => !docs.includes(f))
  };

  const tr = readTranslation("cards.json", lang) ?? {};
  const sources = cardSources();
  out.cards = {
    missing: sources.filter((s) => typeof tr[s.id]?.[s.field] !== "string").map((s) => `${s.id}.${s.field}`),
    stale: sources.filter((s) => typeof tr[s.id]?.[s.field] === "string" && lock.cards?.[`${s.id}.${s.field}`] !== undefined && lock.cards[`${s.id}.${s.field}`] !== hash(s.en)).map((s) => `${s.id}.${s.field}`),
    orphan: Object.keys(tr).filter((id) => !sources.some((s) => s.id === id))
  };

  out.data = { missing: [], stale: [], new: [], orphan: [] };
  for (const file of Object.keys(OVERLAYS)) {
    const { english, translated, orphans } = dataParts(file, lang);
    const known = lock.data?.[file] ?? {};
    const elsewhere = new Set(targets.filter((l) => l !== lang).flatMap((l) => Object.keys(dataParts(file, l).translated)));
    const words = wordLeaves(english);
    const wordPaths = new Set(words.map(([p]) => p));
    for (const [p, en] of words) {
      if (p in translated) { if (known[p] !== undefined && known[p] !== hash(en)) out.data.stale.push(`${file}${p}`); }
      else if (elsewhere.has(p)) out.data.missing.push(`${file}${p}`);
      else if (!(p in known)) out.data.new.push(`${file}${p}`);
    }
    for (const p of Object.keys(translated)) if (!wordPaths.has(p) && known[p] !== undefined && known[p] !== hash(translated[p])) out.data.stale.push(`${file}${p}`);
    orphans.forEach((p) => out.data.orphan.push(`${file}${p}`));
  }
  return out;
}

function status(langs, all) {
  let bad = 0;
  for (const lang of langs) {
    console.log(`\n${lang}`);
    const report = inspect(lang);
    for (const section of SECTIONS) {
      const parts = Object.entries(report[section]);
      console.log(`  ${section.padEnd(6)} ` + parts.map(([k, v]) => `${k} ${v.length}`).join("   "));
      for (const [kind, list] of parts) {
        if (kind === "missing" || kind === "stale" || kind === "placeholders") bad += list.length;
        if (!list.length || kind === "orphan" && !all) continue;
        console.log(`     ${kind}: ${(all ? list : list.slice(0, 8)).join(", ")}${!all && list.length > 8 ? `, ... (${list.length - 8} more, use --all)` : ""}`);
      }
    }
  }
  return bad;
}

function accept(lang, sections) {
  const old = readLock(lang) ?? {};
  const lock = { ui: old.ui ?? {}, docs: old.docs ?? {}, cards: old.cards ?? {}, data: old.data ?? {} };
  if (sections.includes("ui")) {
    const en = merge(namespaces).en;
    const own = merge(namespaces)[lang] ?? {};
    lock.ui = Object.fromEntries(Object.keys(own).filter((k) => k in en).sort().map((k) => [k, hash(en[k])]));
  }
  if (sections.includes("docs")) {
    const have = new Set(docsOf(lang));
    lock.docs = Object.fromEntries(englishDocs().filter((f) => have.has(f)).map((f) => [f, hash(fs.readFileSync(path.join(knowledgeDir, f), "utf8"))]));
  }
  if (sections.includes("cards")) {
    const tr = readTranslation("cards.json", lang) ?? {};
    lock.cards = Object.fromEntries(cardSources().filter((s) => typeof tr[s.id]?.[s.field] === "string").map((s) => [`${s.id}.${s.field}`, hash(s.en)]));
  }
  if (sections.includes("data")) {
    lock.data = {};
    for (const file of Object.keys(OVERLAYS)) {
      const { english, translated } = dataParts(file, lang);
      const words = wordLeaves(english);
      lock.data[file] = Object.fromEntries([...words.map(([p, en]) => [p, hash(en)]), ...Object.entries(translated).map(([p, en]) => [p, hash(en)])].sort(([a], [b]) => (a < b ? -1 : 1)));
      const skipped = words.filter(([p]) => !(p in translated)).map(([p]) => p);
      console.log(`${lang} ${file}: ${skipped.length} English words recorded as reviewed but not translated${skipped.length ? `, e.g. ${skipped.slice(0, 6).join(", ")}` : ""}`);
    }
  }
  const dir = path.join(config.dataDir, "translations", lang);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "lock.json"), JSON.stringify(lock, null, 1) + "\n");
  console.log(`${lang}: lock written for ${sections.join(", ")}`);
}

const [cmd = "status", ...rest] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flags = process.argv.slice(2).filter((a) => a.startsWith("--"));
const langArg = rest.find((a) => targets.includes(a) || a === "all");
const langs = !langArg || langArg === "all" ? targets : [langArg];
if (cmd === "accept") {
  if (!langArg) { console.error(`accept needs a language: ${targets.join(", ")} or all`); process.exit(2); }
  const sections = rest.filter((a) => SECTIONS.includes(a));
  langs.forEach((l) => accept(l, sections.length ? sections : SECTIONS));
} else if (cmd === "status") {
  const bad = status(langs, flags.includes("--all"));
  if (flags.includes("--strict") && bad) process.exit(1);
} else {
  console.error("usage: i18n [status [lang] [--all] [--strict]] | accept <lang|all> [ui|docs|cards|data ...]");
  process.exit(2);
}
