// Draws a card onto a canvas using the blank type template. Used for the live preview and PNG export.
import { drawSupporterBadge } from "../badge.js";
import { fileUrl } from "../format.js";

export const CARD_PX = { width: 473, height: 650 };
const SCALE = 2;
const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const TEMPLATES = {
  challenge: "assets/cards/Challenge/Challenge_Blank.jpg",
  intervention: "assets/cards/Intervention/Intervention_Blank.jpg",
  wildcard: "assets/cards/Wildcard/Wildcard_Blank.jpg"
};

const images = new Map();

function loadTemplate(type) {
  if (!images.has(type)) {
    images.set(type, new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = fileUrl(TEMPLATES[type]);
    }));
  }
  return images.get(type);
}

function wrap(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of text.split(/\n/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

// Largest font size at which the text fits the box, down to a floor.
function fit(ctx, text, maxWidth, maxHeight, from = 30, to = 14) {
  for (let size = from; size >= to; size -= 1) {
    ctx.font = `${size}px ${FONT}`;
    const lines = wrap(ctx, text, maxWidth);
    if (lines.length * size * 1.25 <= maxHeight) return { size, lines };
  }
  ctx.font = `${to}px ${FONT}`;
  return { size: to, lines: wrap(ctx, text, maxWidth) };
}

// Layout of the printed cards that carry artwork, measured from the published cards (473 x 650 units):
// a full-width type label at the top and a rounded, 30% see-through text box near the bottom that grows upward.
const LABELS = {
  challenge: { text: "CHALLENGE", fill: "#4291cf", ink: "#000" },
  intervention: { text: "INTERVENTION", fill: "#ef322e", ink: "#000" },
  wildcard: { text: "WILDCARD", fill: "#000", ink: "#fff" }
};
const EDGE = 21;
const LABEL_HEIGHT = 99;
const BOX = { bottom: 629, padX: 17, padY: 9, radius: 20, alpha: 0.7, size: 24, min: 15, maxHeight: 230 };

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Size of the artwork after "cover" scaling and the zoom.
export function artSize(img, zoom = 1) {
  const s = Math.max(CARD_PX.width / img.width, CARD_PX.height / img.height) * zoom;
  return { w: img.width * s, h: img.height * s };
}

// x and y run from -100 to 100: 0 centres the image, the ends push it as far as it can go without leaving a gap.
function drawArt(ctx, art) {
  if (!art?.img) {
    ctx.fillStyle = "#cfcac0";
    ctx.fillRect(0, 0, CARD_PX.width, CARD_PX.height);
    return;
  }
  const { w, h } = artSize(art.img, art.zoom);
  const dx = (CARD_PX.width - w) / 2 + ((art.x ?? 0) / 100) * ((w - CARD_PX.width) / 2);
  const dy = (CARD_PX.height - h) / 2 + ((art.y ?? 0) / 100) * ((h - CARD_PX.height) / 2);
  ctx.drawImage(art.img, dx, dy, w, h);
}

// `fine` holds small print lines under the text, such as a source or a "[Automation: Commonism scenario]" label.
function layoutBox(ctx, text, effect, fine = []) {
  const width = CARD_PX.width - 2 * EDGE - 2 * BOX.padX;
  let result;
  for (let size = BOX.size; size >= BOX.min; size -= 1) {
    const lineHeight = Math.round(size * 1.35);
    const fineSize = Math.max(11, Math.round(size * 0.55));
    const fineHeight = Math.round(fineSize * 1.35);
    ctx.font = `${size}px ${FONT}`;
    const body = wrap(ctx, text, width);
    ctx.font = `italic ${size}px ${FONT}`;
    const note = effect ? wrap(ctx, `Effect: ${effect}`, width) : [];
    ctx.font = `${fineSize}px ${FONT}`;
    const small = fine.flatMap((line) => wrap(ctx, line, width));
    const gap = small.length ? Math.round(size * 0.3) : 0;
    result = { size, lineHeight, body, note, fineSize, fineHeight, small, gap, height: (body.length + note.length) * lineHeight + gap + small.length * fineHeight + 2 * BOX.padY };
    if (result.height <= BOX.maxHeight) break;
  }
  return result;
}

function drawArtworkCard(ctx, { type, text, effect, fine, badge, artwork }) {
  drawArt(ctx, artwork);

  const label = LABELS[type] ?? LABELS.challenge;
  ctx.fillStyle = label.fill;
  roundedRect(ctx, EDGE, EDGE, CARD_PX.width - 2 * EDGE, LABEL_HEIGHT, LABEL_HEIGHT / 2);
  ctx.fill();
  ctx.fillStyle = label.ink;
  ctx.font = `bold 44px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label.text, CARD_PX.width / 2, EDGE + LABEL_HEIGHT / 2 + 2);
  ctx.textAlign = "left";
  // A supporter's badge sits on the top right corner of the label, clear of its text.
  if (badge) drawSupporterBadge(ctx, CARD_PX.width - 38, 30, 29);

  if (!text.trim() && !effect.trim()) return;
  const box = layoutBox(ctx, text.trim(), effect.trim(), fine);
  const top = BOX.bottom - box.height;
  ctx.fillStyle = `rgba(255, 255, 255, ${BOX.alpha})`;
  roundedRect(ctx, EDGE, top, CARD_PX.width - 2 * EDGE, box.height, BOX.radius);
  ctx.fill();

  ctx.fillStyle = "#111";
  ctx.textBaseline = "middle";
  const x = EDGE + BOX.padX;
  box.body.forEach((line, i) => {
    ctx.font = `${box.size}px ${FONT}`;
    ctx.fillText(line, x, top + BOX.padY + i * box.lineHeight + box.lineHeight / 2);
  });
  box.note.forEach((line, i) => {
    ctx.font = `italic ${box.size}px ${FONT}`;
    ctx.fillText(line, x, top + BOX.padY + (box.body.length + i) * box.lineHeight + box.lineHeight / 2);
  });
  const fineTop = top + BOX.padY + (box.body.length + box.note.length) * box.lineHeight + box.gap;
  ctx.fillStyle = "#222";
  box.small.forEach((line, i) => {
    ctx.font = `${box.fineSize}px ${FONT}`;
    ctx.fillText(line, x, fineTop + i * box.fineHeight + box.fineHeight / 2);
  });
}

// With `artwork` ({ img, zoom, x, y }) the card is the picture plus the type label and text box; without it, the blank template.
export async function drawCard(canvas, { type, text = "", source = "", effect = "", fine = [], badge = false, artwork }, scale = SCALE) {
  const template = artwork ? null : await loadTemplate(type in TEMPLATES ? type : "challenge");
  canvas.width = Math.round(CARD_PX.width * scale);
  canvas.height = Math.round(CARD_PX.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(canvas.width / CARD_PX.width, 0, 0, canvas.height / CARD_PX.height, 0, 0);

  if (artwork) {
    drawArtworkCard(ctx, { type, text, effect, fine, badge, artwork });
    return;
  }

  ctx.drawImage(template, 0, 0, CARD_PX.width, CARD_PX.height);

  const x = 40;
  const width = CARD_PX.width - 2 * x;
  ctx.fillStyle = "#000";
  ctx.textBaseline = "top";

  const effectHeight = effect.trim() ? 110 : 0;
  const body = fit(ctx, text.trim(), width, 400 - effectHeight);
  ctx.font = `${body.size}px ${FONT}`;
  body.lines.forEach((line, i) => ctx.fillText(line, x, 175 + i * body.size * 1.25));

  if (effect.trim()) {
    const e = fit(ctx, `Effect: ${effect.trim()}`, width, effectHeight - 10, 20, 12);
    ctx.font = `italic ${e.size}px ${FONT}`;
    e.lines.forEach((line, i) => ctx.fillText(line, x, 565 - effectHeight + 10 + i * e.size * 1.25));
  }

  if (source.trim()) {
    ctx.font = `600 14px ${FONT}`;
    let label = `Source: ${source.trim()}`;
    while (label.length > 4 && ctx.measureText(label).width > width) label = `${label.slice(0, -2)}…`;
    ctx.fillText(label, x, 610);
  }
}

export function canvasToPng(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That image could not be read."));
    img.src = src;
  });
}

// Shrinks an uploaded picture so a handful of cards fit in the browser's storage.
export async function shrinkImage(file, longest = 1000) {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const s = Math.min(1, longest / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * s);
    c.height = Math.round(img.height * s);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// The finished card as a picture, so it can show up in decks, the game and print sheets like a published card.
export async function renderCardImage(card) {
  const c = document.createElement("canvas");
  await drawCard(c, card, 630 / CARD_PX.width);
  return c.toDataURL("image/jpeg", 0.85);
}
