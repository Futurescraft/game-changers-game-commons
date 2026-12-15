// The set builder: what a playable set needs, what is missing, what it costs, and how a selection travels in a link.
// Pure functions. The sizes come from data/shop/shop.json and the minimums from data/rules/deck-minimums.json.
import { setPrice, priced } from "./shop.js";

export const EXPANSION = "expansion";
export const TYPES = ["challenge", "intervention", "wildcard"];
export const FIELDS_PER_BUZZWORD = 2;

// The four sizes, with the numbers a board of that size needs. The cards are read from the minimums, never written here.
export function sizesOf(shop, minimums) {
  return shop.mix.sizes.map((s) => {
    const row = minimums.by_wedges[String(s.wedges)];
    return { ...s, fields: row.fields, challenge: row.challenge, intervention: row.intervention, wildcard: row.wildcard, cards: row.challenge + row.intervention + row.wildcard };
  });
}

export const blankSet = (size = "workshop") => ({ size, wedges: [], cards: [], random: true });

const unique = (list) => [...new Set(list)];

// The playing fields of a selection, each once.
export const fieldsOf = (sel) => unique(sel.wedges.flatMap((w) => w.fields));

// How many of each type the selection holds. Ids that are not in the catalogue are ignored. Wildcards left to us do not count.
export function countCards(sel, byId) {
  const n = { challenge: 0, intervention: 0, wildcard: 0 };
  for (const id of unique(sel.cards)) {
    const type = byId.get(id)?.type;
    if (type in n && !(type === "wildcard" && sel.random && sel.size !== EXPANSION)) n[type]++;
  }
  return n;
}

// What a selection has against what its size asks for. `rows` is the live counter, `problems` says in data what is missing.
export function check(sel, { sizes, byId }) {
  const have = countCards(sel, byId);
  const pieces = sel.wedges.length + fieldsOf(sel).length;
  if (sel.size === EXPANSION) {
    const cards = have.challenge + have.intervention + have.wildcard;
    return { expansion: true, size: null, ok: cards + pieces > 0, rows: [], problems: cards + pieces ? [] : [{ code: "empty" }], have, cards, pieces, extra: 0 };
  }
  const size = sizes.find((s) => s.id === sel.size);
  const problems = [];
  const rows = [
    { key: "buzzwords", have: sel.wedges.length, need: size.wedges },
    { key: "fields", have: fieldsOf(sel).length, need: size.fields },
    { key: "challenge", have: have.challenge, need: size.challenge },
    { key: "intervention", have: have.intervention, need: size.intervention },
    { key: "wildcard", have: sel.random ? size.wildcard : have.wildcard, need: size.wildcard, random: sel.random }
  ];
  if (sel.wedges.length !== size.wedges) problems.push({ code: "buzzwords", n: size.wedges - sel.wedges.length });
  for (const w of sel.wedges) if (w.fields.length !== FIELDS_PER_BUZZWORD) problems.push({ code: "fields", buzzword: w.buzzword, n: FIELDS_PER_BUZZWORD - w.fields.length });
  for (const type of TYPES) {
    const need = size[type] - (type === "wildcard" && sel.random ? size.wildcard : have[type]);
    if (need > 0) problems.push({ code: "cards", type, n: need });
  }
  const extra = TYPES.reduce((sum, type) => sum + Math.max(0, (type === "wildcard" && sel.random ? 0 : have[type]) - size[type]), 0);
  return { expansion: false, size, ok: problems.length === 0, rows, problems, have, cards: size.cards + extra, pieces, extra };
}

// The price of a selection, and where it goes. `orderable` is false when the price would not cover what it costs to make, and then the Card edition is the better buy.
export function quote(sel, { shop, sizes, byId }, percent = 0) {
  const c = check(sel, { sizes, byId });
  const price = setPrice(shop, c.expansion
    ? { cards: c.cards, pieces: c.pieces }
    : { size: sel.size, cards: c.cards, pieces: c.size.wedges + c.size.fields, extraCards: c.extra });
  const sold = priced(price.list, price.cost, { percent }, shop);
  return { ...c, ...sold, cap: price.cap, capped: price.capped, orderable: c.ok && !sold.short };
}

// Cards that go with what is chosen: those linked to a chosen field first, then those tagged with a chosen buzzword. Never a card already in the set.
export function suggestedIds(sel, { cards, fieldCards, buzzwords }) {
  const chosen = new Set(sel.cards);
  const out = [];
  const add = (id) => { if (!chosen.has(id) && !out.includes(id)) out.push(id); };
  for (const f of fieldsOf(sel)) (fieldCards[f] ?? []).forEach(add);
  const names = new Set(sel.wedges.flatMap((w) => { const b = buzzwords.find((x) => x.id === w.buzzword); return b ? [b.id, b.name.toLowerCase()] : []; }));
  for (const c of cards) if (c.tags?.some((tag) => names.has(tag))) add(c.id);
  return out;
}

