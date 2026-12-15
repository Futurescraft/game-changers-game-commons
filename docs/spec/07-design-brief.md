# 07 Design brief

## Why the current look reads as generic

Observed in the legacy `styles.css` and `index.html`: near-black background with two soft radial gradients; a single mint-green accent used for borders, hovers, active states and progress bars alike; every control is a bordered rounded pill or box (navigation, filters, tags, tabs, status); panels nested inside panels (`panel > panel-header > card > chip`); serif headings with a sans body at similar visual weight; hover states that lift and glow on everything; Google Fonts loaded from a third party.

None of these is wrong alone; together they make everything the same weight, so nothing leads.

## Direction

An editorial, art-forward archive. Think of a publisher's catalogue or an exhibition website, not a dashboard. The cards and artwork are the content; the interface should recede and let them carry colour.

**Light theme.** Warm off-white paper background, near-black text, one deep accent used only for links, focus and the primary action. Colour comes from the cards and boards. A second, quieter colour pair exists only for the two sides of the game (blue and red per the Playbook) and appears only where a side is meant.

**Type.** One serif for titles and long reading (transcripts, descriptions), one sans for interface text. Defined scale (for example 12, 14, 16, 20, 28, 40 px), a real line-height for reading (1.5 to 1.6), tabular figures for times and scores. Self-host fonts.

**Layout.** A top bar with text links instead of a sidebar of buttons; the five groups in 04 become headings in a menu. Wide margins, a 12-column grid, generous whitespace. Content pages are single-column reading width with a sticky side rail only where it earns its place (session page: video and move list).

**Containers.** Default to no box. Use a rule line or whitespace to separate. A box is allowed for one thing per page that needs to stand apart (a form, a callout), never nested.

**Cards as objects.** Card images on a neutral ground at true proportions (2.5 : 3.5), with consistent shadow or border, and a small caption under, not over. Hover reveals nothing essential. A card detail page shows the artwork large.

**Controls.** Filters are a plain row of text toggles with an underline for the active one. Tags are text with a dot or comma, not pills. Primary button solid; everything else is a text button. One focus style everywhere (2 px outline).

**Motion.** Almost none: fades under 150 ms; respects reduced motion.

**Tone of copy.** Plain and specific; no marketing voice. Mock sections say they are simulated.

## Key screens to design first

1. Session page: video and transcript on one side, move list on the other, board with moves marked. This is the signature screen.
2. Card page with its performances.
3. Card gallery (grid, filter row).
4. Board and edition builders (the most dense screens; the board is the hero).

## Components

Card tile, card detail, tag list, filter row, move row (time, card, field, player, team, score, quote), video-with-transcript player, board view, form field, button, toast, empty state, moderation queue row, diff view.

## Acceptance

WCAG AA contrast; usable at 360 px width; no horizontal scroll; all interactive elements reachable by keyboard; no external font or script requests; page weight under 500 KB before images.

## Assets to reuse

`assets/cards/**` card images and blanks; `assets/board/**` board art, buzzword and arena images, wedge renderers and specs; `assets/icons`. **OPEN**: a logo and wordmark (the legacy used the 3-wedge board template as logo).
