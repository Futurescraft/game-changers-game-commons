// What a regular wildcard does while the game runs. The 13 mechanics below change the state of a game and are enforced.
// The rest are rules for people (talk, hands, who speaks): the effect stays on screen as a reminder for the table.
// Mechanics and their words: data/rules/wildcard-mechanics.json. Rules: docs/spec/03-game-rules.md.

export const ENFORCED = new Set(["time-gift", "time-squeeze", "momentum", "power-up", "power-down", "outlaw", "immunity", "agenda-setting", "token-gift", "field-shock", "visibility-shift", "do-over", "anyones-card"]);

// A held card stays until it is used; a once-only one is for the round after it is drawn.
const HELD = new Set(["weak-ties", "phone-a-friend", "do-over", "right-of-reply", "same-card-other-field"]);
const ONCE = new Set(["switch-up", "sabotage", "leak"]);
const NO_END = 999;

const FIELD_MECHANICS = new Set(["outlaw", "immunity", "agenda-setting", "field-shock"]);
const BASE_SECONDS = 120;
const other = (t) => (t === "a" ? "b" : "a");
const clamp = (n) => Math.max(0, Math.min(6, n));

function leadOf(s) {
  return s.a === s.b ? null : s.a > s.b ? "a" : "b";
}

// The teams a target names. "Drawing" is the team that spun the wheel: the one that played last in the round.
export function teamsFor(target, drawing, s) {
  switch (target) {
    case "both": return ["a", "b"];
    case "drawing": return [drawing];
    case "other": return [other(drawing)];
    case "first": return ["a"];
    case "second": return ["b"];
    case "leader": return leadOf(s) ? [leadOf(s)] : [];
    case "trailing": return leadOf(s) ? [other(leadOf(s))] : [];
    default: return [];
  }
}

export function activeEffects(g) {
  return (g.effects ?? []).filter((e) => (e.moves != null ? e.moves > 0 : g.round <= e.until_round) && (e.uses == null || e.uses > 0));
}

// Anyone's Card: for a while a team may play a card from any teammate's hand, not only from the player whose round it is.
export const anyHandAllowed = (g, teamId) => activeEffects(g).some((e) => e.mechanic === "anyones-card" && e.teams.includes(teamId));

// How long an effect lasts, in words.
export function lastsText(g, e) {
  if (e.moves != null) return `${e.moves} ${e.moves === 1 ? "move" : "moves"} left`;
  if (e.uses != null) return "until it is used";
  if (e.until_round >= NO_END) return "until it is used";
  return e.until_round === g.round ? "this round" : `through round ${e.until_round}`;
}

// What Play does about an effect, in words, for the panel that lists what is in effect.
const HOW = {
  "time-gift": "The move timer shows the new limit.",
  "time-squeeze": "The move timer shows the new limit.",
  momentum: "After the audience votes, Play changes the score the die is rolled against and says so.",
  "power-up": "After the audience votes, Play changes the score the die is rolled against for cards with the tag, and says so.",
  "power-down": "After the audience votes, Play changes the score the die is rolled against for cards with the tag, and says so.",
  "field-shock": "After the audience votes, Play changes the score the die is rolled against on that field, and says so.",
  outlaw: "Play refuses the outlawed cards or field for that team.",
  immunity: "Play refuses a token on a protected field.",
  "agenda-setting": "Choose the field below: the other team must open its move there.",
  "token-gift": "The token appears among that team's buttons on its turn.",
  "visibility-shift": "Hands switch between open and closed for as long as it lasts, then go back.",
  "do-over": "After a failed roll Play lets that team roll again, once.",
  "anyones-card": "The cards of every teammate can be picked, not only the player who is up."
};

export const howItPlays = (e) => HOW[e.mechanic] ?? "A rule for the table: Play cannot check it. Say it aloud, and press Done when it has run its course.";

// A reminder that has run its course is dismissed by hand.
export function dismissEffect(g, id) {
  const e = (g.effects ?? []).find((x) => x.id === id);
  if (!e) throw new Error("That effect is not in play.");
  if (e.restore) g.config.visibility = e.restore;
  g.effects = g.effects.filter((x) => x.id !== id);
  return e;
}

// The storytelling limit for a team's move, with any time gift or squeeze.
export function moveLimit(g, teamId, base = BASE_SECONDS) {
  let seconds = base;
  for (const e of activeEffects(g)) {
    if (!e.teams.includes(teamId)) continue;
    if (e.mechanic === "time-gift") seconds += e.params.seconds ?? 20;
    if (e.mechanic === "time-squeeze") seconds -= e.params.seconds ?? 20;
  }
  return Math.max(30, seconds);
}

const tagged = (card, tag) => Boolean(tag) && (card?.tags ?? []).includes(tag);

// Outlaw: a team may not play a tagged card, or any card on a chosen field.
export function playBlocked(g, teamId, card, fieldId) {
  for (const e of activeEffects(g)) {
    if (e.mechanic !== "outlaw" || !e.teams.includes(teamId)) continue;
    if (tagged(card, e.params.tag)) return `"${card.title}" is outlawed for this team right now: cards tagged ${e.params.tag} may not be played.`;
    if (e.params.field_id && e.params.field_id === fieldId) return "This field is outlawed for this team right now.";
  }
  return null;
}

