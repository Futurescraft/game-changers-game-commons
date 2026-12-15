import fs from "node:fs";
import path from "node:path";
import { getDb } from "./db.js";
import { config } from "./config.js";
import { getSession } from "./queries.js";
import { localiseCards } from "./translate.js";
import { readGovernance } from "./governance.js";
import { deckMinimum } from "../rules.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));
const all = (sql, ...params) => getDb().prepare(sql).all(...params);
const one = (sql, ...params) => getDb().prepare(sql).get(...params);

const PLAYED = ["challenge", "intervention"];
const RANK = { challenge: 0, intervention: 1 };
const byType = (a, b) => (RANK[a.type] ?? 2) - (RANK[b.type] ?? 2);

// Every edition that has a page: the documented sessions, the branches and the piles of cards on the tree.
export const editionIds = () => read("program/tree.json").nodes.filter((n) => n.session || n.branch || n.pile).map((n) => n.id);
export const editionOfSession = (slug) => read("program/tree.json").nodes.find((n) => n.session === slug)?.id ?? null;

// Where a card is used: the documented sessions that played it and the branch sets and piles that hold it.
export function editionsUsing(cardId, origin) {
  const tree = read("program/tree.json");
  const branches = read("program/branches.json").branches;
  const used = [];
  for (const n of tree.nodes) {
    let hit = Boolean(origin) && (n.origin_editions ?? []).includes(origin);
    if (n.branch) {
      const set = read(`program/sets/${branches.find((b) => b.id === n.branch).set}.json`);
      hit = hit || set.fields.some((f) => PLAYED.some((type) => f.cards[type].some((r) => r.id === cardId)));
    } else if (n.session) {
      hit = hit || Boolean(one("SELECT 1 AS yes FROM moves WHERE session = ? AND card_id = ?", n.session, cardId));
    }
    if (hit && (n.session || n.branch || n.pile)) used.push({ id: n.id, title: n.title, href: `/editions/${n.id}` });
  }
  return used;
}

// Cards of the archive, light enough for a tile.
function archiveCards(ids, lang) {
  if (!ids.length) return new Map();
  const q = ids.map(() => "?").join(",");
  const rows = all(`SELECT id, type, title, text, author, origin_edition, source_note, added, image, wildcard_kind, scenario_label FROM cards WHERE id IN (${q})`, ...ids);
  const arts = all(`SELECT card_id, id, image, status, is_default, title, creator, rights FROM card_artworks WHERE card_id IN (${q}) ORDER BY card_id, position`, ...ids);
  return new Map(localiseCards(rows.map((r) => ({ ...r, artworks: arts.filter((a) => a.card_id === r.id) })), lang).map((c) => [c.id, c]));
}

// A playing field or a buzzword is new with an edition when it is only proposed and no earlier session had it on its board.
function isNew(kind, row, own) {
  if (row.status === "published") return false;
  const col = kind === "arena" ? "w.arena1 = ? OR w.arena2 = ?" : "w.buzzword_id = ?";
  const args = kind === "arena" ? [row.id, row.id] : [row.id];
  const first = one(`SELECT s.slug, s.date FROM session_wedges w JOIN sessions s ON s.slug = w.session WHERE ${col} ORDER BY s.date LIMIT 1`, ...args);
  return !first || first.slug === own.slug || first.date >= own.date;
}
const arenaRow = (id) => one("SELECT id, name, full_name, status FROM arenas WHERE id = ?", id);
const buzzRow = (id) => one("SELECT id, name, status FROM buzzwords WHERE id = ?", id);
const named = (x, own, kind) => ({ id: x.id, name: x.name, full_name: x.full_name ?? null, isNew: isNew(kind, x, own) });

function summary(cards, fields, buzzwords) {
  return {
    cards,
    counts: { total: cards.length, fresh: cards.filter((c) => c.category === "new").length, borrowed: cards.filter((c) => c.category === "borrowed").length },
    fields: { fresh: fields.filter((f) => f.isNew), old: fields.filter((f) => !f.isNew) },
    buzzwords: { fresh: buzzwords.filter((b) => b.isNew), old: buzzwords.filter((b) => !b.isNew) }
  };
}

