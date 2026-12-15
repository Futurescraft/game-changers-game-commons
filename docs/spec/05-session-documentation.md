# 05 Session documentation

Goal: turn a recorded game session into published, linked data (moves tied to cards, fields, players, timestamps, quotes) with as little manual work as possible, **outside** the website. The website never transcribes or guesses; it validates, imports, lets a human review, and displays.

## The session bundle

One folder per session, `data/sessions/<slug>/`:

| File | Required | Content |
|---|---|---|
| `session.json` | yes | Metadata, board, teams, recordings. Schema: `schemas/session.schema.json` |
| `moves.json` | yes | Ordered moves. Schema: `schemas/moves.schema.json` |
| `transcript.vtt` | no | Timed transcript (WebVTT). Times are transcript time; add `offset_seconds` to get video time |
| `transcript.txt` | no | Untimed transcript, for sessions where only text exists |
| `board.png`, `event.jpg` | no | Images named in `assets` |

Rules the validator enforces (`gc-session validate`):

- schema-valid JSON; `moves.json.session` equals the slug;
- `board.size_wedges` equals the wedge count; buzzword and arena ids exist in `data/vocabulary`;
- every move's recording exists; card id exists in `data/cards/cards.json`; team is a session team; arena is on the session board; `order` is 1..n; end after start;
- files named in `recordings` and `assets` exist.

`summary` is the full description on the session's own page; an optional short `blurb` is used in the session lists instead (the summary when there is none). `size_wedges` 8 exists only for the 2022 board.

Warnings (do not block): unresolved card, player not on roster, start time going backwards, confirmed move with empty card/player/team/score, recording flagged `needs_verification`.

A recording's `platform` is `youtube`, `peertube`, `vimeo`, `soundcloud` or `other`. YouTube needs a `video_id`; the session and Review pages play it in an embedded player that is loaded only when asked. `soundcloud` is for audio-only sessions: `url` is the track page, there is no `video_id`, and the pages use SoundCloud's widget (also loaded only when asked) to play and to seek, so a move's "Listen at" button, a transcript line or `?move=` all jump to that second. A link outside the page is the track URL with `#t=h:mm:ss`, built by `soundcloudAt()` in `lib/soundcloud.js`. The first example is `matadero-medialab-2025`, whose moves are drafts from an automatic transcript.

### Move fields worth knowing

- `status` is `draft` (machine-proposed or unreviewed) or `confirmed` (a human checked it). Only confirmed moves count in statistics.
- `provenance.source` records where the move came from (`legacy-js`, `detect`, `human`); `provenance.inferred` lists fields filled by a rule, not observed.
- `quote_source` is `manual` (typed or edited by a person) or `transcript` (copied verbatim from the transcript).
- `score` is the audience score, 0 to 6; `dice_roll` is the d6 that followed.
- `start_seconds` may be `null`: the move is known (field, score, roll) but its video time is not. Such moves are listed but cannot link into the video until timed.
- `moves.json` also holds `events`: lightning rounds and wheel spins.
- `round` ties the two teams' moves together (both play once per round).
- `used_seconds` is how long the performance took by the table timer, a reference and not a limit. `failure_story {by, text}` is the story told after a failed roll. `comments [{by, kind, text}]` are comments on any move, landed or not, from a peerticipant, a commentator or a player in character. Both are optional.

## Pipeline

Run on the documenter's own machine. Each step reads the previous step's output, so any step can be redone by hand.

```
fetch  ->  transcribe  ->  detect  ->  review  ->  validate  ->  publish
```

| Step | Tool | Output |
|---|---|---|
| fetch | `gc-session fetch <url>` (wraps yt-dlp; works for YouTube and PeerTube) | audio file, platform captions if any, title/date/duration |
| transcribe | `gc-session transcribe <audio>` (wraps faster-whisper or WhisperX, optional speaker labels) | `transcript.vtt` |
| detect | `gc-session detect <bundle>` | draft `moves.json`: cards found by matching the transcript against card text, with start times and confidence; team inferred from card type; field and score left empty |
| review | web review screen, or `gc-session export-csv` / `import-csv` for a spreadsheet | confirmed `moves.json` |
| validate | `gc-session validate <bundle>` | errors and warnings |
| publish | web upload, or `gc-session push <bundle>` with an API token | a pending submission for moderators |

