# 03 Game rules

Authority: `docs/Game-Changers_ Playbook, Setup & Facilitation Guide.md`. Items taken only from legacy code are marked **UNVERIFIED**.

## Teams and sides

Two teams. In the Playbook edition they are Liberal Abundance (plays **Challenge** cards, blue) and Radical Abundance (plays **Intervention** cards, red). Team names are edition data; the card-type-to-side link is not. Past sessions used "Capitalism" and "Commonism". The pairs are examples that curators can reword or push further (for example Exocapitalism vs. Mycoeconomics); the two sides need not be strict opposites and could be two views within one ideology. Challenge cards belong to the first side, intervention cards to the second.

## Board

- Sizes: 2, 3, 4 or 6 wedges. Each wedge = 1 buzzword + 2 playing fields, so 4, 6, 8 or 12 fields.
- A board may be modular: more pieces than the minimum are allowed; the Board Builder assembles from wedge pieces.
- Lock in (owner's note, 24 Oct 2026; replaces buzzword control and its bonus choice): a team holding both fields of one buzzword has locked that wedge in. A Co-Optation or Trojan Horse token used against a locked-in field must first win a 50:50 flip of the token (icon side up: the lock gives way; blank side up: it holds and the token is lost; `useToken` takes `flip`, or flips with `rng`), and the fields held at the end score 2 each (four points for the wedge instead of two). `lockedIn(g)` in `simulator.js`; the board outlines a locked wedge in its team's colour. The old Hegemonic Lock (immunity) and Narrative Expansion (each player draws one card) choice is gone.

## Decks

Minimums live in `data/rules/deck-minimums.json`; code must read them from there.

| Board (wedges / fields) | Challenge | Intervention | Wildcard |
|---|---|---|---|
| 2 / 4 | 8 | 8 | 4 |
| 3 / 6 | 12 | 12 | 8 |
| 4 / 8 | 16 | 16 | 8 |
| 6 / 12 | 24 | 24 | 8 |

Basis: the Playbook's balanced base set is 12 Challenge, 12 Intervention, and 4 regular + 4 scenario Wildcards for a 6-field board. Challenge and Intervention scale at 2 cards per field, which reproduces the Playbook figure and the legacy table. Wildcards are drawn only on wheel rolls of 5 or 6, so 8 covers any board. Wildcards should be half regular, half scenario; this is recommended but not enforced until wildcard cards carry a kind. A decision made 2026-10-21 by the owner: the Playbook is authoritative.

An edition is valid when it has a board, three decks, and every deck meets its minimum for the board size.

## Setup profiles (Playbook, revised 24 Oct 2026 after counting)

| Fields | Team size | Start cards / player | Shared cards | Draw rule | Cards for a team |
|---|---|---|---|---|---|
| 4 | 2v2 | 2 | 2 | after each of the first 2 uses | 8 |
| 4 | 3v3 | 2 | 2 | none | 8 |
| 6 | 2v2 | 3 | 1 | after each of the first 4 uses | 11 |
| 6 | 3v3 | 2 | 2 | after each of the first 3 uses | 11 |
| 8 | 2v2 | 3 | 2 | after each of the first 6 uses | 14 |
| 8 | 3v3 | 3 | 2 (one face-up, one revealed at round 3) | after each of the first 3 uses | 14 |
| 12 | 2v2 | 3 | 2 | after each of the first 11 uses | 19 |
| 12 | 3v3 | 3 | 2 | after each of the first 8 uses | 19 |

**Why these numbers (owner's request, 24 Oct 2026).** The old table held about one card for each field. Bots playing random legal moves over 400 games per setup (audience score about 3.5 on average, so a move lands about 58% of the time) played a median of about 1.25 cards for each field per team, 1.6 in one game out of ten and up to 2.2 at most, since failed moves, responses and passes all cost a card. With the old hands, 71% to 100% of games had a team with nothing to play while a field was open. The new hands hold about 1.7 per field (starting hands, shared cards and draws together), which cut that to about 1%, and they stay within the deck minimum of 2 per field, so every draw can be made. The test `standard profiles match the Playbook table` keeps each profile between 1.5 and 2 cards per field. A token that needs a shared card spends one, so Play adds one shared card to the setup when that variation is ticked (two at 12 fields): about one token comes to each team for every six fields.

1v1 and custom team sizes have no Playbook standard. The simulator lets every team size edit start cards per player, shared cards per team and the draw count (a number of the team's first plays, or "keep drawing" after every play while the deck lasts). It starts from the standard where one exists (every standard has at least one shared card per team), and offers a "use the standard" button. The setup also offers a board size (recommended: 6 or 8 fields, 2v2 or 3v3, from the Playbook's duration table) and an option for players to choose their starting cards from their team's deck instead of a random deal; unchosen slots are dealt at random. Custom needs at least 1 player per side.

Hand visibility: open or closed. Distribution: random, semi-random, or manual (legacy offers random and semi; **UNVERIFIED** what semi means in the Playbook, "Distribution methods" section).

## Round and turn

Team A opens round 1. If Team B leads by 1 point it opens on a die roll of 6; by 2, a 50:50 die roll decides the opener each round; by 3 or more, B opens (owner, 25 Oct 2026; implemented in `chooseOpener`).

Turn phases, with nominal durations. **Owner decision 2026-10-22: these are guides, not strict limits.** A move is **up to 2 minutes** and the timer is a reference that never stops it; first runs should be relaxed, and a move may run while it is getting good. The platform records how long each move took (`used_seconds`).

1. Decision, about 30 s. Choose card and field. Fields must be unclaimed, unless the team is responding.
2. Performance, up to 120 s (the Playbook's 60 s is the target once a team is warmed up).
3. Audience vote, about 30 s. Score **0 to 6**.
4. Audience response, optional, up to 60 s; uses a limited Feedback Request token.
5. Dice roll, about 10 s. Roll a d6; success if roll <= average audience score. A score of 0 always fails.
6. Resolution, about 10 s. After a failure, the failure story.

Outcomes:

- **Failure**: card discarded. The opponent may freely choose any unclaimed field next. **Failure story (owner decision 2026-10-22):** a game needs at least one person, and more is better, who tells why the failed move failed, from what was said. Usually an audience member; a player or the facilitator can. A high score (4 or more) with a failed roll is a compelling move with bad luck, a low score (2 or less) a move that did not convince, in between a close call. It is feedback for the players, kept with the move as `failure_story {by, text}`. It can be skipped, but not as a habit.
- **Success** on an opening move: field becomes claimed by that team, the card stays on it, and the opponent must respond **in that same field**.
- **Failure** on an opening move: the second team chooses any open field, and a success there is not answered, because the first team has had its turn (owner, 25 Oct 2026; `g.forced` is set only when the claim is the round's first turn).
- **Response fails**: the opener holds the field.
- **Response succeeds**: Lightning Mode on that field. One minute total, no turns. The audience does not score it 0 to 6: it votes for one team or the other (owner decision 2026-10-22). A clear, strong winner is pronounced the winner and the other team's card, and its point, is discarded (`resolveLightning` puts it on `discards`). About 50:50 leaves both cards on and the field contested, one point each, to be revisited later with a Trojan Horse or Co-optation token. The Playbook still says the winner's card "stays on top" and does not say the other card is discarded: the owner is to revise it.
- **Token variation** (`config.tokenCards`, a setting at game setup): a token alone is not enough. The team spends the token and a shared card, and only that card is used for the attempt. Off by default, where `useToken` needs only the token.

## Wheel of Speculative Fortune

After each full round (both teams have played), roll or spin a d6. Rules changed between editions: the table below is the current Playbook; the Panke Gallery session used an earlier one (5 = Trojan Horse, 2 = Co-optation, 6 = extra Intervention card), so wheel events in session data carry their own label and effect rather than a roll-to-effect lookup.

| Roll | Effect |
|---|---|
| 1 | Extra shared card for the Challenge team, from the top of their pile |
| 2 | Extra shared card for the Intervention team |
| 3 | Co-optation token for the Challenge team: retake a contested or opponent-held field using a shared card |
| 4 | Trojan Horse token for the Intervention team: same, other direction |
| 5 | Regular wildcard drawn and applied |
| 6 | Scenario wildcard drawn; effect depends on who is leading |

**Scenario wildcards (owner decision 2026-10-22).** A scenario wildcard is a general card plus two outcome cards, one per team (first team = status quo or Capitalism, second team = the alternative or Commonism). Chance of each scenario, in sixths, by score lead (scores are the field scores, `scores(g)`): lead of 2 or more, 6 and 0 (certain); a lead under 2, 4 and 2; level, 3 and 3. A d6 up to the first team's sixths gives the first team's scenario. Code: `lib/scenario.js`, `playScenario` in the simulator (the die can be entered with `scenarioDie`), `g.wheel.scenario` for the result. The Regen Alliances session played a lead of one as 5 in 6; this rule replaces it. Data: `data/cards/scenarios.json`, seeded as one general card (`wildcard_kind` `scenario`) and two rows linked by `scenario_of`; The gallery lists only the general card. **Scenario outcomes carry effects (owner brief 2026-11-28).** Each of the ten outcome cards has a default effect and two or three candidates in `data/cards/wildcard-effects.json`, under its own id (`scenario-covid-a`); the default text is the outcome's `in_game_effect` in `scenarios.json`. The general card has no mechanic. Outcome effects name the first team, the second team or both (never 'the team that drew it'), because an outcome is read for a team: the first team's scenario is outcome a. When the scenario that happens is played, `playScenario` starts its effect with `startEffect`, with the team whose scenario it is as the drawing team, and the result carries it in `g.wheel.scenario.effect`; the 'In effect now' panel shows it under the outcome's title. Effect ids count up (`g.effect_seq`) so an effect that has run out never hands its id to a later one.

Wildcards carry a short narrative and one mechanical effect (`in_game_effect` in the card data), for example "For the next 2 rounds, the alternative team may not play cards on one chosen project field."

**Wildcard mechanics (owner brief 2026-10-22).** The effect of a regular wildcard is one of 23 mechanics in `data/rules/wildcard-mechanics.json`: Time Gift, Time Squeeze, We're On Our Own, The Strength of Weak Ties, Phone-a-Friend, Pass the Mic, Do-over, Right of Reply, Momentum, Power-Up, Power-Down, Outlaw, Immunity, Agenda Setting, Token Gift, Field Shock, Same Card Other Field, Switch-Up, Sabotage, Leak, Visibility Shift, Anyone's Card (new 2026-10-24: lifts the one-player-per-round lock for a few rounds), Event Thread. Each has a rule template, parameters with limits (target, seconds, rounds, moves, amount, tag, field, token, version), a reason and its place in the old spreadsheet (`old_list` maps all 25 old rows, or drops them with a reason: Sabotage B, too much to track at a table). Rules: effects run for 1 to 3 rounds or moves; they use only time, people, dice, scores, fields, tokens, cards and the story; whatever a mechanic does to the rules, the event also happens in the world and the teams work it into their next moves (Event Thread does only that). Targets are the team that drew the card, the other, both, the first, the second, the leader or the trailing team. `lib/mechanics.js` fills a template (`fillRule`, `paramsFor`). `data/cards/wildcard-effects.json` gives each regular wildcard a default effect (its `in_game_effect`) and three candidates with a reason each; an edition or table can swap one in. The card maker offers the menu for wildcards and stores `mechanic` ({id, params}) and an optional `mechanic_proposal` on the card. The simulator (`lib/wildcard-effects.js`) enforces 13 mechanics (status `enforced` in the data): Time Gift, Time Squeeze, Momentum, Power-Up, Power-Down, Field Shock, Outlaw, Immunity, Agenda Setting, Token Gift, Visibility Shift, Do-over, Anyone's Card. They are kept in `g.effects` with the teams they name and how long they last, and change the move limit, the score a move rolls against (the audience score is still what is recorded), which cards and fields may be played, token plays, who opens, hand visibility and a failed roll. Effects that name a field wait for the table to choose it. 'The team that drew the card' is the team that played last in the round; 'leader' and 'trailing' are by score, and a level game gives no leader. The other 10 mechanics (status `reminder`) are rules for people, shown on screen. Tests: `tests/wildcard-effects.test.js`. Page: `/wildcards`.

## Scoring

| Field state | Points |
|---|---|
| Claimed (one card) | 1 for the claiming team |
| Contested (two cards) | 1 for each team |
| Unclaimed | 0 |
| Both fields of a buzzword held by one team (locked in) | 2 each |

Higher total wins. Optional closing: peerticipant totals (0 to 10 per side), luck-factor die, narrative awards (Best Storyteller, Most Unexpected Move, Crowd Favourite).

## Roles, durations and the mirror (owner decisions 2026-10-22)

- Roles: players, peerticipants (the audience: score, respond, tell failure stories, write cards), the facilitator (who can also be the master of ceremonies), commentators or interpreters (they comment on the moves and are called on especially after failures; in official sessions chosen by the curators and paid, a little less than the researcher and artist), and the **mirror**, a person using the platform to follow the game and document it. The Playbook names only the facilitator and the audience; these additions are the owner's and are recorded in the Learn game manual. Where the Playbook and these decisions differ, the decisions apply until the Playbook is revised.
- **Durations.** `BOARD_GUIDE` in the simulator has two figures per board: `brisk` (the Playbook, strict one-minute timers) and `minutes` (measured: panke.gallery took about 110 minutes for 12 fields with 20 moves, two lightning rounds and four wheel spins, about 5 to 6 minutes a move and 9 per field). Seconds between phases, overtime, extra lightning rounds, token plays, audience responses and failure stories are what the strict figure leaves out. Refine from the recorded `used_seconds` of future sessions.
- **Mirror mode.** `setup({ mirror: { by } })` deals nothing (start 0, shared 0, no draws) and lets `playCard` take any card still in the team's deck, because the real hands are elsewhere. The edition, with its custom cards and fields, must exist first. `toSubmission` packages the draft, the setup and the recordings for moderators.

- **Variation, team clocks (owner note 2026-10-24: probably the future default for timing).** Instead of about 2 minutes per move, each team has one clock for the whole game, by default 2 minutes times the number of fields (about one move per field, editable in Play's setup); a move may take 5 minutes if the team wishes, but the total must be minded. It lets the group breathe, and the time becomes the team's responsibility and not the facilitator's: the team says or signals when its turn has ended (in a live show a big shiny button; at a table a signal to the mirror, who presses Performance finished). Using little time is a skill and never a lesser move; the end-of-game summary describes time and does not grade it. The Regen Alliances perfect 6 (m08) is the example the manual links to. `setup({ clock: { seconds } })` creates `g.clock = { start, adjust }`; `clockLeft(g, team, running)` is the seconds left, below zero is overtime and stops nothing. Time Gift and Time Squeeze become more important here: with a clock they add or take `seconds x rounds` once (20 s for two rounds is 40 s) instead of changing the limit of each move. Play shows both clocks at the top and a bar under the move. Still open: the time used per team in the recorded draft and the schema, what happens at zero (Play only suggests 30 seconds a move), budget per board size from recorded `used_seconds`, and a real session.
- **Variation, endless supply.** `setup({ endless: true })` turns on keep drawing and, when a team's deck is empty, shuffles that team's own discards (`g.origin` remembers each deck) back into it.
- **Variation, who opens.** `setup({ opening })` is `null` (the first team), `{ mode: "coin" }`, or `{ mode: "power", power: { a, b } }` with each team 0 to 6; the first team opens in `6 + a - b` chances in twelve. The team that opened round one then keeps opening until the other leads by one (a roll of 6), two (50:50) or three. `mixDecks` gives each team half of each deck, for two teams of one ideology.
- **End of the game.** `summarize(g)` in `platform/src/lib/game-summary.js` reads the moves for each team's and player's average audience score, luck (moves landed against the sum of score/6, which is what the audience scores made likely), time per move, the best-rated moves, rewards for players whatever their team (Crowd favourite, Most said in the least time, Dice on their side, Hard luck, Voice of the room) and plain-language comments, including when the board and the room disagree. It never changes the score and never treats less or more time as better. Moves also carry `comments` from anyone (`addComment`).

## What the Simulator must do

Setup wizard (edition, team mode, players, distribution, visibility) then play: select card and field, performance, audience score and note, roll, resolution, lightning, wheel, wildcards and tokens, a log, and save/resume. The Simulator is built (`platform/src/lib/simulator.js`, page `/play`). Choices it makes where the Playbook is silent: the draw rule counts the team's plays, and the drawn card goes to the teammate with the fewest cards (the player who played, when hands are level), so hands stay level; **whose cards can be played (owner decision 2026-10-24, from a playtest): each round belongs to one player of each team, round 1 player 1, round 2 player 2, and so on, back to player 1 after the last (`activePlayer`), and only that player's cards, or a shared card, can be played. The lock lifts when that player has no cards left, in mirror mode, and for a while under the wildcard mechanic Anyone's Card (`playableHands`)**; shared cards are all available from the start (the "revealed at round 3" detail is not modelled); wheel results 5 and 6 draw the next wildcard and show its text for the table to apply, with no automatic effect; a Co-optation or Trojan Horse token lets the holder take a contested or opponent-held field on their turn; the opening-team rule is implemented (lead of 1 = a roll of 6, lead of 2 = 50:50 roll, lead of 3 or more = second team). A finished or in-progress game exports as a session draft in the `moves.json` shape.

**Screens (owner playtest, 2026-10-24).** The board is the printed artwork (`components/PlayBoard.svelte`, `lib/board-art.js`): the buzzword is the one on the wedge, and each playing field is a rounded square tilted to sit on its slot, tinted by who holds it (blue, red, or striped when contested) and showing the cards on it and its owner. The slots are read from the artwork's own rectangles, so the 2, 3, 4 and 6 wedge boards all work; any other size falls back to a plain grid. A panel "In effect now" lists each wildcard effect with its card, the teams it names, how long it lasts, what Play does about it (`howItPlays`) and, for the rules only the table can keep, a Done button; held cards (Do-over, Weak Ties, Phone-a-Friend, Right of Reply, Same Card Other Field) stay until used or marked done. "Stuck? Things you can say" (`STARTERS` in `lib/narrative-strategies.js`) gives a newcomer four steps and a few openers for each side, as an inclusion feature; "Convince the audience by…" stays as the advanced sheet.

## Facilitator tool

A minimal overlay for live sessions: current round, active field, current card, phase timer, team scores. Reuses the Simulator state model.
