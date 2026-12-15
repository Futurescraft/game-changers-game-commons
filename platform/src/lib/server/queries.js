import fs from "node:fs";
import path from "node:path";
import { getDb } from "./db.js";
import { config } from "./config.js";
import { slugify } from "../format.js";
import { localiseCards } from "./translate.js";
import { readWildcardEffects } from "./wildcards.js";

const all = (sql, ...params) => getDb().prepare(sql).all(...params);
const one = (sql, ...params) => getDb().prepare(sql).get(...params);

// A scenario wildcard is a general card with two outcome cards, one for each team. Outcome cards are parts of it, not cards of their own.
const OUTCOME = "id, title, text, image, author, source_note, in_game_effect, scenario_of, scenario_side, scenario_label";
function withScenarios(cards) {
  const ids = cards.filter((c) => c.wildcard_kind === "scenario").map((c) => c.id);
  if (!ids.length) return cards;
  const rows = all(`SELECT ${OUTCOME} FROM cards WHERE scenario_of IN (${ids.map(() => "?").join(",")})`, ...ids);
  const effects = readWildcardEffects();
  return cards.map((c) => (c.wildcard_kind === "scenario"
    ? { ...c, scenario: Object.fromEntries(rows.filter((r) => r.scenario_of === c.id).map((r) => [r.scenario_side, { id: r.id, title: r.title, text: r.text, image: r.image, author: r.author, source_note: r.source_note, label: r.scenario_label, in_game_effect: r.in_game_effect, ...(effects[r.id] ? { mechanic: { id: effects[r.id].default.mechanic, params: effects[r.id].default.params } } : {}) }])) }
    : c));
}

// The artworks each card has, default first. Lists carry only what a tile needs; a card page carries everything researched about each one.
function withArtworks(cards, full = false) {
  if (!cards.length) return cards;
  const cols = full ? "*" : "card_id, id, image, status, is_default";
  const rows = all(`SELECT ${cols} FROM card_artworks WHERE card_id IN (${cards.map(() => "?").join(",")}) ORDER BY card_id, position`, ...cards.map((c) => c.id));
  return cards.map((c) => ({ ...c, artworks: rows.filter((r) => r.card_id === c.id) }));
}

// Everything the builders need on the client: published cards, vocabulary and the deck-size rules.
export function builderData() {
  const tags = all("SELECT card_id, tag FROM card_tags ORDER BY tag");
  const effects = readWildcardEffects();
  const cards = withScenarios(all("SELECT id, type, title, text, author, image, in_game_effect, wildcard_kind, scenario_label AS topic FROM cards WHERE scenario_of IS NULL ORDER BY type, id")).map((c) => ({
    ...c,
    tags: tags.filter((t) => t.card_id === c.id).map((t) => t.tag),
    ...(effects[c.id] ? { mechanic: { id: effects[c.id].default.mechanic, params: effects[c.id].default.params } } : {})
  }));
  const suggestions = {};
  all("SELECT buzzword_id, arena_id FROM battlegrounds ORDER BY buzzword_id, position").forEach((r) => {
    (suggestions[r.buzzword_id] ||= []).push(r.arena_id);
  });
  return {
    cards,
    credits: Object.fromEntries(all("SELECT card_id, status, title, creator, rights, rights_url, source_url FROM card_artworks WHERE position = 0").map(({ card_id, ...rest }) => [card_id, rest])),
    buzzwords: all("SELECT id, name, image FROM buzzwords ORDER BY name"),
    arenas: all("SELECT id, name, image, status FROM arenas ORDER BY name"),
    suggestions,
    minimums: JSON.parse(fs.readFileSync(path.join(config.dataDir, "rules/deck-minimums.json"), "utf8"))
  };
}

