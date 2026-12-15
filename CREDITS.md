# Credits and rights

## Origins

Game-Changers: The Game Commons Online Platform. This site is a new iteration of the first version, developed during the Web Residencies programme by Akademie Schloss Solitude.

## Artworks

Card images are either made for the game or taken from open sources. Every artwork has a record in [data/cards/artworks.json](data/cards/artworks.json) with its creator, source, and rights (`rights`, `rights_url`, `rights_note`). Most are public domain or Creative Commons (CC0, CC BY, CC BY-SA); where a licence requires credit or share-alike, the record says so. Credit them when you reuse them.

### Not included in this repository

Images whose licence is unconfirmed, that need the owner's permission, or that are non-commercial (CC BY-NC) are left out. Their records stay in `artworks.json` with the rights status, and the lists are in [.gitignore](.gitignore). If you hold the rights to one of them or can confirm a licence, please open an issue.

### Book covers

`assets/reference/` shows the covers of books the game draws on, for citation. They belong to their publishers and are not covered by the project's licence.

## Software

The project's own software is AGPL-3.0 (see [LICENSE.md](LICENSE.md)). Dependencies keep their own licences, listed in `platform/package-lock.json` and `tools/gc-session/package-lock.json`.
