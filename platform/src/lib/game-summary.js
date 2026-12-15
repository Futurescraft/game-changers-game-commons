// How a finished game went, beyond who won: the audience's average for each side and player, luck, the time moves took, the best-rated moves
// and a few rewards for players whatever their team. All of it comes from the moves in the game; nothing here changes the score.

const sum = (list) => list.reduce((a, b) => a + b, 0);
const round1 = (n) => Math.round(n * 10) / 10;

function stats(list) {
  const scored = list.filter((m) => Number.isFinite(m.score));
  const timed = list.filter((m) => Number.isFinite(m.used_seconds));
  const landed = list.filter((m) => m.success).length;
  // The chance a move lands is its audience score in six, so that is how many should have landed.
  const expected = sum(scored.map((m) => m.score / 6));
  return {
    moves: list.length,
    landed,
    average: scored.length ? round1(sum(scored.map((m) => m.score)) / scored.length) : null,
    expected: round1(expected),
    luck: round1(landed - expected),
    timedMoves: timed.length,
    seconds: sum(timed.map((m) => m.used_seconds)),
    averageSeconds: timed.length ? Math.round(sum(timed.map((m) => m.used_seconds)) / timed.length) : null
  };
}

const clockText = (s) => `${Math.floor(Math.abs(s) / 60)}:${String(Math.round(Math.abs(s)) % 60).padStart(2, "0")}`;

export function summarize(g) {
  const moves = g.moves ?? [];
  const teams = g.teams.map((t) => ({ id: t.id, name: t.name, ...stats(moves.filter((m) => m.team === t.id)) }));

  const names = [...new Set(moves.map((m) => m.player).filter(Boolean))];
  const teamOfPlayer = (name) => g.teams.find((t) => t.players.some((p) => p.name === name))?.id ?? moves.find((m) => m.player === name)?.team ?? null;
  const players = names.map((name) => ({ name, team: teamOfPlayer(name), ...stats(moves.filter((m) => m.player === name)) }));

  // The best-rated moves: highest score first, a move that landed before one that did not, then the one that took less time.
  const highlights = moves
    .map((m, i) => ({ ...m, index: i }))
    .filter((m) => Number.isFinite(m.score) && m.score >= 4)
    .sort((a, b) => b.score - a.score || Number(b.success) - Number(a.success) || (a.used_seconds ?? 1e9) - (b.used_seconds ?? 1e9) || a.index - b.index)
    .slice(0, 3);

  const awards = [];
  const enough = players.filter((p) => p.moves >= 2);
  const pool = enough.length ? enough : players;
  const best = [...pool].filter((p) => p.average != null).sort((a, b) => b.average - a.average || b.landed - a.landed)[0];
  if (best) awards.push({ title: "Crowd favourite", player: best.name, team: best.team, why: `The highest average from the audience: ${best.average} over ${best.moves} ${best.moves === 1 ? "move" : "moves"}.` });

  const quick = moves
    .filter((m) => m.player && m.success && m.score >= 5 && Number.isFinite(m.used_seconds))
    .sort((a, b) => a.used_seconds - b.used_seconds || b.score - a.score)[0];
  if (quick) awards.push({ title: "Most said in the least time", player: quick.player, team: quick.team, why: `A ${quick.score} from the audience in ${clockText(quick.used_seconds)}.` });

  const withLuck = players.filter((p) => p.moves >= 2 || players.length === 1);
  const lucky = [...withLuck].sort((a, b) => b.luck - a.luck)[0];
  if (lucky && lucky.luck >= 1) awards.push({ title: "Dice on their side", player: lucky.name, team: lucky.team, why: `${lucky.landed} moves landed where about ${lucky.expected} were likely.` });
  const unlucky = [...withLuck].sort((a, b) => a.luck - b.luck)[0];
  if (unlucky && unlucky.luck <= -1 && unlucky.name !== lucky?.name) awards.push({ title: "Hard luck", player: unlucky.name, team: unlucky.team, why: `${unlucky.landed} moves landed where about ${unlucky.expected} were likely. The audience was with them more than the die.` });

  const commenters = new Map();
  moves.forEach((m) => (m.comments ?? []).forEach((c) => commenters.set(c.by, (commenters.get(c.by) ?? 0) + 1)));
  const voice = [...commenters.entries()].sort((a, b) => b[1] - a[1])[0];
  if (voice && voice[1] >= 2) awards.push({ title: "Voice of the room", player: voice[0], team: null, why: `${voice[1]} comments on the moves.` });

  const comments = [];
  const [a, b] = teams;
  if (a.moves && b.moves && a.average != null && b.average != null) {
    const ahead = a.average === b.average ? null : a.average > b.average ? a : b;
    if (ahead) comments.push(`${ahead.name} had the higher average from the audience, ${ahead.average} against ${(ahead === a ? b : a).average}.`);
    else comments.push(`The audience scored both sides the same on average, ${a.average}.`);
    if (g.winner && g.winner !== "tie" && ahead && g.winner !== ahead.id) {
      comments.push(`${g.teams.find((t) => t.id === g.winner).name} won the board and ${ahead.name} won the room: the fields and the audience did not agree, which is worth talking about.`);
    }
  }
  teams.forEach((t) => {
    if (!t.moves) return;
    if (t.luck >= 1) comments.push(`${t.name} had good luck with the die: ${t.landed} moves landed where about ${t.expected} were likely.`);
    else if (t.luck <= -1) comments.push(`${t.name} had bad luck with the die: ${t.landed} moves landed where about ${t.expected} were likely.`);
  });
  if (a.timedMoves && b.timedMoves && a.averageSeconds != null && b.averageSeconds != null) {
    const [long, short] = a.averageSeconds >= b.averageSeconds ? [a, b] : [b, a];
    if (long.averageSeconds >= short.averageSeconds * 1.25 && long.averageSeconds - short.averageSeconds >= 20) {
      comments.push(`${long.name} took longer over its moves, ${clockText(long.averageSeconds)} on average against ${clockText(short.averageSeconds)} for ${short.name}. Time is a currency in this game, and neither way of spending it is better: the scores say what it bought.`);
    } else {
      comments.push(`Both sides took about the same time over a move, ${clockText(a.averageSeconds)} and ${clockText(b.averageSeconds)}.`);
    }
  }
  if (g.clock) {
    teams.forEach((t) => {
      const left = g.clock.start[t.id] + g.clock.adjust[t.id] - t.seconds;
      comments.push(left >= 0 ? `${t.name} finished with ${clockText(left)} left on its clock.` : `${t.name} went ${clockText(left)} over its clock.`);
    });
  }

  return { teams, players, highlights, awards, comments, moves: moves.length };
}
