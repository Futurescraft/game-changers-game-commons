# 09 Commons economy: open patronage, the pool, nominations

How money and people enter the commons. In the prototype everything here is simulated and local (`data/mock/governance.json`, browser storage); this file is the design the real version builds from.

## Open patronage

An artist offers artwork for a prompt (a card, or a variation of one) and **sets a rate**. The rate is the goal. Supporters fund it; when it is reached the card and its artwork are **released to the commons**: free to print, play and use in editions. Supporters are credited as the people who made the release possible. Support gives no ownership, no exclusivity and no say over the card's meaning.

### Currency

Rates are set in **BREAD** (the Bread Cooperative community token, shown at 1 BREAD = EUR 1 in the prototype, `economy.eur_per_bread`). Supporters can pay in BREAD or by card or bank in euros, converted at the posted rate; the split is identical either way. The platform never shows prices in anything else.

### The split of every payment

| Share | Of a payment of 10 | Goes to |
|---|---|---|
| 80% | 8.00 | The artist's goal |
| 10% | 1.00 | The platform (hosting, maintenance, moderation, accounts, fiat fees) |
| 10% | 1.00 | The commons pool, governed by the community |

Decided by the owner (2026-10-22): the platform's 20% divides evenly between the platform and the pool. Configured in `economy.split`: `artist 0.8`, `platform 0.1`, `pool 0.1`.

**Card and bank payments.** Processing fees on fiat payments come out of the platform's 10%, never out of the artist's 80% or the pool's 10%. Paying in BREAD costs almost nothing to process, which gently favours the cooperative's own rail.

### Beyond the goal (decided 2026-10-22)

The legacy site let people give past the artist's target; beyond it the split turned to a share for the artist and the rest for the platform and the pool. Evaluated independently, the rule is kept and tightened:

| Of a payment beyond the goal | Goes to |
|---|---|
| `extra_artist_share`, **1% to 50%**, chosen by the artist when listing (default a third, exactly) | The artist |
| Half of the rest | The platform |
| Half of the rest | The commons pool |

At the default third, 30 BREAD beyond the goal is 10 / 10 / 10 (10 BREAD is 3.33 / 3.33 / 3.34: rounded to cents, an odd cent goes to the pool). At 30%, 10 BREAD is 3.00 / 3.50 / 3.50. A payment that crosses the goal is split in two parts: the portion that finishes the goal at 80 / 10 / 10 and the remainder at the artist's share (`splitPayment`).

Why this shape:

- The goal is a fair wage, not a ceiling. Past it, giving turns from buying a result into feeding a public good. Support is capped like a tip: beyond the goal it can add at most **20% of the rate** (economy.extra.max_over_goal; 72 BREAD on a rate of 360), so a card with new artwork cannot become a fundraising vehicle for the platform (a card with an existing artwork may, on purpose: see the section below). The legacy site had an rtistCap above the target for the same reason.
- The whitepaper (4.2) already says funding above the artist's threshold flows into the pool. This rule keeps that and lets the artist keep a say and some reward.
- **Maximum 50%.** Beyond the goal the artist cannot take most of it, so an open release does not become a sales channel or a speculative collectible. **Minimum 1%.** The artist always keeps a stake in a card that keeps attracting support.
- **Fixed at listing.** The share is set when the artwork is listed and shown to supporters, so they know what they are giving to. Changing it applies only to later listings.
- Platform and pool split the rest evenly, matching the split already agreed up to the goal.
- Reaching the goal **releases** the card: it joins the official community gallery (Cards) and can be used in decks and editions. In the prototype this is a local card with 
eleased set; on the server it is the moderator-approved, public card record. Over-funded artworks show "Released, N beyond the goal" and the panel stays open as "Keep supporting" until the tip cap is reached, then it closes.

Configured in `economy.extra` (`default_artist_share 0.3`, `min_artist_share 0.01`, `max_artist_share 0.5`) and per artwork in `extra_artist_share`. The card maker stores it as `patronage.extra_share`.

### Three kinds of artwork on a card (owner's recap, 2026-10-23)

| Artwork | Money given to the card |
|---|---|
| Free to use and print (public domain, CC0, CC BY and the like) | All to the platform and the pool, evenly. Nobody is owed anything |
| Existing, not free, put on an existing prompt with the artist's agreement | The artist claims 1% to 50% of everything given. The rest is split evenly between the platform and the pool. No goal and no 80% |
| New work by a community member or a commissioned artist, put up for patronage | 80 / 10 / 10 up to the goal, then up to a further 20% of the rate at the artist's share (1% to 50%) as in the table above |

