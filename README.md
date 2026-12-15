# Game-Changers Game Commons

A website for the Game-Changers card game: an archive of cards, playing fields and documented sessions, builders for your own cards, decks, boards and editions, a play simulator, print sheets, and a mock governance layer.

## Run it

Needs Node 22.13 or newer.

```
cd platform
npm install
npm run dev          # http://localhost:5173
```

Production: `npm run build`, then `PORT=3000 node build`. For servers and containers see [docs/HANDOFF.md](docs/HANDOFF.md).

A static copy for plain web hosting (English, plus Traditional Chinese under `/zh-Hant/`, visitors' data stays in their browser): `npm run build:static`, then `npm run deploy:sftp` with `FTP_HOST`, `FTP_USER`, `FTP_PASSWORD` and `FTP_REMOTE` set in your own terminal. Translations: `npm run i18n` lists what is missing or stale in Spanish and Traditional Chinese (see [docs/spec/12-translations.md](docs/spec/12-translations.md)).

## What is where

| Folder | Contents |
| --- | --- |
| `platform/` | The website (SvelteKit). `npm test` runs the data and simulator checks. |
| `data/` | The canonical content: cards, rules, vocabulary, recorded sessions. The site reads from here. |
| `assets/` | Card, board, icon and gallery images. |
| `tools/gc-session/` | Command line tool for session files: validate, import timestamps from CSV, detect moves in a transcript, migrate the old app. |
| `schemas/` | JSON schemas for the data files. |
| `docs/spec/` | The specification the site was rebuilt from. Start with `README.md`. |
| `legacy/` | The first version of the app, kept as a reference. |

## How it works

- The archive (cards, fields, players, sessions) is read from `data/`. Edit a file there and the running dev site refreshes within a second.
- What you make (cards, decks, boards, editions, games, reviews, favourites) is stored in your browser. Download a backup from **My gallery**; restore it on another device. There are no accounts and no server storage yet.
- The Commons pool and Patronage pages are simulated. Their figures are invented and say so on the page.

## Working with sessions

```
node tools/gc-session/bin/gc-session.mjs validate                        # check every session folder
node tools/gc-session/bin/gc-session.mjs export-csv <bundleDir> moves.csv   # edit times in a spreadsheet
node tools/gc-session/bin/gc-session.mjs import-csv <bundleDir> moves.csv   # bring them back
```

To review moves in the browser, open a session and choose **Review**, then replace the session's `moves.json` with the file you download.

## Licence

Interim licences: the software is AGPL-3.0, the content we made is CC BY-NC-SA 4.0, and third-party artworks keep their own licences. The project is meant to move to the Game Commons Peer Production License once it is fleshed out and reviewed by lawyers. See [LICENSE.md](LICENSE.md) for the details and [CREDITS.md](CREDITS.md) for artwork rights and origins. This site is a new iteration of Game-Changers: The Game Commons Online Platform; its first iteration was developed during the Web Residencies program by Akademie Schloss Solitude.

Some artworks whose licence is unconfirmed are not in this repository, so a few candidate images on the site will show as missing.