const MOVE_COLUMNS = `m.*, s.title AS session_title, s.date AS session_date,
  c.title AS card_title, c.type AS card_type, a.name AS arena_name, b.name AS buzzword_name,
  t.name AS team_name, (SELECT COUNT(*) FROM session_teams t2 WHERE t2.session = m.session AND t2.rowid < t.rowid) AS side,
  r.url AS recording_url, r.platform AS recording_platform, r.video_id AS recording_video_id, r.offset_seconds AS recording_offset`;
const MOVE_JOINS = `FROM moves m
  JOIN sessions s ON s.slug = m.session
  LEFT JOIN cards c ON c.id = m.card_id
  LEFT JOIN arenas a ON a.id = m.arena_id
  LEFT JOIN buzzwords b ON b.id = m.buzzword_id
  LEFT JOIN session_teams t ON t.session = m.session AND t.id = m.team_id
  LEFT JOIN recordings r ON r.session = m.session AND r.id = m.recording`;

// Players are derived from session rosters: only people who took part in a documented session appear.
export function listPlayers() {
  return all(
    `SELECT p.name, COUNT(DISTINCT p.session) AS sessions,
            (SELECT COUNT(*) FROM moves m WHERE m.player = p.name) AS moves,
            (SELECT ROUND(AVG(m.score), 1) FROM moves m WHERE m.player = p.name AND m.score IS NOT NULL) AS avg_score
     FROM session_players p GROUP BY p.name ORDER BY moves DESC, p.name`
  ).map((p) => ({ ...p, slug: slugify(p.name) }));
}

export function getPlayer(slug) {
  const player = listPlayers().find((p) => p.slug === slug);
  if (!player) return null;
  return {
    ...player,
    sessions: all(
      `SELECT s.slug, s.title, s.date, t.name AS team_name FROM session_players p
       JOIN sessions s ON s.slug = p.session JOIN session_teams t ON t.session = p.session AND t.id = p.team_id
       WHERE p.name = ? ORDER BY s.date`, player.name
    ),
    moves: all(`SELECT ${MOVE_COLUMNS} ${MOVE_JOINS} WHERE m.player = ? ORDER BY s.date, m.ord`, player.name)
  };
}

export function overview() {
  return {
    cards: one("SELECT COUNT(*) AS n FROM cards WHERE scenario_of IS NULL").n,
    sessions: one("SELECT COUNT(*) AS n FROM sessions").n,
    moves: one("SELECT COUNT(*) AS n FROM moves WHERE status = 'confirmed'").n,
    timedMoves: one("SELECT COUNT(*) AS n FROM moves WHERE start_seconds IS NOT NULL").n
  };
}

export function mostPlayedCards(limit = 6) {
  return withArtworks(all(
    `SELECT c.*, COUNT(m.id) AS plays, ROUND(AVG(m.score), 1) AS avg_score FROM cards c
     JOIN moves m ON m.card_id = c.id WHERE c.scenario_of IS NULL GROUP BY c.id ORDER BY plays DESC, avg_score DESC, c.id LIMIT ?`, limit
  ));
}

export function listCards({ type, tag, lang } = {}) {
  const where = ["c.scenario_of IS NULL"];
  const params = [];
  if (type) { where.push("c.type = ?"); params.push(type); }
  if (tag) { where.push("EXISTS (SELECT 1 FROM card_tags t WHERE t.card_id = c.id AND t.tag = ?)"); params.push(tag); }
  return localiseCards(withArtworks(withScenarios(all(
    `SELECT c.*, (SELECT COUNT(*) FROM moves m WHERE m.card_id = c.id) AS plays FROM cards c
     WHERE ${where.join(" AND ")} ORDER BY c.type, c.id`, ...params
  ))), lang);
}

// The title of every wildcard, outcome cards included, by id: for pages that link a mechanic to the cards that use it.
export function wildcardTitles(lang) {
  return Object.fromEntries(localiseCards(all("SELECT id, title FROM cards WHERE type = 'wildcard'"), lang).map((c) => [c.id, c.title]));
}

