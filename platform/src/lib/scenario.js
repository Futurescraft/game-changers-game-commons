// A scenario wildcard has two outcomes, one for each team. Whoever is ahead on the board makes theirs more likely,
// and the chance is counted in sixths so that a d6 decides it.
//   ahead by 2 or more  6 in 6: their scenario happens
//   ahead by less than 2  4 in 6
//   level                 3 in 6 each
// The team that is behind has what is left, so the two always add up to 6.
export function scenarioChances(scoreA, scoreB) {
  const diff = scoreA - scoreB;
  const band = Math.abs(diff) >= 2 ? "clear" : diff === 0 ? "level" : "narrow";
  const ahead = { clear: 6, narrow: 4, level: 3 }[band];
  const a = diff > 0 ? ahead : diff < 0 ? 6 - ahead : 3;
  return { a, b: 6 - a, band, leader: diff > 0 ? "a" : diff < 0 ? "b" : null };
}

// A die of 1 to a (the first team's sixths) gives the first team's scenario, anything higher the second's.
export function scenarioOutcome(chances, die) {
  if (chances.a >= 6) return "a";
  if (chances.b >= 6) return "b";
  return die <= chances.a ? "a" : "b";
}

export const needsDie = (chances) => chances.a > 0 && chances.b > 0;

export function describeChances(chances, names) {
  const [first, second] = names;
  if (chances.band === "clear") return `${chances.leader === "a" ? first : second} is ahead by two or more, so their scenario happens.`;
  if (chances.band === "level") return "The teams are level: 1 to 3 gives the status quo team's scenario and 4 to 6 the transformation team's.";
  return chances.leader === "a"
    ? `${first} leads, so 1 to 4 gives their scenario and 5 or 6 gives ${second}'s.`
    : `${second} leads, so 1 or 2 gives ${first}'s scenario and 3 to 6 gives ${second}'s.`;
}
