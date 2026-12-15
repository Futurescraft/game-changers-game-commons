import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parseVtt } from "./vtt.js";

const SCHEMA = `
CREATE TABLE cards (id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL, text TEXT NOT NULL, author TEXT, origin_edition TEXT, source_note TEXT, in_game_effect TEXT, image TEXT, status TEXT NOT NULL, wildcard_kind TEXT, scenario_of TEXT, scenario_side TEXT, scenario_label TEXT, added TEXT);
CREATE TABLE card_tags (card_id TEXT NOT NULL, tag TEXT NOT NULL);
CREATE TABLE card_artworks (card_id TEXT NOT NULL, id TEXT NOT NULL, position INTEGER NOT NULL, image TEXT NOT NULL, status TEXT NOT NULL, medium TEXT, title TEXT, creator TEXT, source_url TEXT, rights TEXT, rights_url TEXT, rights_note TEXT, fit TEXT, crop_note TEXT, provenance TEXT, researched TEXT, is_default INTEGER NOT NULL);
CREATE TABLE card_sources (card_id TEXT NOT NULL, title TEXT NOT NULL, url TEXT, type TEXT);
CREATE TABLE buzzwords (id TEXT PRIMARY KEY, name TEXT NOT NULL, image TEXT, status TEXT NOT NULL);
CREATE TABLE arenas (id TEXT PRIMARY KEY, name TEXT NOT NULL, image TEXT, status TEXT NOT NULL, full_name TEXT, description TEXT);
CREATE TABLE battlegrounds (buzzword_id TEXT NOT NULL, arena_id TEXT NOT NULL, position INTEGER NOT NULL);
CREATE TABLE sessions (slug TEXT PRIMARY KEY, title TEXT NOT NULL, date TEXT NOT NULL, format TEXT NOT NULL, location TEXT, summary TEXT, notes TEXT, board_size INTEGER, board_image TEXT, event_image TEXT, credits TEXT, links_json TEXT, status TEXT NOT NULL, blurb TEXT, book_json TEXT);
CREATE TABLE session_wedges (session TEXT NOT NULL, idx INTEGER NOT NULL, buzzword_id TEXT NOT NULL, arena1 TEXT NOT NULL, arena2 TEXT NOT NULL);
CREATE TABLE session_teams (session TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, notes TEXT);
CREATE TABLE session_players (session TEXT NOT NULL, team_id TEXT NOT NULL, name TEXT NOT NULL, aliases_json TEXT);
CREATE TABLE recordings (session TEXT NOT NULL, id TEXT NOT NULL, platform TEXT NOT NULL, url TEXT NOT NULL, video_id TEXT, offset_seconds REAL NOT NULL, needs_verification INTEGER NOT NULL, untimed_file TEXT);
CREATE TABLE cues (session TEXT NOT NULL, recording TEXT NOT NULL, idx INTEGER NOT NULL, start REAL NOT NULL, "end" REAL NOT NULL, text TEXT NOT NULL);
CREATE TABLE moves (id TEXT PRIMARY KEY, session TEXT NOT NULL, ord INTEGER NOT NULL, round INTEGER, recording TEXT NOT NULL, start_seconds REAL, end_seconds REAL, card_id TEXT, card_hint TEXT, buzzword_id TEXT, arena_id TEXT, player TEXT, team_id TEXT, score REAL, dice_roll INTEGER, quote TEXT, status TEXT NOT NULL);
CREATE TABLE events (session TEXT NOT NULL, idx INTEGER NOT NULL, type TEXT NOT NULL, round INTEGER, after_round INTEGER, buzzword_id TEXT, arena_id TEXT, winner TEXT, roll INTEGER, label TEXT, effect TEXT, start_seconds REAL);
CREATE INDEX moves_card ON moves(card_id);
CREATE INDEX moves_arena ON moves(arena_id);
CREATE INDEX moves_session ON moves(session, ord);
CREATE INDEX cues_session ON cues(session, recording, idx);
`;

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
const n = (v) => (v === undefined ? null : v);

