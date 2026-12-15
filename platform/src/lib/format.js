// Helpers shared by server and client code.
import { assetUrl } from "./paths.js";

export function formatClock(seconds) {
  if (seconds == null) return "";
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, "0");
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

// "1:58:00", "31:37" or plain seconds -> seconds; null when it cannot be read.
export function parseClock(value) {
  const text = String(value ?? "").trim();
  if (!text) return null;
  if (/^\d+$/.test(text)) return Number(text);
  const parts = text.split(":").map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  return parts.reduce((total, n) => total * 60 + n, 0);
}

export function fileUrl(path) {
  if (path?.startsWith("data:")) return path;
  return path ? assetUrl(`/files/${path.split("/").map(encodeURIComponent).join("/")}`) : null;
}

export function sessionFileUrl(slug, name) {
  return name ? fileUrl(`sessions/${slug}/${name}`) : null;
}

// A deep link into the video platform at a given time, for people who prefer to watch there.
export function watchUrl(recordingUrl, seconds) {
  if (!recordingUrl || seconds == null) return recordingUrl || null;
  const url = new URL(recordingUrl);
  url.searchParams.set("t", `${Math.round(seconds)}s`);
  return url.toString();
}

// The dice rule: success when the roll is at most the audience score.
export function moveOutcome(move) {
  if (move.dice_roll == null || move.score == null) return null;
  return move.dice_roll <= move.score ? "success" : "fail";
}

export const TYPE_LABEL = { challenge: "Challenge", intervention: "Intervention", wildcard: "Wildcard" };

const FORMAT_LABEL = { online: "Online", in_person: "In person", hybrid: "Hybrid" };

// "2024-12-14 · Online, Regen Alliances unconference": the format is dropped when the location already says it.
export function sessionLine(s, formatLabel = (f) => FORMAT_LABEL[f]) {
  const english = FORMAT_LABEL[s.format];
  const label = formatLabel(s.format);
  const redundant = s.location && english && s.location.toLowerCase().startsWith(english.toLowerCase());
  return [s.date, redundant ? null : label, s.location].filter(Boolean).join(" · ");
}

export function slugify(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