An artist who claims 1% makes the card a fundraiser for platform maintenance and the pool, and the 50% maximum means that even an artist who asks for more leaves at least half to the commons. This leans towards supporters with money to give, while people who want more to reach artists fund new work, where 80% does. Text and the offer form (`wish: "share"`, 1% to 50%) say this; **not built:** the payment path for existing, non-free artworks outside a branch (today only the branch case, below, splits money for existing work), and the record of the artist's claim. **Open:** who holds an unclaimed share until the artist is reached; how to keep the platform from preferring artists who claim 1%; the branch case below now follows this rule, with the co-stewards' share added.

### Crowdfunding a branch (decided 2026-10-22, revised 2026-10-23)

Only **true branches** qualify: at least half of the minimum set of challenges and interventions for the edition's board must be new, not from the archive (owner, 2026-10-23). Wildcards do not count. The minimum is `board_fields` times `rule.cards_per_field` (2) of each type, so a six-field board needs 12 and 12, 24 in all, and at least 12 of those new, counted together (`rule.archive_share` 0.5 in `data/program/branches.json`; `min_set` and `ownNeeded` in `lib/tree.js`). Exactly half qualifies. Fields can be the same or new and do not count. **The tree uses the same rule** (`stateOf`, `cardsToBranch`, and the edition builder's check, which takes the minimum from `minimums.by_wedges`), so a branch on the tree and a branch with a fund are the same thing. Radical Abundance has 4 of the 12 new cards so far (the four shown with funding; more will be added), so it is a bud until it reaches 12: the branches page says where it stands and the fund is a simulation of what it would do.

An item with `branch_fund: "<branch id>"` shows an existing artwork. By default what is given is split in **thirds**, in `splitBranch` (`lib/economy.js`):

| Share | Goes to |
|---|---|
| `branch_share`, **1% to 50%**, chosen by the branch's stewards, default a third (`economy.branch.default_share`) | The branch fund, which the co-stewards (for Radical Abundance Keir Milburn and Bertie Russell) pass on to initiatives |
| `extra_artist_share`, 1% to 50%, **none unless claimed**; the artist can name the initiative behind the work as the recipient (a photograph's money can go to the initiative it shows) | The artist or that initiative |
| Half of the rest | The platform (open maintenance and development) |
| Half of the rest | The Game Commons pool (community projects, initiatives and events; a proposal from a creator or a curator counts for no more than any other) |

The co-stewards' share and the claim together are at most 80% (`economy.branch.max_combined`), so the platform and the pool keep at least 20% between them. The card's `ask` is the **stewards' ask for the fund**: progress counts only the fund's share, as an artist's progress counts only the artist's share, so a goal of 300 at a third needs 900 given (support past the goal still feeds the branch, up to `economy.branch.max_over_goal` times the goal more). Like an artist's rate it follows the cause: a photograph may ask for less than a digital render, but need not. The card page says whose ask it is ("Branch stewards' ask", "Artist's claim") and the bar shows the split. The fund, its initiatives and the co-stewards are in `data/program/branches.json` (`fund`) and on `/branches#fund-<id>`.

**Meant, not built:** the same split for sales of the branch's cards (printed or digital) through the shop; initiatives registered on the platform by the co-stewards, paid from the fund with public accounts, and also supported directly by others; each initiative listed in the commons pool as an example of what to support; the artist's claim and its recipient. All figures are examples. **Open:** how contributors are counted; who holds the money before there is a legal entity; how the artists' agreement is recorded; whether a steward can raise the share after cards are listed (the artist's share is fixed at listing, so probably not).

On the shop: for the card-only edition the modular board pieces could be cards, which is easier to produce and fits the card-only option already in the shop. Not decided.

### Rules the real version needs

