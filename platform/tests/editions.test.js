import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { getEdition, editionIds, editionOfSession, readPlayableSets } from "../src/lib/server/editions.js";
import { getCard, listCards, tagsOfCards } from "../src/lib/server/queries.js";

test("every documented session and every branch on the tree has an edition page", () => {
  const ids = editionIds();
  for (const id of ["radical-abundance", "commons-to-nfts-2022", "panke-gallery-2023", "regen-alliances-2024", "matadero-medialab-2025"]) assert.ok(ids.includes(id), id);
  assert.equal(editionOfSession("matadero-medialab-2025"), "matadero-medialab-2025");
  assert.equal(getEdition("nothing-here", "en"), null);
  for (const id of ids) assert.ok(getEdition(id, "en").title, id);
});

test("Radical vs. Liberal Abundance: 48 cards, 24 new and 24 borrowed, with new playing fields told apart from the archive's", () => {
  const e = getEdition("radical-abundance", "en");
  assert.equal(e.kind, "branch");
  assert.deepEqual(e.counts, { total: 48, fresh: 24, borrowed: 24 });
  assert.equal(new Set(e.cards.map((c) => c.id)).size, 48, "each card once");
  assert.equal(e.cards.filter((c) => c.type === "challenge").length, 24);
  assert.equal(e.cards.filter((c) => c.type === "intervention").length, 24);

  const fresh = e.cards.filter((c) => c.category === "new");
  assert.ok(fresh.every((c) => c.kind === "archive" && c.href === `/cards/${c.id}` && c.credit.creator && c.credit.licence && c.credit.source_url && c.where && c.why), "each new card is in the archive, says where it comes from and credits its picture");
  assert.ok(fresh.every((c) => fs.existsSync(path.join(config.assetsDir, c.cardImage))), "each new card is drawn as a card");
  assert.ok(getCard("ra-c04", "en").origin_edition === "Radical vs. Liberal Abundance Edition", "the cards played at Games Transformed are in the archive");
  assert.equal(e.links.session, "/sessions/radical-vs-liberal-abundance-2026");

  const borrowed = e.cards.filter((c) => c.category === "borrowed");
  assert.ok(borrowed.every((c) => c.kind === "archive" && c.from && c.href.startsWith("/cards/")));
  assert.ok(borrowed.some((c) => c.id === "intervention-19" && /Commons to NFTs/.test(c.from)), "a card borrowed from another edition says which");
  assert.ok(borrowed.some((c) => c.from === "original"), "and one from the original deck says so");

  assert.deepEqual(e.buzzwords.fresh.map((b) => b.id).sort(), ["abundance", "development", "wealth"]);
  assert.deepEqual(e.buzzwords.old.map((b) => b.id), ["participatory"]);
  assert.deepEqual(e.fields.fresh.map((f) => f.id).sort(), ["co-design", "de-risking", "decision-making-power", "growth", "housing-and-land", "social-values", "transition"]);
  assert.deepEqual(e.fields.old.map((f) => f.id), ["cwb"]);

  const lockout = e.cards.find((c) => c.id === "challenge-06");
  assert.match(lockout.text, /legal space, public support and access to assets/);
  assert.match(lockout.archive_text, /deregulated spaces/, "the archive wording is kept beside the edition's");
  assert.deepEqual(lockout.fields.map((f) => f.label), ["Housing and Land"]);
});