export function tagsFor(type) {
  return all(
    `SELECT t.tag, COUNT(*) AS n FROM card_tags t JOIN cards c ON c.id = t.card_id
     WHERE c.scenario_of IS NULL ${type ? "AND c.type = ?" : ""} GROUP BY t.tag ORDER BY n DESC, t.tag`, ...(type ? [type] : [])
  );
}

// Every card's tags, for a page that filters in the browser.
export function tagsOfCards() {
  const byId = new Map();
  all("SELECT card_id, tag FROM card_tags ORDER BY tag").forEach((r) => byId.set(r.card_id, [...(byId.get(r.card_id) ?? []), r.tag]));
  return byId;
}

// Other cards that share a tag with this one, most shared tags first.
export function relatedCards(id, limit = 8, lang) {
  return localiseCards(withArtworks(all(
    `SELECT c.id, c.type, c.title, c.text, c.image, COUNT(*) AS shared, GROUP_CONCAT(t.tag, ', ') AS shared_tags,
            (SELECT COUNT(*) FROM moves m WHERE m.card_id = c.id) AS plays
     FROM card_tags t JOIN cards c ON c.id = t.card_id
     WHERE t.tag IN (SELECT tag FROM card_tags WHERE card_id = ?) AND c.id <> ? AND c.scenario_of IS NULL
     GROUP BY c.id ORDER BY shared DESC, c.type, c.id LIMIT ?`, id, id, limit
  )), lang);
}

// Other cards from the documented sessions in which this card was played, apart from the ones already shown as related:
// a mix of the most used, the less used and cards of the same edition that were not played at all.
export function sameSessionCards(id, exclude = [], limit = 5, lang) {
  const skip = [id, ...exclude];
  const marks = skip.map(() => "?").join(",");
  const played = all(
    `SELECT c.id, c.type, c.title, c.text, c.image,
            (SELECT COUNT(*) FROM moves m3 WHERE m3.card_id = c.id) AS plays,
            GROUP_CONCAT(DISTINCT s.title) AS session_titles
     FROM moves m2 JOIN cards c ON c.id = m2.card_id
     JOIN sessions s ON s.slug = m2.session
     WHERE s.slug IN (SELECT slug FROM sessions WHERE slug IN (SELECT session FROM moves WHERE card_id = ?) OR title = (SELECT origin_edition FROM cards WHERE id = ?)) AND c.id NOT IN (${marks}) AND c.scenario_of IS NULL
     GROUP BY c.id ORDER BY plays DESC, c.id`, id, id, ...skip
  );
  const unplayed = all(
    `SELECT c.id, c.type, c.title, c.text, c.image, 0 AS plays, s.title AS session_titles
     FROM cards c JOIN sessions s ON s.title = c.origin_edition
     WHERE s.slug IN (SELECT slug FROM sessions WHERE slug IN (SELECT session FROM moves WHERE card_id = ?) OR title = (SELECT origin_edition FROM cards WHERE id = ?))
       AND c.id NOT IN (${marks}) AND c.scenario_of IS NULL
       AND c.id NOT IN (SELECT card_id FROM moves WHERE session = s.slug AND card_id IS NOT NULL)
     ORDER BY c.id`, id, id, ...skip
  );
  const taken = new Set();
  const pick = (c) => c && !taken.has(c.id) && taken.add(c.id) && c;
  const unplayedWanted = Math.min(unplayed.length, limit >= 5 ? 2 : 1);
  const chosen = [];
  const add = (c) => { const p = pick(c); if (p) chosen.push(p); };
  // The most used, the least used and one in between, then the unplayed ones, then whatever fills the rest.
  add(played[0]);
  add(played[played.length - 1]);
  add(played[Math.floor(played.length / 2)]);
  unplayed.slice(0, unplayedWanted).forEach(add);
  [...played, ...unplayed].forEach((c) => chosen.length < limit && add(c));
  chosen.sort((x, y) => y.plays - x.plays);
  return localiseCards(withArtworks(chosen.slice(0, limit)), lang);
}

