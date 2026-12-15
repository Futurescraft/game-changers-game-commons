import { chooseLang, htmlLang, isLang, COOKIE } from "#lib/i18n/languages.js";

// The language is the visitor's choice, kept in a cookie, or else the best match for their browser's languages.
// A static copy of the site is built in one fixed language (GC_LANG), because there is no server to ask at visit time.
export async function handle({ event, resolve }) {
  const fixed = process.env.GC_STATIC === "1" && isLang(process.env.GC_LANG) ? process.env.GC_LANG : null;
  const lang = fixed ?? chooseLang(event.cookies.get(COOKIE), event.request.headers.get("accept-language"));
  event.locals.lang = lang;
  return resolve(event, { transformPageChunk: ({ html }) => html.replace('<html lang="en">', `<html lang="${htmlLang(lang)}">`) });
}
