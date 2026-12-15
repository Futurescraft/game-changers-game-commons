import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readProgram, readInvited, readPeople } from "../src/lib/server/program.js";
import { readKnowledge } from "../src/lib/server/knowledge.js";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
const program = readProgram();
const gov = JSON.parse(fs.readFileSync(path.join(dataDir, "mock/governance.json"), "utf8"));
const invited = JSON.parse(fs.readFileSync(path.join(dataDir, "program/invited.json"), "utf8"));

test("the three facilitators are named, with working fees below the researcher's and the artist's", () => {
  const people = readPeople();
  assert.deepEqual(people.facilitators.map((f) => f.name), ["Rok Kranjc", "Ela Kagel", "Jeremy Akers"]);
  assert.deepEqual(people.translation_verifiers.map((f) => f.name), ["Rok Kranjc", "Hsiang Yun", "Pablo Somonte Ruano"]);
  assert.deepEqual(people.translation_verifiers.map((f) => f.language), ["sl", "zh-Hant", "es"]);
  const ed = program.editions.find((e) => e.id === "opening-session");
  const { facilitator, commentator } = ed.session_fee_eur;
  assert.ok(commentator < facilitator && facilitator < ed.commission.fee_eur.researcher);
  assert.match(ed.facilitation, /Rok Kranjc, Ela Kagel and Jeremy Akers/);
});

test("the Abundance Edition is dated 1 November 2026 at 1pm, links to Games Transformed, and every tagged card exists", () => {
  const program = readProgram();
  const ev = program.events.find((e) => e.title === "Radical vs. Liberal Abundance Edition");
  assert.equal(ev.date, "2026-11-01");
  assert.equal(ev.time, "13:00");
  assert.match(ev.link.url, /^https:\/\/www\.gamestransformed\.org\/?$/);
  assert.ok(ev.curators.every((id) => program.curators.some((c) => c.id === id)));
  const gov = JSON.parse(fs.readFileSync(path.join(dataDir, "mock", "governance.json"), "utf8"));
  assert.equal(gov.patronage.filter((p) => p.edition_id === ev.id).length, 4);
});

test("the invited pool has at least 40% women and at least 40% men and leaves out the people the curator asked to leave out", () => {
  const inPool = invited.pool.filter((p) => p.in_pool);
  const count = (g) => inPool.filter((p) => p.gender === g).length;
  assert.ok(count("woman") >= inPool.length * 0.4);
  assert.ok(count("man") >= inPool.length * 0.4);
  assert.ok(count("woman") >= 9);
  for (const id of ["srecko-horvat", "wassim-alsindi", "matthew-slater", "james-bridle", "felix-fritsch", "dan-hassler-forest"]) {
    const p = invited.pool.find((x) => x.id === id);
    assert.ok(p && !p.in_pool && p.left_out_reason, id);
  }
  assert.ok(inPool.every((p) => p.name && p.bio), "every invited player has a name and a bio");
  assert.ok(inPool.some((p) => p.id === "pekko-koskinen"), "Pekko is in the pool");
});

test("the balancing note is never sent to the site", () => {
  const shown = readInvited();
  assert.equal(shown.length, invited.pool.filter((p) => p.in_pool).length);
  for (const p of shown) assert.ok(!("gender" in p) && !("left_out_reason" in p));
});

test("the curator list has the requested people and organisations, each with a mini profile", () => {
  const ids = program.curators.map((c) => c.id);
  for (const id of ["rok-kranjc", "aksioma", "panke-gallery", "ela-kagel", "ruth-catlow", "max-haiven", "participatory-futures-global-swarm", "keir-milburn", "jayne-engle", "maja-kuzmanovic", "tatiana-bazzichelli", "bani-brusadin", "barbara-cueto", "shu-lea-cheang", "yukiko-shikata", "brandon-rosenbluth", "tjasa-pogacar"]) assert.ok(ids.includes(id), id);
  assert.equal(program.curators.find((c) => c.id === "barbara-cueto").status, "possible");
  for (const c of program.curators) assert.ok(c.bio && ["person", "organisation"].includes(c.kind) && Array.isArray(c.links), c.id);
});

test("the opening session is curated by Aksioma, Shu Lea Cheang and Yukiko Shikata alongside Rok Kranjc, and has no date yet", () => {
  const ed = program.editions.find((e) => e.id === "opening-session");
  assert.ok(!("starts" in program.series));
  assert.equal(ed.session_date, null);
  assert.deepEqual(ed.curators, ["aksioma", "shu-lea-cheang", "yukiko-shikata", "rok-kranjc"]);
  assert.ok(ed.funding);
  assert.equal(ed.players.total, 6);
  assert.equal(ed.players.from_curator + ed.players.from_community, ed.players.total);
  assert.equal(ed.players.from_curator, 4);
  assert.equal(ed.players.from_community, 2);
  const seats = ed.players.seats;
  assert.equal(seats.length, ed.players.from_curator);
  assert.deepEqual(seats.map((s) => s.by), [["aksioma"], ["shu-lea-cheang"], ["yukiko-shikata"], ["rok-kranjc"]]);
  assert.match(ed.place, /^Online\./);
});

test("the series is a remote monthly series: nothing in it carries a date, a venue, a hybrid production or the former partners", () => {
  const files = ["program/series.json", "program/maintenance.json"].map((f) => fs.readFileSync(path.join(dataDir, f), "utf8"));
  const docs = ["01-pitch.md", "02-platform-manual.md", "04-layers.md", "05-funding-and-licence.md", "06-vision.md"].map((f) => fs.readFileSync(path.join(dataDir, "knowledge", f), "utf8"));
  const stale = /March 2027|2027-0\d|\b(January|February) 2027|hybrid session|Hybrid\.|low carbon|pop-up|Network Cultures|THE VOID|The Void|\bINC\b/;
  for (const text of [...files, ...docs]) assert.doesNotMatch(text, stale);
  const ed = program.editions.find((e) => e.id === "opening-session");
  assert.ok(!("phases" in ed) && !("month" in ed));
  for (const e of program.editions) assert.ok(e.title && !/\d{4}/.test(e.title), e.id);
});

