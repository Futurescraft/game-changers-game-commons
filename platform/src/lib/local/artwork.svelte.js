import { workspace } from "./workspace.svelte.js";
import { governance } from "./governance.svelte.js";
import { fileUrl } from "../format.js";

// Cards this visitor submitted to the commons with a rate, shaped like the simulated patronage items.
export function listingOf(card, windowDays = 60) {
  return {
    id: card.id,
    title: card.title,
    image: card.image,
    local: true,
    type: card.type,
    text: card.text,
    prompt: { by: card.author || "You", kind: "community", label: "Your card" },
    for_card: card.variation_of ?? null,
    artist: { handle: card.author || "You", place: "Your listing", bio: "" },
    ask: card.patronage.ask,
    ask_note: card.patronage.note || "",
    raised: 0,
    supporters: 0,
    days_left: windowDays
  };
}

export function localListings(windowDays = 60) {
  return workspace.cards.items.filter((c) => c.visibility === "commons" && c.patronage?.ask && c.image).map((c) => listingOf(c, windowDays));
}

export const itemImage = (item) => (item.local ? item.image : fileUrl(`assets/${item.image}`));

// Where the picture is held inside the card-shaped frame, as x and y in percent (object-position); the middle if none is set.
export const focusOf = (item) => item.focus ?? [50, 50];
export const focusStyle = (item) => `object-position: ${focusOf(item)[0]}% ${focusOf(item)[1]}%`;

// Alternative artworks made in this browser for a published prompt.
export function variantsOf(cardId) {
  return workspace.cards.items.filter((c) => c.variation_of === cardId && c.image);
}

// Every artwork a prompt has: the ones researched for it (default first, the original AI-made picture among them), then renditions released through patronage and variations made here.
// Each upvote counts one; a released rendition starts with its supporters' votes. The most upvoted is the default; ties go to the earlier version, but a placeholder never beats a released rendition.
export function versionsOf(card) {
  const voted = governance.artChoice[card.id] ?? null;
  const base = card.artworks?.length ? card.artworks : [{ id: "legacy", image: card.image, status: "legacy" }];
  const published = base.map((a, i) => {
    const id = i === 0 ? "default" : a.id;
    return { ...a, id, artist: null, kind: a.status === "legacy" ? "placeholder" : i === 0 ? "published" : "candidate", votes: i > 0 && voted === id ? 1 : 0, profile: null };
  });
  const others = variantsOf(card.id).map((v) => ({
    id: v.id,
    image: v.image,
    artist: v.released?.artist ?? v.author ?? "You",
    kind: v.released ? "rendition" : "variation",
    votes: (v.released?.supporters ?? 0) + (voted === v.id ? 1 : 0),
    profile: v.released?.profile ?? null,
    supporters: v.released?.supporters ?? 0
  }));
  return [...published, ...others];
}

export function bestVersion(card) {
  return versionsOf(card).reduce((best, v) => (v.votes > best.votes || (v.votes === best.votes && best.kind === "placeholder" && v.kind === "rendition") ? v : best));
}

// The artwork shown for a prompt in the gallery: the most upvoted version.
export function shownImage(card) {
  return bestVersion(card).image;
}
