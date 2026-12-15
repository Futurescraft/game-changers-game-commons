# Translations

Languages today: English (source), Spanish (`es`) and Traditional Chinese as used in Taiwan (`zh-Hant`). German, French and Japanese are planned. All translations are **machine-made and not yet reviewed by native readers**; the site says so on translated Learn pages. Where a translation is missing the site shows English.

## How a language is chosen

`src/hooks.server.js` sets `locals.lang` from the `gc-lang` cookie, else the `Accept-Language` header, else English. The language switch in the header writes the cookie and reloads the data. `src/lib/i18n/languages.js` lists the languages (`LANGS`), the cookie name and the matching rules. Adding a language means adding it there and supplying the files below.

## Working English first

From here on only the English is edited. Translations are caught up in batches after rounds of improvement.

1. **New or changed UI text:** put it in the `en` block of a `ui/<namespace>.js` file and use `t()` / `tn()`. Do not touch `es` or `zh-Hant` while building; they are filled in a batch (step 5), and a missing key falls back to English. New files in `ui/` must be added to `messages.js` (a test checks). Keys must be unique across files. When a key is no longer used, delete it from all three blocks (`npm run i18n` reports orphans).
2. **New or changed words in data** (cards, program, shop, governance, maintenance, Learn pages): edit the English file only. A new data file with words must be loaded through `localise()` and listed in `OVERLAYS` in `src/lib/server/translate.js`.
3. **Until the batch is done**, a missing translation shows English. A translation whose English has changed since it was checked is not shown (English is), except Learn pages, which show the old translation with a "may be out of date" note. A translated UI message whose `{placeholders}` no longer match the English is skipped, so a raw `{name}` never shows.
4. **Screens still in English by design** (the makers, review, print, Play, session viewer) have hard-coded text. When one is edited, new text may go straight into `t()` with only `en`, which saves extraction later.
5. **A batch:** `npm run i18n` lists what is missing, stale or new per language (`--all` lists every item). Translate those, then `npm run i18n -- accept es` (or `zh-Hant`, `all`) to record the English that each translation was checked against. Accepting without updating a stale translation approves the old wording, so do it only after the batch. `accept data` also records English words left untranslated on purpose (names, quotations) as reviewed, and lists them. `npm run i18n -- status --strict` exits 1 if anything is missing or stale.
6. **Fixing a typo in English** that does not change the meaning makes that translation stale. After the edit, run `accept` for the section if the translation still holds.
7. **Hashes** are in `data/translations/<lang>/lock.json`; they ignore line endings and trailing space.

## What is translated

| Layer | Where | Notes |
|---|---|---|
| Interface text | `src/lib/i18n/ui/<namespace>.js`, each `{ en, es, "zh-Hant" }`, registered in `messages.js` | `t(key, { vars })`, `tn(key, n)` with `.one` / `.other`. English is the fallback, then the key |
| Learn documents | `data/knowledge/<lang>/<same file name>.md` | Same `slug` as the English file. A banner says they are machine-made |
| Card words | `data/translations/<lang>/cards.json`, by card id | `title`, `text`, `in_game_effect`, `scenario_label`; scenario outcome cards by `<scenario id>-a` / `-b`. The picture on a card keeps its own words and the card page says so |
| Program, maintenance, shop, patronage and theme data | `data/translations/<lang>/{program,maintenance,shop,governance}.json` | Overlay of the English JSON: matched by `id` for lists of objects and by position for other lists. Only translated words are given |

## Left in English on purpose

- Card images, full session transcripts and video text, book quotations on cards, people's names and places.
- Logic fields that code compares: edition `status`, `decided_by`, prompt `kind`, ids.

## Not yet translated

Screens kept out of the first pass: the card, deck, board and edition makers, session review, print, Play (the table), the session viewer and video pane, and card titles inside session logs. Numbers and money use English formatting.

## Tests

`tests/i18n.test.js` (key and placeholder parity, fallbacks, overlay), `tests/i18n-data.test.js` (every Learn document and card has a translation, overlays keep the English shape and leave logic fields alone), `e2e/i18n.spec.js` (Spanish, Traditional Chinese, the switch, fallback).

## The next batch: how to do it without breaking things or spending too much

Decided 2026-10-22: translations wait until the English has settled. When the time comes:

1. Freeze the English first. Every English edit after the freeze makes a translation stale again, which is where credits are wasted.
2. Measure before starting. Run `npm run i18n -- --all` in `platform/` and count what is missing or stale (interface keys, the eight Learn documents, card words, program, shop, governance, the wildcard mechanics data). Decide the order and the budget from that count, one language at a time.
3. Translate only what the tool lists. Stale Learn documents already have a translation: edit the paragraphs that changed and leave the rest. Do not retranslate a whole document for a small change.
4. One namespace or one document per step, never several files in parallel. Write Chinese through file creation and not through command lines (the terminal garbles it).
5. After each step run `npm test` (the placeholder guard catches a broken `{name}`) and `npx playwright test e2e/i18n.spec.js`. Only then run `npm run i18n -- accept <lang>` for that part. Accepting early hides stale text.
6. Keep the Learn documents for last and the licence for a native reader: its tone is legal, and a machine translation of it should be labelled as one.
7. The wildcard mechanics (22 names, rules and reasons in `data/rules/wildcard-mechanics.json`) are templated: translate each rule template once, and the filled-in rules follow. They need a new overlay file in `lib/server/translate.js` (the data is English only today).
8. The maker screens, Play and print stay in English until there is a reason to translate them. They are the most text for the least reach.
9. Add the next languages (German, French, Japanese) only after Spanish and Traditional Chinese are current. Japanese and German need a layout check for length.