// A card of the archive, as the gallery shows it. `origins` are the names its own edition goes by.
function archiveItem(c, origins, base, fields = [], extra = {}) {
  const fresh = origins.includes(c.origin_edition);
  return {
    id: c.id, type: c.type, title: c.title, text: c.text, kind: "archive", category: fresh ? "new" : "borrowed",
    from: fresh ? null : c.origin_edition === base ? "original" : c.origin_edition, author: c.author,
    image: c.image, artworks: c.artworks, scenario_label: c.scenario_label, wildcard_kind: c.wildcard_kind, href: `/cards/${c.id}`, fields, ...extra
  };
}

// The edition of a documented session: the cards played, and the cards written for it.
function fromSession(node, lang, base) {
  const s = getSession(node.session);
  const own = { slug: s.slug, date: s.date };
  const origins = node.origin_editions ?? [];
  // Some editions have cards that do not come from their book: threads.json lists the ones that do.
  const fromBook = new Set(read("program/threads.json").book_cards?.[node.id] ?? []);
  const made = origins.length ? all(`SELECT id FROM cards WHERE origin_edition IN (${origins.map(() => "?").join(",")}) ORDER BY id`, ...origins).map((r) => r.id) : [];
  const playedIds = [...new Set(s.moves.map((m) => m.card_id).filter(Boolean))];
  const lookup = archiveCards([...new Set([...playedIds, ...made])], lang);

  const wedges = s.wedges.map((w) => ({ buzzword: named(buzzRow(w.buzzword_id), own, "buzzword"), arenas: [w.arena1, w.arena2].map((id) => named(arenaRow(id), own, "arena")) }));
  const fieldName = new Map(wedges.flatMap((w) => w.arenas).map((a) => [a.id, a.full_name ?? a.name]));
  const where = (id) => [...new Set(s.moves.filter((m) => m.card_id === id && m.arena_id && fieldName.has(m.arena_id)).map((m) => fieldName.get(m.arena_id)))];
  const cards = [...new Set([...playedIds, ...made])].map((id) => lookup.get(id)).filter(Boolean).map((c) => archiveItem(c, origins, base, where(c.id), { fromBook: fromBook.has(c.id) }));
  return {
    kind: "session", text: s.blurb ?? s.summary ?? node.note ?? "", when: s.date, where: s.location, book: s.book ?? null,
    links: { session: `/sessions/${s.slug}` },
    teams: s.teams.map((t) => t.name),
    wedges: wedges.map((w) => ({ buzzword: w.buzzword.name, arenas: w.arenas.map((a) => a.name) })),
    ...summary(cards.sort(byType), wedges.flatMap((w) => w.arenas), wedges.map((w) => w.buzzword))
  };
}

