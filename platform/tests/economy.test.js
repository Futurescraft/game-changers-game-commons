import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { splitCommission, splitBeyond, splitAdopt, splitBranch, giftParts, goalOf, standing, pledgeParts, isBranchItem, doorOf, voiceCost, voiceUsed, givenSince, isPatron } from "../src/lib/economy.js";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
const read = (file) => JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
const gov = read("mock/governance.json");
const { economy, patronage } = gov;
const sum = (s) => Math.round((s.artist + s.platform + s.pool + (s.branch ?? 0)) * 100);
const amounts = [1, 3.33, 7.77, 12.5, 49.99, 100, 0.01];

test("the platform rate is one number, and the shop uses the same one", () => {
  assert.equal(economy.platform_rate, 0.1);
  assert.equal(read("shop/shop.json").platform_rate, economy.platform_rate);
});

test("a commission: 10 BREAD up to the goal is 8 to the artist, 1 to the platform and 1 to the pool", () => {
  assert.deepEqual(splitCommission(10, economy), { total: 10, artist: 8, platform: 1, pool: 1 });
});

test("past the goal of a commission: a third to the artist, the platform rate, the rest to the pool", () => {
  assert.equal(economy.beyond.artist_share, 1 / 3);
  assert.deepEqual(splitBeyond(30, economy), { total: 30, artist: 10, platform: 3, pool: 17 });
});

test("adopting a card: the platform rate, the pool gets the rest, and a claim comes out of the pool part", () => {
  assert.deepEqual(splitAdopt(10, 0, economy), { total: 10, artist: 0, platform: 1, pool: 9 });
  assert.deepEqual(splitAdopt(10, 0.2, economy), { total: 10, artist: 2, platform: 1, pool: 7 });
  assert.deepEqual(splitAdopt(10, 0.5, economy), { total: 10, artist: 5, platform: 1, pool: 4 });
});

test("funding a branch splits 45 fund, 10 platform and 45 pool by default, and a claim comes from what is left", () => {
  assert.equal(economy.branch.default_share, 0.45);
  assert.deepEqual(splitBranch(100, economy.branch.default_share, 0, economy.platform_rate), { total: 100, branch: 45, artist: 0, platform: 10, pool: 45 });
  assert.deepEqual(splitBranch(100, 0.5, 0.25, economy.platform_rate), { total: 100, branch: 50, artist: 25, platform: 10, pool: 15 });
  assert.deepEqual(splitBranch(100, 0.8, 0, economy.platform_rate), { total: 100, branch: 80, artist: 0, platform: 10, pool: 10 });
  assert.equal(economy.branch.max_combined, 0.8);
  assert.ok(Math.abs(1 - economy.branch.max_combined - 2 * economy.platform_rate) < 1e-9, "the pool keeps at least what the platform keeps");
});

test("the platform keeps the same rate of every gift, whichever door it goes through", () => {
  for (const amount of [10, 25, 100]) {
    const parts = [splitCommission(amount, economy), splitBeyond(amount, economy), splitAdopt(amount, 0.3, economy), splitBranch(amount, 0.45, 0.2, economy.platform_rate)];
    for (const p of parts) assert.equal(p.platform, amount * economy.platform_rate);
  }
});

test("the parts of any gift add up to the gift to the cent, for awkward amounts too", () => {
  for (const amount of amounts) {
    const cents = Math.round(amount * 100);
    assert.equal(sum(splitCommission(amount, economy)), cents, `commission ${amount}`);
    assert.equal(sum(splitBeyond(amount, economy)), cents, `beyond ${amount}`);
    for (const claim of [0, 0.01, 0.5]) assert.equal(sum(splitAdopt(amount, claim, economy)), cents, `adopt ${amount} @ ${claim}`);
    for (const [fund, claim] of [[0.01, 0.01], [0.45, 0], [0.5, 0.3], [0.3, 0.5], [0.8, 0]]) assert.equal(sum(splitBranch(amount, fund, claim, economy.platform_rate)), cents, `branch ${amount} @ ${fund}/${claim}`);
  }
});

test("the goal of a commission is the rate divided by the artist's share, and of a branch card the fund's ask divided by the fund's share", () => {
  assert.equal(goalOf({ ask: 360 }, economy), 450);
  assert.equal(goalOf({ ask: 270, branch_fund: "radical-abundance" }, economy), 600);
  assert.equal(goalOf({ ask: 270, branch_fund: "radical-abundance", branch_share: 0.5 }, economy), 540);
  assert.equal(goalOf({ raised: 40 }, economy), null);
  assert.deepEqual(["commission", "adopt", "branch"], [doorOf({ ask: 100 }), doorOf({}), doorOf({ ask: 100, branch_fund: "x" })]);
});

