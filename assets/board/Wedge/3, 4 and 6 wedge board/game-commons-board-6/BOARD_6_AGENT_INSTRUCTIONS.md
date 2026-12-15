# Agent instructions: swap the 6-wedge assembled preview to the exact PDF-matched SVG shell

## Goal
Replace the current 6-wedge full-board preview with the exact board artwork matching the supplied PDF layout, while keeping each wedge's buzzword and two arena labels live-editable as SVG text.

This phase is only for the 6-wedge assembled preview.

## Files in this bundle
- `board-6-template.svg` - exact-match 6-wedge board SVG using the supplied board art shell and live SVG text nodes
- `board-6-renderer.js` - helper for loading the SVG inline and updating wedge text
- `board-6-template-spec.json` - canonical viewBox, ID map, and slot bounds
- `board-6-demo.html` - local QA harness
- `board-6-preview.png` - rendered shell reference

## Wedge order
Start at the upper-left-most active wedge and then move clockwise.
Use this index mapping exactly:
- `wedges[0]` -> board wedge 1, buzzword angle -30.0 degrees
- `wedges[1]` -> board wedge 2, buzzword angle 30.0 degrees
- `wedges[2]` -> board wedge 3, buzzword angle -90.0 degrees
- `wedges[3]` -> board wedge 4, buzzword angle -30.0 degrees
- `wedges[4]` -> board wedge 5, buzzword angle 30.0 degrees
- `wedges[5]` -> board wedge 6, buzzword angle -90.0 degrees

## Rendering requirements
1. When `wedgeCount === 6`, mount one inline copy of `board-6-template.svg`.
2. For each wedge index, update:
   - `#wedge-{index}-buzzword-text`
   - `#wedge-{index}-arena-left-text`
   - `#wedge-{index}-arena-right-text`
3. Run the font-fit helper after each update.
4. Do not overlay separate HTML text on top of the board for the 6-wedge case.

## Important implementation note
This SVG already contains the correct shell artwork.
Do not redraw or restyle the shell for the 6-wedge preview.
Just mount the supplied SVG and update the text IDs.

## Recommended branching
Keep the preview renderer branch by wedge count:
- 2 wedges -> existing exact 2-wedge SVG path
- 6 wedges -> this bundle
- other wedge counts -> their matching exact SVG bundles

## CSS guardrails
- render inline SVG, not only `<img>`
- `width: 100%`
- `height: auto`
- keep the SVG aspect ratio
- no separate HTML text overlay layer for the 6-wedge case

## Acceptance checklist
- The 6-wedge assembled preview visually matches the supplied board artwork.
- The wedge order is stable and documented.
- Buzzword and arena text stay centered in the existing white tiles while editing.
- No floating HTML text overlays remain for the 6-wedge case.
- The assembled preview stays responsive inside the current panel.

## Source note
The geometry and artwork are matched to page 1 of `GAMECHANGERS_6-wedges.pdf`, using the stripped board screenshot `wedge-6.png` as the exact shell target with the side horse / briefcase square columns removed.
