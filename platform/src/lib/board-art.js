// The printed board artwork (assets/board/Wedge): loading it, fitting text into its slots and reading where the slots are.
import { fileUrl } from "./format.js";

const BASE = "assets/board/Wedge";
export const BOARD_SOURCES = {
  2: `${BASE}/2 wedge board/board-2-template-transparent.svg`,
  3: `${BASE}/3, 4 and 6 wedge board/game-commons-board-3/board-3-template-transparent.svg`,
  4: `${BASE}/3, 4 and 6 wedge board/game-commons-board-4/board-4-template-transparent.svg`,
  6: `${BASE}/3, 4 and 6 wedge board/game-commons-board-6/board-6-template-transparent.svg`
};

const cache = new Map();

export function loadBoardSvg(n) {
  if (!BOARD_SOURCES[n]) return Promise.reject(new Error(`No board artwork for ${n} wedges`));
  if (!cache.has(n)) {
    // The version suffix skips copies browsers cached before the stray edge line was removed from the artwork.
    cache.set(n, fetch(`${fileUrl(BOARD_SOURCES[n])}?v=2`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    }));
  }
  return cache.get(n);
}

export function fitText(svg, textId, slotId, max, min, padding) {
  const text = svg.querySelector(`#${textId}`);
  const slot = svg.querySelector(`#${slotId}`);
  if (!text || !slot || !text.textContent.trim()) return;
  const room = Number(slot.getAttribute("width")) - padding * 2;
  let px = max;
  text.setAttribute("font-size", String(px));
  while (px > min && text.getComputedTextLength() > room) {
    px -= 1;
    text.setAttribute("font-size", String(px));
  }
}

// Sets a field name in its slot on up to `maxLines` lines, at the largest size at which every line fits.
export function fitLines(svg, textId, slotId, max, min, padding, maxLines = 3) {
  const text = svg.querySelector(`#${textId}`);
  const slot = svg.querySelector(`#${slotId}`);
  const value = text?.textContent.trim();
  if (!text || !slot || !value) return;
  const room = Number(slot.getAttribute("width")) - padding * 2;
  const high = Number(slot.getAttribute("height")) - padding * 2;
  const words = value.split(/\s+/);
  const set = (lines, px) => {
    text.textContent = "";
    text.setAttribute("font-size", String(px));
    lines.forEach((line, i) => {
      const row = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      row.setAttribute("x", text.getAttribute("x"));
      row.setAttribute("dy", i === 0 ? `${(-(lines.length - 1) * 0.55).toFixed(2)}em` : "1.1em");
      row.textContent = line;
      text.appendChild(row);
    });
  };
  const measure = (line, px) => { set([line], px); return text.getComputedTextLength(); };
  const wrap = (px) => {
    const lines = [];
    let current = "";
    for (const w of words) {
      const next = current ? `${current} ${w}` : w;
      if (!current || measure(next, px) <= room) current = next;
      else { lines.push(current); current = w; }
    }
    lines.push(current);
    return lines;
  };
  let chosen = null;
  for (let px = max; px >= min && !chosen; px -= 1) {
    const lines = wrap(px);
    if (lines.length <= maxLines && lines.length * px * 1.1 <= high && lines.every((l) => measure(l, px) <= room)) chosen = { lines, px };
  }
  chosen ??= { lines: wrap(min), px: min };
  set(chosen.lines, chosen.px);
}

// Where each wedge's two playing-field slots sit, in the artwork's own units: centre, size and tilt in degrees.
export function slotGeometry(svg) {
  const [, , width, height] = svg.getAttribute("viewBox").split(/\s+/).map(Number);
  const read = (id) => {
    const r = svg.querySelector(`#${id}`);
    if (!r) return null;
    const [x, y, w, h] = ["x", "y", "width", "height"].map((a) => Number(r.getAttribute(a)));
    const turn = /rotate\(\s*(-?[\d.]+)/.exec(r.getAttribute("transform") ?? "");
    return { cx: x + w / 2, cy: y + h / 2, w, h, angle: turn ? Number(turn[1]) : 0 };
  };
  const wedges = [];
  for (let i = 0; svg.querySelector(`#wedge-${i}-buzzword-text`); i += 1) {
    wedges.push({ arenas: [read(`wedge-${i}-arena-left-slot`), read(`wedge-${i}-arena-right-slot`)], buzzword: read(`wedge-${i}-buzzword-slot`) });
  }
  return { width, height, wedges };
}