test("progress is in what supporters give, and the recipient's part is stated beside it", () => {
  const item = { ask: 360, raised: 270 };
  const s = standing(item, 0, economy);
  assert.equal(s.goal, 450);
  assert.equal(s.given, 270);
  assert.equal(s.percent, 60);
  assert.equal(s.recipientNeed, 360);
  assert.equal(s.recipientReached, 216);
  assert.equal(s.funded, false);
  const more = standing(item, 10, economy);
  assert.equal(more.percent, 62, "a bar moves by the whole gift");
  assert.equal(more.given, 280);
  assert.equal(more.recipientReached, 224);
  assert.equal(standing(item, 180, economy).funded, true);
});

test("a gift that finishes a commission goal and carries on is split in two parts", () => {
  const item = { ask: 100, raised: 100 };
  const p = giftParts(item, 50, 100, economy);
  assert.equal(p.toGoal, 25);
  assert.equal(p.beyond, 25);
  assert.equal(p.total.artist, 20 + Math.round((25 / 3) * 100) / 100);
  assert.equal(sum(p.total), 5000);
  assert.deepEqual(pledgeParts({ ask: 100, raised: 0 }, 10, economy), splitCommission(10, economy));
});

test("past the goal a commission takes only 20% of the rate more, and a branch card twice its goal", () => {
  assert.equal(economy.beyond.max_over_goal, 0.2);
  const item = { ask: 100, raised: 0 };
  assert.equal(standing(item, 0, economy).room, 125 + 20);
  assert.equal(standing(item, 130, economy).beyond, 5);
  assert.equal(standing(item, 130, economy).room, 15);
  assert.equal(standing(item, 145, economy).room, 0);
  assert.equal(standing(item, 500, economy).room, 0);
  const branch = { ask: 270, raised: 0, branch_fund: "radical-abundance" };
  assert.equal(standing(branch, 0, economy).room, 1200);
  assert.equal(standing(branch, 1200, economy).room, 0);
});

test("a branch card counts the fund's share of what is given toward the fund's ask", () => {
  const item = { ask: 270, raised: 150, branch_fund: "radical-abundance" };
  assert.equal(isBranchItem(item), true);
  const s = standing(item, 0, economy);
  assert.equal(s.percent, 25);
  assert.equal(s.recipientReached, 67.5);
  assert.equal(standing(item, 450, economy).funded, true);
  assert.deepEqual(pledgeParts(item, 100, economy), { total: 100, branch: 45, artist: 0, platform: 10, pool: 45 });
  assert.equal(pledgeParts({ ...item, claim: 0.2 }, 100, economy).artist, 20);
});

test("a card to adopt has no goal, takes any amount and is never held", () => {
  const s = standing({ raised: 40, claim: 0.2 }, 10, economy);
  assert.equal(s.goal, null);
  assert.equal(s.given, 50);
  assert.equal(s.funded, false);
  assert.equal(s.room, Infinity);
  assert.deepEqual(pledgeParts({ raised: 0 }, 20, economy), { total: 20, artist: 0, platform: 2, pool: 18 });
});

test("every simulated card is a commission, a card to adopt or a card of a branch, with its numbers in range", () => {
  const doors = { commission: 0, adopt: 0, branch: 0 };
  for (const p of patronage) {
    assert.ok(p.artist.handle && p.showcase?.creator && p.showcase?.licence && p.showcase?.source_url, p.id);
    assert.ok(["challenge", "intervention", "wildcard"].includes(p.type) && p.text, `${p.id} has a card type and text`);
    assert.ok(!("extra_artist_share" in p), `${p.id} has no per-item share beyond the goal`);
    doors[doorOf(p)]++;
    const claim = p.claim ?? 0;
    assert.ok(claim >= 0 && claim <= economy.adopt.max_claim, `${p.id} claim`);
    if (doorOf(p) === "adopt") {
      assert.ok(!("ask" in p) && p.raised >= 0, p.id);
      continue;
    }
    const goal = goalOf(p, economy);
    assert.equal(goal, Math.round(goal), `${p.id} has a whole-number goal`);
    assert.ok(p.ask > 0 && p.raised >= 0, p.id);
    assert.ok(!/fee for using/i.test(p.ask_note), `${p.id} does not call the rate a fee for a picture`);
    assert.equal(standing(p, 0, economy).funded, p.raised >= goal, p.id);
  }
  assert.ok(doors.commission >= 8 && doors.adopt >= 3 && doors.branch === 4, JSON.stringify(doors));
  assert.ok(patronage.some((p) => standing(p, 0, economy).funded), "one example is released");
  assert.ok(patronage.some((p) => { const s = standing(p, 0, economy); return !s.funded && s.percent >= 75; }), "one example is nearly there");
  assert.ok(patronage.some((p) => p.claim > 0 && doorOf(p) === "adopt"), "one adopted card carries a claim");
});