**Implemented now:** `migrate-legacy`, `init` (from a Play draft or submission), `validate`, `parity`, `detect`, `export-csv`, `import-csv`, and the web review screen. **To build:** `fetch`, `transcribe`, `push`.

### Timing an edited transcript (Panke)

When a session has an edited, speaker-labelled transcript (an e-zine text) and only a rough auto-captioned one (a YouTube `.srt`), `lib/timed-transcript.mjs` combines them into `transcript.vtt`: the auto-captions supply the clock, and each edited passage is used as written wherever its words follow what was said (at least half of its words matched in order, in runs of four). Where the edited text diverges (host remarks, audience, noise) the spoken auto-caption text is kept, tidied. Speaker names come from the edited text. The same alignment gives the start and end of each move section, which time the moves the legacy app never timed. Inputs for Panke: `data/sources/panke-gallery-edition.youtube-auto.srt` and `data/sources/panke-gallery-edition.timing.json` (hand-picked word-for-word quotes, checked against the edited text, and the times of lightning rounds and wheel spins). `gc-session migrate-legacy` runs all of it and reports how much of the edited text was used.

### Detect, in detail

`gc-session detect <bundle> [--compare]` scores every Challenge and Intervention card against sliding 45-second windows of the timed transcript, weighting rare words more (so "hackathon" counts for more than "network"), and proposes the best window per card as a draft move with `team` inferred from card type (challenge cards belong to the first team, intervention cards to the second; see 03). Field, player and score stay empty for a human. It writes `moves.draft.json`, never `moves.json`. With `--compare` it measures itself against the confirmed moves.

**Measured results, and what they mean:**

| Session | What was tested | Result |
|---|---|---|
| Regen Alliances (online, cards shown on a shared board, players paraphrase) | 14 confirmed moves, timed transcript | **0 of 14 found** at any threshold. Players talk about the idea ("grow broccoli off-grid") without using the card's words. |
| Panke Gallery (in person, players read cards aloud) | 16 identified cards against the untimed text, checking the match lands in the right move section | **15 of 16** in the right section; the one miss is a card that was never read aloud. |

So text matching works only when cards are read aloud. For sessions like Regen it cannot find move starts, and the reliable source is a person marking the time. The pipeline is therefore built around fast human marking, with detect as a bonus:

- The documenter watches at normal speed and jots `time, card` pairs; `import-csv` turns a spreadsheet into moves, resolving card ids or titles, arena names, roster names and aliases, and reporting what it could not resolve.
- `export-csv` gives the current moves as a spreadsheet to correct. A round trip with no edits changes nothing (tested on both sessions).
- Sessions run in the Simulator get their moves, fields, scores and rolls for free; only video times need adding.
- **OPEN**: a stronger detector would need speech embeddings or a language model run locally against the card list and the board fields; worth trying only after the marker workflow exists.

Not yet implemented in detect: proposing `quote` from the cue text after the match (`quote_source: "transcript"`).

### Documenter's checklist (physical or hybrid sessions)

Before: who scores and how (hands, cards, app); who timestamps; recording that captures the board; edition link or list of decks. During: note round number, field, player, score per move; mark a time marker at each move start. After: record the video URL, run the pipeline, review, publish. The scoring and time-marking roles are the main source of data that a machine cannot recover afterwards.

## The facilitator's clock (2026-10-23)

The pipeline above relies on a person marking times afterwards. The Play screen can do that marking while the game is played, so most of the human work moves from after the game to a button at the start and one at the end.

