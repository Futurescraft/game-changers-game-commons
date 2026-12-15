// The Game-Changers play loop as pure functions. Each action returns a new game object; nothing here touches the browser.
// Rules follow docs/spec/03-game-rules.md.
import { scenarioChances, scenarioOutcome, needsDie, describeChances } from "./scenario.js";
import { startEffect, expireEffects, adjustScore, playBlocked, tokenBlocked, useDoOver, moveLimit, activeEffects, chooseEffectField as chooseField, anyHandAllowed, dismissEffect as dismiss, lastsText, howItPlays } from "./wildcard-effects.js";

export { activeEffects, moveLimit, lastsText, howItPlays };

export const DRAW_RULES = {
  none: { label: "No extra draws", draws: 0 },
  draw_after_first: { label: "Draw one after the team's first card", draws: 1 },
  draw_after_first_second: { label: "Draw one after each of the team's first two cards", draws: 2 },
  draw_after_first_four: { label: "Draw one after each of the team's first four cards", draws: 4 }
};

// Standard setups by number of fields and team size. Revised 24 Oct 2026: counting a team's moves over simulated games (see docs/spec/03-game-rules.md),
// a team plays about 1.25 cards for each field and, one game in ten, about 1.6, so each setup now holds about 1.7 cards per field (starting hands,
// shared cards and draws together), a few more than the board needs. The old table held about one per field and teams ran out.
export const PROFILES = {
  4: { "2v2": { start: 2, shared: 2, draws: 2 }, "3v3": { start: 2, shared: 2, draws: 0 } },
  6: { "2v2": { start: 3, shared: 1, draws: 4 }, "3v3": { start: 2, shared: 2, draws: 3 } },
  8: { "2v2": { start: 3, shared: 2, draws: 6 }, "3v3": { start: 3, shared: 2, draws: 3 } },
  12: { "2v2": { start: 3, shared: 2, draws: 11 }, "3v3": { start: 3, shared: 2, draws: 8 } }
};

// The words for a number of draws, for the setup screen.
export const drawLabel = (n) => (!n ? "no extra draws" : n === 1 ? "draw one after the team's first card" : `draw one after each of the team's first ${n} cards`);

// Board size and duration. `brisk` is the original figure with strict one-minute timers. `minutes` is what the documented sessions
// took (panke.gallery: 12 fields in about 110 minutes with two lightning rounds and four wheel spins), counting the seconds between
// phases, moves that run long, extra lightning rounds and token plays. Introductions and the closing discussion are not included.
export const BOARD_GUIDE = {
  4: { buzzwords: 2, minutes: 40, brisk: 30, note: "Good for demos, plug-ins, or 1v1 duels." },
  6: { buzzwords: 3, minutes: 55, brisk: 45, note: "\"Learn while you play\" sessions and workshops." },
  8: { buzzwords: 4, minutes: 75, brisk: 60, note: "The sweet spot for public events." },
  12: { buzzwords: 6, minutes: 110, brisk: 90, note: "In-depth or internal community sessions." }
};

// A move is up to two minutes. The timer is a reference and never stops a move; newcomers can take a minute to warm up.
export const MOVE_TIMING = { warm: 60, limit: 120 };

// After a failed roll someone tells why it failed, from what was said. The score says which story it is.
export function failureReading(score, roll) {
  if (score >= 4) return { kind: "unlucky", label: "Compelling, but the die went the other way", ask: `The audience scored it ${score} and the die showed ${roll}. What made it compelling, and what would it have taken to land?` };
  if (score <= 2) return { kind: "unconvincing", label: "Not convincing yet", ask: `The audience scored it ${score}. What was missing, or what did the audience not buy?` };
  return { kind: "close", label: "A close call", ask: `The audience scored it ${score} and the die showed ${roll}. What was almost there?` };
}

// How many of a team's plays are followed by a draw: a number, or "all" for every play (hands then stay the same size).
export function drawLimit(config) {
  if (config.draws === "all") return Infinity;
  if (Number.isInteger(config.draws)) return config.draws;
  return DRAW_RULES[config.draw]?.draws ?? 0;
}

// What the setup screen starts from: the standard, with at least one shared card per team, which any player can use.
export function suggestedSetup(standard) {
  return standard
    ? { start: standard.start, shared: Math.max(standard.shared, 1), draws: standard.draws }
    : { start: 2, shared: 1, draws: 1 };
}

export const WHEEL = {
  1: { label: "Extra shared card", effect: "The status quo team draws a shared card from its pile.", team: "a" },
  2: { label: "Extra shared card", effect: "The transformation team draws a shared card from its pile.", team: "b" },
  3: { label: "Co-optation token", effect: "The status quo team may retake a contested or opponent-held field using a shared card.", team: "a" },
  4: { label: "Trojan Horse token", effect: "The transformation team may subvert or reclaim a field using a shared card.", team: "b" },
  5: { label: "Regular wildcard", effect: "A wildcard alters the conditions of play." },
  6: { label: "Scenario wildcard", effect: "A large external shift. Its outcome depends on who is leading." }
};

const other = (t) => (t === "a" ? "b" : "a");
const clone = (g) => structuredClone(g);
const d6 = (rng) => Math.floor(rng() * 6) + 1;