- **Goal in artist terms.** Progress counts only the artist's 80%. A rate of 360 BREAD needs 450 BREAD of payments. Support is **not capped** at the goal: once it is reached, further support is accepted and follows the beyond-the-goal rule below (`standing`, `splitPayment` in `platform/src/lib/economy.js`).
- **Money is held, not spent.** Payments sit in escrow until the rate is reached. If it is not reached within `window_days` (60), each supporter chooses: refund, or move it to another artwork. Nothing is lost to a failed goal.
- **On release**, the artist is paid, the platform and pool shares are booked, supporters are credited on the card page, and the card artwork enters the commons under the Game Commons Peer Production License.
- **Rates** are the artist's call, with a suggested range (to be set; the prototype shows 240 to 480 BREAD).
- **Artists** need a profile (handle, place, a line about their work) and agree to the licence before listing. Listing is reviewed by moderators.
- **Variations.** A variation of an existing prompt can be offered the same way; the version with the most votes is the one shown for that prompt in the gallery.

### What the visitor sees

- `/patronage`: three plain steps, the 80 / 10 / 10 bar for 10 BREAD, and the artworks with artist, place, progress.
- `/patronage/<id>`: the artwork, the artist, their rate and what it pays for, progress, supporters, days left, then a support panel: pay with BREAD or by card or bank, quick amounts or a custom one, the live split bar, a single button.
- `/dao` Commons pool tab: the pool, now including the 10% from patronage.

## Economics at launch

Is 80 / 10 / 10 fair, and can it carry itself? A lean model of the running costs, to be replaced by real figures:

| Cost | Per month |
|---|---|
| Hosting, domain, backups, email | 60 |
| Moderation and curation, about 15 hours | 450 |
| Maintenance and community support, about 20 hours | 800 |
| **Fixed costs** | **about 1,310** |

Assume 40% of payments arrive by card or bank at about 3% in fees (1.2% of all volume), paid from the platform's share. The platform then keeps 8.8% of volume, so it **breaks even at about 14,900 per month of patronage**, roughly 33 artworks a month at a typical rate of 360 (which needs 450 in payments).

| Monthly volume | Artists (80%) | Platform after fees | Fixed costs covered | Commons pool (10%) | Artworks funded at 360 |
|---|---|---|---|---|---|
| 1,000 | 800 | 88 | 7% | 100 | 2 |
| 2,500 | 2,000 | 220 | 17% | 250 | 6 |
| 5,000 | 4,000 | 440 | 34% | 500 | 11 |
| 10,000 | 8,000 | 880 | 67% | 1,000 | 22 |
| 15,000 | 12,000 | 1,320 | 101% | 1,500 | 33 |
| 30,000 | 24,000 | 2,640 | 202% | 3,000 | 67 |

What this says:

- **Equitable.** Artists keep 80%, against the 40 to 50% galleries usually keep and well above print marketplaces, and the other 20% is visibly shared: half keeps the machine running, half belongs to the community. Crowdfunding platforms commonly take 5 to 10% all in, so 10% for the platform is in the normal range, with a pool on top that others do not have.
- **Not self-sustaining on day one.** At pilot volumes (1,000 to 5,000 a month) patronage covers a fraction of running costs. The rest has to come from the other streams in the whitepaper (commissioned editions, print sales, grants) or from volunteer time. Do not raise the platform's share to close the gap; it would break the promise that makes artists and supporters join.
- **The pool is real money early.** Even at 2,500 a month the pool collects 250, enough to commission one artwork a month or pay a player stipend, so the community governs something from the first month.
- **Sustainable at traction.** From about 15,000 a month the platform covers itself; beyond that the surplus is what the commons can decide to lower fees with (say 80 / 8 / 12) or to build reserves.

### How it grows

1. **Pilot (until about 5,000 a month for three months).** 80 / 10 / 10. Fixed costs are kept lean and covered by grants and commissions. The ledger is public every month: payments in, shares, what the pool spent.
2. **Review at about 10,000 a month.** The community votes on one lever at a time: platform share down once costs are covered, pool share up, a small convenience fee added on top for card payers so BREAD payers pay nothing extra.
3. **Tweaks, never surprises.** A change applies only to artworks listed after it, and is announced a month ahead.

### The pool