// Rebuilds the whole database from the canonical files in dataDir. Safe to re-run. Use ":memory:" for no file.
export function seedDatabase(dbPath, dataDir) {
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    fs.rmSync(dbPath, { force: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(SCHEMA);
  const insert = (sql) => {
    const stmt = db.prepare(sql);
    return (...values) => stmt.run(...values.map(n));
  };

  db.exec("BEGIN");

  const addCard = insert("INSERT INTO cards VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
  const addTag = insert("INSERT INTO card_tags VALUES (?,?)");
  const addSource = insert("INSERT INTO card_sources VALUES (?,?,?,?)");
  const kindsFile = path.join(dataDir, "cards/wildcard-kinds.json");
  const kinds = fs.existsSync(kindsFile) ? readJson(kindsFile) : {};
  readJson(path.join(dataDir, "cards/cards.json")).forEach((c) => {
    addCard(c.id, c.type, c.title, c.text, c.author, c.origin_edition, c.source_note, c.in_game_effect, c.artworks?.[0]?.image, c.status, c.type === "wildcard" ? kinds[c.id] ?? null : null, null, null, null, c.added);
    (c.tags || []).forEach((t) => addTag(c.id, t));
    (c.sources || []).forEach((s) => addSource(c.id, s.title, s.url, s.type));
  });

  // A scenario wildcard is one general card with two outcome cards, one for each team. The outcomes are rows of their own, linked by scenario_of.
  // Artwork is used only if the file exists, so cards without images show a text face until the images are added to assets/cards/Wildcard/Scenario/.
  const assetsDir = process.env.GC_ASSETS_DIR || path.resolve(dataDir, "../assets");
  const imageIfThere = (p) => (p && fs.existsSync(path.join(assetsDir, ...p.replace(/^assets\//, "").split("/"))) ? p : null);
  const scenarioFile = path.join(dataDir, "cards/scenarios.json");
  if (fs.existsSync(scenarioFile)) {
    readJson(scenarioFile).forEach((s) => {
      addCard(s.id, "wildcard", s.title, s.text, s.author, s.origin_edition, null, null, imageIfThere(s.artworks?.[0]?.image), "published", "scenario", null, null, s.topic, null);
      (s.tags || []).forEach((t) => addTag(s.id, t));
      for (const side of ["a", "b"]) {
        const o = s.outcomes[side];
        const id = `${s.id}-${side}`;
        addCard(id, "wildcard", o.title, o.text, o.author ?? s.author, o.origin_edition ?? s.origin_edition, o.source_note ?? null, o.in_game_effect ?? null, imageIfThere(o.artworks?.[0]?.image), "published", "scenario-outcome", s.id, side, o.label, null);
        (s.tags || []).forEach((t) => addTag(id, t));
      }
    });
  }

  // Every card keeps its original artwork as an option. data/cards/artworks.json adds researched alternatives, one of which may be the default.
  // status: open = cleared for print under its licence; expected = the artist will very likely agree and is asked before any print run; pending = shown while permission is asked for, never a default; legacy = the original AI-made picture.
  // The default is the alternative flagged default (open or expected); otherwise the original stays the default.
  const artFile = path.join(dataDir, "cards/artworks.json");
  const alternatives = fs.existsSync(artFile) ? readJson(artFile) : {};
  const addArtwork = insert("INSERT INTO card_artworks VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
  const setImage = db.prepare("UPDATE cards SET image = ? WHERE id = ?");
  for (const card of db.prepare("SELECT id, image FROM cards").all()) {
    const alts = (alternatives[card.id] ?? []).filter((a) => imageIfThere(a.image));
    const chosen = alts.find((a) => a.default && (a.status === "open" || a.status === "expected"));
    const legacy = card.image
      ? { id: "legacy", image: card.image, status: "legacy", medium: "AI image", title: "Original artwork", creator: "Made with an AI image tool, 2023", rights: "AI-made placeholder", rights_note: "Labelled as AI-made, as the licence asks. It stays as an option, and is the default only where no cleared artwork has been found yet." }
      : null;
    const list = [chosen, legacy, ...alts.filter((a) => a !== chosen)].filter(Boolean);
    list.forEach((a, i) => addArtwork(card.id, a.id, i, a.image, a.status, a.kind ?? a.medium, a.title, a.creator, a.source_url, a.rights, a.rights_url, a.rights_note, a.fit, a.crop_note, a.provenance, a.researched, i === 0 ? 1 : 0));
    if (list.length) setImage.run(list[0].image, card.id);
  }

  const addBuzz = insert("INSERT INTO buzzwords VALUES (?,?,?,?)");
  readJson(path.join(dataDir, "vocabulary/buzzwords.json")).forEach((b) => addBuzz(b.id, b.name, b.image, b.status));
  const addArena = insert("INSERT INTO arenas VALUES (?,?,?,?,?,?)");
  readJson(path.join(dataDir, "vocabulary/arenas.json")).forEach((a) => addArena(a.id, a.name, a.image, a.status, a.full_name ?? null, a.description ?? null));
  const addBattle = insert("INSERT INTO battlegrounds VALUES (?,?,?)");
  Object.entries(readJson(path.join(dataDir, "vocabulary/battlegrounds.json"))).forEach(([buzz, list]) => {
    list.forEach((arena, i) => addBattle(buzz, arena, i));
  });

  const addSession = insert("INSERT INTO sessions VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
  const addWedge = insert("INSERT INTO session_wedges VALUES (?,?,?,?,?)");
  const addTeam = insert("INSERT INTO session_teams VALUES (?,?,?,?)");
  const addPlayer = insert("INSERT INTO session_players VALUES (?,?,?,?)");
  const addRecording = insert("INSERT INTO recordings VALUES (?,?,?,?,?,?,?,?)");
  const addCue = insert('INSERT INTO cues VALUES (?,?,?,?,?,?)');
  const addMove = insert("INSERT INTO moves VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
  const addEvent = insert("INSERT INTO events VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");

  const sessionsDir = path.join(dataDir, "sessions");
  fs.readdirSync(sessionsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
    .forEach((d) => {
      const dir = path.join(sessionsDir, d.name);
      const s = readJson(path.join(dir, "session.json"));
      const doc = readJson(path.join(dir, "moves.json"));
      addSession(s.slug, s.title, s.date, s.format, s.location, s.summary, s.notes, s.board.size_wedges,
        s.assets?.board_image, s.assets?.event_image, s.credits, JSON.stringify(s.links || {}), s.status, s.blurb ?? null, s.book ? JSON.stringify(s.book) : null);
      s.board.wedges.forEach((w, i) => addWedge(s.slug, i, w.buzzword, w.arenas[0], w.arenas[1]));
      s.teams.forEach((t) => {
        addTeam(s.slug, t.id, t.name, t.notes);
        t.players.forEach((p) => addPlayer(s.slug, t.id, p.name, JSON.stringify(p.aliases || [])));
      });
      s.recordings.forEach((r) => {
        addRecording(s.slug, r.id, r.platform, r.url, r.video_id, r.offset_seconds || 0, r.needs_verification ? 1 : 0, r.transcript_untimed);
        if (r.transcript) {
          parseVtt(fs.readFileSync(path.join(dir, r.transcript), "utf8")).forEach((c, i) => addCue(s.slug, r.id, i, c.start, c.end, c.text));
        }
      });
      doc.moves.forEach((m) => addMove(m.id, s.slug, m.order, m.round, m.recording, m.start_seconds, m.end_seconds, m.card, m.card_hint,
        m.field?.buzzword, m.field?.arena, m.player, m.team, m.score, m.dice_roll, m.quote, m.status));
      (doc.events || []).forEach((e, i) => addEvent(s.slug, i, e.type, e.round, e.after_round, e.field?.buzzword, e.field?.arena,
        e.winner, e.roll, e.label, e.effect, e.start_seconds));
    });

  db.exec("COMMIT");
  return db;
}
