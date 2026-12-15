export const BOARD_6_WEDGE_INDEX_MAP = [
  {
    "index": 0,
    "prefix": "wedge-0",
    "orientationDegrees": -30.0
  },
  {
    "index": 1,
    "prefix": "wedge-1",
    "orientationDegrees": 30.0
  },
  {
    "index": 2,
    "prefix": "wedge-2",
    "orientationDegrees": -90.0
  },
  {
    "index": 3,
    "prefix": "wedge-3",
    "orientationDegrees": -30.0
  },
  {
    "index": 4,
    "prefix": "wedge-4",
    "orientationDegrees": 30.0
  },
  {
    "index": 5,
    "prefix": "wedge-5",
    "orientationDegrees": -90.0
  }
];

export async function loadInlineSvg(url, mountEl) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load SVG: ${response.status} ${response.statusText}`);
  }
  mountEl.innerHTML = await response.text();
  return mountEl.querySelector("svg");
}

function setText(svgEl, id, value) {
  const node = svgEl.querySelector(`#${id}`);
  if (node) node.textContent = value ?? "";
}

function fitTextToSlot(svgEl, textId, slotId, {
  maxFontSize,
  minFontSize = 11,
  horizontalPadding = 18,
} = {}) {
  const textEl = svgEl.querySelector(`#${textId}`);
  const slotEl = svgEl.querySelector(`#${slotId}`);
  if (!textEl || !slotEl) return;

  const text = textEl.textContent?.trim() ?? "";
  if (!text) return;

  const slotWidth = Number(slotEl.getAttribute("width")) - horizontalPadding * 2;
  const initial = maxFontSize ?? Number(textEl.getAttribute("font-size")) || 18;
  let size = initial;
  textEl.setAttribute("font-size", String(size));

  for (let i = 0; i < 30; i += 1) {
    const measured = typeof textEl.getComputedTextLength === "function"
      ? textEl.getComputedTextLength()
      : textEl.getBBox().width;
    if (measured <= slotWidth || size <= minFontSize) break;
    size -= 1;
    textEl.setAttribute("font-size", String(size));
  }
}

export function fitWedgeText(svgEl, prefix) {
  fitTextToSlot(svgEl, `${prefix}-buzzword-text`, `${prefix}-buzzword-slot`, {
    maxFontSize: 17,
    minFontSize: 10,
    horizontalPadding: 18,
  });
  fitTextToSlot(svgEl, `${prefix}-arena-left-text`, `${prefix}-arena-left-slot`, {
    maxFontSize: 14,
    minFontSize: 10,
    horizontalPadding: 14,
  });
  fitTextToSlot(svgEl, `${prefix}-arena-right-text`, `${prefix}-arena-right-slot`, {
    maxFontSize: 14,
    minFontSize: 10,
    horizontalPadding: 14,
  });
}

export function fitAllBoard6Text(svgEl) {
  BOARD_6_WEDGE_INDEX_MAP.forEach(({ prefix }) => fitWedgeText(svgEl, prefix));
}

export function updateBoard6Wedge(svgEl, wedgeIndex, wedgeData) {
  const mapping = BOARD_6_WEDGE_INDEX_MAP.find((item) => item.index === wedgeIndex);
  if (!mapping) return;

  const { prefix } = mapping;
  const {
    buzzword = "",
    arenaLeft = "",
    arenaRight = "",
    arena1 = "",
    arena2 = "",
  } = wedgeData ?? {};

  setText(svgEl, `${prefix}-buzzword-text`, buzzword);
  setText(svgEl, `${prefix}-arena-left-text`, arenaLeft || arena1);
  setText(svgEl, `${prefix}-arena-right-text`, arenaRight || arena2);

  fitWedgeText(svgEl, prefix);
}

export function updateBoard6Preview(svgEl, wedges = []) {
  BOARD_6_WEDGE_INDEX_MAP.forEach(({ index }) => {
    updateBoard6Wedge(svgEl, index, wedges[index] ?? {});
  });
}

export function createBoard6State() {
  return Array.from({ length: 6 }, () => ({
    buzzword: "",
    arenaLeft: "",
    arenaRight: "",
  }));
}