// Immunity: a field held with a protected card, or a protected field, cannot be taken with a token.
export function tokenBlocked(g, field, byTeam) {
  for (const e of activeEffects(g)) {
    if (e.mechanic !== "immunity" || e.teams.includes(byTeam)) continue;
    const held = (field.cards ?? []).map((c) => g.cards[c.card_id]).filter(Boolean);
    if (held.some((c) => tagged(c, e.params.tag)) || (e.params.field_id && e.params.field_id === field.id)) return "This field is immune to Co-optation and Trojan Horse plays right now.";
  }
  return null;
}

// Momentum, Power-Up, Power-Down and Field Shock change the average score a move is rolled against.
export function adjustScore(g, teamId, card, fieldId, score) {
  let n = score;
  const notes = [];
  for (const e of activeEffects(g)) {
    if (!e.teams.includes(teamId)) continue;
    let d = 0;
    if (e.mechanic === "momentum") d = e.params.amount ?? 1;
    else if (e.mechanic === "power-up" && tagged(card, e.params.tag)) d = Math.abs(e.params.amount ?? 1);
    else if (e.mechanic === "power-down" && tagged(card, e.params.tag)) d = -Math.abs(e.params.amount ?? 1);
    else if (e.mechanic === "field-shock" && e.params.field_id === fieldId) d = e.params.amount ?? -1;
    if (!d) continue;
    n += d;
    notes.push(`${d > 0 ? "+" : ""}${d} from the wildcard effect`);
    if (e.moves != null) e.moves -= 1;
  }
  return { score: clamp(n), notes };
}

// Do-over: a failed roll can be rolled again, once.
export function useDoOver(g, teamId) {
  const e = activeEffects(g).find((x) => x.mechanic === "do-over" && x.teams.includes(teamId) && x.uses > 0);
  if (!e) return false;
  e.uses -= 1;
  return true;
}

// Called when a regular wildcard is drawn, or when the scenario that happened carries an effect. Returns the effect, or null if the card has no mechanic.
// `extra` can name what to show for it: a scenario outcome has a title and a picture of its own.
export function startEffect(g, card, cardId, drawing, s, extra = {}) {
  const m = card?.mechanic;
  if (!m?.id) return null;
  const params = { ...(m.params ?? {}) };
  const teams = teamsFor(params.target ?? "both", drawing, s);
  // Ids only count up, so an effect that has run out never hands its id to a later one.
  const id = Math.max(g.effect_seq ?? 0, ...(g.effects ?? []).map((x) => x.id)) + 1;
  g.effect_seq = id;
  const e = {
    id,
    mechanic: m.id,
    card_id: cardId,
    ...(extra.title ? { title: extra.title } : {}),
    ...(extra.image ? { image: extra.image } : {}),
    text: card.in_game_effect ?? card.text,
    params,
    teams,
    drawing,
    enforced: ENFORCED.has(m.id),
    started_round: g.round,
    until_round: g.round + (params.moves != null ? 4 : HELD.has(m.id) ? NO_END : ONCE.has(m.id) ? 1 : (params.rounds ?? 2)),
    moves: params.moves != null ? params.moves : null,
    uses: m.id === "do-over" ? 1 : null,
    needs_field: FIELD_MECHANICS.has(m.id) && !params.tag && !params.field_id
  };
  (g.effects ??= []).push(e);

  if (e.enforced && !teams.length) e.note = "Nobody is in the lead, so it does nothing.";
  if (m.id === "token-gift") {
    teams.forEach((t) => g.teams.find((x) => x.id === t).tokens.push(params.token ?? "trojan-horse"));
    e.until_round = g.round;
  }
  if (m.id === "visibility-shift" && teams.length) {
    e.restore = g.config.visibility;
    g.config.visibility = params.variant === "open" ? "open" : "closed";
  }
  // With team clocks, time given or taken is added to the clock at once: the seconds for each round it would have lasted.
  if ((m.id === "time-gift" || m.id === "time-squeeze") && g.clock && teams.length) {
    const delta = (m.id === "time-gift" ? 1 : -1) * (params.seconds ?? 20) * (params.rounds ?? 2);
    teams.forEach((t) => (g.clock.adjust[t] += delta));
    e.until_round = g.round;
    e.note = `Team clock: ${teams.map((t) => g.teams.find((x) => x.id === t).name).join(" and ")} ${delta > 0 ? "gains" : "loses"} ${Math.abs(delta)} seconds.`;
  }
  return e;
}

// Outlaw, immunity, field shock and agenda setting name a field, chosen by the table.
export function chooseEffectField(g, effectId, fieldId) {
  const e = (g.effects ?? []).find((x) => x.id === effectId);
  const field = g.fields.find((f) => f.id === fieldId);
  if (!e || !e.needs_field) throw new Error("That effect does not need a field.");
  if (!field) throw new Error("Choose a field.");
  e.params.field_id = fieldId;
  e.needs_field = false;
  if (e.mechanic === "agenda-setting" && field.status === "unclaimed" && g.phase === "choose" && g.turnIndex === 0 && !g.pending) {
    const target = other(e.drawing);
    g.forced = { field_id: fieldId, team: target };
    g.order = [target, other(target)];
    g.active = target;
  }
  return e;
}

// Called when a new round starts: what has run its course goes, and hands go back to how they were.
export function expireEffects(g) {
  const keep = [];
  for (const e of g.effects ?? []) {
    const over = (e.moves != null ? e.moves <= 0 || g.round > e.until_round : g.round > e.until_round) || (e.uses != null && e.uses <= 0);
    if (over && e.restore) g.config.visibility = e.restore;
    if (!over) keep.push(e);
  }
  g.effects = keep;
}

export const describeEffect = (e) => `${e.text}${e.enforced ? "" : " (a rule for the table: Play only reminds you)"}`;