- It holds only money already received. Nothing is promised that is not in hand.
- Suggested starting rules: half for commissions (the community votes between candidate prompts, or moderators or a sponsor decide, always stated on the proposal), a third for player stipends and organisers, the rest as reserve.
- **Matching.** The pool may top up an artwork that is close to its goal and has many distinct supporters, rewarding breadth over single large payments, only from what the pool holds. (Compare the quadratic and 1:1 matching rounds of the Bread Cooperative's Pastry demo at tbsoc.github.io/artizenal, where only yield pays for matching and every pool holds money that exists; useful as a reference, not a template.)

### Who decides a commission

A prompt that needs artwork can be commissioned in one of three ways, shown on every funding item as "decided by": the **community** (a vote among candidate prompts or artists, using the vote budget), the **moderators** (curatorial picks, for example for the monthly official series), or a **sponsor** (one person or organisation pays and chooses, with the work still released to everyone).

### Open items for the BREAD collaboration

Kept here so they are in the back files and not on the site.

- Wallet connection and the escrow mechanism (contract or custodial).
- Fiat on-ramp: provider, fees, and who bears them.
- Tax and VAT treatment for artists and for the platform's share; invoicing.
- Whether BREAD solidarity-fund mechanics should take part of the platform share.
- Refund and "move my support" flows; what happens to rounding dust.
- Minimum and maximum asks; guard against self-dealing (an artist funding their own work).
- Pool governance: who proposes, how votes are weighted (see the whitepaper's DAO section), what the pool can pay for.

## Nominating players

Anyone can nominate someone who has not played yet: who, why they would be good for this, for the monthly official series or any session, and which side. Design choices:

- A nomination is a **suggestion**, kept apart from the roster, the player pool and all statistics. A nominee is not a player until they have played.
- **Moderators review each one and ask the person first.** Nobody is listed, shown or voted on publicly without saying yes. This matches how profiles work (opt-in, consent recorded).
- Moderators get an email per nomination (`moderation.email` in `data/mock/governance.json`; empty in the prototype, where the form says it was sent to the moderators and keeps the nomination in the visitor's browser).
- Nominations list status as "with moderators", then "invited" or "declined"; only invited people join the pool for the monthly series, where the community can vote on who plays and on which side.
- The nominator's own details are not collected beyond what an account already holds.

**OPEN:** who the moderators are, and how a monthly series is composed from accepted nominations and community votes.


## Supporter perks, the shop and the first edition (2026-10-22)

- **Supporter's copy.** Any amount of support on a patronage item saves `supporter-<id>` in the visitor's workspace: the card composed in the browser from the artwork, label and text (`lib/local/supporter.js`, JPEG with a foot mark), `supporter: { patronage, at, artist }` and `origin.call` "Supporter's copy". It appears in My gallery, the deck builder and Play like any own card. Server version: a signed record of the support and the card's credit, and the copy generated from the artwork file.
- **Bring a deck to a table.** Play setup has "Load a deck from a file": a friend's backup (My gallery) is merged with `workspace.restore`, and their cards, decks and editions join the list. Server version: invite friends to a table and let each pick a deck of theirs; the host chooses the edition.
- **Discount.** `discount_tiers` in `data/shop/shop.json` by total support given (any amount 5%, 25 BREAD 10%, 75 15%, 150 20%). A code (`codeFor`, a stand-in) carries it; the shared version issues real single-use codes tied to the supporter. The discount comes out of the margin, never the cost; a test asserts that the top discount keeps every sale above its cost plus fees.
- **Where a sale goes** (`sale` in `lib/shop.js`): price after discount, minus the cost to make and send, minus the payment fee (4% working figure), leaves a margin split between the platform and the pool by the current stage (`margin_stage` in `shop.json`: `start` is even, `later` is a working 40 / 60; the odd cent goes to the pool). Print-and-play is free, pay what you like. The organisation edition and the free files take no discount.
- **Shop** at `/shop`: discount and tiers, the visitor's saved cards as a pick-and-mix list (`6 + 0.45` per card working figures), the editions, and the first illustrated edition. Ordering, downloading and the pre-launch list show the server message. All prices and costs are working figures until quotes for cards, laser-cut boards and shipping exist.
- **First illustrated edition.** A campaign of our own on the same platform, opened only after quotes. Rules kept from an old plan (taken with a grain of salt): artists commissioned in sets and never made to compete for votes; money past the goal pays artists more first; no pledge buys a vote or an editorial veto; solidarity and institution pricing; the budget including coordination labour is public before and after; shipping priced from real weights near fulfilment; no AI placeholders shown as the face of the campaign. Not built: the campaign page with live progress, tiers beyond the shop, hosted sessions as a product, expansion patronage, a pledge manager.
- **Artists lending existing work.** A permission record per loan (work, card, terms `open` or `this-card-only`, date, ability to end the loan for new copies); lent works appear in a card's artworks like renditions, credited. Not built: the form and the record, which need accounts and moderators. The patronage page has the invitation and the server message.
