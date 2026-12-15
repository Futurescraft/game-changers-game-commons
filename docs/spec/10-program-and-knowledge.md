# 10 Program and knowledge commons

## The monthly series

There is one online session a month, the "monthly discursive battle", with the players and the audience taking part remotely. The opening session has no date yet: it is **to be announced**, and the site names no month for it. Data lives in `data/program/series.json`, read by `platform/src/lib/server/program.js` and shown at `/program`. The site is a prototype: votes and choices stay in the visitor's browser, and what needs a server shows a message.

### Who

- **Curators.** Rok Kranjc curates the opening session with Aksioma, Shu Lea Cheang and Yukiko Shikata, who are shown as proposed until each explicitly agrees (`curators` on the edition). Everyone else on the list, including Barbara Cueto, is a possible guest curator, unconfirmed but part of the Game Commons network. The opening session goes ahead whether or not there is funding; Rok Kranjc covers speaker fees if needed, personally or from funding he secures (`funding`). Later slots with no curator are shown as open ("Second session", "Third session"). The edition's `facilitation` text names the other paid roles of an official session, the facilitator and master of ceremonies and the commentators (interpreters, called on especially after failures), chosen by the curators and paid from the pool, no figures yet.
- **Invited pool.** `data/program/invited.json`, from the earlier player list: 10 women and 10 men, with the people the owner asked to leave out marked `in_pool: false` and a reason. `gender` is the person's own description where known, otherwise a provisional reading to confirm with them (`woman`, `man`, or `open` for non-binary, another gender or not given); it is used only to keep at least 40% women and at least 40% men in the pool (tested) and never sent to the site (`readInvited` strips it). People who have played before are marked from the session rosters.
- **Events.** `events` in `series.json` are dated sessions outside the monthly series (today the Radical vs. Liberal Abundance Edition, 1 November 2026, 1pm, at Games Transformed). Patronage items point to them with `edition_id`.
- **Maintenance.** `data/program/maintenance.json` (read by `readMaintenance`, shown on the Maintenance tab of `/dao`) holds what maintenance covers, how other sessions can use the pool, the three priority tiers (first steps, next, stretch) and the creator's share (20,000 BREAD, a small portion of the Game Commons fund, `paid` kept at 0 until real payments exist; stated once on the Funding page and in one line on the tab, not repeated elsewhere). The same content is written in prose in `data/knowledge/05-funding-and-licence.md`; keep the two in step. The BREAD amount and the assumption about when it is paid are the owner's proposal for the stewardship group to confirm.
- **Curators.** `curators` in `series.json` have a kind (person or organisation), place, role, status (confirmed, proposed, possible), mini bio and links. Bios come from the earlier player list and public pages and are to be confirmed with each curator.
- **Players.** Six per session, in two teams of three, with minimums for the table (at least two women, two men and one non-binary or gender-diverse person, the sixth seat open to anyone; women and men include trans women and trans men; gender is self-described and optional; sexual orientation is never asked, recorded, guessed or balanced on, as a special category of personal data under GDPR Article 9 and as a matter of principle; revised 24 Oct 2026 so that non-binary and gender-diverse people have a guaranteed place and do not compete for one open seat), drawn from a pool that is the roster list (everyone who has played, documented or not) plus people who have not played yet whom the curatorial panel or the community proposes. In the opening session the four curated seats are chosen by Aksioma (one), Shu Lea Cheang (one), Yukiko Shikata (one) and Rok Kranjc (one), and the community votes for two. Aksioma is a proposed panel member, to be confirmed. The community votes from the player pool plus a few people whom the panel proposes and people the community nominates (`players.seats` and the `invitations` step in `series.json`; a pool entry may carry `nominated_by` with a curator id and the Program then marks it). Moderators ask each nominee first. The curators announce their four first so the community's two can complete the balance. Which team each player plays on is settled once the table is set (the `contributions` step and `players.sides` text): a player can state a preference, the curators can invite someone to a side for their experience or another reason, and the community votes on the rest. Gender is not stored on the site; the pool file keeps only the curators' working note (see Invited pool). The balance is the curator's and moderators' responsibility.
- **Peerticipants page** (`/players`). One page for every role: the players (from the session rosters), the curators with their mini profiles (moved here from the Program, which links to them), the facilitators and commentators, and the translation verifiers. Facilitators, commentators and verifiers are in `data/program/people.json` (`readPeople`). Rok Kranjc, Ela Kagel and Jeremy Akers (Liberating Structures, Regens Unite) are the named facilitators, to be agreed with each; no commentators are named yet; the verifiers are Rok Kranjc (Slovenian), Hsiang Yun (Traditional Chinese) and Pablo Somonte Ruano (Spanish), set in `language` on each entry.
- **Working fees.** `session_fee_eur` on the edition: 240 euros per session for a facilitator and 150 for a commentator, a little below the researcher (300) and the artist (360, `commission.fee_eur`). Working figures for the owner to confirm; they are not summed into the committed total, which counts only the commission.

### Layers of peerticipation

