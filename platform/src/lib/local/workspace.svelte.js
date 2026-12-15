import { localDriver } from "./driver.js";

export const KINDS = ["card", "deck", "board", "edition", "favourite"];

export function newId(kind) {
  return `${kind}-${crypto.randomUUID().slice(0, 8)}`;
}

// A reactive list of one kind of item (cards, decks, ...). Components read `.items` and call save/remove.
class Collection {
  items = $state([]);
  ready = $state(false);

  constructor(kind, driver) {
    this.kind = kind;
    this.driver = driver;
  }

  async load() {
    this.items = await this.driver.list(this.kind);
    this.ready = true;
  }

  get(id) {
    return this.items.find((x) => x.id === id) ?? null;
  }

  async save(item) {
    const now = new Date().toISOString();
    const saved = { ...$state.snapshot(item), id: item.id || newId(this.kind), created_at: item.created_at || now, updated_at: now };
    await this.driver.save(this.kind, saved);
    await this.load();
    return saved;
  }

  async remove(id) {
    await this.driver.remove(this.kind, id);
    await this.load();
  }
}

export const workspace = {
  cards: new Collection("card", localDriver),
  decks: new Collection("deck", localDriver),
  boards: new Collection("board", localDriver),
  editions: new Collection("edition", localDriver),
  favourites: new Collection("favourite", localDriver),
  games: new Collection("game", localDriver),
  reviews: new Collection("review", localDriver),
  vocab: new Collection("vocab", localDriver),

  async loadAll() {
    await Promise.all([this.cards, this.decks, this.boards, this.editions, this.favourites, this.games, this.reviews, this.vocab].map((c) => c.load()));
  },

  // Everything in one portable object: the file a person keeps as a backup, or uploads to a server later.
  snapshot() {
    return {
      format: "gc-workspace",
      version: 1,
      exported_at: new Date().toISOString(),
      items: {
        cards: $state.snapshot(this.cards.items),
        decks: $state.snapshot(this.decks.items),
        boards: $state.snapshot(this.boards.items),
        editions: $state.snapshot(this.editions.items),
        favourites: $state.snapshot(this.favourites.items),
        games: $state.snapshot(this.games.items),
        reviews: $state.snapshot(this.reviews.items),
        vocab: $state.snapshot(this.vocab.items)
      }
    };
  },

  // Merges by id; the newer updated_at wins. Returns how many items were added or replaced.
  async restore(doc) {
    if (doc?.format !== "gc-workspace" || doc.version !== 1) throw new Error("This file is not a Game Commons workspace export.");
    let changed = 0;
    const plan = [["cards", this.cards], ["decks", this.decks], ["boards", this.boards], ["editions", this.editions], ["favourites", this.favourites], ["games", this.games], ["reviews", this.reviews], ["vocab", this.vocab]];
    for (const [key, collection] of plan) {
      for (const item of doc.items?.[key] ?? []) {
        if (!item?.id) continue;
        const mine = collection.get(item.id);
        if (!mine || (item.updated_at ?? "") > (mine.updated_at ?? "")) {
          await collection.driver.save(collection.kind, item);
          changed += 1;
        }
      }
    }
    await this.loadAll();
    return changed;
  }
};

export function download(filename, content, type = "application/json") {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}