// The edition of a branch: its proposed set, the cards in the archive already and the ones proposed for it.
const monthYear = (d) => (/^\d{4}-\d{2}$/.test(d) ? new Date(`${d}-01T00:00:00Z`).toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" }) : d);

function fromBranch(node, lang, base) {
  const branch = read("program/branches.json").branches.find((b) => b.id === node.branch);
  const set = read(`program/sets/${branch.set}.json`);
  const event = (read("program/series.json").events ?? []).find((e) => e.id === branch.edition);
  const past = branch.past_event ? read("program/past-events.json").events.find((e) => e.id === branch.past_event) : null;
  const own = { slug: null, date: event?.date ?? past?.date ?? "9999" };
  const patronage = new Map(readGovernance().patronage.map((p) => [p.id, p]));
  const proposed = new Map(set.cards.map((c) => [c.id, c]));
  const lookup = archiveCards([...new Set(set.fields.flatMap((f) => PLAYED.flatMap((t) => f.cards[t].map((r) => r.id))))], lang);
  const fieldLabels = new Map([...set.fields, ...(set.more_fields ?? [])].map((f) => {
    const arena = arenaRow(f.id);
    return [f.id, arena.full_name ?? arena.name];
  }));
  const cardFields = (id, primary) => [...new Set([primary, ...(set.related_fields?.[id] ?? [])])]
    .map((fieldId) => ({ id: fieldId, label: fieldLabels.get(fieldId) ?? fieldId }));

  const fields = [];
  const readings = [];
  const buzz = new Map();
  const cards = [];
  for (const f of set.fields) {
    const a = arenaRow(f.id);
    const field = named(a, own, "arena");
    fields.push(field);
    if (f.reading) readings.push({ id: field.id, label: field.full_name ?? field.name, ...f.reading, onBoard: true });
    const bz = buzzRow(f.buzzword);
    if (!buzz.has(bz.id)) buzz.set(bz.id, named(bz, own, "buzzword"));
    for (const type of PLAYED) for (const ref of f.cards[type]) {
      const p = proposed.get(ref.id);
      const fields = cardFields(ref.id, field.id);
      const c = lookup.get(ref.id);
      if (c) {
        const wording = ref.wording && ref.wording !== c.text ? { text: ref.wording, archive_text: c.text } : {};
        const picture = ref.card_image ? { cardImage: ref.card_image, credit: ref.photo } : {};
        const ownOrigin = p ? [c.origin_edition] : [];
        cards.push(archiveItem(c, ownOrigin, base, fields, {
          why: ref.why ?? p?.why,
          ...(ref.where || p?.where ? { where: ref.where ?? p.where } : {}),
          ...(p ? { cardImage: p.card_image, credit: p.photo } : {}),
          ...wording,
          ...picture
        }));
      } else if (p) {
        const pat = p.patronage ? patronage.get(p.patronage) : null;
        cards.push({
          id: p.id, type, title: p.title, text: pat?.text ?? p.text, kind: "proposed", category: "new", from: null, why: p.why,
          where: pat?.prompt?.location ?? (branch.book ? `${branch.book.title}, ${p.where}` : p.where), page: p.page, cardImage: p.card_image,
          credit: { ...p.photo, licence: pat?.showcase?.licence ?? p.photo.licence }, href: p.patronage ? `/patronage/${p.patronage}` : null, fields
        });
      }
    }
  }
  for (const f of set.more_fields ?? []) {
    const a = arenaRow(f.id);
    readings.push({ id: f.id, label: a.full_name ?? a.name, ...f.reading, onBoard: false });
  }
  return {
    kind: "branch", text: branch.why, credits: branch.credits ?? null, note: set.note, intro: set.intro, hero: branch.hero ?? null, partner: branch.partner ?? null, fund: Boolean(branch.fund), readings, more: branch.links ?? [],
    when: event?.date ?? (past ? monthYear(past.date) : null), where: event ? `${event.venue}, ${event.place}` : null, book: branch.book ?? null,
    links: {
      ...(event && event.date >= new Date().toISOString().slice(0, 10) ? { program: "/program#abundance" } : {}), ...(node.session ? { session: `/sessions/${node.session}` } : {}), branch: `/branches#${branch.id}`, ...(set.cards.some((c) => c.patronage) ? { patronage: "/patronage#abundance" } : {}), play: `/play?edition=${branch.id}`
    },
    teams: set.teams,
    variants: set.variants ?? [],
    wedges: set.fields.reduce((list, f) => {
      const name = buzzRow(f.buzzword).name;
      let w = list.find((x) => x.buzzword === name);
      if (!w) list.push((w = { buzzword: name, arenas: [] }));
      w.arenas.push(arenaRow(f.id).name);
      return list;
    }, []),
    ...summary(cards.sort(byType), fields, [...buzz.values()])
  };
}

// A pile of cards with no board: every card of its origin. Loose cards come newest first, the cards of a reading in the order of the book.
function fromPile(node, lang, base) {
  const thread = read("program/threads.json").threads.find((x) => x.id === node.id);
  const order = thread.kind === "reading" ? "rowid" : "added DESC, id DESC";
  const ids = all(`SELECT id FROM cards WHERE origin_edition = ? ORDER BY ${order}`, thread.origin).map((r) => r.id);
  const lookup = archiveCards(ids, lang);
  const cards = ids.map((id) => lookup.get(id)).filter(Boolean).map((c) => archiveItem(c, [thread.origin], base, [], { added: c.added, where: c.source_note }));
  return { kind: "pile", pileKind: thread.kind, text: thread.text, note: thread.note, since: thread.since, book: thread.book ?? null, links: {}, teams: [], wedges: [], ...summary(cards, [], []) };
}

// "Stuck on the Platform Edition" is already named as an edition; "Peerticipatory Worldplay" is a thread whose cards still go by "... Edition".
const editionName = (title) => (/\bEdition$/.test(title) ? title : `${title} Edition`);

// The proposed sets that Play can start: a board, the two decks, the team names, and the proposed cards in the shape of the card catalogue.
export function readPlayableSets() {
  const patronage = new Map(readGovernance().patronage.map((p) => [p.id, p]));
  return read("program/branches.json").branches.filter((b) => b.set).map((b) => {
    const set = read(`program/sets/${b.set}.json`);
    const wedges = [];
    for (const f of set.fields) {
      let w = wedges.find((x) => x.buzzword === f.buzzword);
      if (!w) wedges.push((w = { buzzword: f.buzzword, arenas: [] }));
      w.arenas.push(f.id);
    }
    const ids = (type) => [...new Set(set.fields.flatMap((f) => f.cards[type].map((r) => r.id)))];
    return {
      id: b.id,
      name: editionName(b.title),
      description: `The proposed set of the ${editionName(b.title)}:  ${ids("challenge").length} challenges and ${ids("intervention").length} interventions on ${set.fields.length} playing fields.`,
      team_a: set.teams[0],
      team_b: set.teams[1],
      wedges,
      challenge: ids("challenge"),
      intervention: ids("intervention"),
      cards: set.cards.map((c) => ({
        id: c.id, type: c.type, title: c.title, text: patronage.get(c.patronage)?.text ?? c.text, author: b.source, image: `assets/${c.card_image}`,
        in_game_effect: null, wildcard_kind: null, topic: null, tags: [], origin: editionName(b.title), proposed: true
      }))
    };
  });
}

export function getEdition(id, lang) {
  const tree = read("program/tree.json");
  const node = tree.nodes.find((n) => n.id === id && (n.session || n.branch || n.pile));
  if (!node) return null;
  const base = tree.trunk.base_origin;
  const body = node.branch ? fromBranch(node, lang, base) : node.pile ? fromPile(node, lang, base) : fromSession(node, lang, base);
  return { id: node.id, title: node.title, nodeKind: node.kind, place: node.place ?? null, ...body, links: { ...body.links, print: `/editions/${node.id}/print` } };
}

// A proposed set has no wildcards of its own, so a print-and-play copy takes the same ones Play does: half regular, half scenario, from the archive.
export function printWildcards(wedgeCount, lang) {
  const need = deckMinimum(read("rules/deck-minimums.json"), "wildcard", wedgeCount);
  const pool = all("SELECT id, wildcard_kind FROM cards WHERE type = 'wildcard' AND scenario_of IS NULL ORDER BY id");
  const scenario = pool.filter((c) => c.wildcard_kind === "scenario").slice(0, Math.floor(need / 2));
  const regular = pool.filter((c) => c.wildcard_kind !== "scenario").slice(0, need - scenario.length);
  const ids = [...regular, ...scenario].map((c) => c.id);
  const cards = archiveCards(ids, lang);
  return ids.map((id) => cards.get(id)).filter(Boolean);
}

// The two outcome cards of each scenario wildcard, which are printed with it.
export function scenarioOutcomes(ids, lang) {
  if (!ids.length) return {};
  const rows = all(`SELECT id, scenario_of FROM cards WHERE scenario_of IN (${ids.map(() => "?").join(",")}) ORDER BY scenario_side`, ...ids);
  const cards = archiveCards(rows.map((r) => r.id), lang);
  return Object.fromEntries(ids.map((id) => [id, rows.filter((r) => r.scenario_of === id).map((r) => cards.get(r.id)).filter(Boolean)]));
}