export function shuffle(list, rng = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function log(g, text, extra = {}) {
  g.log.push({ round: g.round, text, at: Date.now(), ...extra });
}

// The facilitator's clock. Every step is stamped with the wall clock as it happens, and pressing Start turns those stamps into
// seconds from the start of the session. A recording started at the same moment (or a known number of seconds before) then lines up 1:1.
export const sessionState = (g) => (g?.session?.started_at == null ? "idle" : g.session.ended_at == null ? "running" : "stopped");

export function startSession(g0, { at = Date.now(), recording = null } = {}) {
  const g = clone(g0);
  if (g.phase === "over") throw new Error("The game is over.");
  if (sessionState(g) !== "idle") throw new Error("The session has already started.");
  g.session = { started_at: at, ended_at: null, recording: recording ? { ...recording } : null };
  log(g, "The session starts. Times are counted from here.");
  return g;
}

export function stopSession(g0, { at = Date.now() } = {}) {
  const g = clone(g0);
  if (sessionState(g) !== "running") throw new Error("There is no running session to stop.");
  g.session.ended_at = at;
  log(g, "The session stops.");
  return g;
}

// A finished game closes a session that is still running.
function closeSession(g, at = Date.now()) {
  if (sessionState(g) !== "running") return;
  g.session.ended_at = at;
  log(g, "The session stops.");
}

export function setup({ title, board, cards, decks, teams, profile, visibility = "open", tokenCards = false, opening = null, clock = null, endless = false, drawChoice = "random", picks = {}, mirror = null, rng = Math.random }) {
  const fields = board.wedges.flatMap((w, wi) => w.arenas.map((arena, si) => ({
    id: `f${wi}-${si}`,
    wedge: wi,
    buzzword: w.buzzword,
    arena,
    status: "unclaimed",
    cards: []
  })));

  const g = {
    version: 1,
    title,
    mirror: mirror ? { by: String(mirror.by ?? "").trim() || "A mirror" } : null,
    config: { ...profile, ...(endless ? { draws: "all" } : {}), visibility, tokenCards, endless: Boolean(endless), drawChoice: !mirror && drawChoice === "audience" ? "audience" : "random", teamSize: teams[0].players.length + "v" + teams[1].players.length },
    // Team clocks: one clock for each team for the whole game, in seconds, moved by wildcards that give or take time.
    clock: clock ? { start: { a: clockSeconds(clock.seconds), b: clockSeconds(clock.seconds) }, adjust: { a: 0, b: 0 } } : null,
    // Each team's whole deck, so that an endless supply knows which discards are its own.
    origin: { a: [...decks.challenge], b: [...decks.intervention] },
    opening: { mode: opening?.mode ?? "first", power: opening?.mode === "power" ? { a: powerPoint(opening.power?.a), b: powerPoint(opening.power?.b) } : null, team: null },
    teams: teams.map((t, i) => ({
      id: i === 0 ? "a" : "b",
      name: t.name,
      side: i === 0 ? "challenge" : "intervention",
      players: t.players.map((name, p) => ({ key: `${i === 0 ? "a" : "b"}${p + 1}`, name })),
      playCount: 0,
      owed: [],
      tokens: [],
      shared: []
    })),
    board,
    fields,
    cards,
    piles: {
      challenge: shuffle(decks.challenge, rng),
      intervention: shuffle(decks.intervention, rng),
      wildcard: shuffle(decks.wildcard, rng)
    },
    hands: {},
    discards: [],
    round: 1,
    order: ["a", "b"],
    turnIndex: 0,
    active: "a",
    phase: "choose",
    forced: null,
    pending: null,
    offer: null,
    lightning: null,
    wheel: null,
    effects: [],
    log: [],
    moves: [],
    events: [],
    winner: null,
    session: { started_at: null, ended_at: null, recording: null }
  };

  // Cards players chose (picks[playerKey], picks["shared-a"]) come off the pile first; the rest of each hand is dealt at random.
  g.teams.forEach((t) => {
    t.players.forEach((p) => {
      g.hands[p.key] = [];
      take(g, t, (picks[p.key] ?? []).slice(0, profile.start), g.hands[p.key]);
    });
    take(g, t, (picks[`shared-${t.id}`] ?? []).slice(0, profile.shared), t.shared);
  });
  g.teams.forEach((t) => {
    t.players.forEach((p) => {
      while (g.hands[p.key].length < profile.start && draw(g, t, p.key)) { /* dealt */ }
    });
    while (t.shared.length < profile.shared) {
      const id = pull(g, t);
      if (!id) break;
      t.shared.push(id);
    }
  });

  startRound(g, rng);
  return g;
}

function take(g, team, ids, into) {
  ids.forEach((id) => {
    const i = g.piles[team.side].indexOf(id);
    if (i < 0) throw new Error(`"${g.cards[id]?.title ?? id}" is not in this team's deck, or was chosen twice.`);
    g.piles[team.side].splice(i, 1);
    into.push(id);
  });
}

function pull(g, team) {
  const pile = g.piles[team.side];
  if (!pile.length && g.config.endless) {
    const own = new Set(g.origin?.[team.id] ?? []);
    const back = g.discards.filter((id) => own.has(id));
    if (back.length) {
      g.discards = g.discards.filter((id) => !own.has(id));
      pile.push(...shuffle(back));
      log(g, `${team.name}'s deck has run out: its discards are shuffled back in.`);
    }
  }
  return pile.shift() ?? null;
}

function draw(g, team, playerKey) {
  const id = pull(g, team);
  if (!id) return null;
  g.hands[playerKey].push(id);
  return id;
}

const clockSeconds = (s) => Math.max(30, Math.round(Number(s) || 0));

// What is left on a team's clock, in seconds, with the move being performed counted as it runs. Below zero is overtime. Null when the game has no team clocks.
export function clockLeft(g, teamId, running = 0) {
  if (!g.clock) return null;
  const used = g.moves.filter((m) => m.team === teamId).reduce((n, m) => n + (m.used_seconds ?? 0), 0) + (g.pending?.team === teamId ? g.pending.used_seconds ?? 0 : 0);
  return g.clock.start[teamId] + g.clock.adjust[teamId] - used - running;
}

// A team that holds both fields of a buzzword has locked that wedge in. Returns wedge index -> team id.
export function lockedIn(g) {
  const owners = new Map();
  g.fields.forEach((f) => owners.set(f.wedge, [...(owners.get(f.wedge) ?? []), f.status]));
  const out = new Map();
  owners.forEach((list, wedge) => {
    if (list.length === 2 && (list[0] === "a" || list[0] === "b") && list[0] === list[1]) out.set(wedge, list[0]);
  });
  return out;
}

// A field is worth 1 to the team that holds it and 1 to each team when contested; both fields of a locked-in wedge are worth 2 each.
export function scores(g) {
  const total = { a: 0, b: 0 };
  const locks = lockedIn(g);
  g.fields.forEach((f) => {
    if (f.status === "contested") {
      total.a += 1;
      total.b += 1;
    } else if (f.status === "a" || f.status === "b") {
      total[f.status] += locks.has(f.wedge) ? 2 : 1;
    }
  });
  return total;
}

function noteLock(g, field) {
  const team = field.status;
  if ((team !== "a" && team !== "b") || lockedIn(g).get(field.wedge) !== team) return;
  log(g, `${teamOf(g, team).name} holds both fields of ${field.buzzword.name} and locks it in: a token against it must win a flip, and if it still holds both at the end each scores 2.`, { field: field.id });
}

// Who opens round one is the first team (the standard), a coin flip, or a roll weighted by each team's power in the world, 0 to 6.
// Afterwards the team that opened round one keeps opening, until the other team leads by one (it opens on a roll of 6), two (a 50:50 roll) or three (it opens).
const powerPoint = (n) => Math.min(6, Math.max(0, Math.round(Number(n) || 0)));

// Chances in twelve that the first team opens: even at 6, one more for each point of power it has over the other team.
export function openingOdds(power) {
  return 6 + powerPoint(power?.a) - powerPoint(power?.b);
}

function chooseOpener(g, rng) {
  const o = (g.opening ??= { mode: "first", power: null, team: "a" });
  const name = (id) => teamOf(g, id).name;
  if (!o.team) {
    if (o.mode === "coin") {
      o.team = rng() < 0.5 ? "a" : "b";
      log(g, `A coin flip gives the opening to ${name(o.team)}.`);
    } else if (o.mode === "power") {
      const odds = openingOdds(o.power);
      const roll = Math.floor(rng() * 12) + 1;
      o.team = odds >= 12 || (odds > 0 && roll <= odds) ? "a" : "b";
      const how = odds === 12 || odds === 0 ? " without a roll" : `: ${name("a")} opens on 1 to ${odds} of twelve, and a roll of ${roll} goes to ${name(o.team)}`;
      log(g, `Power ${name("a")} ${o.power.a}, ${name("b")} ${o.power.b}: ${name(o.team)} opens${how}.`);
    } else {
      o.team = "a";
    }
    return o.team;
  }
  const rival = other(o.team);
  const s = scores(g);
  const lead = s[rival] - s[o.team];
  if (lead >= 3) return rival;
  if (lead >= 1 && lead < 2) {
    const die = Math.floor(rng() * 6) + 1;
    const first = die === 6 ? rival : o.team;
    log(g, `${name(rival)} leads by ${lead}: a roll of ${die} gives the opening to ${name(first)}.`);
    return first;
  }
  if (lead >= 2) {
    const first = rng() < 0.5 ? rival : o.team;
    log(g, `${name(rival)} leads by ${lead}: a 50:50 roll gives the opening to ${name(first)}.`);
    return first;
  }
  return o.team;
}

// Two teams of one ideology: each team's deck is half of the challenges and half of the interventions, so no card is in both hands.
export function mixDecks(decks, rng = Math.random) {
  const halves = (list) => {
    const s = shuffle(list, rng);
    const n = Math.ceil(s.length / 2);
    return [s.slice(0, n), s.slice(n)];
  };
  const [c1, c2] = halves(decks.challenge);
  const [i1, i2] = halves(decks.intervention);
  return { ...decks, challenge: shuffle([...c1, ...i1], rng), intervention: shuffle([...c2, ...i2], rng) };
}

function startRound(g, rng) {
  const first = g.forced ? g.forced.team : chooseOpener(g, rng);
  g.order = [first, other(first)];
  g.turnIndex = 0;
  g.active = first;
  g.phase = "choose";
  g.pending = null;
  log(g, `Round ${g.round}: ${teamOf(g, first).name} goes first.`);
}

export const teamOf = (g, id) => g.teams.find((t) => t.id === id);
const playerOf = (g, key) => g.teams.flatMap((t) => t.players).find((p) => p.key === key);

// By default each round belongs to one player of each team: round 1 player 1, round 2 player 2, round 3 player 3 (or back to
// player 1 in a team of two), and so on. Only that player's cards, or a shared card, can be played.
export function activePlayer(g, teamId = g.active) {
  const t = teamOf(g, teamId);
  return t.players[(g.round - 1) % t.players.length];
}

// Whose hands can be played from right now: the player who is up, or every teammate when a wildcard allows it, when the player
// who is up has nothing left in hand, or when a mirror is documenting a game played elsewhere.
export function playableHands(g, teamId = g.active) {
  const t = teamOf(g, teamId);
  const up = activePlayer(g, teamId);
  if (g.mirror || anyHandAllowed(g, teamId) || !g.hands[up.key].length) return t.players.map((p) => p.key);
  return [up.key];
}

// A card drawn after a play goes to the teammate with the fewest cards, so hands stay level; ties go to the player who played.
function drawTarget(g, team, playerKey) {
  const size = (p) => g.hands[p.key].length;
  const fewest = Math.min(...team.players.map(size));
  if (g.hands[playerKey].length === fewest) return playerKey;
  return team.players.find((p) => size(p) === fewest).key;
}

// The cards a team still has to draw, when the audience picks them: they are taken at the start of the team's turn.
export const owedDraws = (g, teamId = g.active) => (g.phase === "choose" ? teamOf(g, teamId).owed?.length ?? 0 : 0);

// Three cards from the team's pile are shown for the audience to choose from.
export function offerDraw(g0, { rng = Math.random } = {}) {
  const g = clone(g0);
  if (g.phase !== "choose") throw new Error("It is not time to draw.");
  const team = teamOf(g, g.active);
  if (!owedDraws(g)) throw new Error(`${team.name} has no card to draw.`);
  if (g.offer) throw new Error("Three cards are already on offer.");
  const options = [];
  while (options.length < 3) {
    const id = pull(g, team);
    if (!id) break;
    options.push(id);
  }
  if (!options.length) {
    team.owed.shift();
    log(g, `${team.name}'s deck is empty, so there is no card to draw.`);
    return g;
  }
  g.offer = { team: team.id, player: team.owed[0], options };
  log(g, `${team.name} draws: the audience chooses one of ${options.length === 1 ? "one card" : `${options.length} cards`}.`, { cards: options });
  return g;
}

// The card the audience chose (or one picked at random) goes to the hand; the others go back into the pile.
export function pickOffer(g0, cardId = null, { rng = Math.random } = {}) {
  const g = clone(g0);
  if (!g.offer) throw new Error("No cards are on offer.");
  const { options, player, team: teamId } = g.offer;
  const id = cardId ?? options[Math.floor(rng() * options.length)];
  if (!options.includes(id)) throw new Error("That card is not one of the three offered.");
  const team = teamOf(g, teamId);
  const target = drawTarget(g, team, player);
  g.hands[target].push(id);
  const rest = options.filter((x) => x !== id);
  if (rest.length) g.piles[team.side] = shuffle([...g.piles[team.side], ...rest], rng);
  team.owed.shift();
  g.offer = null;
  const who = team.players.find((p) => p.key === target)?.name;
  log(g, `${cardId ? "The audience chose" : "Picked at random"}: "${g.cards[id].title}" goes to ${who}.`, { cards: [id] });
  return g;
}

// The card is drawn at random, without three to choose from.
export function drawAtRandom(g0) {
  const g = clone(g0);
  if (g.phase !== "choose" || !owedDraws(g)) throw new Error("There is no card to draw.");
  if (g.offer) return pickOffer(g, null);
  const team = teamOf(g, g.active);
  const player = team.owed.shift();
  draw(g, team, drawTarget(g, team, player));
  log(g, `${team.name} draws a card at random.`);
  return g;
}

export function availableFields(g) {
  if (g.forced) return g.fields.filter((f) => f.id === g.forced.field_id);
  return g.fields.filter((f) => f.status === "unclaimed");
}

export function playCard(g0, { playerKey, cardId, fieldId, at = Date.now() }) {
  const g = clone(g0);
  if (g.phase !== "choose") throw new Error("It is not time to play a card.");
  const team = teamOf(g, g.active);
  if (owedDraws(g, team.id) > 0) throw new Error(`${team.name} has a new card to draw first.`);
  const player = team.players.find((p) => p.key === playerKey);
  if (!player) throw new Error("That player is not on the active team.");
  const fromHand = g.hands[playerKey].includes(cardId);
  const fromShared = team.shared.includes(cardId);
  // A mirror records a game played elsewhere, so any card still in the team's deck can be the one that was played.
  const fromPile = Boolean(g.mirror) && g.piles[team.side].includes(cardId);
  if (!fromHand && !fromShared && !fromPile) throw new Error("That card is not available to this player.");
  if (fromHand && !playableHands(g, team.id).includes(playerKey)) {
    const up = activePlayer(g, team.id);
    throw new Error(`Round ${g.round} belongs to ${up.name}: ${team.name} plays ${up.name}'s cards, or a shared card.`);
  }
  if (!availableFields(g).some((f) => f.id === fieldId)) {
    throw new Error(g.forced ? "This team must respond in the field that was just claimed." : "That field is already claimed.");
  }
  const blocked = playBlocked(g, team.id, g.cards[cardId], fieldId);
  if (blocked) throw new Error(blocked);

  if (fromHand) g.hands[playerKey].splice(g.hands[playerKey].indexOf(cardId), 1);
  else if (fromShared) team.shared.splice(team.shared.indexOf(cardId), 1);
  else g.piles[team.side].splice(g.piles[team.side].indexOf(cardId), 1);

  g.pending = { team: team.id, player: playerKey, card_id: cardId, field_id: fieldId, response: Boolean(g.forced), score: null, roll: null, at_start: at };
  g.forced = null;
  g.phase = "perform";

  team.playCount += 1;
  if (team.playCount <= drawLimit(g.config)) {
    // When the audience picks, the card is drawn at the start of the team's next turn, from three offered.
    if (g.config.drawChoice === "audience") (team.owed ??= []).push(playerKey);
    else draw(g, team, drawTarget(g, team, playerKey));
  }

  const field = g.fields.find((f) => f.id === fieldId);
  const from = g.cards[cardId].origin;
  log(g, `${team.name} (${player.name}) plays "${g.cards[cardId].title}"${from ? ` (community card by ${from.by}, ${from.call})` : ""} on ${field.arena.name}.`, { cards: [cardId], field: field.id });
  return g;
}

export function pass(g0) {
  const g = clone(g0);
  if (g.phase !== "choose") throw new Error("It is not time to pass.");
  if (g.offer) throw new Error("Choose the offered card first.");
  log(g, `${teamOf(g, g.active).name} passes.`);
  g.forced = null;
  endTurn(g);
  return g;
}

export function finishPerformance(g0, { seconds = null, at = Date.now() } = {}) {
  const g = clone(g0);
  if (g.phase !== "perform") throw new Error("No performance is under way.");
  g.pending.used_seconds = Number.isFinite(seconds) && seconds >= 0 ? Math.round(seconds) : null;
  g.pending.at_end = at;
  g.phase = "score";
  return g;
}

export function setScore(g0, value) {
  const g = clone(g0);
  if (g.phase !== "score") throw new Error("The audience is not voting.");
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 6) throw new Error("A score is a whole number from 0 to 6.");
  g.pending.score = n;
  g.pending.audience_score = n;
  log(g, `Audience score: ${n}.`);
  const adj = adjustScore(g, g.pending.team, g.cards[g.pending.card_id], g.pending.field_id, n);
  if (adj.notes.length) {
    g.pending.score = adj.score;
    log(g, `Wildcard effect: the score to roll against is ${adj.score} (${adj.notes.join(", ")}).`);
  }
  g.phase = "roll";
  return g;
}

