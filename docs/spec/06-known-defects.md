# 06 Known defects and contradictions

Found while reading the legacy prototype and data. Each needs a decision from the owner unless a resolution is stated. Per-move details are in `data/sessions/MIGRATION_REPORT.md`.

## Data

| # | Finding | Resolution so far |
|---|---|---|
| D1 | Regen Alliances date: JSON says January 2024; the app overrides to 14 Dec 2024. | **Resolved by the owner:** December 2024. |
| D2 | Regen video id: JSON `JY7u1yKdq7c`; app `JY7u11yxd7c`. | **Resolved by the owner:** `JY7u11yxd7c`. |
| D3 | Regen moves: the JSON's fields for move 1 (Wellbeing / Self-Care) are not on that session's board; the JS has Ecovillage, which is. JSON buzzword for two moves says Regenerative but the arena sits under Post-Carbon. | JS values used; they match the board. |
| D4 | Regen move at 1:27:29: JSON score 2, app score 5. | **Resolved by the owner** (see `data/sources/regen-alliances-edition.corrections.json`). |
| D5 | Regen move at 1:18:44: no player in any source; the summary credits "Suneraga" with the perfect 6. | **Resolved by the owner** (corrections file). |
| D6 | Names: "Luz Fernando" (roster) vs "Luiz Fernando" (code); "Sune" vs "Suneraga". | **Resolved:** "Luiz Fernando"; "Sune" is the short name. |
| D7 | Panke roster put Yael Sherill on Commonism and Philip Horst on Capitalism; the card-use records had them the other way round. | **Resolved by the owner:** Yael played Capitalism, Philip Commonism. Roster corrected in `data/sources/panke-gallery-edition.proceedings.json`. |
| D8 | Panke had 13 recorded moves and no fields. | **Resolved:** the published write-up (gamechangers.wiki/editions/panke-gallery) gives all 20 moves with field, audience score and dice roll, plus lightning rounds and wheel spins. Now in the bundle. |
| D9 | Only Regen had a timed transcript; Panke's was untimed text. 7 Panke moves and all Panke events had no video time. | **Resolved 2026-10-22:** the YouTube auto-captions were aligned with the edited transcript (see 05); all 20 moves and 6 events now have times and word-for-word quotes. The legacy m05 quote was Beth's words attributed to Yael and was replaced. The Panke round 2 card was deleted on purpose (its author removed it); the other unidentified Panke cards stay marked `card_unknown`. Round 5 lightning is recorded as skipped. The edited transcript still quotes the deleted card. |
| D10 | Regen quotes are edited paraphrases of the transcript, not verbatim. | Kept as `quote_source: manual`. |
| D11 | Session JSON arena names not in the shared vocabulary: Universal Basic Something, Self-Care, Renewable Energy, Balanced Job Complex, Skill-Sharing Platform. | Aliased (UBS, skill-sharing) or added as `proposed` arenas with no image (Self-Care, Renewable Energy, Balanced Job Complex). **Confirm and create images.** |
| D12 | Card art and card text are matched by id; the catalogue has gaps in numbering (no challenge-01, -19, -25; intervention-01, -21, -23; wildcard-01). | Assume intentional. **Confirm.** |
| D13 | `saveCount` and `audienceScore` on cards are simulated numbers. | Dropped from the catalogue. |
| D14 | Card text typo: "Guerilla theatre group" (one r) vs "Guerrilla" in the session mapping. | Matched fuzzily; fix the card text. |
| D15 | The legacy DAO mock listed 28 "confirmed" players and 13 "pending" nominees; only 5 of the 28 (Beth McCarthy, Ela Kagel, Laura Lotti, Jeff Emmett, Max Haiven) appear in a documented session, and real players such as Philip Horst and Yael Sherill were missing. | **Decision 2026-10-21:** rosters and the player pool contain only people who have played; none of the legacy list was migrated. See the Player rule in 02. |

## Rules

| # | Finding |
|---|---|
| R1 | Three different deck minimums (Playbook, legacy code, AI brief). | **Resolved 2026-10-21:** Playbook is authoritative; table in `data/rules/deck-minimums.json`, see 03. |
| R2 | The Playbook names the teams Liberal Abundance and Radical Abundance; older material uses Capitalism / Commonism; the app offers twelve example pairs, which are the theme proposals in `data/mock/governance.json` (`themes`, each with `teams`, `topic` and one line on what it targets). Team names are per edition, but the "challenge = first side" rule must hold in every case. |
| R3 | Legacy simulator rejects an audience score of 0; the Playbook allows 0 to 6 (a 0 always fails). |
| R4 | The Playbook's 50:50 opener roll when one side leads, buzzword-control bonuses, and the endgame tally were not found in the simulator code reviewed. **UNVERIFIED**; build them from the Playbook. |
| R5 | A move is called "Move N" in Panke data but N is the round number (both teams play "Move 9"). The model has `round`, not a move counter. |

## Legacy engineering (why this is a rebuild)

- One 11.7k-line `app.js` holds data, rules, rendering and persistence; card and session data are literals in it.
- Session knowledge is split across a JSON file, hard-coded overrides, and per-card arrays, so they drift (D1 to D8).
- All user data is in browser `localStorage`; no sharing, no recovery.
- The ai-brief mandates "no backend, local-first"; that no longer holds and is superseded by this spec.