test("Accelerating Just Climate Transitions: 42 distinct cards, 38 archived for the branch and 4 borrowed, with multiple field connections", () => {
  const e = getEdition("accelerating-just-climate-transitions", "en");
  assert.equal(e.kind, "branch");
  assert.deepEqual(e.counts, { total: 42, fresh: 38, borrowed: 4 });
  assert.equal(new Set(e.cards.map((c) => c.id)).size, 42, "each card appears once despite its additional field connections");
  assert.equal(e.cards.filter((c) => c.type === "challenge").length, 21);
  assert.equal(e.cards.filter((c) => c.type === "intervention").length, 21);
  const fresh = e.cards.filter((c) => c.category === "new");
  assert.ok(fresh.every((c) => c.kind === "archive" && c.credit.creator && c.credit.licence && /^https:/.test(c.credit.source_url) && c.where && c.href === `/cards/${c.id}`), "each new card has an archive page, source and credited picture");
  assert.ok(e.cards.every((c) => fs.existsSync(path.join(config.assetsDir, c.cardImage))), "every card has its own picture drawn as a card");
  assert.ok(fresh.every((c) => c.fields.length >= 2 && c.fields.every((f) => f.id && f.label)), "each new card connects to multiple fields");
  const freeWork = fresh.find((c) => c.id === "act-n19");
  assert.equal(freeWork.text, "Your project asks people to join in and learn. They expect you to do the work for them.");
  assert.ok(freeWork.fields.some((f) => f.id === "initiative-funding"));
  const archive = listCards({});
  assert.ok(archive.some((c) => c.id === "act-n19"));
  for (const card of fresh) {
    const tile = archive.find((c) => c.id === card.id);
    assert.equal(tile.image, `assets/${card.cardImage}`, `${card.id}: gallery shows the rendered card, not the raw photo`);
    assert.equal(tile.artworks[0].image, tile.image, `${card.id}: default artwork uses the same rendered card`);
  }
  assert.ok(tagsOfCards().get("act-n19").includes("labour"));
  const cardPage = getCard("act-n19", "en");
  assert.equal(cardPage.text, freeWork.text);
  assert.equal(cardPage.origin_edition, "Accelerating Just Climate Transitions Edition");
  assert.ok(cardPage.artworks.some((a) => a.creator === "Karen Blakeman" && a.status === "open"));
  const solutionism = e.cards.find((c) => c.id === "challenge-08");
  assert.match(solutionism.text, /technology can fix on its own/);
  assert.match(solutionism.archive_text, /very resilient/);
  assert.equal(solutionism.credit.licence, "CC BY-SA 4.0");
  assert.equal(e.readings.length, 16);
  assert.equal(e.readings.filter((r) => r.onBoard).length, 8);
  assert.deepEqual(e.wedges.map((w) => w.buzzword), ["Sharing", "Circular", "Cooperative", "Resilient"]);
  assert.equal(e.hero.image, "cards/Accelerating Just Climate Transitions/hero.jpg");
  assert.equal(e.when, "March 2026");
  assert.deepEqual(e.teams, ["Market", "Commons"]);
  assert.deepEqual(e.variants[0].teams, ["Top-down climate strategy", "Bottom-up climate justice"]);
  assert.equal(e.hero.credit, "Photograph by Ying-Tzu Lin, used with her permission.");
  assert.equal(e.readings.find((r) => r.id === "car-sharing").distinct_from.id, "ride-sharing");
  assert.ok(!e.links.patronage && !e.links.program && e.links.play);
  const play = readPlayableSets().find((p) => p.id === "accelerating-just-climate-transitions");
  assert.equal(play.challenge.length, 21);
  assert.equal(play.cards.length, 38);
});

test("Stuck on the Platform: 32 cards, 24 new and 8 borrowed, with a new buzzword and four new fields, and pictures that can be switched", () => {
  const e = getEdition("stuck-on-the-platform", "en");
  assert.equal(e.kind, "branch");
  assert.deepEqual(e.counts, { total: 32, fresh: 24, borrowed: 8 });
  assert.equal(e.cards.filter((c) => c.type === "challenge").length, 16);
  assert.equal(e.cards.filter((c) => c.type === "intervention").length, 16);
  assert.deepEqual(e.wedges.map((w) => w.buzzword), ["Sharing", "Collaborative", "Wellbeing", "Platform"]);
  assert.deepEqual(e.buzzwords.fresh.map((b) => b.id), ["platform"]);
  assert.deepEqual(e.fields.fresh.map((f) => f.id).sort(), ["alternative-social-media", "bike-sharing", "data-sharing", "digital-wellbeing"]);
  assert.deepEqual(e.fields.old.map((f) => f.id).sort(), ["house-sharing", "participatory-budgeting", "something-dao", "ubs"]);
  assert.equal(e.readings.length, 8);
  assert.ok(e.readings.every((r) => r.onBoard));
  assert.deepEqual(e.teams, ["Platform Capitalism", "Commonism"]);
  assert.equal(e.when, "January 2026");
  assert.equal(e.place, "University Cafe, Taipei");
  assert.equal(e.hero.image, "cards/Stuck on the Platform/hero.jpg");
  assert.equal(e.hero.credit, "Photograph by Rok Kranjc.");
  assert.ok(!e.fund && !e.links.patronage && !e.links.program && e.links.play);

  const fresh = e.cards.filter((c) => c.category === "new");
  assert.ok(fresh.every((c) => c.kind === "archive" && c.credit.creator && c.credit.licence && /^https:/.test(c.credit.source_url) && c.where && c.href === `/cards/${c.id}` && c.fields.length === 3), "each new card is in the archive, credits its picture and links to two more fields");
  const borrowed = e.cards.filter((c) => c.category === "borrowed");
  assert.ok(borrowed.every((c) => c.from && c.why));
  assert.deepEqual(borrowed.filter((c) => /table in Taipei/.test(c.why)).map((c) => c.id).sort(), ["challenge-12", "challenge-21"], "the two cards that are in the photograph of the table");

  const archive = listCards({});
  for (const card of fresh) {
    const tile = archive.find((c) => c.id === card.id);
    assert.equal(tile.image, `assets/${card.cardImage}`, `${card.id}: the gallery shows the rendered card`);
    assert.equal(tile.artworks[0].image, tile.image);
  }
  const page = getCard("sotp-c09", "en");
  assert.equal(page.origin_edition, "Stuck on the Platform Edition");
  assert.deepEqual(page.artworks.map((a) => a.creator), ["A.D.Balasubramaniyan", "Harshanh"], "two pictures to switch between, the first the default");
  assert.equal(getCard("sotp-i08", "en").artworks.length, 1);

  const play = readPlayableSets().find((p) => p.id === "stuck-on-the-platform");
  assert.equal(play.wedges.length, 4);
  assert.equal(play.challenge.length, 16);
  assert.equal(play.intervention.length, 16);
  assert.equal(play.cards.length, 24);
  assert.deepEqual([play.team_a, play.team_b], ["Platform Capitalism", "Commonism"]);
});