// `value` is for a physical die rolled at the table; omit it to roll here.
export function rollDie(g0, { rng = Math.random, value, at = Date.now() } = {}) {
  const g = clone(g0);
  if (g.phase !== "roll") throw new Error("No roll is due.");
  const roll = value ?? d6(rng);
  if (!Number.isInteger(roll) || roll < 1 || roll > 6) throw new Error("A die shows 1 to 6.");
  const p = g.pending;
  p.roll = roll;
  const team = teamOf(g, p.team);
  const field = g.fields.find((f) => f.id === p.field_id);
  const success = roll <= p.score;
  const card = g.cards[p.card_id];

  if (!success && useDoOver(g, p.team)) {
    log(g, `Rolled ${roll} against ${p.score}: failed, but a do-over is in play. Roll again.`, { cards: [p.card_id], field: field.id });
    return g;
  }

  g.moves.push({
    round: g.round, team: p.team, player: playerOf(g, p.player).name, card: p.card_id,
    buzzword: field.buzzword.id ?? null, arena: field.arena.id ?? null, score: p.audience_score ?? p.score, dice_roll: roll, success, response: p.response, used_seconds: p.used_seconds ?? null,
    at_start: p.at_start ?? null, at_end: p.at_end ?? null, at_roll: at
  });

  if (!success) {
    g.discards.push(p.card_id);
    log(g, `Rolled ${roll} against ${p.score}: failed. "${card.title}" is discarded.${p.response ? ` ${teamOf(g, other(p.team)).name} holds the field.` : ""}`, { cards: [p.card_id], field: field.id });
    g.pending = null;
    endTurn(g);
    return g;
  }

  if (p.response) {
    field.cards.push({ card_id: p.card_id, team: team.id });
    g.lightning = { field_id: field.id, opener: other(team.id), responder: team.id, at };
    g.phase = "lightning";
    log(g, `Rolled ${roll} against ${p.score}: success. Both teams succeeded, so this field goes to a lightning round.`, { cards: [p.card_id], field: field.id });
    g.pending = null;
    return g;
  }

  field.status = team.id;
  field.cards = [{ card_id: p.card_id, team: team.id }];
  // The team that opened the round makes a claim that must be answered. A claim by the second team, after the first failed or passed, is not answered: the first team has had its turn.
  const answered = g.turnIndex === 0;
  g.forced = answered ? { field_id: field.id, team: other(team.id) } : null;
  log(g, `Rolled ${roll} against ${p.score}: success. ${team.name} claims ${field.arena.name}${answered ? `; ${teamOf(g, other(team.id)).name} must respond there` : `, and ${teamOf(g, other(team.id)).name} has already had its turn`}.`, { cards: [p.card_id], field: field.id });
  noteLock(g, field);
  g.pending = null;
  endTurn(g);
  return g;
}