test("every card that crowdfunds a branch belongs to a branch with a fund, one share for all, within the limits", () => {
  const branches = read("program/branches.json").branches;
  const crowdfunding = patronage.filter(isBranchItem);
  assert.equal(crowdfunding.length, 4);
  const { min_share, max_share, max_combined } = economy.branch;
  for (const p of crowdfunding) {
    assert.ok(branches.find((x) => x.id === p.branch_fund)?.fund?.proposals?.length >= 3, p.id);
    const share = p.branch_share ?? economy.branch.default_share;
    assert.ok(share >= min_share && share <= max_share, `${p.id} fund share`);
    assert.ok(share + (p.claim ?? 0) <= max_combined + 1e-9, `${p.id} fund and claim stay within ${max_combined}`);
    assert.equal(share, crowdfunding[0].branch_share ?? economy.branch.default_share, `${p.id} the branch has one share`);
  }
});

test("the voice budget: the n-th backing of one item costs 2n-1 credits, so n backings cost n squared", () => {
  assert.equal(gov.budgets.voice, 25);
  assert.deepEqual([0, 1, 2, 3].map(voiceCost), [1, 3, 5, 7]);
  assert.equal(voiceUsed({ a: 3, b: 1 }), 10);
  assert.equal(voiceUsed({ a: 5 }), 25);
  assert.equal(voiceUsed({}), 0);
});

test("a patron has given 10 BREAD or more to a card or the pool in the last 12 months", () => {
  const patron = read("shop/shop.json").patron;
  const now = new Date("2026-12-01T12:00:00Z").getTime();
  const gift = (amount, at) => ({ id: "pool", amount, at });
  assert.equal(isPatron([gift(10, "2026-06-01T00:00:00Z")], patron, now), true);
  assert.equal(isPatron([gift(4, "2026-06-01T00:00:00Z"), gift(5, "2026-09-01T00:00:00Z")], patron, now), false);
  assert.equal(isPatron([gift(50, "2025-11-01T00:00:00Z")], patron, now), false, "a gift older than a year no longer counts");
  assert.equal(givenSince([gift(4, "2026-06-01T00:00:00Z"), gift(6, "2026-09-01T00:00:00Z")], patron.months, now), 10);
});

test("the pool's example numbers add up: in the pool is promised plus free, and promised is what the decided proposals cost", () => {
  const { treasury, proposals } = gov;
  assert.equal(treasury.total, treasury.promised + treasury.free);
  const decided = proposals.filter((p) => p.status === "decided").reduce((sum, p) => sum + p.cost, 0);
  assert.equal(treasury.promised, decided);
  for (const p of proposals) {
    assert.ok(["open", "decided"].includes(p.status), p.id);
    assert.equal(p.breakdown.reduce((sum, b) => sum + b.amount, 0), p.cost, `${p.id} breakdown adds up to its cost`);
    assert.ok(p.who && p.returns && p.deadline, p.id);
  }
  const fees = proposals.find((p) => p.id === "prop-opening-fees");
  assert.equal(fees.cost, 1350);
  assert.ok(treasury.slice_percent > 0 && treasury.slice_percent <= 100);
});

test("a theme that has been played is not in the vote list, and the Program's example themes are in it", () => {
  assert.ok(gov.played_themes.some((t) => t.id === "theme-abundance"));
  assert.equal(gov.themes.length, 11);
  assert.ok(!gov.themes.some((t) => t.id === "theme-abundance" || /Liberal Abundance/.test(t.title)));
  for (const played of gov.played_themes) assert.ok(!gov.themes.some((t) => t.id === played.id), played.id);
  const program = read("program/series.json");
  for (const id of program.editions[0].theme_ids) assert.ok(gov.themes.some((t) => t.id === id), id);
});

test("the example cycle names a step that exists in the Program", () => {
  const steps = read("program/series.json").editions[0].steps.map((s) => s.id);
  assert.ok(steps.includes(gov.cycle.current));
  assert.ok(gov.cycle.open_now.length >= 4);
});