// Adds suggested cards until each type reaches its minimum, as far as the suggestions go.
export function fillFromSuggested(sel, catalogue, sizes) {
  const size = sizes.find((s) => s.id === sel.size);
  if (!size) return sel;
  const byId = new Map(catalogue.cards.map((c) => [c.id, c]));
  const have = countCards(sel, byId);
  const cards = [...sel.cards];
  for (const id of suggestedIds(sel, catalogue)) {
    const type = byId.get(id)?.type;
    if (!type || (type === "wildcard" && sel.random) || have[type] >= size[type]) continue;
    cards.push(id);
    have[type]++;
  }
  return { ...sel, cards };
}

// A selection that starts from a preset. For a sized set it keeps the buzzwords the size asks for and the minimum of each type of card.
export function startFromPreset(preset, sizeId, sizes, byId) {
  const size = sizes.find((s) => s.id === sizeId);
  const wedges = preset.wedges.slice(0, size ? size.wedges : preset.wedges.length).map((w) => ({ buzzword: w.buzzword, fields: [...w.fields] }));
  const sel = { size: sizeId, wedges, cards: [...preset.cards], random: true };
  return size ? trimToSize(sel, sizes, byId) : sel;
}

function trimToSize(sel, sizes, byId) {
  const size = sizes.find((s) => s.id === sel.size);
  const left = { challenge: size.challenge, intervention: size.intervention, wildcard: sel.random ? 0 : size.wildcard };
  const cards = sel.cards.filter((id) => {
    const type = byId.get(id)?.type;
    if (!type || left[type] <= 0) return false;
    left[type]--;
    return true;
  });
  return { ...sel, cards };
}

// Drops what the catalogue does not know: an unknown size, unknown cards, buzzwords that offer no fields, fields that are not published for their buzzword, a field used twice.
export function clean(sel, { cards, buzzwords, sizes }) {
  const known = new Set(cards.map((c) => c.id));
  const used = new Set();
  const wedges = [];
  for (const w of sel.wedges) {
    const b = buzzwords.find((x) => x.id === w.buzzword);
    if (!b || wedges.some((x) => x.buzzword === b.id)) continue;
    const fields = unique(w.fields).filter((f) => b.fields.includes(f) && !used.has(f));
    fields.forEach((f) => used.add(f));
    wedges.push({ buzzword: b.id, fields });
  }
  const size = sel.size === EXPANSION || sizes.some((s) => s.id === sel.size) ? sel.size : "workshop";
  return { size, random: size === EXPANSION ? false : sel.random !== false, wedges, cards: unique(sel.cards).filter((id) => known.has(id)) };
}


// A selection in a link. Compact JSON in base64, so it fits in the part of the address after the #, which a static host never sees.
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));

export function encodeSet(sel) {
  return b64(JSON.stringify({ v: 1, z: sel.size, w: sel.wedges.map((w) => [w.buzzword, ...w.fields]), c: sel.cards, r: sel.random ? 1 : 0 }));
}

export function decodeSet(code) {
  try {
    const o = JSON.parse(unb64(String(code).trim()));
    const strings = (a) => Array.isArray(a) && a.every((x) => typeof x === "string");
    if (o?.v !== 1 || typeof o.z !== "string" || !Array.isArray(o.w) || !o.w.every(strings) || !strings(o.c)) return null;
    return { size: o.z, wedges: o.w.map(([buzzword, ...fields]) => ({ buzzword, fields })), cards: o.c, random: o.r !== 0 };
  } catch {
    return null;
  }
}

export const SET_HASH = "set=";

// The code in an address hash such as "#set=abc", or null.
export function setFromHash(hash) {
  const m = /^#?set=([A-Za-z0-9_-]+)$/.exec(String(hash ?? ""));
  return m ? decodeSet(m[1]) : null;
}

// The plain list of what is in the set, to paste into an email or keep. `labels` are the section headings, `link` is added at the end.
export function plainList(sel, { byId, buzzwordName, fieldName }, labels, link = "") {
  const titles = (type) => unique(sel.cards).map((id) => byId.get(id)).filter((c) => c?.type === type).map((c) => `- ${c.title}`);
  const parts = [
    `${labels.title}: ${labels.size}`,
    "",
    `${labels.buzzwords}`,
    ...sel.wedges.map((w) => `- ${buzzwordName(w.buzzword)}: ${w.fields.map(fieldName).join(", ") || "-"}`),
    ...TYPES.flatMap((type) => (titles(type).length ? ["", labels[type], ...titles(type)] : []))
  ];
  if (sel.random && sel.size !== EXPANSION) parts.push("", labels.randomWildcards);
  if (link) parts.push("", link);
  return parts.join("\n");
}