// Someone, often an audience member, tells why a failed move failed. It is feedback for the players, like a comment.
export function addFailureStory(g0, index, { by, text }) {
  const g = clone(g0);
  const m = g.moves[index];
  if (!m || m.success) throw new Error("Only a failed move has a failure story.");
  const clean = String(text ?? "").trim();
  if (!clean) throw new Error("Write a line about why it failed.");
  m.failure_story = { by: String(by ?? "").trim() || "Someone in the audience", text: clean };
  log(g, `Why it failed, told by ${m.failure_story.by}: ${clean}`);
  return g;
}

export const COMMENT_KINDS = { peerticipant: "Peerticipant", player: "Player, in character", commentator: "Commentator" };

// Anyone can comment on any move, whether it landed or not: a peerticipant, a commentator, or a player speaking in character.
export function addComment(g0, index, { by, kind = "peerticipant", text }) {
  const g = clone(g0);
  const m = g.moves[index];
  if (!m) throw new Error("There is no such move to comment on.");
  const clean = String(text ?? "").trim();
  if (!clean) throw new Error("Write a line to comment.");
  if (!COMMENT_KINDS[kind]) throw new Error("A comment comes from a peerticipant, a commentator or a player.");
  const entry = { by: String(by ?? "").trim() || (kind === "player" ? "A player" : "Someone in the room"), kind, text: clean };
  (m.comments ??= []).push(entry);
  log(g, `Comment on "${g.cards[m.card]?.title ?? m.card}", by ${entry.by} (${COMMENT_KINDS[kind].toLowerCase()}): ${clean}`);
  return g;
}

