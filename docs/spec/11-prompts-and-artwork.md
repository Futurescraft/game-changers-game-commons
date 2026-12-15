# 11 Prompts, artwork and the card gallery

A card has two layers with separate authors and separate credit: the **prompt** (text) and the **artwork**. The Learn tab "Prompts and artwork" is the public version of this file.

## Model

- **Prompt.** `text`, `type`, `author` and a source: community, commissioned (by the community pool, a curator or an organiser), a book or article (with `quote` and `location`), or an event submission. The author is always shown. Patronage items carry `prompt {by, kind, label, quote?, location?}`, `commissioned_by?`, and `edition?`.
- Artwork. Each card in `data/cards/cards.json` has `artworks[]` (`image`, `artist`, `kind`). Today they are `placeholder` (AI-generated, now kept as the "original" option). A rendition is another artwork for the same prompt: `variation_of` on a local card, and `for_card` on a patronage item that targets a published card.
- Researched alternatives. `data/cards/artworks.json` maps a card id to a list of alternatives (`id`, `image`, `title`, `creator`, `kind`, `status`, `rights`, `rights_url`, `rights_note`, `source_url`, `fit`, `crop_note`, `provenance`, `researched`, `default`), made from the research catalogue of 2026-10-22. Their card images are in `assets/cards/Candidates/<card id>--<option id>.jpg`, 630 x 867 like the other cards, drawn with the card maker's own code (`lib/local/card-canvas.js`) from the open or permitted picture. `status` is `open` (cleared for print under its licence), `expected` (an artist the owner expects to agree: may be the default, asked before any print run) or `pending` (permission or exact terms still being confirmed: never a default). Seeding puts them in `card_artworks`, default first, and sets `cards.image` to the default, so the gallery, Play and Print use it. A default is `open` or `expected`; where neither exists the original stays the default. Pending alternatives are shown on the site and never printed.
- Policy for what is included: public domain, CC0, CC BY, CC BY-SA, NASA and similar are `open`. Non-commercial licences and works by artists or collectives we intend to ask are `pending`. Left out: images where a named person or identifiable bystander is the subject, work by rights holders we would not ask, comic strips, and images too small to print (more than 2.2 times upscaling). A CC BY-SA picture keeps its licence on the card, and printed editions need a credits sheet. Not built: the credits sheet.
- Default. The version with the most upvotes is shown in the gallery; ties go to the earlier version, which is the default one (`versionsOf`, `bestVersion` in `lib/local/artwork.svelte.js`). A released rendition starts with its supporters as votes, a variation or a researched alternative starts at 0. One vote per card per visitor (`governance.artChoice`). The default version has the id `default` and the original AI picture, when it is not the default, `legacy`.
- Swap. The card page has previous and next buttons over the left and right side of the card, and a row of small pictures below it. Clicking one shows it on the card, with its artist, licence, source and why it fits beside the card, and a button to vote for it.
- Invitation. Every card page invites a rendition: send it to the commons now (no rate) or ask for support (a rate, through open patronage).
- Offers of existing artwork. `/patronage/offer` takes an offer: the artwork (link or picture), whose it is (own, or someone else's, in which case the artist is asked first and nothing is shown), the card, the terms (open or this card only) and what the artist wants (credit, a share of what is given to the card from 1% to 50%, or a benefit sale of the printed card or the original for a project). Kept in `governance.offers`, local to the browser. Not built: moderation, the message to the artist, the permission record.
- Supporter badge. `lib/badge.js` draws a small gold rosette with a heart; `drawCard` takes `badge: true` and puts it on the top right corner of the card label. A supporter's copy carries it, and so should the printed card of anyone who supported that card and orders it (`assets/icons/supporter-badge.svg` for the printer). The shop marks cards you supported as printed with the badge.

## Patronage shows artwork and text apart

The patronage list and detail show the artwork **without** the card text, in the proportions of a card (5 to 7), each held at its `focus` (x and y in percent, like `object-position`). The pictures in `assets/cards/Open Patronage Gallery/showcase/` are existing, openly licensed works used as examples of what could be made, each with a `showcase` credit (title, creator, year, licence, source) and the real artist as the item's artist; the rate and the progress are examples. When an item is released, the browser draws the card from the picture with the same focus., and the prompt, its author and its source beside it. The assembled card, with text and both credits, exists only when the goal is reached and the card is released. This is friction, not protection: anyone can rebuild a card from an image. What keeps the gallery honest is moderation of what joins it, the credit record, and that the shared decisions (defaults, commissions, the pool) happen on the platform. See the Learn page for the argument.

## Release

Reaching the goal releases the card: a local card with `released {at, patronage, artist, supporters}`, `origin {call: "Open patronage", by: prompt author}`, and, for a rendition, `variation_of`. New cards appear under Cards ("Released through open patronage"); renditions appear as artwork versions on their card.

## Seeded examples (data/mock/governance.json)

- **Rendition:** `pat-parallel-commons-infrastructure`, for `intervention-19`, Pekko Koskinen's card. A human artist is commissioned to replace the placeholder.
- **Gap cards, different sources:** a community wildcard (Platform Outage), a researcher-commissioned challenge (Invisible Ledger), a curator-commissioned intervention (Care Strike Fund). Their authors and artists are simulated.
- **Radical vs. Liberal Abundance Edition, Games Transformed 2026:** two challenges and two interventions, a set of four, proposed from the book for the Abundance team (Keir Milburn and Bertie Russell) to confirm or change (Technocratic Consultation, Asset Manager Rule, Power to Decide, Common Ownership of Infrastructure), each with its book quotation and page. They carry `branch_fund: "radical-abundance"`: the pictures are existing works, not commissions, and the money crowdfunds the branch, not an artist's fee. Each payment is split by `splitBranch` (`lib/economy.js`), by default in thirds: the stewards' share for the branch's fund (`branch_share`, 1 to 50%, default a third), the artist's or initiative's claim if there is one (`extra_artist_share`, 1 to 50%, none by default), and the rest evenly to the platform and the pool. See spec 09. The fund's open proposals are in `data/program/branches.json` (`fund`) and on `/branches`. The recording will be processed as a showcase with metadata, tied performances and audio, and the new cards.

## Replacing the placeholder artwork

Put the new image under `assets/cards/` and change `image` (for patronage items) or `artworks[].image` (for published cards), set `kind` to `human` and `artist`, and drop `placeholder_art`. Artwork-only files let the patronage pages drop the crop.

## Open

- Artwork-only files for the patronage items.
- The thresholds for moderator approval of a release, and who the moderators are.
- Whether upvotes are weighted by participation once there are accounts.

## AI (decided 2026-10-22, license section 9)

- AI-made artwork is allowed if labelled; a placeholder never wins a tie against a released human rendition (`bestVersion`); open patronage is for human artists' work. **To build:** an `ai` flag on `artworks[]` and on local cards, shown as a label, and a patronage listing check.
- AI-assisted prompts are labelled; prompts no person wrote or edited are not accepted into an open call and cannot be the commissioned prompt. **To build:** an `ai_assisted` flag on cards and a confirmation in the card maker.
- Training only with the contributor's opt-in; never on recordings, voices or likenesses. **To build:** an opt-in field per contributor and per work.
- Machine transcripts and timestamps are marked `machine` until a person marks them `reviewed`; the edition record names the tool and model. **To build:** a review status and a tool field in the session metadata and in Review.
