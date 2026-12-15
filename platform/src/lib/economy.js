const cents = (n) => Math.round(n * 100) / 100;
const up = (n) => Math.ceil(n * 100 - 1e-9) / 100;

// One rule for the platform: it keeps `economy.platform_rate` of every payment (the same number is `platform_rate` in shop.json).
// What goes to named recipients comes next, and the commons pool gets the rest. The pool part is always the remainder,
// so the parts of a payment add up to the payment to the cent.
const platformPart = (amount, economy) => cents(amount * economy.platform_rate);

// Three doors. A commission pays a named artist's rate. Adopting a card gives to the commons for a card that already has its picture.
// Funding a branch gives to a branch's fund through the cards that carry its proposals.
export const isBranchItem = (item) => Boolean(item.branch_fund);
export const isAdoptItem = (item) => !isBranchItem(item) && !(item.ask > 0);
export const doorOf = (item) => (isBranchItem(item) ? "branch" : isAdoptItem(item) ? "adopt" : "commission");

export const branchShareOf = (item, economy) => item.branch_share ?? economy.branch.default_share;
// An artist, or the initiative behind a picture, who has agreed to a claim on what is given to the card (0 to 50%).
export const claimOf = (item) => item.claim ?? 0;

// Commission: the artist's rate is paid in full from gifts, 80% of each gift to the artist, the platform rate, the rest to the pool.
export function splitCommission(amount, economy) {
  const total = cents(amount);
  const artist = cents(amount * economy.commission.artist_share);
  const platform = platformPart(amount, economy);
  return { total, artist, platform, pool: cents(total - artist - platform) };
}

// Past the goal of a commission: a fixed third to the artist, the platform rate, the rest to the pool.
export function splitBeyond(amount, economy) {
  const total = cents(amount);
  const artist = cents(amount * economy.beyond.artist_share);
  const platform = platformPart(amount, economy);
  return { total, artist, platform, pool: cents(total - artist - platform) };
}

// Adopting a card: the platform rate, a claim by the artist or the initiative behind the picture if there is one, and the pool gets the rest.
// `artist` holds the claim.
export function splitAdopt(amount, claim, economy) {
  const total = cents(amount);
  const artist = cents(amount * claim);
  const platform = platformPart(amount, economy);
  return { total, artist, platform, pool: cents(total - artist - platform) };
}

// Funding a branch: the branch's fund share (1 to 80%, 45% by default), the platform rate, a claim by an artist or initiative from what is left
// (0 to 50%, fund and claim at most 80% together), and the pool gets the rest, never less than the platform.
export function splitBranch(amount, branchShare, claim, platformRate) {
  const total = cents(amount);
  const branch = cents(amount * branchShare);
  const artist = cents(amount * claim);
  const platform = cents(amount * platformRate);
  return { total, branch, artist, platform, pool: cents(total - branch - artist - platform) };
}

const add = (a, b) => ({ total: cents(a.total + b.total), artist: cents(a.artist + b.artist), platform: cents(a.platform + b.platform), pool: cents(a.pool + b.pool) });

// What supporters have to give in total for the goal to be reached: the recipient's rate divided by the recipient's share of a gift.
export function goalOf(item, economy) {
  if (isBranchItem(item)) return up(item.ask / branchShareOf(item, economy));
  if (isAdoptItem(item)) return null;
  return up(item.ask / economy.commission.artist_share);
}

// Past the goal, support is limited: 20% of the rate for a commission, twice the goal for a branch card.
export function capOf(item, economy) {
  if (isBranchItem(item)) return cents(goalOf(item, economy) * (1 + economy.branch.max_over_goal));
  if (isAdoptItem(item)) return null;
  return cents(goalOf(item, economy) + item.ask * economy.beyond.max_over_goal);
}

// One gift to one card, `before` being what has been given already. A gift to a commission that crosses the goal is split in two parts.
export function giftParts(item, amount, before, economy) {
  if (isBranchItem(item)) return { toGoal: amount, beyond: 0, total: splitBranch(amount, branchShareOf(item, economy), claimOf(item), economy.platform_rate) };
  if (isAdoptItem(item)) return { toGoal: 0, beyond: 0, total: splitAdopt(amount, claimOf(item), economy) };
  const toGoal = Math.min(cents(amount), cents(Math.max(0, goalOf(item, economy) - before)));
  const beyond = cents(amount - toGoal);
  return { toGoal, beyond, total: add(splitCommission(toGoal, economy), splitBeyond(beyond, economy)) };
}

// Everything this visitor has given to one card, split.
export const pledgeParts = (item, pledged, economy) => giftParts(item, pledged, item.raised ?? 0, economy).total;

// Where a card stands, always in what supporters give. `recipient` is the part that reaches the one the goal was named for:
// the artist for a commission, the fund for a branch card.
export function standing(item, pledged, economy) {
  const door = doorOf(item);
  const given = cents((item.raised ?? 0) + pledged);
  if (door === "adopt") return { door, given, goal: null, percent: null, funded: false, remaining: 0, beyond: 0, room: Infinity, claim: claimOf(item) };
  const goal = goalOf(item, economy);
  const cap = capOf(item, economy);
  const beyond = cents(Math.max(0, given - goal));
  const toGoal = Math.min(given, goal);
  const reached = door === "branch" ? cents(given * branchShareOf(item, economy)) : cents(toGoal * economy.commission.artist_share + beyond * economy.beyond.artist_share);
  return {
    door,
    given,
    goal,
    percent: Math.min(100, Math.round((given / goal) * 100)),
    funded: given >= goal - 0.005,
    remaining: cents(Math.max(0, goal - given)),
    beyond,
    cap,
    room: cents(Math.max(0, cap - given)),
    recipientNeed: item.ask,
    recipientReached: Math.min(item.ask, reached),
    recipientTotal: reached,
    claim: claimOf(item),
    branchShare: door === "branch" ? branchShareOf(item, economy) : null
  };
}

// The voice budget: the n-th backing of one item costs 2n-1 credits, so n backings cost n squared. Credits are not money.
export const voiceCost = (have) => 2 * have + 1;
export const voiceUsed = (backings) => Object.values(backings).reduce((total, n) => total + n * n, 0);

// A patron has given `patron.from` BREAD or more, to any card or to the pool, in the last `patron.months` months.
export function givenSince(gifts, months, now = Date.now()) {
  const since = new Date(now);
  since.setMonth(since.getMonth() - months);
  return cents(gifts.filter((g) => new Date(g.at) >= since).reduce((sum, g) => sum + g.amount, 0));
}

export const isPatron = (gifts, patron, now = Date.now()) => givenSince(gifts, patron.months, now) >= patron.from;