export function resolveLightning(g0, winner, { at = Date.now() } = {}) {
  const g = clone(g0);
  if (g.phase !== "lightning") throw new Error("There is no lightning round.");
  if (!["a", "b", "tie"].includes(winner)) throw new Error("Choose a winner or a tie.");
  const field = g.fields.find((f) => f.id === g.lightning.field_id);
  if (winner === "tie") {
    field.status = "contested";
    log(g, `Lightning round on ${field.arena.name}: about 50:50. Both cards stay on and the field is contested.`);
  } else {
    field.status = winner;
    const lost = field.cards.filter((c) => c.team !== winner);
    lost.forEach((c) => c.card_id && g.discards.push(c.card_id));
    field.cards = field.cards.filter((c) => c.team === winner);
    log(g, `Lightning round on ${field.arena.name}: ${teamOf(g, winner).name} is the clear winner. ${teamOf(g, other(winner)).name}'s card, and its point, are discarded.`);
    noteLock(g, field);
  }
  g.events.push({ type: "lightning", round: g.round, field: { buzzword: field.buzzword.id ?? null, arena: field.arena.id ?? null }, winner: winner === "tie" ? null : winner, at_start: g.lightning.at ?? null, at_end: at });
  g.lightning = null;
  g.forced = null;
  endTurn(g);
  return g;
}

