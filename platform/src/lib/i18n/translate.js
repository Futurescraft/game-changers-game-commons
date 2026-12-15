import { DEFAULT_LANG } from "./languages.js";

const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

// Looks a message up in the language, then in English, then falls back to the key so a gap is visible and never blank.
// A translation whose {placeholders} differ from the English (the English changed since) is skipped, so no raw {name} ever shows.
// {name} in a message is replaced from vars.
export function translate(messages, lang, key, vars) {
  const own = messages[lang]?.[key];
  const en = messages[DEFAULT_LANG]?.[key];
  const text = own !== undefined && (en === undefined || holes(own) === holes(en)) ? own : en ?? key;
  return vars ? text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m)) : text;
}

// Each namespace file exports { en: {...}, es: {...}, "zh-Hant": {...} } with keys that already include the namespace.
export function merge(namespaces) {
  const out = {};
  for (const ns of namespaces) {
    for (const [lang, entries] of Object.entries(ns)) Object.assign((out[lang] ??= {}), entries);
  }
  return out;
}
