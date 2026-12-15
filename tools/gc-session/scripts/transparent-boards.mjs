// One-off asset prep: writes board-N-template-transparent.svg next to each board template, with the white
// outside the board turned transparent. White fields inside the board stay white. Originals are not touched.
// Run from tools/gc-session:  node scripts/transparent-boards.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const dir = path.join(root, "assets/board/Wedge");
const SOURCES = [
  "2 wedge board/board-2-template.svg",
  "3, 4 and 6 wedge board/game-commons-board-3/board-3-template.svg",
  "3, 4 and 6 wedge board/game-commons-board-4/board-4-template.svg",
  "3, 4 and 6 wedge board/game-commons-board-6/board-6-template.svg"
];

const OUTSIDE_MIN = 215; // a pixel this light and connected to the image edge is background
const FRINGE_PX = 3; // anti-aliased rim around the outline, softened instead of cut
const FRAME_PX = 4; // width of the image border where stray faint lines are removed outright
const FAINT_MIN = 150; // lighter than this on the frame counts as a stray line, not board outline

const minChannel = (d, i) => Math.min(d[i], d[i + 1], d[i + 2]);

function makeTransparent(png) {
  const { width: w, height: h, data } = png;
  const outside = new Uint8Array(w * h);
  const queue = [];
  const push = (x, y) => {
    const p = y * w + x;
    if (outside[p] || minChannel(data, p * 4) < OUTSIDE_MIN) return;
    outside[p] = 1;
    queue.push(p);
  };
  for (let x = 0; x < w; x += 1) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y += 1) { push(0, y); push(w - 1, y); }
  while (queue.length) {
    const p = queue.pop();
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }

  // Distance (in pixels) from the outside region, capped, to find the rim.
  const near = new Uint8Array(w * h);
  let frontier = [];
  for (let p = 0; p < w * h; p += 1) if (outside[p]) frontier.push(p);
  for (let step = 1; step <= FRINGE_PX; step += 1) {
    const next = [];
    for (const p of frontier) {
      const x = p % w;
      const y = (p - x) / w;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx;
        if (outside[q] || near[q]) continue;
        near[q] = step;
        next.push(q);
      }
    }
    frontier = next;
  }

  let cleared = 0;
  for (let p = 0; p < w * h; p += 1) {
    const i = p * 4;
    const x = p % w;
    const y = (p - x) / w;
    const onFrame = x < FRAME_PX || y < FRAME_PX || x >= w - FRAME_PX || y >= h - FRAME_PX;
    if (outside[p]) {
      data[i + 3] = 0;
      cleared += 1;
    } else if (near[p] && onFrame && minChannel(data, i) >= FAINT_MIN) {
      // Faint grey lines the source artwork has along the image edge, not part of the board.
      data[i + 3] = 0;
      cleared += 1;
    } else if (near[p]) {
      // Colour-to-alpha against white: the lighter the pixel, the more of it was background.
      const alpha = Math.max(0.02, 1 - minChannel(data, i) / 255);
      for (let c = 0; c < 3; c += 1) data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - 255 * (1 - alpha)) / alpha)));
      data[i + 3] = Math.round(alpha * 255);
    }
  }
  return cleared / (w * h);
}

// Centre of each text slot in image coordinates; those must stay opaque.
function slotCentres(svg) {
  return [...svg.matchAll(/<rect id="(wedge-\d+-[a-z-]+-slot)"[^>]*?x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"(?: transform="rotate\((-?[\d.]+) ([\d.]+) ([\d.]+)\)")?/g)]
    .map((m) => ({ id: m[1], x: m[8] ? Number(m[7]) : Number(m[2]) + Number(m[4]) / 2, y: m[8] ? Number(m[8]) : Number(m[3]) + Number(m[5]) / 2 }));
}

for (const rel of SOURCES) {
  const file = path.join(dir, rel);
  const svg = fs.readFileSync(file, "utf8");
  const match = svg.match(/href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/);
  if (!match) throw new Error(`No embedded PNG in ${rel}`);

  const png = PNG.sync.read(Buffer.from(match[1], "base64"));
  const share = makeTransparent(png);

  const slots = slotCentres(svg);
  const covered = slots.filter(({ x, y }) => png.data[(Math.round(y) * png.width + Math.round(x)) * 4 + 3] === 255).length;

  const encoded = PNG.sync.write(png).toString("base64");
  const out = file.replace(/\.svg$/, "-transparent.svg");
  fs.writeFileSync(out, svg.replace(match[1], encoded));
  console.log(`${path.basename(out)}: ${(share * 100).toFixed(1)}% made transparent, ${covered}/${slots.length} text slots still opaque`);
  if (covered !== slots.length) process.exitCode = 1;
}
