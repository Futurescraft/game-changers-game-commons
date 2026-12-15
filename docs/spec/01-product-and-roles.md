# 01 Product and roles

## What it is

Game-Changers is a performative discussion game. Two teams embody opposing positions and claim **playing fields** (transition arenas, grouped under **buzzwords**) by performing short moves triggered by **prompt cards**; an audience scores each move.

The Game Commons platform is the shared infrastructure around the game (whitepaper, "Game Commons Online Platform"):

- a **living archive** of cards, fields, boards, decks, editions and recorded sessions, with lineage preserved;
- a **studio** where people build cards, decks, boards and editions and export them for print or virtual tabletop;
- an **event layer** that supports facilitating and documenting a session;
- a light **governance layer** (DAO and patronage), shown as mock data in this version.

Everything is forkable and attributed; nothing is overwritten.

## Users and roles

| Role | Can do |
|---|---|
| Visitor | Browse everything published; watch recorded moves; no account needed |
| Member | Everything above, plus: save private drafts and favourites, build decks/boards/editions, submit cards and editions to the commons, fork |
| Documenter | Member, plus: upload a session bundle, edit moves for sessions they created |
| Moderator | Review the queue; approve, request changes, or reject; edit tags and relations; resolve vocabulary proposals |
| Admin | Moderator, plus: manage users and roles, site settings |

Sign-up is open. Anything a non-moderator submits to the commons is **pending** until a moderator approves it. Private drafts are never visible to others.

## In scope for this build

1. Archive: cards, fields (arenas) and buzzwords, boards, decks, editions, sessions with video and transcript, contributor profiles.
2. Studio: card maker, deck builder, board builder, edition builder, exports (see 04).
3. Session documentation: bundle import, documenter review, publish (see 05).
4. Moderation queue.
5. Simulator (rules in 03).
6. Accounts, attribution, lineage (`forked_from`).

## Mocked in this build (clearly labelled in the UI)

- DAO voting, player pool, funding proposals, treasury figures.
- Open patronage gallery (artwork support, sponsorship ledger).
- Dashboard "next session" and event cards beyond what an admin enters by hand.

## Out of scope

Payments or token minting; hosting video files; server-side transcription; live audio/video conferencing; translations; real-time multiplayer simulator.

## Licensing

Content is governed by the Game Commons Peer Production License. Contributors accept it when they submit anything to the commons. **OPEN**: exact license text and where it is shown.

## Content acknowledgement

The site footer must keep this notice, with the link to the first iteration (https://webresidencies.akademie-solitude.de/game-changers-the-game): "This site is a new iteration of Game-Changers: The Game Commons Online Platform. Its first iteration, a mockup with the basic functions working, was developed during the Web Residencies program by Akademie Schloss Solitude. © 2026. Akademie Schloss Solitude – Stiftung des öffentlichen Rechts, Stuttgart and Rok Kranjc." (Changed 22 Oct 2026 by the owner: the residency is over, so the site is no longer "within" it.)
