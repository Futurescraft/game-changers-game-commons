import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { config } from "./config.js";

// English is the source. Translations are catch-up work done in batches, so a translation can be missing, or out of date after the English changed.
// data/translations/<lang>/lock.json holds a short hash of the English each translation was last checked against ("npm run i18n accept <lang>"):
//   ui: { key: hash }, docs: { "04-layers.md": hash }, cards: { "challenge-02.text": hash }, data: { "program.json": { ".series.name": hash } }
// A translation whose English has changed since is stale and is not shown: English is. A translation with no lock entry is shown, as it is new.

// Translated data files, and the English file each one lies over. A data file with words in it must be loaded through localise() and listed here.
export const OVERLAYS = {
  "program.json": "program/series.json",
  "maintenance.json": "program/maintenance.json",
  "shop.json": "shop/shop.json",
  "governance.json": "mock/governance.json"
};

export const hash = (s) => crypto.createHash("sha1").update(String(s ?? "").replace(/\r\n/g, "\n").trim()).digest("hex").slice(0, 10);

const readJsonFile = (full) => JSON.parse(fs.readFileSync(full, "utf8").replace(/^\uFEFF/, ""));
const langDir = (lang) => path.join(config.dataDir, "translations", lang);

// Translations live in data/translations/<lang>/<file>.json and mirror the shape of the English data, holding only the translated words.
export function readTranslation(file, lang) {
  if (!lang || lang === "en") return null;
  const full = path.join(langDir(lang), file);
  return fs.existsSync(full) ? readJsonFile(full) : null;
}

export function readLock(lang) {
  if (!lang || lang === "en") return null;
  const full = path.join(langDir(lang), "lock.json");
  return fs.existsSync(full) ? readJsonFile(full) : null;
}

const isStale = (locked, key, en) => locked != null && key in locked && locked[key] !== hash(en);

// Walks English data and its translation together. Lists of objects are matched by id, other lists by position; whatever is not translated stays English.
// hooks.leaf(path, english, translated) picks the value for a translated string; hooks.orphan(path) is told about translations with no English to match.
export function walk(base, tr, p, hooks) {
  if (tr == null) return base;
  if (Array.isArray(base)) {
    if (!Array.isArray(tr)) return base;
    tr.forEach((x, i) => {
      const byId = x && typeof x === "object" && x.id !== undefined;
      if (byId ? !base.some((b) => b && b.id === x.id) : i >= base.length) hooks.orphan?.(`${p}[${byId ? x.id : i}]`);
    });
    return base.map((item, i) => {
      if (item && typeof item === "object" && !Array.isArray(item) && item.id !== undefined) {
        const match = tr.find((x) => x && x.id === item.id);
        return match ? walk(item, match, `${p}[${item.id}]`, hooks) : item;
      }
      return i < tr.length && tr[i] != null ? walk(item, tr[i], `${p}[${i}]`, hooks) : item;
    });
  }
  if (base && typeof base === "object") {
    if (typeof tr !== "object") return base;
    const out = { ...base };
    for (const [key, value] of Object.entries(tr)) {
      if (key === "id") continue;
      if (key in base) out[key] = walk(base[key], value, `${p}.${key}`, hooks);
      else hooks.orphan?.(`${p}.${key}`);
    }
    return out;
  }
  return typeof tr === "string" ? hooks.leaf(p, base, tr) : base;
}

// locked: { path: hash } for this file, from the lock. Without it every translated word is used.
export function overlay(base, tr, locked) {
  return walk(base, tr, "", { leaf: (p, en, t) => (isStale(locked, p, en) ? en : t) });
}

// JSON data read through its translation: localise(readJson(...), "program.json", "es").
export function localise(data, file, lang) {
  return overlay(data, readTranslation(file, lang), readLock(lang)?.data?.[file]);
}

// Keys and values that are never words to translate: ids, links, dates, handles, file names.
const NOT_WORDS = new Set(["id", "url", "image", "kind", "status", "type", "handle", "place", "edition_id", "for_card", "from", "to", "date", "time", "session_date", "starts", "currency", "unit", "email", "mode", "decided_by", "side"]);
const looksLikeCode = (s) => /^(https?:\/\/|@|\d{4}-\d{2}|[a-z0-9]+(-[a-z0-9]+)+$)/.test(s) || /\.(png|jpg|jpeg|svg|webp)$/i.test(s);

// The English strings in a data file that a translator would put words to, by the same paths walk() uses.
export function wordLeaves(base, p = "", key = "") {
  if (typeof base === "string") return NOT_WORDS.has(key) || looksLikeCode(base) ? [] : [[p, base]];
  if (Array.isArray(base)) {
    return base.flatMap((item, i) => wordLeaves(item, `${p}[${item && typeof item === "object" && !Array.isArray(item) && item.id !== undefined ? item.id : i}]`, key));
  }
  if (base && typeof base === "object") return Object.entries(base).flatMap(([k, v]) => (k === "id" || k.startsWith("_") ? [] : wordLeaves(v, `${p}.${k}`, k)));
  return [];
}

export const readEnglishData = (file) => readJsonFile(path.join(config.dataDir, OVERLAYS[file]));

const CARD_FIELDS = ["title", "text", "in_game_effect", "scenario_label"];

// Every English card word that has a translation slot: { id, field, en }. Scenario outcome cards are "<scenario id>-a" and "-b".
export function cardSources() {
  const out = [];
  const add = (id, o) => CARD_FIELDS.forEach((field) => typeof o[field] === "string" && o[field] && out.push({ id, field, en: o[field] }));
  readJsonFile(path.join(config.dataDir, "cards/cards.json")).forEach((c) => add(c.id, c));
  const file = path.join(config.dataDir, "cards/scenarios.json");
  if (fs.existsSync(file)) {
    readJsonFile(file).forEach((s) => {
      add(s.id, { title: s.title, text: s.text, scenario_label: s.topic });
      for (const side of ["a", "b"]) add(`${s.id}-${side}`, { title: s.outcomes[side].title, text: s.outcomes[side].text, in_game_effect: s.outcomes[side].in_game_effect, scenario_label: s.outcomes[side].label });
    });
  }
  return out;
}

// Card words by id: { "challenge-02": { title, text, in_game_effect }, "scenario-covid-a": { title, text, scenario_label } }.
// A field is used only if the English it was written for is unchanged.
export function localiseCards(cards, lang) {
  const tr = readTranslation("cards.json", lang);
  if (!tr) return cards;
  const locked = readLock(lang)?.cards;
  const use = (id, field, en) => {
    const t = tr[id]?.[field];
    return typeof t === "string" && !isStale(locked, `${id}.${field}`, en) ? t : null;
  };
  return cards.map((c) => {
    const out = { ...c };
    let translated = false;
    for (const f of CARD_FIELDS) {
      const t = f in c ? use(c.id, f, c[f]) : null;
      if (t !== null) { out[f] = t; translated = true; }
    }
    if (c.scenario) {
      out.scenario = Object.fromEntries(
        Object.entries(c.scenario).map(([side, o]) => [side, { ...o, title: use(o.id, "title", o.title) ?? o.title, text: use(o.id, "text", o.text) ?? o.text, label: use(o.id, "scenario_label", o.label) ?? o.label, in_game_effect: o.in_game_effect ? use(o.id, "in_game_effect", o.in_game_effect) ?? o.in_game_effect : o.in_game_effect }])
      );
    }
    return translated ? { ...out, translated: true } : out;
  });
}