function endTurn(g) {
  g.turnIndex += 1;
  if (g.turnIndex < 2) {
    g.active = g.order[g.turnIndex];
    g.phase = "choose";
    return;
  }
  g.phase = "wheel";
  log(g, `Round ${g.round} is complete.`);
}

// Roll 5 draws a regular wildcard and roll 6 a scenario one; unclassified cards fill in when the right kind has run out.
function drawWildcard(g, roll) {
  const want = roll === 6 ? "scenario" : "regular";
  const pile = g.piles.wildcard;
  let i = pile.findIndex((id) => g.cards[id]?.kind === want);
  if (i < 0) i = pile.findIndex((id) => !g.cards[id]?.kind);
  if (i < 0) i = 0;
  return pile.length ? pile.splice(i, 1)[0] : null;
}

// A scenario wildcard asks who leads: the leader's scenario is more likely, or certain when ahead by two or more.
// The scenario that happens can carry an effect of its own, started like a regular wildcard's. Its "drawing" team is the team whose scenario it is.
function playScenario(g, id, die) {
  const s = scores(g);
  const chances = scenarioChances(s.a, s.b);
  const rolled = needsDie(chances) ? die : null;
  const side = scenarioOutcome(chances, die);
  const outcome = g.cards[id].scenario[side];
  const names = g.teams.map((t) => t.name);
  const explain = `${names[0]} ${s.a}, ${names[1]} ${s.b}. ${describeChances(chances, names)}${rolled ? ` The die shows ${rolled}.` : ""}`;
  log(g, `Scenario "${g.cards[id].title}": ${explain} ${teamOf(g, side).name}'s scenario happens: ${outcome.text}`, { cards: [id] });
  const e = startEffect(g, outcome, id, side, s, { title: outcome.title ?? outcome.label, image: outcome.image });
  if (e) log(g, `Effect: ${e.text}${e.enforced ? "" : " This one is a rule for the table."}${e.note ? ` ${e.note}` : ""}`);
  return { card_id: id, chances: { a: chances.a, b: chances.b }, die: rolled, side, outcome: { ...outcome }, explain, effect_id: e?.id ?? null, effect: e ? { text: e.text, enforced: e.enforced, note: e.note ?? null, how: howItPlays(e) } : null };
}

