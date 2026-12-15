// The supporter's badge: a small gold rosette with a heart, drawn in a 100 x 100 box. Used on the digital supporter's copy and on printed cards.
// The same shapes are in assets/icons/supporter-badge.svg, written from supporterBadgeSvg().

const GOLD = "#e3b73f";
const GOLD_EDGE = "#a77d17";
const CREAM = "#f8e8b0";
const INK = "#1b1b19";

// A circle with 14 soft scallops.
function rosette(cx, cy, r, bumps, depth, steps = 140) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rr = r + depth * Math.cos(a * bumps);
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const SHAPES = {
  rosette: rosette(50, 50, 42, 14, 4),
  heart: "M50 65C33 53 34 37 44 37C47.5 37 50 39.5 50 42.5C50 39.5 52.5 37 56 37C66 37 67 53 50 65Z"
};

export function supporterBadgeSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Supporter's badge"><path d="${SHAPES.rosette}" fill="${GOLD}" stroke="${GOLD_EDGE}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="50" cy="50" r="34.5" fill="none" stroke="${CREAM}" stroke-width="1.3"/><circle cx="50" cy="50" r="31.5" fill="${INK}"/><path d="${SHAPES.heart}" fill="${CREAM}"/></svg>\n`;
}

// Draws the badge centred on (cx, cy) with radius r, in the units the context is already scaled to.
export function drawSupporterBadge(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx - r, cy - r);
  ctx.scale((2 * r) / 100, (2 * r) / 100);
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1.5;
  const scallops = new Path2D(SHAPES.rosette);
  ctx.fillStyle = GOLD;
  ctx.fill(scallops);
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = GOLD_EDGE;
  ctx.lineWidth = 1.2;
  ctx.lineJoin = "round";
  ctx.stroke(scallops);
  ctx.beginPath();
  ctx.arc(50, 50, 34.5, 0, Math.PI * 2);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(50, 50, 31.5, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.fill(new Path2D(SHAPES.heart));
  ctx.restore();
}
