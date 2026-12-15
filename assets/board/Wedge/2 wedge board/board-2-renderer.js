
export const BOARD_2_WEDGE_INDEX_MAP = [
  { index: 0, position: "bottom", orientation: "upright", prefix: "wedge-0" },
  { index: 1, position: "top", orientation: "rotated-180", prefix: "wedge-1" },
];

export async function loadInlineSvg(url, mountEl) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load SVG: ${response.status} ${response.statusText}`);
  }

  const svgMarkup = await response.text();
  mountEl.innerHTML = svgMarkup;
  return mountEl.querySelector("svg");
}

function setText(svgEl, id, value) {
  const node = svgEl.querySelector(`#${id}`);
  if (node) node.textContent = value ?? "";
}

function fitTextToSlot(svgEl, textId, slotId, {
  maxFontSize,
  minFontSize = 12,
  horizontalPadding = 24,
} = {}) {
  const textEl = svgEl.querySelector(`#${textId}`);
  const slotEl = svgEl.querySelector(`#${slotId}`);

  if (!textEl || !slotEl) return;

  const text = textEl.textContent?.trim() ?? "";
  if (!text) return;

  const slotWidth = Number(slotEl.getAttribute("width")) - horizontalPadding * 2;
  const initial = maxFontSize ?? Number(textEl.getAttribute("font-size")) || 22;

  let size = initial;
  textEl.setAttribute("font-size", String(size));

  for (let i = 0; i < 24; i += 1) {
    const box = textEl.getBBox();
    if (box.width <= slotWidth || size <= minFontSize) break;
    size -= 1;
    textEl.setAttribute("font-size", String(size));
  }
}

export function fitWedgeText(svgEl, prefix) {
  fitTextToSlot(svgEl, `${prefix}-buzzword-text`, `${prefix}-buzzword-slot`, {
    maxFontSize: 24,
    minFontSize: 13,
    horizontalPadding: 28,
  });
  fitTextToSlot(svgEl, `${prefix}-arena-left-text`, `${prefix}-arena-left-slot`, {
    maxFontSize: 22,
    minFontSize: 13,
    horizontalPadding: 24,
  });
  fitTextToSlot(svgEl, `${prefix}-arena-right-text`, `${prefix}-arena-right-slot`, {
    maxFontSize: 22,
    minFontSize: 13,
    horizontalPadding: 24,
  });
}

export function fitAllBoard2Text(svgEl) {
  BOARD_2_WEDGE_INDEX_MAP.forEach(({ prefix }) => fitWedgeText(svgEl, prefix));
}

export function updateBoard2Wedge(svgEl, wedgeIndex, wedgeData) {
  const mapping = BOARD_2_WEDGE_INDEX_MAP.find((item) => item.index === wedgeIndex);
  if (!mapping) return;

  const { prefix } = mapping;
  const { buzzword = "", arenaLeft = "", arenaRight = "" } = wedgeData ?? {};

  setText(svgEl, `${prefix}-buzzword-text`, buzzword);
  setText(svgEl, `${prefix}-arena-left-text`, arenaLeft);
  setText(svgEl, `${prefix}-arena-right-text`, arenaRight);

  fitWedgeText(svgEl, prefix);
}

export function updateBoard2Preview(svgEl, wedges = []) {
  updateBoard2Wedge(svgEl, 0, wedges[0] ?? {});
  updateBoard2Wedge(svgEl, 1, wedges[1] ?? {});
}

export function createBoard2State() {
  return [
    { buzzword: "", arenaLeft: "", arenaRight: "" },
    { buzzword: "", arenaLeft: "", arenaRight: "" },
  ];
}