export function spinWheel(g0, { rng = Math.random, value, scenarioDie, drawing, at = Date.now() } = {}) {
  const g = clone(g0);
  if (g.phase !== "wheel") throw new Error("The wheel is not due.");
  const roll = value ?? d6(rng);
  const result = WHEEL[roll];
  g.wheel = { round: g.round, roll, label: result.label, effect: result.effect, card_id: null };

  if (roll <= 2) {
    const team = teamOf(g, result.team);
    const id = pull(g, team);
    if (id) team.shared.push(id);
    log(g, `Wheel ${roll}: ${team.name} draws a shared card${id ? ` ("${g.cards[id].title}")` : ", but the pile is empty"}.`);
  } else if (roll <= 4) {
    const team = teamOf(g, result.team);
    team.tokens.push(roll === 3 ? "co-optation" : "trojan-horse");
    log(g, `Wheel ${roll}: ${team.name} gains a ${result.label.toLowerCase()}.`);
  } else {
    const id = drawWildcard(g, roll);
    g.wheel.card_id = id ?? null;
    log(g, `Wheel ${roll}: ${result.label}${id ? ` — "${g.cards[id].title}"` : ", but the wildcard pile is empty"}.`, id ? { cards: [id] } : {});
    if (id && g.cards[id].scenario) g.wheel.scenario = playScenario(g, id, scenarioDie ?? d6(rng));
    else if (id) {
      const e = startEffect(g, g.cards[id], id, drawing ?? g.order[1], scores(g));
      if (e) {
        g.wheel.effect_id = e.id;
        log(g, `Effect: ${e.text}${e.enforced ? "" : " This one is a rule for the table."}${e.note ? ` ${e.note}` : ""}`);
      }
    }
  }
  g.events.push({ type: "wheel", after_round: g.round, at_start: at, roll, label: g.wheel.label, effect: g.wheel.card_id ? `${g.cards[g.wheel.card_id].title}: ${g.cards[g.wheel.card_id].in_game_effect ?? g.cards[g.wheel.card_id].text}${g.wheel.scenario ? ` → ${g.wheel.scenario.outcome.label ?? "Scenario"}: ${g.wheel.scenario.outcome.text}${g.wheel.scenario.outcome.in_game_effect ? ` (${g.wheel.scenario.outcome.in_game_effect})` : ""}` : ""}` : result.effect });
  nextRound(g, rng);
  return g;
}

// A wildcard effect that names a field (outlaw, immunity, field shock, agenda setting) waits for the table to choose it.
export function chooseEffectField(g0, effectId, fieldId) {
  const g = clone(g0);
  const e = chooseField(g, effectId, fieldId);
  log(g, `Effect field chosen: ${g.fields.find((f) => f.id === fieldId).arena.name} (${e.text}).`);
  return g;
}

// A rule for the table that has run its course is marked done by hand.
export function dismissEffect(g0, effectId) {
  const g = clone(g0);
  const e = dismiss(g, effectId);
  log(g, `Done: ${e.text}`);
  return g;
}

export function skipWheel(g0, rng = Math.random) {
  const g = clone(g0);
  if (g.phase !== "wheel") throw new Error("The wheel is not due.");
  log(g, "The wheel is skipped this round.");
  nextRound(g, rng);
  return g;
}

function nextRound(g, rng) {
  g.round += 1;
  expireEffects(g);
  if (g.fields.every((f) => f.status !== "unclaimed") && !g.forced) {
    g.phase = "over";
    g.winner = decideWinner(g);
    log(g, "Every field is decided. The game is over.");
    closeSession(g);
    return;
  }
  startRound(g, rng);
}

function decideWinner(g) {
  const s = scores(g);
  return s.a === s.b ? "tie" : s.a > s.b ? "a" : "b";
}

// A team holding a token may claim a field the other team holds, or a contested one.
// In the variation where tokens need shared cards, the token and a shared card are both spent, and that card is the one used in the attempt.
// A field in a wedge the other team has locked in is only taken if the token wins a flip: icon side up, the lock gives way; blank side up, it holds and the token is spent.
export function useToken(g0, { team: teamId, fieldId, cardId = null, flip, rng = Math.random }) {
  const g = clone(g0);
  if (g.phase !== "choose" || g.active !== teamId) throw new Error("A token can be used on your own turn.");
  if (g.offer) throw new Error("Choose the offered card first.");
  const team = teamOf(g, teamId);
  if (!team.tokens.length) throw new Error("This team has no token.");
  const field = g.fields.find((f) => f.id === fieldId);
  if (!field || !(field.status === other(teamId) || field.status === "contested")) throw new Error("Choose a contested field or one held by the other team.");
  const immune = tokenBlocked(g, field, teamId);
  if (immune) throw new Error(immune);
  if (g.config.tokenCards && !team.shared.includes(cardId)) throw new Error("In this variation a token needs a shared card too. Choose one.");
  const locked = field.status === other(teamId) && lockedIn(g).get(field.wedge) === other(teamId);
  const token = team.tokens.shift();
  if (locked) {
    const side = flip ?? (rng() < 0.5 ? "icon" : "blank");
    if (side !== "icon" && side !== "blank") throw new Error("The token lands icon side up or blank side up.");
    if (side === "blank") {
      log(g, `${team.name} flips a ${token} token against the locked-in ${field.buzzword.name}: blank side up. The lock holds and the token is lost.`, { field: field.id });
      return g;
    }
    log(g, `${team.name} flips a ${token} token against the locked-in ${field.buzzword.name}: icon side up. The lock gives way.`, { field: field.id });
  }
  field.status = teamId;
  if (g.config.tokenCards) team.shared = team.shared.filter((id) => id !== cardId);
  field.cards = [{ card_id: g.config.tokenCards ? cardId : null, team: teamId, token }];
  g.forced = null;
  log(g, `${team.name} uses a ${token} token${g.config.tokenCards ? ` and the shared card "${g.cards[cardId].title}"` : ""} and takes ${field.arena.name}.`, { cards: g.config.tokenCards && cardId ? [cardId] : [], field: field.id });
  noteLock(g, field);
  return g;
}