test("every layer setting an edition uses is a defined option, and every curator exists", () => {
  const ids = new Set(program.curators.map((c) => c.id));
  assert.ok(ids.has("barbara-cueto"));
  for (const e of program.editions) {
    for (const id of e.curators ?? []) assert.ok(ids.has(id), `${e.id}: ${id}`);
    for (const [dial, value] of Object.entries(e.layers ?? {})) assert.ok(program.layer_options[dial]?.[value], `${e.id}: ${dial}=${value}`);
  }
});

test("the opening session comes together in steps, without dates, from curation to documentation", () => {
  const ed = program.editions[0];
  assert.deepEqual(ed.steps.map((s) => s.id), ["curation", "invitations", "contributions", "commissions", "play", "documentation"]);
  for (const s of ed.steps) {
    assert.ok(s.label && s.text, s.id);
    assert.ok(!("from" in s) && !("to" in s), s.id);
  }
  assert.match(ed.steps.find((s) => s.id === "play").text, /online/i);
});

test("theme options are themes that exist and the deck takes a number of community cards", () => {
  const ed = program.editions[0];
  const themes = new Set(gov.themes.map((t) => t.id));
  for (const id of ed.theme_ids) assert.ok(themes.has(id), id);
  assert.ok(ed.deck.community_cards_in_deck > 0);
});

test("the knowledge commons has the eight documents, each with a title, tab, headings and no stray front matter", () => {
  const docs = readKnowledge();
  assert.deepEqual(docs.map((d) => d.slug), ["pitch", "platform", "game", "layers", "funding", "vision", "license", "prompts"]);
  for (const d of docs) {
    assert.ok(d.title && d.tab && d.summary, d.slug);
    assert.ok(d.toc.length >= 3, d.slug);
    assert.ok(!d.html.includes("slug:"), d.slug);
    assert.ok(d.html.includes('<h2 id="'), d.slug);
  }
});

test("internal links in the knowledge documents point at pages that exist", () => {
  const routes = new Set(["/program", "/play", "/dao", "/me", "/patronage", "/patronage/offer", "/print", "/make", "/make/card", "/make/edition", "/learn/pitch", "/learn/platform", "/learn/game", "/learn/layers", "/learn/funding", "/learn/vision", "/learn/license", "/learn/prompts", "/cards", "/sessions", "/shop", "/shop/mix", "/wildcards", "/branches", "/sessions/regen-alliances-edition?move=regen-alliances-edition-m08"]);
  for (const d of readKnowledge()) {
    for (const m of d.html.matchAll(/href="(\/[^"#]*)"/g)) assert.ok(routes.has(m[1]), `${d.slug}: ${m[1]}`);
  }
});

test("the license settles commercial use and AI, and names the paths not taken", () => {
  const lic = readKnowledge().find((d) => d.slug === "license").html;
  for (const s of ["Commercial use</h3>", "Artificial intelligence</h3>", "Other paths were possible", "opt-in", "machine-made, not yet reviewed"]) assert.ok(lic.includes(s), s);
  assert.ok(!lic.includes("to decide"));
});

test("maintenance data keeps the six areas and the 20,000 BREAD line, with no roadmap lists, and the funding page is their single home", () => {
  const m = JSON.parse(fs.readFileSync(path.join(dataDir, "program", "maintenance.json"), "utf8"));
  assert.ok(!("priorities" in m), "the roadmap lists are only in the funding page");
  assert.ok(m.covers.length >= 6 && m.covers.every((c) => c.title && c.text && c.text.length <= 120));
  assert.equal(m.creator.amount, 20000);
  assert.ok(!("paid" in m.creator), "the creator's share is a line, not a progress bar");
  assert.ok(m.pool_access.text);
  const funding = readKnowledge().find((d) => d.slug === "funding").html;
  for (const c of m.covers) assert.ok(funding.includes(c.title.split(" and ")[0]), c.title);
  assert.ok(funding.includes("20,000 BREAD"));
  assert.ok(funding.includes("small portion of the Game Commons fund"));
  assert.ok(funding.includes("Other sessions can use the pool too"));
  for (const h of ["First steps, next, and stretch goals", "A hosted and backed-up shared server", "Self-hosted copies that can sync"]) assert.ok(funding.includes(h), h);
});

test("the funding page states the rules the data defines: one platform rate, three doors, a fixed third beyond the goal, the voice budget", () => {
  const funding = readKnowledge().find((d) => d.slug === "funding").html;
  const { economy, budgets } = gov;
  assert.equal(economy.platform_rate, 0.1);
  assert.equal(economy.commission.artist_share, 0.8);
  assert.equal(economy.beyond.max_over_goal, 0.2);
  assert.equal(economy.branch.default_share, 0.45);
  for (const s of ["Commission.", "Adopt a card.", "Fund a branch.", "one third goes to the artist", "20% of the rate", "45% goes to the branch fund", "from 1% to 80%", `${budgets.voice} credits`, "the experimental Game Commons Peer Production License"]) assert.ok(funding.includes(s), s);
  assert.ok(!/1% and 50%/.test(funding), "no per-card share beyond the goal");
  assert.ok(!fs.readFileSync(path.join(dataDir, "knowledge", "05-funding-and-licence.md"), "utf8").includes(";"), "no semicolons in the funding page");
});




