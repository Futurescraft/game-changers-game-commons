import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";
import { pictureAvailable } from "./withheld.js";

const read = (rel) => JSON.parse(fs.readFileSync(path.join(config.dataDir, rel), "utf8").replace(/^\uFEFF/, ""));
const cards = new Map(read("cards/cards.json").map((c) => [c.id, c]));
const patronage = new Map(read("mock/governance.json").patronage.map((p) => [p.id, p]));
const doc = read("program/branches.json");
const past = read("program/past-events.json").events;

test("every branch keeps to the half-and-half rule, and its set names cards, fields and pictures that exist", () => {
  assert.equal(doc.rule.archive_share, 0.5);
  const ids = new Set(doc.branches.map((b) => b.id));
  const arenas = new Set(read("vocabulary/arenas.json").map((a) => a.id));
  const buzzwords = new Set(read("vocabulary/buzzwords.json").map((b) => b.id));
  for (const b of doc.branches) {
    assert.ok(b.id === b.id.toLowerCase() && b.title && b.source && b.why, b.id);
    assert.ok(b.forked_from === doc.root.id || ids.has(b.forked_from), `${b.id} forks something that exists`);
    const set = read(`program/sets/${b.set}.json`);
    const proposed = new Map(set.cards.map((c) => [c.id, c]));
    assert.equal(set.fields.length, b.board_fields, `${b.id}: one field of the set for each field of the board`);
    const used = new Set();
    for (const f of set.fields) {
      assert.ok(arenas.has(f.id) && buzzwords.has(f.buzzword), `${b.id}: ${f.id} is in the vocabulary under a buzzword that is`);
      assert.ok((f.contest && f.liberal && f.radical && f.test) || (f.reading?.name && f.reading.text && f.reading.source), `${f.id} carries its question and its two readings, or its own reading`);
      for (const type of ["challenge", "intervention"]) {
        assert.ok(f.cards[type].length >= doc.rule.cards_per_field, `${f.id}: at least the minimum of ${type} cards`);
        for (const ref of f.cards[type]) {
          assert.ok(!used.has(ref.id), `${ref.id} is on one field only`);
          used.add(ref.id);
          if (proposed.has(ref.id)) assert.equal(proposed.get(ref.id).type, type, `${ref.id} is a ${type}`);
          else assert.equal(cards.get(ref.id)?.type, type, `${b.id}: ${ref.id} is a ${type} in the archive`);
        }
      }
    }
    const min = b.board_fields * doc.rule.cards_per_field * 2;
    assert.ok(set.cards.length >= min * (1 - doc.rule.archive_share), `${b.id}: at least half of the minimum set is its own`);
    assert.equal(set.cards.length + [...used].filter((id) => !proposed.has(id)).length, used.size, "every proposed card sits on a field");
    for (const c of set.cards) {
      assert.ok(c.title && c.text && (c.why || !b.book) && c.where && c.photo.title && c.photo.creator && c.photo.licence && /^https:\/\//.test(c.photo.source_url), `${c.id} is complete and credits its picture`);
      assert.ok(fs.existsSync(path.join(config.assetsDir, c.image)), `${c.id} has its picture`);
      assert.ok(fs.existsSync(path.join(config.assetsDir, c.card_image)) && (c.page || !b.book), `${c.id} is drawn as a card${b.book ? ", with its page in the book" : ""}`);
      if (c.patronage) {
        const p = patronage.get(c.patronage);
        assert.equal(p?.type, c.type, `${c.id} is the ${c.type} that is in open patronage`);
        assert.ok(p.prompt?.quote && p.prompt?.location, `${p.id} carries its quotation and page`);
        assert.equal(p.image, c.image, `${p.id} shows the picture of the set`);
        assert.equal(p.showcase.source_url, c.photo.source_url);
      }
    }
    for (const f of set.fields) for (const ref of [...f.cards.challenge, ...f.cards.intervention]) if (ref.wording) assert.ok(cards.has(ref.id), `${ref.id} has edition wording and is in the archive`);
    for (const f of set.fields) for (const ref of [...f.cards.challenge, ...f.cards.intervention]) if (ref.card_image) {
      assert.ok(ref.wording && ref.photo?.creator && ref.photo.licence && /^https:\/\//.test(ref.photo.source_url), `${ref.id} has its own picture credited`);
      assert.ok(fs.existsSync(path.join(config.assetsDir, ref.card_image)) && fs.existsSync(path.join(config.assetsDir, ref.image)), `${ref.id} has its card and picture`);
    }
  }
});

test("the Accelerating Just Climate Transitions set: 42 distinct cards on 8 board fields, with extra field connections and cited sources", () => {
  const set = read("program/sets/accelerating-just-climate-transitions.json");
  const arenas = new Set(read("vocabulary/arenas.json").map((a) => a.id));
  assert.deepEqual(set.fields.map((f) => f.buzzword), ["sharing", "sharing", "circular", "circular", "cooperative", "cooperative", "resilient", "resilient"]);
  assert.ok(set.fields.every((f) => arenas.has(f.id)) && set.more_fields.every((f) => arenas.has(f.id)), "every field is in the vocabulary");
  const selection = [...set.fields, ...set.more_fields];
  assert.equal(new Set(selection.map((f) => f.id)).size, 16, "sixteen different fields");
  const bg = read("vocabulary/battlegrounds.json");
  for (const f of set.fields) assert.ok(bg[f.buzzword].includes(f.id), `${f.id} is paired with ${f.buzzword}`);
  for (const f of selection) assert.ok(f.reading.market && f.reading.commons && f.reading.source, `${f.id} has a market and a commons reading`);
  const refs = set.fields.flatMap((f) => [...f.cards.challenge, ...f.cards.intervention]);
  assert.equal(refs.length, 42);
  assert.equal(new Set(refs.map((r) => r.id)).size, 42, "each card appears once in the board's reading route");
  assert.equal(set.cards.length, 38);
  const fieldIds = new Set(selection.map((f) => f.id));
  assert.equal(Object.keys(set.related_fields).length, 42, "all cards have additional field connections");
  for (const ref of refs) {
    const related = set.related_fields[ref.id];
    assert.ok(Array.isArray(related) && related.length, `${ref.id} has related fields`);
    assert.ok(related.every((id) => fieldIds.has(id)), `${ref.id} only connects to fields in this edition`);
  }
  assert.equal(refs.filter((r) => r.wording).length, 4, "four archive cards with the edition's wording");
  assert.equal(set.cards.filter((c) => c.type === "challenge").length + refs.filter((r) => r.wording && cards.get(r.id).type === "challenge").length, 21);
  const pictures = [...set.cards.map((c) => c.image), ...refs.filter((r) => r.image).map((r) => r.image)];
  assert.equal(new Set(pictures).size, pictures.length, "one picture for each card");
  const text = JSON.stringify(set);
  for (const name of ["Henk", "Elektrick", "Huygen", "Huijgen", "Naoual", "Pronk", "Blijstroom", "Florian", "Kate", "Middelland"]) assert.ok(!text.includes(name), `${name} is not in the open set`);
  assert.ok(!text.includes("\"quote\""), "no interview quotations are kept");
  assert.ok(set.cards.every((c) => !patronage.has(c.id)), "none of its cards is in open patronage");
  const branch = doc.branches.find((b) => b.id === "accelerating-just-climate-transitions");
  for (const c of set.cards) {
    const archived = cards.get(c.id);
    assert.ok(archived, `${c.id} is in the card archive`);
    assert.equal(archived.origin_edition, "Accelerating Just Climate Transitions Edition");
    assert.equal(archived.author, branch.source, `${c.id} uses the branch's credited source`);
    assert.equal(archived.text, c.text, `${c.id} uses the edition's card wording in the archive`);
    assert.ok(archived.tags.length >= 3, `${c.id} has tags for the wider gallery`);
  }
  assert.ok(branch.hero && fs.existsSync(path.join(config.assetsDir, branch.hero.image)), "the hero photo exists");
  assert.ok(!branch.fund && !branch.book);
  const vocab = read("vocabulary/arenas.json");
  assert.ok(vocab.find((a) => a.id === "car-sharing").description && vocab.find((a) => a.id === "ride-sharing").description, "both Car Sharing and Ride Sharing are described");
});

test("the Stuck on the Platform set: the board as it was played, 24 cards of its own and 8 borrowed, with pictures to switch between", () => {
  const set = read("program/sets/stuck-on-the-platform.json");
  const branch = doc.branches.find((b) => b.id === "stuck-on-the-platform");
  const arenas = new Map(read("vocabulary/arenas.json").map((a) => [a.id, a]));
  const bg = read("vocabulary/battlegrounds.json");
  assert.deepEqual(set.fields.map((f) => f.buzzword), ["sharing", "sharing", "collaborative", "collaborative", "wellbeing", "wellbeing", "platform", "platform"]);
  assert.deepEqual(set.fields.map((f) => f.id), ["data-sharing", "bike-sharing", "something-dao", "participatory-budgeting", "ubs", "digital-wellbeing", "alternative-social-media", "house-sharing"]);
  for (const f of set.fields) assert.ok(bg[f.buzzword].includes(f.id), `${f.id} is paired with ${f.buzzword}`);
  assert.equal(read("vocabulary/buzzwords.json").find((b) => b.id === "platform").status, "proposed", "Platform is a new buzzword");
  for (const id of ["alternative-social-media", "bike-sharing", "data-sharing", "digital-wellbeing"]) assert.equal(arenas.get(id).status, "proposed", `${id} is a new field`);
  assert.match(arenas.get("bike-sharing").description, /U-Bike/, "the U-Bike is an example of bike sharing");
  assert.deepEqual(set.teams, ["Platform Capitalism", "Commonism"]);
  for (const f of set.fields) assert.ok(f.reading.market && f.reading.commons, `${f.id} has a market and a commons reading`);

  const refs = set.fields.flatMap((f) => [...f.cards.challenge, ...f.cards.intervention]);
  assert.equal(refs.length, 32);
  assert.equal(new Set(refs.map((r) => r.id)).size, 32, "each card is on one field");
  assert.equal(set.cards.length, 24);
  assert.equal(set.cards.filter((c) => c.type === "challenge").length, 12);
  assert.deepEqual(refs.filter((r) => !set.cards.some((c) => c.id === r.id)).map((r) => r.id).sort(), ["challenge-12", "challenge-15", "challenge-20", "challenge-21", "intervention-04", "intervention-08", "intervention-19", "intervention-25"]);
  const fieldIds = new Set(set.fields.map((f) => f.id));
  assert.equal(Object.keys(set.related_fields).length, 24);
  for (const [id, related] of Object.entries(set.related_fields)) assert.ok(related.length && related.every((f) => fieldIds.has(f)), `${id} links to fields of this board`);

  const alternatives = read("cards/artworks.json");
  let pictures = 0;
  for (const c of set.cards) {
    const archived = cards.get(c.id);
    assert.equal(archived.origin_edition, "Stuck on the Platform Edition");
    assert.equal(archived.text, c.text);
    assert.ok(archived.tags.length >= 3, `${c.id} has tags`);
    const list = alternatives[c.id];
    assert.ok(list.length >= 1 && list.length <= 2, `${c.id} has one or two pictures`);
    assert.ok(list[0].default && list[0].status === "open" && !list.slice(1).some((a) => a.default), `${c.id} has one cleared default`);
    assert.equal(list[0].image, `assets/${c.card_image}`, `${c.id}: the default picture is the card of the set`);
    assert.equal(list[0].source_url, c.photo.source_url);
    for (const a of list) {
      pictures += 1;
      assert.ok(a.creator && a.rights && /^https:\/\//.test(a.rights_url) && /^https:\/\//.test(a.source_url) && a.fit && a.rights_note, `${a.id} is credited`);
      assert.ok(pictureAvailable(config.assetsDir, a.image), `${a.id} is drawn as a card`);
    }
  }
  assert.equal(pictures, 32, "the 32 pictures of the atlas");
  assert.equal(alternatives["sotp-i09"][1].status, "pending", "the Bandung photograph is public domain in Indonesia only, so it is never printed");

  assert.ok(!branch.fund && !branch.book && branch.ongoing === false, "made for one event, not an ongoing collaboration");
  assert.ok(fs.existsSync(path.join(config.assetsDir, branch.hero.image)));
  assert.equal(branch.hero.credit, "Photograph by Rok Kranjc.");
  const event = past.find((e) => e.id === branch.past_event);
  assert.equal(event.edition, branch.id);
  assert.equal(event.status, "undocumented", "there is no recording");
});

test("the Peerticipatory Worldplay set: ten interventions of its own on a board of four fields, with eight challenges borrowed", () => {
  const set = read("program/sets/peerticipatory-worldplay.json");
  const alternatives = read("cards/artworks.json");
  const bg = read("vocabulary/battlegrounds.json");
  assert.deepEqual(set.fields.map((f) => f.id), ["world-futures-simulations-games", "institutional-fiction", "balanced-job-complex", "platform-coop"]);
  assert.deepEqual(set.fields.map((f) => f.buzzword), ["imagination-infrastructure", "imagination-infrastructure", "cooperative", "cooperative"]);
  for (const f of set.fields) {
    assert.ok(bg[f.buzzword].includes(f.id), `${f.id} is paired with ${f.buzzword}`);
    assert.ok(f.reading.market && f.reading.commons, `${f.id} has a market and a commons reading`);
  }
  assert.equal(set.cards.length, 10);
  assert.ok(set.cards.every((c) => c.type === "intervention"));
  const borrowed = set.fields.flatMap((f) => f.cards.challenge.map((r) => r.id));
  assert.equal(new Set(borrowed).size, 8);
  assert.ok(borrowed.every((id) => cards.get(id)?.type === "challenge"), "the eight challenges are in the archive");
  const fieldIds = new Set(set.fields.map((f) => f.id));
  assert.ok(Object.values(set.related_fields).every((list) => list.length && list.every((f) => fieldIds.has(f))));
  let pictures = 0;
  for (const c of set.cards) {
    const archived = cards.get(c.id);
    assert.equal(archived.origin_edition, "Peerticipatory Worldplay Edition");
    assert.equal(archived.author, "Rok Kranjc");
    assert.equal(archived.text, c.text);
    assert.ok(archived.tags.length >= 3 && archived.sources.length && /ISSUES/.test(archived.source_note), `${c.id} says where it comes from`);
    const list = alternatives[c.id];
    assert.ok(list[0].default && list[0].status === "open" && list[0].image === `assets/${c.card_image}`, `${c.id} has a cleared default`);
    for (const a of list) {
      pictures += 1;
      assert.ok(a.creator && a.rights && /^https:\/\//.test(a.source_url) && a.fit && a.rights_note, `${a.id} is credited`);
      assert.ok(fs.existsSync(path.join(config.assetsDir, a.image.replace(/^assets\//, ""))), `${a.id} is drawn as a card`);
    }
  }
  assert.equal(pictures, 11);
  assert.equal(alternatives["pw-i08"].length, 2, "the knitting dare has a second picture to switch to");
  const branch = doc.branches.find((b) => b.id === "peerticipatory-worldplay");
  assert.ok(!branch.fund && !branch.book && branch.ongoing !== false);
  assert.equal(branch.hero.credit, "Photograph: School of Commons.");
  assert.ok(fs.existsSync(path.join(config.assetsDir, branch.hero.image)));
});

test("the set of Radical Abundance has the shape the shortlist gave it", () => {
  const set = read("program/sets/radical-abundance.json");
  assert.deepEqual(set.fields.map((f) => f.buzzword), ["development", "development", "participatory", "participatory", "abundance", "abundance", "wealth", "wealth"]);
  assert.deepEqual(set.fields.map((f) => f.cards.challenge.length + f.cards.intervention.length), [6, 6, 6, 6, 6, 6, 6, 6]);
  assert.equal(set.cards.filter((c) => c.type === "challenge").length, 12);
  assert.equal(set.cards.filter((c) => c.type === "intervention").length, 12);
  assert.equal(set.cards.filter((c) => c.patronage).length, 4, "the four cards already in open patronage");
  const pictures = set.cards.map((c) => c.image);
  assert.equal(new Set(pictures).size, pictures.length, "one picture for each card");
});

test("past events come from the wiki list, and only the sessions we have are marked documented", () => {
  const sessions = new Set(fs.readdirSync(path.join(config.dataDir, "sessions"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name));
  const seen = new Set();
  for (const e of past) {
    assert.ok(!seen.has(e.id), `duplicate ${e.id}`);
    seen.add(e.id);
    assert.ok(["documented", "next", "undocumented"].includes(e.status), e.id);
    assert.ok(e.date === null || /^\d{4}(-\d{2})?$/.test(e.date), `${e.id} date`);
    assert.ok(e.name && e.place, e.id);
    if (e.status === "documented") assert.ok(sessions.has(e.session), `${e.id} has a session`);
  }
  for (const slug of sessions) assert.ok(past.some((e) => e.session === slug), `${slug} is in the event list`);
  const next = past.filter((e) => e.status === "next").map((e) => e.id).sort();
  assert.deepEqual(next, []);
  assert.ok(past.length >= 38, "the wiki lists about forty events");
});
