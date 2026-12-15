import { drawCard, loadImage } from "./card-canvas.js";

// The card with its artwork, label and text, drawn in the browser. `focus` is where the picture is held, in percent, as in the gallery.
// A supporter's copy also carries the supporter's badge in the corner; it is kept in My gallery and can go into decks and games. Saved as a JPEG so a few of them fit in the browser's storage.
async function compose({ src, type, text, focus = [50, 50], badge }) {
  const canvas = document.createElement("canvas");
  const img = await loadImage(src);
  await drawCard(canvas, { type, text, badge, artwork: { img, zoom: 1, x: (50 - focus[0]) * 2, y: (50 - focus[1]) * 2 } });
  return canvas.toDataURL("image/jpeg", 0.85);
}

export const supporterImage = (args) => compose({ ...args, badge: true });
export const releasedImage = (args) => compose({ ...args, badge: false });
