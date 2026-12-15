# Agent instructions: swap the 3-wedge assembled preview to the exact PDF-matched SVG shell

## Goal
Replace the current 3-wedge full-board preview with the exact board artwork matching the supplied PDF layout, while keeping each wedge's buzzword and two arena labels live-editable as SVG text.

This phase is only for the 3-wedge assembled preview.

## Files in this bundle
- `board-3-template.svg` - exact-match 3-wedge board SVG using the supplied board art shell and live SVG text nodes
- `board-3-renderer.js` - helper for loading the SVG inline and updating wedge text
- `board-3-template-spec.json` - canonical viewBox, ID map, and slot bounds
- `board-3-demo.html` - local QA harness
- `board-3-preview.png` - rendered shell reference

## Wedge order
Start at the upper-left-most active wedge and then move clockwise.
Use this index mapping exactly:
- `wedges[0]` -> board wedge 1, buzzword angle -60.0 degrees
- `wedges[1]` -> board wedge 2, buzzword angle 60.0 degrees
- `wedges[2]` -> board wedge 3, buzzword angle 0.0 degrees

## Rendering requirements
1. When `wedgeCount === 3`, mount one inline copy of `board-3-template.svg`.
2. For each wedge index, update:
   - `#wedge-{index}-buzzword-text`
   - `#wedge-{index}-arena-left-text`
   - `#wedge-{index}-arena-right-text`
3. Run the font-fit helper after each update.
4. Do not overlay separate HTML text on top of the board for the 3-wedge case.

## Important implementation note
This SVG already contains the correct shell artwork.
Do not redraw or restyle the shell for the 3-wedge preview.
Just mount the supplied SVG and update the text IDs.

## Recommended branching
Keep the preview renderer branch by wedge count:
- 2 wedges -> existing exact 2-wedge SVG path
- 3 wedges -> this bundle
- other wedge counts -> their matching exact SVG bundles

## CSS guardrails
- render inline SVG, not only `<img>`
- `width: 100%`
- `height: auto`
- keep the SVG aspect ratio
- no separate HTML text overlay layer for the 3-wedge case

## Acceptance checklist
- The 3-wedge assembled preview visually matches the supplied board artwork.
- The wedge order is stable and documented.
- Buzzword and arena text stay centered in the existing white tiles while editing.
- No floating HTML text overlays remain for the 3-wedge case.
- The assembled preview stays responsive inside the current panel.

## Source note
The geometry and artwork are matched to page 1 of `GAMECHANGERS_3-wedges.pdf`, using the stripped board screenshot `wedge-3.png` as the exact shell target with the side horse / briefcase square columns removed.