export function getCard(id, lang) {
  const found = one("SELECT * FROM cards WHERE id = ?", id);
  if (!found) return null;
  const card = localiseCards(withArtworks(withScenarios([found]), true), lang)[0];
  const parentRow = found.scenario_of ? one("SELECT * FROM cards WHERE id = ?", found.scenario_of) : null;
  const parent = parentRow ? localiseCards(withScenarios([parentRow]), lang)[0] : null;
  return {
    ...card,
    scenario_parent: parent ? { id: parent.id, title: parent.title, scenario: parent.scenario ?? null } : null,
    tags: all("SELECT tag FROM card_tags WHERE card_id = ? ORDER BY tag", id).map((r) => r.tag),
    sources: all("SELECT title, url, type FROM card_sources WHERE card_id = ?", id),
    moves: all(`SELECT ${MOVE_COLUMNS} ${MOVE_JOINS} WHERE m.card_id = ? ORDER BY s.date, m.ord`, id)
  };
}

export function listFields() {
  const buzzwords = all("SELECT * FROM buzzwords ORDER BY name");
  const suggestions = all(
    `SELECT g.buzzword_id, a.id, a.name, a.image FROM battlegrounds g JOIN arenas a ON a.id = g.arena_id ORDER BY g.buzzword_id, g.position`
  );
  const plays = Object.fromEntries(all("SELECT arena_id, COUNT(*) AS n FROM moves WHERE arena_id IS NOT NULL GROUP BY arena_id").map((r) => [r.arena_id, r.n]));
  return buzzwords.map((b) => ({
    ...b,
    arenas: suggestions.filter((s) => s.buzzword_id === b.id).map((s) => ({ ...s, plays: plays[s.id] || 0 }))
  }));
}

export function listAllFields() {
  const buzzwords = all("SELECT id, name FROM buzzwords ORDER BY name");
  const links = all("SELECT g.arena_id, b.id AS buzzword_id, b.name FROM battlegrounds g JOIN buzzwords b ON b.id = g.buzzword_id ORDER BY b.name");
  const plays = Object.fromEntries(all("SELECT arena_id, COUNT(*) AS n FROM moves WHERE arena_id IS NOT NULL GROUP BY arena_id").map((r) => [r.arena_id, r.n]));
  const fields = all("SELECT id, name, full_name, image, status FROM arenas ORDER BY name").map((a) => ({
    ...a,
    plays: plays[a.id] || 0,
    buzzwords: links.filter((l) => l.arena_id === a.id).map((l) => ({ id: l.buzzword_id, name: l.name }))
  }));
  return { buzzwords, fields };
}

// For the map of buzzwords and fields: every buzzword and field, and the suggested pairings between them.
export function fieldMapData() {
  const pairings = {};
  all("SELECT buzzword_id, arena_id FROM battlegrounds ORDER BY buzzword_id, position").forEach((r) => (pairings[r.buzzword_id] ||= []).push(r.arena_id));
  return {
    buzzwords: all("SELECT id, name, image, status FROM buzzwords ORDER BY name"),
    fields: all("SELECT id, name, full_name, image, status FROM arenas ORDER BY name"),
    pairings
  };
}

export function otherArenas() {
  return all(
    `SELECT a.id, a.name, a.image, a.status, (SELECT COUNT(*) FROM moves m WHERE m.arena_id = a.id) AS plays FROM arenas a
     WHERE a.id NOT IN (SELECT arena_id FROM battlegrounds) ORDER BY a.name`
  );
}