test("Peerticipatory Worldplay: 18 cards, 10 interventions of its own and 8 challenges borrowed, on a board made of fields already in the archive", () => {
  const e = getEdition("peerticipatory-worldplay", "en");
  assert.equal(e.kind, "branch");
  assert.deepEqual(e.counts, { total: 18, fresh: 10, borrowed: 8 });
  assert.equal(e.cards.filter((c) => c.type === "challenge").length, 8);
  assert.equal(e.cards.filter((c) => c.type === "intervention").length, 10);
  assert.deepEqual(e.wedges.map((w) => w.buzzword), ["Imagination Infrastructure", "Cooperative"]);
  assert.deepEqual(e.buzzwords.fresh, []);
  assert.deepEqual(e.fields.fresh, []);
  assert.equal(e.readings.length, 4);
  assert.deepEqual(e.teams, ["Capitalism", "Commonism"]);
  const fresh = e.cards.filter((c) => c.category === "new");
  assert.ok(fresh.every((c) => c.kind === "archive" && c.credit.creator && c.credit.licence && /^https:/.test(c.credit.source_url) && c.where && c.fields.length >= 2));
  assert.ok(e.cards.filter((c) => c.category === "borrowed").every((c) => c.from && c.why));
  const archive = listCards({});
  for (const card of fresh) assert.equal(archive.find((c) => c.id === card.id).image, `assets/${card.cardImage}`);
  assert.deepEqual(getCard("pw-i08", "en").artworks.map((a) => a.creator), ["Kmtextor", "Reise Reise"]);
  assert.equal(getCard("pw-i05", "en").title, "Mutualist Economy Simulator");
  const play = readPlayableSets().find((p) => p.id === "peerticipatory-worldplay");
  assert.equal(play.wedges.length, 2);
  assert.equal(play.challenge.length, 8);
  assert.equal(play.intervention.length, 10);
});

test("the edition of a documented session sorts its cards into new and borrowed, and its fields into new and old", () => {
  const e = getEdition("commons-to-nfts-2022", "en");
  assert.equal(e.kind, "session");
  assert.ok(e.counts.fresh > 0 && e.counts.borrowed > 0);
  assert.equal(e.counts.fresh + e.counts.borrowed, e.counts.total);
  assert.ok(e.cards.every((c) => c.category === "new" ? c.from === null : Boolean(c.from)));
  assert.ok(e.fields.fresh.some((f) => f.id === "nft-collection"), "a field proposed for this board");
  assert.ok(e.fields.old.length > 0, "and fields that were already in the archive");
  assert.ok(e.cards.some((c) => c.fields.length), "a card played on a field says which");
  const matadero = getEdition("matadero-medialab-2025", "en");
  assert.ok(matadero.cards.some((c) => c.id === "wildcard-10" && c.category === "new"), "cards written for the edition are in the gallery even when not played on a field");
});

test("the proposed set is ready to play: four wedges, 24 and 24 cards that exist, and its new cards in catalogue shape", () => {
  const [p] = readPlayableSets();
  assert.equal(p.id, "radical-abundance");
  assert.equal(p.wedges.length, 4);
  assert.ok(p.wedges.every((w) => w.arenas.length === 2));
  assert.equal(p.challenge.length, 24);
  assert.equal(p.intervention.length, 24);
  assert.deepEqual([p.team_a, p.team_b], ["Liberal Abundance", "Radical Abundance"]);
  assert.equal(p.cards.length, 24);
  const known = new Set([...p.cards.map((c) => c.id), ...getEdition("radical-abundance", "en").cards.filter((c) => c.kind === "archive").map((c) => c.id)]);
  for (const id of [...p.challenge, ...p.intervention]) assert.ok(known.has(id), id);
  for (const c of p.cards) {
    assert.ok(c.proposed && c.image.startsWith("assets/cards/Radical Abundance/") && c.text && c.title, c.id);
    assert.ok(fs.existsSync(path.join(config.dataDir, "..", c.image)), c.image);
  }
});
