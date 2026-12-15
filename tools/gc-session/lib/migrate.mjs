import fs from "node:fs";
import path from "node:path";
import { loadLegacy } from "./legacy.mjs";
import { buildTimedTranscript, cuesToVtt as timedVtt, containsQuote } from "./timed-transcript.mjs";
import { buildVocabulary, makeResolver } from "./vocab.mjs";
import {
  normalizeText, slugify, parseClock, formatClock, youtubeId, timestampFromUrl,
  rtfToText, parseCues, cuesToVtt, untimedParagraphs
} from "./text.mjs";

const PAST = "assets/edition/past editions";
const TEAM_BY_CARD_TYPE = { challenge: "capitalism", intervention: "commonism" };

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

const cleanPath = (p) => decodeURIComponent(String(p || "").replace(/^\.\.\//, ""));

function exportCatalogue(legacy) {
  return legacy.cards.map((card) => {
    const sources = Array.isArray(card.sourceReferences)
      ? card.sourceReferences.map((s) => ({ title: s.title, url: s.url || null }))
      : [];
    return {
      id: card.id,
      type: card.type,
      title: card.title,
      text: card.text,
      tags: card.tags || [],
      author: card.author || null,
      origin_edition: card.edition || null,
      sources,
      source_note: card.sourceReference || null,
      in_game_effect: card.inGameEffect || null,
      artworks: [{ image: cleanPath(card.imagePath), artist: null, kind: "placeholder" }],
      status: "published"
    };
  });
}

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

// Exact normalized prefix first; otherwise the closest card start (catches typos like "Guerrilla"/"Guerilla").
function matchCardByPrefix(prefix, cards) {
  const needle = normalizeText(prefix);
  if (!needle) return null;
  const exact = cards.find((c) => normalizeText(c.text).startsWith(needle));
  if (exact) return { card: exact, fuzzy: false };
  let best = null;
  let bestRatio = 0;
  cards.forEach((c) => {
    const head = normalizeText(c.text).slice(0, needle.length);
    const ratio = 1 - editDistance(needle, head) / Math.max(needle.length, 1);
    if (ratio > bestRatio) {
      bestRatio = ratio;
      best = c;
    }
  });
  return best && bestRatio >= 0.9 ? { card: best, fuzzy: true, ratio: bestRatio } : null;
}

function tokenOverlap(quote, windowText) {
  const tokens = normalizeText(quote).split(" ").filter((t) => t.length > 2);
  if (!tokens.length) return 1;
  const pool = new Set(normalizeText(windowText).split(" "));
  return tokens.filter((t) => pool.has(t)).length / tokens.length;
}

function windowText(cues, start, seconds = 120) {
  return cues.filter((c) => c.start >= start - 5 && c.start <= start + seconds).map((c) => c.text).join(" ");
}

function buildBoard(rawBoard, resolver, issues, session) {
  const wedges = rawBoard.wedges.map((w) => {
    const bz = resolver.buzzword(w.buzzword);
    if (!bz) issues.push({ session, severity: "review", topic: "unknown buzzword", detail: `"${w.buzzword}" not in vocabulary` });
    const arenas = w.transition_arenas.map((name) => {
      const hit = resolver.arena(name);
      if (!hit) {
        issues.push({ session, severity: "review", topic: "unknown arena", detail: `"${name}" not in vocabulary or aliases` });
        return slugify(name);
      }
      if (hit.status !== "confirmed") {
        issues.push({ session, severity: "review", topic: `arena alias (${hit.status})`, detail: `"${name}" -> ${hit.id}` });
      }
      return hit.id;
    });
    return { buzzword: bz ? bz.id : slugify(w.buzzword), arenas };
  });
  return { size_wedges: rawBoard.size_wedges, wedges };
}

function teamsFrom(rawTeams, extraAliases = {}) {
  return rawTeams.map((t) => ({
    id: slugify(t.name),
    name: t.name,
    ...(t.notes ? { notes: t.notes } : {}),
    players: t.players.map((name) => ({ name, ...(extraAliases[name] ? { aliases: extraAliases[name] } : {}) }))
  }));
}

function findRosterTeam(teams, player) {
  const key = normalizeText(player);
  if (!key) return null;
  for (const team of teams) {
    for (const p of team.players) {
      const names = [p.name, ...(p.aliases || [])].map(normalizeText);
      if (names.includes(key)) return { team: team.id, name: p.name };
    }
  }
  return null;
}

function copyAsset(from, bundleDir, name) {
  if (!fs.existsSync(from)) return null;
  fs.copyFileSync(from, path.join(bundleDir, name));
  return name;
}

function migratePanke(root, legacy, vocab, resolver, issues) {
  const slug = "panke-gallery-edition";
  const srcDir = path.join(root, PAST, "panke gallery edition");
  const raw = readJson(path.join(srcDir, `${slug}.json`));
  const bundleDir = path.join(root, "data/sessions", slug);
  fs.mkdirSync(bundleDir, { recursive: true });

  const board = buildBoard(raw.board, resolver, issues, slug);
  const proceedings = readJson(path.join(root, "data/sources/panke-gallery-edition.proceedings.json"));

  // The source JSON has Yael Sherill and Philip Horst on the wrong sides; the owner confirmed the write-up's roster.
  const teams = teamsFrom(proceedings.roster.map((t) => ({ name: t.name, players: t.players })));
  const jsonTeamOf = new Map(raw.participants.teams.flatMap((t) => t.players.map((p) => [p, slugify(t.name)])));
  proceedings.roster.forEach((t) => t.players.forEach((p) => {
    if (jsonTeamOf.get(p) !== t.id) {
      issues.push({ session: slug, severity: "info", topic: "roster corrected", detail: `${p}: panke-gallery-edition.json lists "${jsonTeamOf.get(p)}"`, chosen: `${t.id} (owner-confirmed)` });
    }
  }));

  const legacyUses = [];
  legacy.cards.forEach((card) => {
    (card.documentedUses || []).filter((u) => /panke/i.test(u.context)).forEach((use) => {
      legacyUses.push({
        card,
        use,
        round: Number((use.move || "").match(/\d+/)?.[0]) || null,
        team: slugify((use.team || "").replace(/^team\s+/i, "")),
        used: false
      });
    });
  });

  let videoId = null;
  const teamOrder = proceedings.roster.map((t) => t.id);
  const moves = proceedings.moves
    .map((wm) => {
      const lu = legacyUses.find((u) => !u.used && u.round === wm.round && u.team === wm.team);
      if (lu) lu.used = true;
      const notes = [];
      const inferred = [];

      let seconds = null;
      if (lu) {
        seconds = timestampFromUrl(lu.use.watchUrl);
        const id = youtubeId(lu.use.watchUrl);
        if (!videoId) videoId = id;
        if (id !== videoId) issues.push({ session: slug, severity: "conflict", topic: "multiple video ids", detail: `${lu.card.id}: ${id} vs ${videoId}` });
        const labelSeconds = parseClock((lu.use.watchLabel || "").replace(/^.*-\s*/, ""));
        if (labelSeconds !== seconds) issues.push({ session: slug, severity: "conflict", topic: "watch label differs from URL time", detail: `${lu.card.id}: label ${lu.use.watchLabel} vs t=${seconds}s` });
        if (lu.use.score !== wm.score) issues.push({ session: slug, severity: "conflict", topic: "score", detail: `round ${wm.round} ${wm.team}: legacy ${lu.use.score} vs write-up ${wm.score}`, chosen: String(wm.score) });
        if (lu.use.playedBy !== wm.player) issues.push({ session: slug, severity: "conflict", topic: "player", detail: `round ${wm.round} ${wm.team}: legacy ${lu.use.playedBy} vs write-up ${wm.player}`, chosen: lu.use.playedBy });
        if (wm.card && wm.card !== lu.card.id) issues.push({ session: slug, severity: "conflict", topic: "card", detail: `round ${wm.round} ${wm.team}: legacy ${lu.card.id} vs write-up ${wm.card}`, chosen: lu.card.id });
        notes.push(`timestamp, quote and card from legacy app (${lu.use.move})`);
      }

      const cardId = lu ? lu.card.id : wm.card || null;
      if (!lu && wm.card_inferred) { inferred.push("card"); notes.push(wm.card_note); }
      else if (!lu && wm.card_note) notes.push(wm.card_note);
      if (wm.player_inferred) { inferred.push("player"); notes.push("player = first speaker in the write-up"); }

      const arena = resolver.arena(wm.field);
      if (!arena) issues.push({ session: slug, severity: "conflict", topic: "unknown arena", detail: `round ${wm.round} ${wm.team}: "${wm.field}"` });
      const wedge = board.wedges.find((w) => w.arenas.includes(arena?.id));
      if (arena && !wedge) issues.push({ session: slug, severity: "conflict", topic: "field not on board", detail: `round ${wm.round}: ${arena.id}` });

      return {
        round: wm.round,
        recording: "main",
        start_seconds: seconds,
        end_seconds: null,
        card: cardId,
        ...(cardId ? {} : { card_unknown: true }),
        field: { buzzword: wedge?.buzzword || null, arena: arena?.id || null },
        player: lu ? lu.use.playedBy : wm.player,
        team: wm.team,
        score: wm.score,
        dice_roll: wm.dice_roll,
        quote: lu ? lu.use.quote || null : null,
        quote_source: lu && lu.use.quote ? "manual" : null,
        status: "confirmed",
        provenance: {
          source: lu ? "legacy-js+proceedings" : "proceedings",
          confidence: inferred.length ? 0.7 : 1,
          ...(inferred.length ? { inferred } : {}),
          ...(notes.length ? { notes } : {})
        }
      };
    })
    .sort((a, b) => a.round - b.round || teamOrder.indexOf(a.team) - teamOrder.indexOf(b.team))
    .map((m, i) => ({ id: `${slug}-m${String(i + 1).padStart(2, "0")}`, order: i + 1, ...m }));

  legacyUses.filter((u) => !u.used).forEach((u) => {
    issues.push({ session: slug, severity: "conflict", topic: "legacy use not in write-up", detail: `${u.card.id} (${u.use.move}, ${u.team}) has no matching move` });
  });

  const events = proceedings.events.map((e) => {
    const arena = e.field ? resolver.arena(e.field) : null;
    const wedge = arena ? board.wedges.find((w) => w.arenas.includes(arena.id)) : null;
    const { field, ...rest } = e;
    return { ...rest, recording: "main", start_seconds: null, ...(field ? { field: { buzzword: wedge?.buzzword || null, arena: arena?.id || null } } : {}) };
  });

  const nullCards = moves.filter((m) => !m.card).map((m) => `round ${m.round} ${m.team}`);
  issues.push({ session: slug, severity: "info", topic: "cards not identified", detail: `${nullCards.join("; ")}. The players could not recall these, except round 2 capitalism, whose card was removed from the archive on purpose. They stay unidentified.` });
  const bothSucceeded = [...new Set(moves.map((m) => m.round))].filter((r) => {
    const pair = moves.filter((m) => m.round === r);
    return pair.length === 2 && pair.every((m) => m.dice_roll <= m.score);
  });
  const lightningRounds = new Set(events.filter((e) => e.type === "lightning").map((e) => e.round));
  bothSucceeded.filter((r) => !lightningRounds.has(r)).forEach((r) => {
    const skipped = (proceedings.skipped_lightning_rounds || []).includes(r);
    issues.push({ session: slug, severity: skipped ? "info" : "review", topic: skipped ? "lightning round skipped" : "lightning round missing", detail: skipped ? `Round ${r}: both teams succeeded, but the lightning round was skipped for time.` : `Round ${r}: both teams rolled within their score but no lightning round is in the write-up.` });
  });
  issues.push({ session: slug, severity: "info", topic: "wheel rules differ", detail: "This session used an earlier wheel table (5 = Trojan Horse, 2 = Co-optation, 6 = extra Intervention card); the current Playbook maps rolls differently. Wheel events keep their own label and effect." });

  const transcriptRtf = path.join(srcDir, "panke gallery edition transcript.rtf");
  const untimed = untimedParagraphs(rtfToText(fs.readFileSync(transcriptRtf, "latin1"))).replace(/\s*\\?\*Normal;heading[\s\S]*$/, "");
  fs.writeFileSync(path.join(bundleDir, "transcript.txt"), `${untimed}\n`);

  // The YouTube auto-captions give the clock; the edited transcript gives the words wherever it follows the speech.
  const timing = readJson(path.join(root, "data/sources/panke-gallery-edition.timing.json"));
  const srtText = fs.readFileSync(path.join(root, "data/sources/panke-gallery-edition.youtube-auto.srt"), "utf8").replace(/^\uFEFF/, "");
  const aligned = buildTimedTranscript({ srtText, editedText: untimed });
  fs.writeFileSync(path.join(bundleDir, "transcript.vtt"), timedVtt(aligned.cues));
  let timedFromAlignment = 0;
  moves.forEach((m) => {
    const section = aligned.sections.find((s) => s.kind === "move" && s.n === m.round && s.team === m.team);
    if (section?.end != null) m.end_seconds = Math.round(section.end);
    if (section?.start != null && m.start_seconds != null && Math.abs(m.start_seconds - section.start) > 10) {
      issues.push({ session: slug, severity: "info", topic: "legacy time differs from transcript", detail: `round ${m.round} ${m.team}: legacy ${formatClock(m.start_seconds)}, transcript ${formatClock(section.start)}`, chosen: "legacy" });
    }
    if (m.start_seconds == null && section?.start != null) {
      m.start_seconds = Math.round(section.start);
      m.provenance.notes = [...(m.provenance.notes ?? []), "start time from aligning the edited transcript with the YouTube auto-captions"];
      timedFromAlignment += 1;
    }
    const quote = timing.quotes[`${m.round}:${m.team}`];
    if (quote) {
      if (containsQuote(untimed, quote)) {
        m.quote = quote;
        m.quote_source = "transcript";
      } else {
        issues.push({ session: slug, severity: "conflict", topic: "quote not in transcript", detail: `round ${m.round} ${m.team}: "${quote.slice(0, 60)}..."` });
      }
    }
  });
  events.forEach((e) => {
    const at = timing.events[e.type === "lightning" ? `lightning:${e.round}` : `wheel:${e.after_round}`];
    if (at != null) e.start_seconds = at;
  });
  const stillUntimed = moves.filter((m) => m.start_seconds == null).length;
  issues.push({ session: slug, severity: stillUntimed ? "review" : "info", topic: "moves without timestamp", detail: `${stillUntimed} of ${moves.length} moves have no video time; ${timedFromAlignment} were timed by aligning the edited transcript with the YouTube auto-captions, the rest keep the legacy app's times. ${events.filter((e) => e.start_seconds == null).length} events have no time.` });
  issues.push({ session: slug, severity: "info", topic: "timed transcript", detail: `${aligned.stats.alignedUtterances} of ${aligned.stats.editedUtterances} edited passages (${Math.round((100 * aligned.stats.alignedWords) / aligned.stats.editedWords)}% of the edited words) follow what was said and are used as written; the other ${aligned.stats.spokenCues} stretches (host remarks, audience, noise) keep the spoken auto-caption text.` });

  const session = {
    schema_version: 1,
    slug,
    title: raw.identity.title,
    status: "published",
    date: raw.timing.date_iso,
    format: "hybrid",
    location: raw.location.context,
    summary: raw.summary.short_description,
    notes: raw.summary.notes,
    board,
    teams,
    recordings: [{
      id: "main", platform: "youtube", url: `https://www.youtube.com/watch?v=${videoId}`, video_id: videoId,
      transcript: "transcript.vtt", transcript_untimed: "transcript.txt"
    }],
    assets: {
      ...(copyAsset(path.join(srcDir, raw.assets.board_image_file), bundleDir, "board.png") ? { board_image: "board.png" } : {}),
      ...(copyAsset(path.join(srcDir, raw.assets.event_image_file), bundleDir, "event.jpg") ? { event_image: "event.jpg" } : {})
    },
    links: { event: raw.links.event_url, extras: raw.links.extras_url },
    credits: raw.credits.extras_note,
    provenance: {
      tool: "gc-session migrate-legacy",
      sources: ["assets/edition/past editions/panke gallery edition/panke-gallery-edition.json", "data/sources/panke-gallery-edition.proceedings.json (from gamechangers.wiki/editions/panke-gallery)", "legacy/src/app.js (documentedUses)"]
    }
  };

  writeJson(path.join(bundleDir, "session.json"), session);
  writeJson(path.join(bundleDir, "moves.json"), { schema_version: 1, session: slug, moves, events });
  return { slug, moves: moves.length };
}

function migrateRegen(root, legacy, vocab, resolver, issues) {
  const slug = "regen-alliances-edition";
  const srcDir = path.join(root, PAST, "regen alliances edition");
  const raw = readJson(path.join(srcDir, `${slug}.json`));
  const meta = legacy.structuredFiles.find((f) => f.id === slug);
  const bundleDir = path.join(root, "data/sessions", slug);
  fs.mkdirSync(bundleDir, { recursive: true });

  const board = buildBoard(raw.board, resolver, issues, slug);
  const fixes = readJson(path.join(root, "data/sources/regen-alliances-edition.corrections.json"));
  const nameFix = (n) => fixes.roster_name_fixes[n] ?? n;
  const playerAliases = { Jeff: "Jeff Emmett", Yinesy: "Yinesy Mota", Max: "Max Semenchuk", gral: "Sune", gralal: "Sune", Luiz: "Luiz Fernando" };
  const aliasMap = {};
  Object.entries(playerAliases).forEach(([alias, name]) => { (aliasMap[name] ||= []).push(alias); });
  const teams = teamsFrom(raw.participants.teams.map((t) => ({ ...t, players: t.players.map(nameFix) })), aliasMap);

  // Date, video link and spelling were confirmed by the owner; the source JSON and the legacy overrides disagreed.
  const date = fixes.date;
  issues.push({ session: slug, severity: "info", topic: "date", detail: `Source JSON says "${raw.timing.date_display}"; the owner confirmed December.`, chosen: `${date} (owner-confirmed)` });
  const appUrl = fixes.video_url;
  if (raw.links.event_url !== appUrl) {
    issues.push({ session: slug, severity: "info", topic: "video URL", detail: `Source JSON has ${raw.links.event_url}.`, chosen: `${appUrl} (owner-confirmed)` });
  }
  issues.push({ session: slug, severity: "info", topic: "player name", detail: "Spelled 'Luz Fernando' in the source JSON; the owner confirmed 'Luiz Fernando'." });

  const transcriptRtf = path.join(srcDir, meta.assets.transcriptFile);
  const cues = parseCues(rtfToText(fs.readFileSync(transcriptRtf, "latin1")));
  fs.writeFileSync(path.join(bundleDir, "transcript.vtt"), cuesToVtt(cues));
  issues.push({ session: slug, severity: "info", topic: "transcript", detail: `${cues.length} cues, ${formatClock(cues[0]?.start || 0)} to ${formatClock(cues.at(-1)?.end || 0)}. No speaker labels; transcript starts at the first move, so earlier video time is untranscribed.` });

  const jsonMoves = raw.documented_play.moves;
  const moves = legacy.regenMoves
    .map((m) => {
      const fix = fixes.moves.find((f) => f.timestamp === m.timestamp);
      const match = matchCardByPrefix(m.prefix, legacy.cards);
      const card = match ? match.card : null;
      const notes = [];
      const inferred = [];
      if (!card) issues.push({ session: slug, severity: "conflict", topic: "unmatched card", detail: `${m.timestamp}: no card text starts with "${m.prefix}"` });
      if (match?.fuzzy) {
        notes.push(`card matched fuzzily (${match.ratio.toFixed(2)})`);
        issues.push({ session: slug, severity: "review", topic: "fuzzy card match", detail: `${m.timestamp}: "${m.prefix}" -> ${card.id} "${card.text.slice(0, 40)}..."` });
      }

      const arenaHit = resolver.arena(m.field);
      const arenaId = arenaHit ? arenaHit.id : null;
      if (!arenaHit) issues.push({ session: slug, severity: "review", topic: "unknown arena", detail: `${m.timestamp}: "${m.field}"` });
      const wedge = board.wedges.find((w) => w.arenas.includes(arenaId));
      if (arenaId && !wedge) issues.push({ session: slug, severity: "conflict", topic: "field not on board", detail: `${m.timestamp}: ${arenaId} is not on the session board` });

      let team = m.team ? slugify(m.team) : null;
      const rosterHit = m.player ? findRosterTeam(teams, m.player) : null;
      const player = rosterHit ? rosterHit.name : m.player || null;
      if (m.player && !rosterHit) issues.push({ session: slug, severity: "review", topic: "player not on roster", detail: `${m.timestamp}: ${m.player}` });
      if (rosterHit && team && rosterHit.team !== team) {
        issues.push({ session: slug, severity: "conflict", topic: "player's team differs from roster", detail: `${m.timestamp}: ${m.player} is "${team}" in the app but "${rosterHit.team}" on the roster` });
      }
      if (!team && card && TEAM_BY_CARD_TYPE[card.type]) {
        team = TEAM_BY_CARD_TYPE[card.type];
        if (!fix?.team_confirmed) {
          inferred.push("team");
          notes.push(`team inferred from card type (${card.type})`);
          issues.push({ session: slug, severity: "review", topic: "team inferred", detail: `${m.timestamp}: ${card.id} is a ${card.type} card, so team set to ${team}` });
        }
      }
      if (fix?.note) notes.push(`owner-confirmed: ${fix.note}`);
      if (!player && !fix?.player) issues.push({ session: slug, severity: "review", topic: "missing player", detail: `${m.timestamp}: player unknown in legacy data` });

      const quote = legacy.regenQuotes.get(`${m.timestamp}|${m.prefix}`) || null;
      if (quote) {
        const overlap = tokenOverlap(quote, windowText(cues, m.seconds));
        if (overlap < 0.8) notes.push(`quote is an edited paraphrase of the transcript (word overlap ${overlap.toFixed(2)})`);
      }

      const jm = jsonMoves.find((x) => x.timestamp === m.timestamp);
      if (!jm) {
        issues.push({ session: slug, severity: "review", topic: "move missing in JSON", detail: m.timestamp });
      } else {
        const rawLabel = jm.field.transition_arena || jm.field.buzzword;
        const jsonHit = resolver.arena(rawLabel) || resolver.buzzword(rawLabel);
        const consistent = jsonHit && (jsonHit.id === arenaId || jsonHit.id === wedge?.buzzword);
        if (!consistent) {
          issues.push({ session: slug, severity: "conflict", topic: "field", detail: `${m.timestamp}: JSON says "${jm.field.buzzword}/${jm.field.transition_arena}"; app says "${m.field}"`, chosen: `${m.field} (matches the session board)` });
        } else if (jm.field.buzzword && jm.field.transition_arena && wedge && resolver.buzzword(jm.field.buzzword)?.id !== wedge.buzzword) {
          issues.push({ session: slug, severity: "conflict", topic: "buzzword", detail: `${m.timestamp}: JSON buzzword "${jm.field.buzzword}" but ${arenaId} sits under "${wedge.buzzword}" on the board`, chosen: wedge.buzzword });
        }
        if (typeof jm.score === "number" && jm.score !== m.score) {
          const confirmed = fix?.score === m.score;
          issues.push({ session: slug, severity: confirmed ? "info" : "conflict", topic: "score", detail: `${m.timestamp}: source JSON ${jm.score} vs app ${m.score}`, chosen: `${m.score}${confirmed ? " (owner-confirmed)" : ""}` });
        }
      }

      return {
        round: null,
        recording: "main",
        start_seconds: m.seconds,
        end_seconds: null,
        card: card ? card.id : null,
        ...(card ? {} : { card_hint: m.prefix }),
        field: { buzzword: wedge?.buzzword || null, arena: arenaId },
        player: fix?.player ?? player,
        team,
        score: fix?.score ?? (typeof m.score === "number" ? m.score : null),
        dice_roll: fix?.dice_roll ?? null,
        quote,
        quote_source: quote ? "manual" : null,
        status: "confirmed",
        provenance: { source: "legacy-js", confidence: 1, ...(inferred.length ? { inferred } : {}), ...(notes.length ? { notes } : {}) }
      };
    })
    .sort((a, b) => a.start_seconds - b.start_seconds)
    .map((m, i) => ({ id: `${slug}-m${String(i + 1).padStart(2, "0")}`, order: i + 1, ...m }));

  const session = {
    schema_version: 1,
    slug,
    title: raw.identity.title,
    status: "published",
    date,
    format: "online",
    location: raw.location.context,
    summary: raw.summary.short_description,
    notes: raw.summary.notes,
    board,
    teams,
    recordings: [{
      id: "main", platform: "youtube", url: appUrl, video_id: youtubeId(appUrl), offset_seconds: 0,
      transcript: "transcript.vtt"
    }],
    assets: {
      ...(copyAsset(path.join(srcDir, meta.assets.boardImageFile), bundleDir, "board.png") ? { board_image: "board.png" } : {}),
      ...(copyAsset(path.join(srcDir, meta.assets.eventImageFile), bundleDir, "event.jpg") ? { event_image: "event.jpg" } : {})
    },
    provenance: {
      tool: "gc-session migrate-legacy",
      sources: ["assets/edition/past editions/regen alliances edition/regen-alliances-edition.json", "legacy/src/app.js (STRUCTURED_SESSION_FILES, REGEN_MOVE_MAPPING, REGEN_QUOTE_MAP)", "edited transcript.rtf"]
    }
  };

  writeJson(path.join(bundleDir, "session.json"), session);
  writeJson(path.join(bundleDir, "moves.json"), { schema_version: 1, session: slug, moves });
  return { slug, moves: moves.length };
}

function renderReport(issues, summaries) {
  const order = { conflict: 0, review: 1, info: 2 };
  const lines = [
    "# Legacy migration report",
    "",
    "Generated by `gc-session migrate-legacy`. Re-running overwrites this file and the generated data.",
    "",
    "Severity: **conflict** = legacy sources disagree (a value was chosen, please confirm); **review** = a guess or gap; **info** = FYI.",
    "",
    "## Output",
    "",
    ...summaries.map((s) => `- \`${s.slug}\`: ${s.moves} moves`),
    ""
  ];
  const sessions = [...new Set(issues.map((i) => i.session))];
  sessions.forEach((slug) => {
    lines.push(`## ${slug}`, "");
    issues
      .filter((i) => i.session === slug)
      .sort((a, b) => order[a.severity] - order[b.severity])
      .forEach((i) => {
        lines.push(`- **${i.severity}** — ${i.topic}: ${i.detail}${i.chosen ? ` _Chosen: ${i.chosen}._` : ""}`);
      });
    lines.push("");
  });
  return `${lines.join("\n")}\n`;
}

export function migrateLegacy(root) {
  const legacy = loadLegacy(root);
  const vocab = buildVocabulary(legacy);
  const resolver = makeResolver(vocab);
  const issues = [];

  writeJson(path.join(root, "data/cards/cards.json"), exportCatalogue(legacy));
  writeJson(path.join(root, "data/vocabulary/buzzwords.json"), vocab.buzzwords);
  writeJson(path.join(root, "data/vocabulary/arenas.json"), vocab.arenas);
  writeJson(path.join(root, "data/vocabulary/battlegrounds.json"), vocab.battlegrounds);
  writeJson(path.join(root, "data/vocabulary/aliases.json"), vocab.aliases);

  const summaries = [
    migratePanke(root, legacy, vocab, resolver, issues),
    migrateRegen(root, legacy, vocab, resolver, issues)
  ];
  fs.writeFileSync(path.join(root, "data/sessions/MIGRATION_REPORT.md"), renderReport(issues, summaries));
  return { cards: legacy.cards.length, summaries, issues };
}