export function getArena(id) {
  const arena = one("SELECT * FROM arenas WHERE id = ?", id);
  if (!arena) return null;
  return {
    ...arena,
    buzzwords: all("SELECT b.id, b.name FROM battlegrounds g JOIN buzzwords b ON b.id = g.buzzword_id WHERE g.arena_id = ? ORDER BY b.name", id),
    sessions: all(
      `SELECT DISTINCT s.slug, s.title, s.date FROM session_wedges w JOIN sessions s ON s.slug = w.session
       WHERE w.arena1 = ? OR w.arena2 = ? ORDER BY s.date`, id, id
    ),
    related: {
      sameBuzzword: all(
        `SELECT a.id, a.name, COUNT(*) AS shared, GROUP_CONCAT(b.name, '|') AS via
         FROM battlegrounds g1 JOIN battlegrounds g2 ON g2.buzzword_id = g1.buzzword_id AND g2.arena_id != g1.arena_id
         JOIN arenas a ON a.id = g2.arena_id JOIN buzzwords b ON b.id = g1.buzzword_id
         WHERE g1.arena_id = ? GROUP BY a.id ORDER BY shared DESC, a.name`, id
      ).map((r) => ({ ...r, via: r.via.split("|") })),
      playedWith: all(
        `SELECT a.id, a.name, COUNT(*) AS n FROM (
           SELECT arena2 AS other FROM session_wedges WHERE arena1 = ?
           UNION ALL SELECT arena1 AS other FROM session_wedges WHERE arena2 = ?
         ) x JOIN arenas a ON a.id = x.other GROUP BY a.id ORDER BY n DESC, a.name`, id, id
      )
    },
    moves: all(`SELECT ${MOVE_COLUMNS} ${MOVE_JOINS} WHERE m.arena_id = ? ORDER BY s.date, m.ord`, id)
  };
}

export function listSessions() {
  return all(
    `SELECT s.*, (SELECT COUNT(*) FROM moves m WHERE m.session = s.slug) AS move_count,
            (SELECT COUNT(*) FROM moves m WHERE m.session = s.slug AND m.start_seconds IS NOT NULL) AS timed_count
     FROM sessions s ORDER BY s.date DESC`
  );
}

export function getSession(slug) {
  const session = one("SELECT * FROM sessions WHERE slug = ?", slug);
  if (!session) return null;
  const recordings = all("SELECT * FROM recordings WHERE session = ?", slug);
  return {
    ...session,
    links: JSON.parse(session.links_json || "{}"),
    book: session.book_json ? JSON.parse(session.book_json) : null,
    wedges: all(
      `SELECT w.idx, w.buzzword_id, b.name AS buzzword_name, w.arena1, a1.name AS arena1_name, w.arena2, a2.name AS arena2_name
       FROM session_wedges w JOIN buzzwords b ON b.id = w.buzzword_id
       JOIN arenas a1 ON a1.id = w.arena1 JOIN arenas a2 ON a2.id = w.arena2 WHERE w.session = ? ORDER BY w.idx`, slug
    ),
    teams: all("SELECT * FROM session_teams WHERE session = ?", slug).map((t) => ({
      ...t,
      players: all("SELECT name FROM session_players WHERE session = ? AND team_id = ?", slug, t.id).map((p) => p.name)
    })),
    recordings: recordings.map((r) => ({
      ...r,
      cues: all('SELECT start, "end", text FROM cues WHERE session = ? AND recording = ? ORDER BY idx', slug, r.id)
    })),
    moves: all(`SELECT ${MOVE_COLUMNS} ${MOVE_JOINS} WHERE m.session = ? ORDER BY m.ord`, slug),
    events: all(
      `SELECT e.*, a.name AS arena_name FROM events e LEFT JOIN arenas a ON a.id = e.arena_id WHERE e.session = ? ORDER BY e.idx`, slug
    )
  };
}

// Every id, for building the static site: each dynamic page needs to be listed.
export const allCardIds = () => all("SELECT id FROM cards").map((r) => r.id);
export const allArenaIds = () => all("SELECT id FROM arenas").map((r) => r.id);
