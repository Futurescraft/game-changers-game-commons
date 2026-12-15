import { voiceCost, voiceUsed, givenSince, isPatron } from "../economy.js";

const KEY = "gc:v1:governance";

// The voice budget, gifts and requests for the simulated governance pages. Kept only in this browser.
class Governance {
  voice = $state({});
  nominations = $state([]);
  artChoice = $state({});
  pledges = $state({});
  gifts = $state([]);
  poolRequests = $state([]);
  picks = $state({});
  themeProposals = $state([]);
  locked = $state({});
  interest = $state([]);
  offers = $state([]);
  branchProposals = $state([]);
  referenceSuggestions = $state([]);
  ready = $state(false);

  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      this.voice = saved.voice ?? {};
      this.nominations = saved.nominations ?? [];
      this.artChoice = saved.artChoice ?? {};
      this.pledges = saved.pledges ?? {};
      // Gifts made before they were dated count from today.
      this.gifts = saved.gifts ?? Object.entries(saved.pledges ?? {}).map(([id, amount]) => ({ id, amount, at: new Date().toISOString() }));
      this.poolRequests = saved.poolRequests ?? [];
      this.picks = saved.picks ?? {};
      this.themeProposals = saved.themeProposals ?? [];
      this.locked = saved.locked ?? {};
      this.interest = saved.interest ?? [];
      this.offers = saved.offers ?? [];
      this.branchProposals = saved.branchProposals ?? [];
      this.referenceSuggestions = saved.referenceSuggestions ?? [];
    } catch {
      this.voice = {};
      this.nominations = [];
      this.artChoice = {};
      this.pledges = {};
      this.gifts = [];
      this.poolRequests = [];
      this.picks = {};
      this.themeProposals = [];
      this.locked = {};
      this.interest = [];
      this.offers = [];
      this.branchProposals = [];
      this.referenceSuggestions = [];
    }
    this.ready = true;
  }

  persist() {
    localStorage.setItem(KEY, JSON.stringify({ voice: this.voice, nominations: this.nominations, artChoice: this.artChoice, pledges: this.pledges, gifts: this.gifts, poolRequests: this.poolRequests, picks: this.picks, themeProposals: this.themeProposals, locked: this.locked, interest: this.interest, offers: this.offers, branchProposals: this.branchProposals, referenceSuggestions: this.referenceSuggestions }));
  }

  // A suggested reference for a card prompt, kept here until moderators can read it. Returns "link" or "title" when that part is missing.
  suggestReference(cardId, r) {
    let link = (r.url ?? "").trim();
    if (link && !/^https?:\/\//i.test(link)) link = `https://${link}`;
    try {
      link = new URL(link).href;
    } catch {
      return "link";
    }
    const title = (r.title ?? "").trim();
    if (!title) return "title";
    this.referenceSuggestions = [...this.referenceSuggestions, { id: `ref-${crypto.randomUUID().slice(0, 8)}`, card_id: cardId, title, url: link, type: ["article", "book", "video", "audio", "other"].includes(r.type) ? r.type : "other", note: (r.note ?? "").trim(), status: "with moderators", created_at: new Date().toISOString() }];
    this.persist();
    return "";
  }

  removeReferenceSuggestion(id) {
    this.referenceSuggestions = this.referenceSuggestions.filter((r) => r.id !== id);
    this.persist();
  }

  // A branch of the game, from a book or a side quest with a local co-op or movement, kept here until moderators can see it.
  proposeBranch(p) {
    const title = (p.title ?? "").trim();
    const source = (p.source ?? "").trim();
    if (!title || !source) return "A branch needs a title and the book or partner it comes from.";
    this.branchProposals = [...this.branchProposals, { id: `branch-${crypto.randomUUID().slice(0, 8)}`, kind: ["book", "quest", "movement", "solo", "meme"].includes(p.kind) ? p.kind : "book", title, source, link: (p.link ?? "").trim(), parent: p.parent || "game-changers", why: (p.why ?? "").trim(), archive: (p.archive ?? "").trim(), sourcing: (p.sourcing ?? "").trim(), tree_consent: Boolean(p.consent), status: "with moderators", created_at: new Date().toISOString() }];
    this.persist();
    return "";
  }

  removeBranchProposal(id) {
    this.branchProposals = this.branchProposals.filter((b) => b.id !== id);
    this.persist();
  }

  // Interest in an edition, kept in this browser until the shared version can count it and ask for a confirmation.
  expressInterest({ product, quantity, supporterRun, email, note }) {
    const cleanEmail = (email ?? "").trim();
    if (cleanEmail && !/^\S+@\S+\.\S+$/.test(cleanEmail)) return "That email address does not look right.";
    const qty = Math.max(1, Math.min(50, Math.round(Number(quantity) || 1)));
    this.interest = [...this.interest, { id: `interest-${crypto.randomUUID().slice(0, 8)}`, product, quantity: qty, supporter_run: Boolean(supporterRun), email: cleanEmail, note: (note ?? "").trim(), status: "saved here", created_at: new Date().toISOString() }];
    this.persist();
    return "";
  }

  removeInterest(id) {
    this.interest = this.interest.filter((i) => i.id !== id);
    this.persist();
  }

  // An existing artwork offered for a card: the maker's own, or someone else's, in which case the maker is asked before anything is shown.
  offerArtwork(offer) {
    this.offers = [...this.offers, { ...offer, id: `offer-${crypto.randomUUID().slice(0, 8)}`, status: offer.own ? "with moderators" : "the artist will be asked", created_at: new Date().toISOString() }];
    this.persist();
  }

  removeOffer(id) {
    this.offers = this.offers.filter((o) => o.id !== id);
    this.persist();
  }

  // A closed edition: the deck cards, the commissions and what they commit from the pool.
  lock(edition, record) {
    this.locked = { ...this.locked, [edition]: record };
    this.persist();
  }

  unlock(edition) {
    const { [edition]: _gone, ...rest } = this.locked;
    this.locked = rest;
    this.persist();
  }

  get committed() {
    return Object.values(this.locked).reduce((sum, l) => sum + (l.fees?.researcher ?? 0) + (l.fees?.artist ?? 0), 0);
  }

  // A proposed theme is a suggestion kept in this browser until moderators filter proposals into the options.
  proposeTheme(edition, title, note) {
    const clean = title.trim().replace(/\s+/g, " ");
    if (!clean) return "Enter a theme.";
    if (this.themeProposals.some((p) => p.edition === edition && p.title.toLowerCase() === clean.toLowerCase())) return "Already proposed.";
    this.themeProposals = [...this.themeProposals, { id: `theme-proposal-${crypto.randomUUID().slice(0, 8)}`, edition, title: clean, note: note.trim(), status: "with moderators" }];
    this.persist();
    return "";
  }

  removeThemeProposal(id) {
    this.themeProposals = this.themeProposals.filter((p) => p.id !== id);
    this.persist();
  }

  // Choices for a series edition (players, cards, researcher, artist): a group allows up to `max` picks.
  pick(group, id, max = 1) {
    const now = this.picks[group] ?? [];
    let next;
    if (now.includes(id)) next = now.filter((x) => x !== id);
    else if (max === 1) next = [id];
    else if (now.length >= max) return false;
    else next = [...now, id];
    this.picks = { ...this.picks, [group]: next };
    this.persist();
    return true;
  }

  picked(group, id) {
    return (this.picks[group] ?? []).includes(id);
  }

  // Simulated gifts, in BREAD: to a card, or to the commons pool as "pool". Each gift is dated so the patron perk can look back twelve months.
  pledge(artworkId, amount, monthly = false) {
    this.pledges = { ...this.pledges, [artworkId]: Math.round(((this.pledges[artworkId] ?? 0) + amount) * 100) / 100 };
    this.gifts = [...this.gifts, { id: artworkId, amount, at: new Date().toISOString(), ...(monthly ? { monthly: true } : {}) }];
    this.persist();
  }

  get pledgedTotal() {
    return Object.values(this.pledges).reduce((a, b) => a + b, 0);
  }

  // What this visitor has given in the last `months` months, to any card or to the pool.
  givenInLast(months) {
    return givenSince(this.gifts, months);
  }

  // `patron` is the config in shop.json: { from, percent, months }.
  isPatron(patron) {
    return isPatron(this.gifts, patron);
  }

  // A request to the pool, kept here until the shared version can receive it.
  askPool(r) {
    const title = (r.title ?? "").trim();
    const who = (r.who ?? "").trim();
    const needs = (r.needs ?? "").trim();
    const returns = (r.returns ?? "").trim();
    const amount = Number(r.amount);
    if (!title || !who || !needs || !returns || !(amount > 0)) return false;
    this.poolRequests = [...this.poolRequests, { id: `request-${crypto.randomUUID().slice(0, 8)}`, title, who, needs, amount, returns, status: "saved here", created_at: new Date().toISOString() }];
    this.persist();
    return true;
  }

  removePoolRequest(id) {
    this.poolRequests = this.poolRequests.filter((r) => r.id !== id);
    this.persist();
  }

  // One vote per prompt: the artwork with the vote is the one shown for that prompt in the gallery.
  chooseArt(promptId, artId) {
    const { [promptId]: _old, ...rest } = this.artChoice;
    this.artChoice = artId && artId !== "default" && this.artChoice[promptId] !== artId ? { ...rest, [promptId]: artId } : rest;
    this.persist();
  }

  // A nomination is only a suggestion kept in this browser; it never becomes a player or a roster entry.
  nominate({ name, note, side, series = "monthly" }) {
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean) return "Enter a name.";
    if (this.nominations.some((n) => n.name.toLowerCase() === clean.toLowerCase())) return "Already nominated.";
    this.nominations = [...this.nominations, { id: `nomination-${crypto.randomUUID().slice(0, 8)}`, name: clean, note: note.trim(), side, series, status: "with moderators", created_at: new Date().toISOString() }];
    this.persist();
    return "";
  }

  removeNomination(id) {
    this.nominations = this.nominations.filter((n) => n.id !== id);
    const { [id]: _gone, ...rest } = this.voice;
    this.voice = rest;
    this.persist();
  }

  // One voice budget for themes, nominations and pool proposals. The n-th backing of one item costs 2n-1 credits,
  // so n backings cost n squared: concentrating costs more than spreading. Credits are not money.
  get voiceUsed() {
    return voiceUsed(this.voice);
  }

  nextCost(id) {
    return voiceCost(this.voice[id] ?? 0);
  }

  back(id, budget) {
    if (this.voiceUsed + this.nextCost(id) > budget) return false;
    this.voice = { ...this.voice, [id]: (this.voice[id] ?? 0) + 1 };
    this.persist();
    return true;
  }

  unback(id) {
    const n = this.voice[id] ?? 0;
    if (n < 1) return false;
    const { [id]: _gone, ...rest } = this.voice;
    this.voice = n === 1 ? rest : { ...rest, [id]: n - 1 };
    this.persist();
    return true;
  }

  // The same budget under the names the Program page uses for its theme votes.
  get votes() {
    return this.voice;
  }

  get votesUsed() {
    return this.voiceUsed;
  }

  vote(id, delta, budget) {
    if (delta > 0) this.back(id, budget);
    else this.unback(id);
  }

  reset() {
    this.voice = {};
    this.persist();
  }
}

export const governance = new Governance();