- **Start session / Stop session** (`startSession`, `stopSession`, `sessionState` in `lib/simulator.js`). Start stores `game.session.started_at`. The simulator stamps every step with the wall clock as it happens, whether or not the session has started: `at_start` when the card is played, `at_end` when the performance is finished, `at_roll` at the die, `at_start`/`at_end` on a lightning round (roll to vote) and `at_start` on a wheel spin; log entries carry `at` too. Seconds are worked out on export, so a late Start loses nothing but the moves before it, which get `null`. A game that ends closes a running session.
- **Recording on the same instant.** Optionally the page opens the microphone (`getUserMedia`, `MediaRecorder`, after a prompt and a note to ask the table) and starts the recorder and the clock from the same `Date.now()`. Stopping the session saves the audio file to the device (`<slug>-session.webm`, or `.ogg` or `.m4a` where that is what the browser makes). Only the metadata (`session.recording`: source, file, mime, `started_at`) is stored with the game; the audio is never kept in the browser's storage or sent anywhere. For a recording made elsewhere, the facilitator says how many seconds earlier it started (`source: "external"`).
- **What the export holds.** `toSessionDraft` adds a top-level `timing` block (`source: "facilitator-clock"`, `started_at`, `ended_at`, `duration_seconds`, and `recording` with `offset_seconds`, the number of seconds the recording had already been running when the clock started). Move `start_seconds` and `end_seconds`, and event `start_seconds`, are counted from the start of the recording when there is one, otherwise from the start of the session, so they are directly usable as recording times (the same meaning as in published bundles). Timed moves get a provenance note. `timing` is `null`, and times `null`, when the clock was not started. The moves still validate against `moves.schema.json`. `toSubmission` carries all of it and lists the recording file.
- **Tests:** `tests/session-clock.test.js` (stamps, offset, late start, lightning, stop, old games), `e2e/facilitator.spec.js` and `e2e/facilitator-recording.spec.js` (a fake microphone).
- **Still a person's job:** the transcript and quotes (the recording plus the move times let `gc-session transcribe` and `detect` be skipped for times and used only for words), the recording's URL once it is hosted, consent checks, and review. A timed move is `draft`, never `confirmed`.
- **Not built (separate to-do):** the other half, where a mirror or facilitator uploads the draft and the recording and a moderator reviews them on the platform. Today the file is sent by hand and the review screen edits a published bundle.

## Receiving materials for a session

For an edition played without Play's clock (for example the Matadero Medialab Edition, Madrid, November 2025), send whatever exists. In order of usefulness:

1. **The recording or its link** (audio is enough), and how the recording relates to the event: the clock time when it started, if known.
2. **Times of what was played**, in any form: a spreadsheet or list with a time per move (when the card was played or the performance began), the card (id or title), the field (arena), the player, the team, the audience score and the die. Partial is fine. A column layout that `gc-session import-csv` reads directly: `time, round, card, arena, player, team, score, dice_roll, quote`. Times as `h:mm:ss` or `m:ss`, from the start of the recording. Also the times of lightning rounds and wheel spins, and what the wheel gave.
3. **Transcripts**: timed (`.vtt` or `.srt`) is best, plain text is fine, an edited and speaker-labelled text is welcome. They are kept as `transcript.vtt` or `transcript.txt` in the bundle.
4. **Setup**: the board (buzzwords and arenas), the two teams and their players, the deck, and the custom cards and fields with their authors, so what was played can be picked.
5. **Notes and consent**: who agreed to be recorded and credited, and anything that should not be published.

If a session was run on Play with the clock, `gc-session init <draft-or-submission.json>` builds the bundle folder from the file (moves with times, events, notes, transcript text), with a placeholder recording link flagged `needs_verification`. Otherwise the bundle is built from the materials above, then `gc-session validate`, and the Review screen fixes times against the video.

## Mirrors and submissions

A **mirror** is the person who documents a game, at the table with the platform, in a mirrored game on Play, or afterwards from a recording. The mirror sets up the edition first (board, decks, teams, and every custom card and field), follows the game, and sends it in. The submission file (`format: "gc-session-submission"`) holds: `mirror {by}`, the `draft` (a `gc-session-draft`), the `setup` (teams, board, every card with its text and author, the decks), `recordings` (audio and video links), an edited `transcript`, `notes`, and `status: "with moderators"`. Moderators check authorship, consent and credit; after moderation the bundle is created, the performances are tied to cards and fields, and the edition is published with the mirror and everyone else credited. In the prototype the file is downloaded and the game is marked as with moderators; sending it is a server step.

## Re-running and corrections

Bundles are versioned by `schema_version`. A correction to a published session is a new submission against the same slug; moderators see a diff of `moves.json`. Moves keep stable ids (`<slug>-mNN`); inserting a move renumbers `order` but never reuses an id.

## Legacy data

`gc-session migrate-legacy` read the old prototype and produced the two bundles above plus `data/sessions/MIGRATION_REPORT.md`. `gc-session parity` proves every legacy documented use (27 records) is reproduced with the same card, time, score, player and quote.

What the migration decided, and what needs a human, is in the report and in [06-known-defects.md](06-known-defects.md). Do not edit the generated files by hand until the conflicts in the report are resolved; re-running the migration overwrites them.
