# 02 Domain model

Every entity has `id`, `created_at`, `updated_at`, `created_by` (user), `status` (`draft` | `pending` | `published` | `rejected`) and optional `forked_from` (same-type id). Ids are lowercase slugs for vocabulary and sessions, and opaque for user-made content. Shapes below are logical; the database layout is the builder's choice.

## Content

**Card** — `type` (challenge | intervention | wildcard), `title`, `text`, `tags[]`, `author` (display name; may differ from a user), `origin_edition` (text), `sources[]` (`title`, `url?`), `source_note?`, `in_game_effect?` (wildcards), `wildcard_kind?` (regular | scenario; stored in `data/cards/wildcard-kinds.json`, null until the owner classifies each wildcard; the simulator draws a regular one on wheel roll 5 and a scenario one on 6, falling back to any), `artworks[]`.
Seed: `data/cards/cards.json`.

**CardArtwork** — `card`, `image`, `artist?`, `kind` (placeholder | commissioned | community), `supporter?`. A card has one default artwork shown in lists.

**Buzzword** — `id`, `name`, `image`. Seed: `data/vocabulary/buzzwords.json`.

**Arena** (playing field) — `id`, `name`, `image?`, `status` (published | proposed). `proposed` arenas have no image and await a moderator. Seed: `data/vocabulary/arenas.json`.

**BattlegroundSuggestion** — buzzword to ordered arena ids. Used to pre-fill the board builder; not a hard constraint (an arena may sit under any buzzword). Seed: `battlegrounds.json`.

**Alias** — alternate spelling to arena id, `status` (confirmed | needs_review | proposed_new). Used when importing sessions. Seed: `aliases.json`.

**Board** — `name`, `size_wedges` (2, 3, 4 or 6), `wedges[]` each with one buzzword and exactly two arenas. Rendering geometry comes from `assets/board/Wedge/`.

**Deck** — `name`, `type` (challenge | intervention | wildcard), `board_size`, `card_ids[]` (ordered, unique).

**Edition** — `name`, `description`, `board`, `challenge_deck`, `intervention_deck`, `wildcard_deck`, `team_a_name`, `team_b_name`, `visibility` (private | commons), plus optional rule tweaks (**OPEN**). An edition is a design; it is not an event.

**Tree node** (owner brief 2026-10-22) — an edition on the tree of editions: `id`, `title`, `parent` (the version it is based on; the trunk, the original deck, has none), `kind` (book | quest | movement | solo | meme | event), `own` and `reused` (cards, counted from the credits of the cards), `sessions` (how often it was played), `consent` (its makers agreed to be on the tree; revocable), `pending` (played, not processed yet), `growing` (a bud that aims at half). Derived: `own_share = own / (own + reused)` and `state`: trunk (no parent), branch (`own_share >= 0.5`), bud (`growing`), leaf (otherwise), pending. Counts `forks` (children), `descendants`, `uses` (sessions down the line). An edition may be unplayed. The trunk is the Base Game Edition: the cards with no special credit, by Rok Kranjc, from research and interviews, about 2017 to 2019. A fork keeps its parent and again counts its own cards. Data: `data/program/tree.json` and `data/program/branches.json`; code: `lib/tree.js` (timeline layout, imagined trees), `lib/server/tree.js`, `components/TreeViz.svelte`.

## Play records

**Session** — an event that happened. Defined by `schemas/session.schema.json`: slug, title, date, format, location, summary, notes, board snapshot, teams with players, recordings, assets, links, credits.
A session may reference an Edition (`edition?`) but carries its own board snapshot because boards get edited afterwards.

**Recording** — a video at a URL (YouTube or PeerTube, link-out only), with an optional timed transcript (`.vtt`) and an `offset_seconds` that converts transcript time to video time.

**Move** (performance unit) — the central join. Defined by `schemas/moves.schema.json`: session, recording, `start_seconds` (null until timed), `end_seconds?`, card, field (buzzword + arena), player, team, audience `score` (0 to 6), `dice_roll` (1 to 6), `quote`, `card_unknown` (true when the card could not be identified; the move stays, with an optional `card_note`), `status` (draft | confirmed), provenance. Success is `dice_roll <= score`; derive it, do not store it.
Everything the archive says about a card's use, a player's record or a field's history is a query over Moves. **Do not store a "documented uses" list on a card.**

**SessionEvent** — a lightning round (round, field, winner team or tie) or a wheel spin (after round N, roll, label, effect). Stored in `moves.json` under `events`; times optional.

**Participant / Team** — per session; not a global entity. A person may be linked to a User later.

**Player (rule)** — a player is someone who took part in a documented session. Session rosters list only such people, and the platform-wide player pool is **derived** from session rosters (name plus aliases), never typed in. There are no imagined players, wishlist invitees or "confirmed" people who have not played. A person someone would like to see play is a *nomination* (see 04): it is stored separately, labelled as a suggestion, and never appears on a roster, in the pool, or in player statistics. In the prototype nominations live in the visitor's browser only.

**Profile (optional)** — `data/players/profiles.json`: name (must match a roster name), `bio`, `image`, `plays_as`, `statement` with `statement_source`, `links`, and `consent`. A profile exists only with the person's agreement, holds only what they chose to share (no contact details, no inferred preferences), and shows initials until they send a picture. Players without a profile still appear through their documented moves.

## Platform

**User** — email, display name, role, optional bio and links. A profile is a contribution ledger: cards authored, editions curated, sessions documented, moves played.

**Submission** — a request to publish an entity to the commons; holds reviewer, decision, notes.

**Lineage** — `forked_from` on any content entity; shown as a trail on its page.

## Derived views (queries, not tables)

- Card page: card, artworks, sources, editions using it, moves that used it (clip link at `start_seconds`), forks.
- Arena page: boards and editions featuring it, moves played on it.
- Session page: recording player with synced transcript, ordered move list, board with moves marked.
- Player page: sessions played (with team), moves, average score. The players list is derived from session rosters.
- Usage counts and average audience score per card, arena and edition.

## Identity rules

- Normalise names for matching with: lowercase, strip accents and punctuation, collapse whitespace.
- An alias never creates a duplicate arena: it resolves to its target.
- A session slug is permanent once published.
