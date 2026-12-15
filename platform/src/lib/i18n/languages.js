// The languages the site can show. English is the source; the others are translations that may still need a native reader.
export const LANGS = [
  { code: "en", native: "English", html: "en" },
  { code: "es", native: "Español", html: "es" },
  { code: "zh-Hant", native: "繁體中文（臺灣）", html: "zh-Hant-TW" }
];

export const DEFAULT_LANG = "en";
export const COOKIE = "gc-lang";

export const isLang = (code) => LANGS.some((l) => l.code === code);
export const intlLocale = (code) => ({ en: "en-GB", es: "es", "zh-Hant": "zh-TW" })[code] ?? "en-GB";
export const htmlLang = (code) => LANGS.find((l) => l.code === code)?.html ?? "en";

// The best match for an Accept-Language header such as "es-MX,es;q=0.9,en;q=0.8". Any Chinese in Traditional script or from Taiwan, Hong Kong or Macau gets zh-Hant.
export function fromAcceptLanguage(header) {
  for (const part of String(header ?? "").split(",")) {
    const tag = part.split(";")[0].trim().toLowerCase();
    if (!tag) continue;
    if (tag === "es" || tag.startsWith("es-")) return "es";
    if (tag === "zh-tw" || tag === "zh-hk" || tag === "zh-mo" || tag.startsWith("zh-hant")) return "zh-Hant";
    if (tag === "en" || tag.startsWith("en-")) return "en";
  }
  return DEFAULT_LANG;
}

export function chooseLang(cookieValue, acceptLanguage) {
  return isLang(cookieValue) ? cookieValue : fromAcceptLanguage(acceptLanguage);
}