export function endGame(g0) {
  const g = clone(g0);
  g.phase = "over";
  g.winner = decideWinner(g);
  log(g, "The game was ended.");
  closeSession(g);
  return g;
}

const slug = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// What a mirror sends in: the draft, the setup (cards and fields, custom ones included), and the recordings that go with it.
// Moderators turn it into an edition. Images stored in the browser are left out.
export function toSubmission(g, { date, recordings = [], transcript = "", notes = "" }) {
  const cards = Object.values(g.cards).map(({ id, type, title, text, in_game_effect, kind, scenario, origin, image }) => ({ id, type, title, text, in_game_effect, kind, scenario: scenario ?? null, origin, image: image && !String(image).startsWith("data:") ? image : null }));
  return {
    format: "gc-session-submission",
    version: 1,
    status: "with moderators",
    submitted_at: new Date().toISOString(),
    mirror: { by: g.mirror?.by ?? null, mirrored: Boolean(g.mirror) },
    draft: toSessionDraft(g, { date }),
    setup: { teams: g.teams.map((t) => ({ name: t.name, players: t.players.map((p) => p.name) })), board: g.board, cards, decks: { challenge: cards.filter((c) => c.type === "challenge").map((c) => c.id), intervention: cards.filter((c) => c.type === "intervention").map((c) => c.id), wildcard: cards.filter((c) => c.type === "wildcard").map((c) => c.id) } },
    recordings,
    transcript,
    notes
  };
}

// A draft in the shape of a session bundle's moves.json: it still needs a recording and human review.
export function toSessionDraft(g, { date }) {
  const slugBase = slug(g.title) || "simulated-game";
  const teams = g.teams.map((t) => ({ id: slug(t.name) || t.id, name: t.name, players: t.players.map((p) => ({ name: p.name })) }));
  const teamId = (id) => teams[id === "a" ? 0 : 1].id;
  // Times are seconds from the start of the recording when one was started (the session clock plus how long it had already been running), otherwise from the start of the session.
  const s = g.session ?? { started_at: null };
  const timed = s.started_at != null;
  const offset = timed && s.recording ? Math.round((s.started_at - s.recording.started_at) / 1000) : 0;
  const secs = (ms) => {
    if (!timed || ms == null || ms < s.started_at) return null;
    const v = Math.round((ms - s.started_at) / 1000) + offset;
    return v >= 0 ? v : null;
  };
  const iso = (ms) => (ms == null ? null : new Date(ms).toISOString());
  return {
    format: "gc-session-draft",
    version: 1,
    session: {
      schema_version: 1,
      slug: slugBase,
      title: g.title,
      status: "draft",
      date,
      format: "in_person",
      board: { size_wedges: g.board.size, wedges: g.board.wedges.map((w) => ({ buzzword: w.buzzword.id, arenas: w.arenas.map((a) => a.id) })) },
      teams,
      recordings: [],
      provenance: { tool: "simulator" }
    },
    timing: timed
      ? {
          source: "facilitator-clock",
          started_at: iso(s.started_at),
          ended_at: iso(s.ended_at),
          duration_seconds: s.ended_at != null ? Math.round((s.ended_at - s.started_at) / 1000) : null,
          recording: s.recording ? { source: s.recording.source, file: s.recording.file ?? null, mime: s.recording.mime ?? null, started_at: iso(s.recording.started_at), offset_seconds: offset } : null,
          note: "start_seconds and end_seconds count from the start of the recording when there is one, otherwise from the start of the session."
        }
      : null,
    moves: {
      schema_version: 1,
      session: slugBase,
      moves: g.moves.map((m, i) => {
        const start = secs(m.at_start);
        return {
        id: `${slugBase}-m${String(i + 1).padStart(2, "0")}`,
        order: i + 1,
        round: m.round,
        recording: "main",
        start_seconds: start,
        end_seconds: secs(m.at_end),
        card: m.card,
        field: { buzzword: m.buzzword, arena: m.arena },
        player: m.player,
        team: teamId(m.team),
        score: m.score,
        dice_roll: m.dice_roll,
        used_seconds: m.used_seconds ?? null,
        ...(m.failure_story ? { failure_story: m.failure_story } : {}),
        ...(m.comments?.length ? { comments: m.comments } : {}),
        quote: null,
        quote_source: null,
        status: "draft",
        provenance: start != null ? { source: "simulator", confidence: 1, notes: ["start and end time from the facilitator's session clock"] } : { source: "simulator", confidence: 1 }
        };
      }),
      events: g.events.map(({ at_start, at_end, ...e }) => ({ ...e, ...(e.winner ? { winner: teamId(e.winner) } : {}), recording: "main", start_seconds: secs(at_start) }))
    }
  };
}