Each edition declares its settings on five dials, each with named options (`layer_options` in the data): theme, players, cards, commissions, and the pool. The Learn page "Layers of peerticipation" explains them and offers four bundles: curated, curated with a voice, community steered, embedded. The opening session is *curated with a voice*: theme set by the curators, players split, cards by open call with a vote, commissions by shortlist vote.

### The steps (no dates)

The opening session has no date yet, so its preparation is a sequence of steps, not a calendar. `steps` on the edition holds them in order, each with an `id`, a `label` and a `text`, and the Program shows them as "Step 1" to "Step 6".

| Step | What happens |
|---|---|
| Curation | The curators set the theme, the title and the two teams (no vote), and each of the four curators chooses one player |
| Invitations | Nominations for players, researcher and artist, shown in public after a first round of moderation; each nominee is asked and nobody is listed without saying yes |
| Community contributions | Open call for cards, checked by moderators; the community upvotes cards and chooses two players; sides settled by preference, invitation and a community vote; the deck and table are announced |
| Commissions | The community chooses the researcher and the artist from the curators' shortlist; the researcher writes prompts and the community votes on which gets the artwork |
| Play | The session is played online, with the players and the audience taking part remotely; the date is announced with the players |
| Documentation | The recording goes onto the site, then moves, scores and credits, tying each performance to its cards and playing fields |

The session is online only. Gathering the players in one place, choosing a venue, travel and a hybrid production are not part of the plan, and no outside organisation is named as a production partner.

### Cards from the community and their provenance

- A card is entered in an open call from the card maker (share with the commons, then tick the open call). It is stored as `card.open_call = "<edition id>"`.
- The community upvotes (up to `deck.community_cards_in_deck`, five, per person). The most upvoted join the deck, shuffled with curated cards, so any may be drawn in play.
- **Provenance.** A community card keeps its creator (`author`), the edition and call it came from, and its vote count. A recorded move that uses it links back to it. Cards upvoted but not chosen stay in the archive.
- In the prototype votes are local (`governance.picks`) and only the visitor's own vote is added to the simulated counts; the server version tallies everyone's.
- **Close the vote** (prototype): the top cards become local cards with `origin {edition, call, by, votes}`, grouped into decks per type, and the chosen researcher and artist fees are recorded as `governance.locked[edition]` and shown as committed on the pool tab. The play log and the performance screen show the origin. On the server only the curator or moderators do this, with everyone's votes, and payments follow from the pool.
- Actions that need the server (apply to curate, nominate a researcher or an artist) show a small message through `lib/local/notice.svelte.js`.

### Commissions

Each session commissions one researcher of its theme to write several prompts for the session (usually three to five) and one artist for the artwork of the prompt that is chosen, both paid from the Game Commons pool. Which prompt gets the artwork is decided by a community vote, or by the curator, or by the researcher. The prompts not chosen stay as text cards and can be commissioned in a later month. The opening session's `commissions` step covers the researcher's prompts and the prompt vote. The curator may pick the researcher and artist, propose a shortlist for a vote, or open the choice. Proposed placeholder fees are in the data (`commission.fee_eur`); the real amounts are a decision for the stewards. Not built: the researcher's prompts and the prompt vote as screens, which need the shared server.

### Open items

- The opening date, candidate players and researchers, and moderators. Who counts as a moderator, and how a nomination is checked with the person.
- How votes are verified once there are accounts, and whether votes are weighted by participation (the whitepaper favours participation weighting).
- Whether the pool's share of each month's commissions is reserved for first-time contributors.

## The knowledge commons (Learn)

Seven short documents in `data/knowledge/*.md`, rendered with `marked` by `lib/server/knowledge.js` at `/learn/<slug>`. `/learn` and `/about` redirect to the pitch. Front matter gives `slug`, `tab`, `title` and `summary`; the headings become an on-page list.

| Slug | Content | Source |
|---|---|---|
| `pitch` | The one-page pitch: the game, how it works, commoning, patronage, cross-citation, participatory theatre, the opening session of the monthly series | the Game-Changers section of "Peerticipatory Worldplay", whitepaper 4.1 to 4.5 |
| `platform` | How to use the platform | the platform as built |
| `game` | Setup, play and facilitation, with the platform's additions (a shared card by default, draw options, players choosing cards, board recommendations, cheat sheet) | the Playbook |
| `layers` | Layers of peerticipation | whitepaper 2.1, 2.10, 4.1 and the monthly series |
| `funding` | Funding model, patronage steps, beyond-the-goal rule, the pool, the Game Commons Peer Production License (plain-language summary) | whitepaper 3, DAO financial model, spec 09 |
| `license` | Working draft of the Game Commons Peer Production License for a lawyer to review; commercial use (revenue share for commercial users) and AI (opt-in training, labelled AI work, local reviewed processing) are decided | whitepaper 3 |
| `vision` | Game commoning infrastructure: archive, anti-spectacle documentation, distributed gallery, co-governed artist platform, DAO, roles, sustaining itself | whitepaper, DAO chapters |

**OPEN:** the commercial-use choice in the license and its legal text; the pitch and the manual should be read and corrected by the owner, since they are drafted from the existing documents and the owner's brief.



