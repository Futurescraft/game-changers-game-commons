# Platform specification

Status: draft 1, written from the legacy prototype, the Playbook, the whitepaper and the migrated data. Open questions are marked **OPEN**; behaviour read from legacy code but not confirmed by the Playbook is marked **UNVERIFIED**.

## Rules for whoever builds from this

1. Build from `docs/spec/`, `schemas/`, `data/` and `assets/` only. Do not read `legacy/`; it is a frozen reference and its structure is what this rebuild replaces.
2. Where this spec and the Playbook disagree on game rules, the Playbook wins and the disagreement goes in [06-known-defects.md](06-known-defects.md).
3. `data/` is the canonical seed. Do not hard-code cards, vocabulary or sessions in application code.
4. Anything not listed in [01-product-and-roles.md](01-product-and-roles.md) under "In scope" is out of scope.

## Reading order

| File | Content |
|---|---|
| [01-product-and-roles.md](01-product-and-roles.md) | What the platform is, who uses it, scope |
| [02-domain-model.md](02-domain-model.md) | Entities, fields, relationships |
| [03-game-rules.md](03-game-rules.md) | Rules the Studio and Simulator must enforce |
| [04-screens.md](04-screens.md) | Screen inventory and behaviour |
| [05-session-documentation.md](05-session-documentation.md) | Session bundle format and the documentation pipeline |
| [06-known-defects.md](06-known-defects.md) | Contradictions and gaps found in the legacy material |
| [07-design-brief.md](07-design-brief.md) | Visual and interaction direction |
| [08-deployment.md](08-deployment.md) | Local run, container, hosting handoff |
| [09-commons-economy.md](09-commons-economy.md) | Open patronage (BREAD, the 80 / 10 / 10 split, funding beyond the goal, the three kinds of artwork and how money moves for each), the commons pool, player nominations |
| [11-prompts-and-artwork.md](11-prompts-and-artwork.md) | Prompt and artwork layers, renditions, the default artwork, release to the gallery, seeded examples |
| [10-program-and-knowledge.md](10-program-and-knowledge.md) | The monthly online series and its opening session (date to be announced), layers of peerticipation, commissions, and the knowledge commons (Learn) |
| [12-translations.md](12-translations.md) | Languages (Spanish, Traditional Chinese), what is translated and where the files live, what is not yet |

## Canonical data (already in the repo)

| Path | Content | Produced by |
|---|---|---|
| `data/cards/cards.json` | 54 cards (challenge, intervention, wildcard) | `gc-session migrate-legacy` |
| `data/vocabulary/buzzwords.json`, `arenas.json` | Buzzwords and transition arenas; arenas include `status: "proposed"` entries with no image yet | same |
| `data/vocabulary/battlegrounds.json` | Buzzword to suggested arenas (5 each) | same |
| `data/vocabulary/aliases.json` | Alternate names seen in session files, with review status | same |
| `data/sessions/<slug>/` | Session bundles (see 05) | same |
| `data/sessions/MIGRATION_REPORT.md` | Conflicts that need a human decision | same |
| `data/sources/` | Hand-curated inputs the migration merges in (Panke proceedings from the published write-up) | by hand |
| `data/rules/deck-minimums.json` | Minimum deck sizes per board size | by hand |
| `schemas/*.schema.json` | JSON Schema for `session.json` and `moves.json` | hand-written |

Board geometry for rendering lives in `assets/board/Wedge/**/board-N-template-spec.json` and the matching renderers; those are reusable as-is.

