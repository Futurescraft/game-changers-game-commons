// Text helpers shared by migration and (later) the detect step.

export function normalizeText(value) {
  return (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(value) {
  return (value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// "1:58:00" / "31:37" -> seconds
export function parseClock(value) {
  const parts = String(value || "").trim().split(":").map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some(Number.isNaN)) return null;
  return parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0] * 3600 + parts[1] * 60 + parts[2];
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

export function youtubeId(url) {
  const m = String(url || "").match(/[?&]v=([\w-]{11})/) || String(url || "").match(/youtu\.be\/([\w-]{11})/);
  return m ? m[1] : null;
}

export function timestampFromUrl(url) {
  const m = String(url || "").match(/[?&]t=(\d+)s?/);
  return m ? Number(m[1]) : null;
}

// RTF exports from Google Docs put one word per paragraph; this rebuilds readable paragraphs.
export function rtfToText(rtf) {
  const body = rtf.slice(Math.max(0, rtf.indexOf("\\pard")));
  return body
    .replace(/\\par[d]?/gi, "\n")
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\u(-?\d+)\??/g, (_, n) => String.fromCharCode((Number(n) + 65536) % 65536))
    .replace(/\\[a-zA-Z]+-?\d* ?/g, "")
    .replace(/[{}]/g, "")
    .replace(/\r/g, "");
}

function tidyCueText(words) {
  return words
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/([a-z])-\s+([a-z])/gi, "$1-$2")
    .replace(/([’'])\s+(?=(s|t|ll|re|ve|d|m)\b)/gi, "$1")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();
}

const CUE_RE = /(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/;

function srtSeconds(value) {
  const [h, m, s] = value.replace(",", ".").split(":");
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

// Cue-formatted text (SRT-style) -> [{start, end, text}]
export function parseCues(text) {
  const lines = text.split("\n").map((l) => l.trim());
  const cues = [];
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(CUE_RE);
    if (!m) continue;
    const words = [];
    i += 1;
    while (i < lines.length && !CUE_RE.test(lines[i])) {
      if (lines[i] && !/^\d+$/.test(lines[i])) words.push(lines[i]);
      i += 1;
    }
    i -= 1;
    const cueText = tidyCueText(words);
    if (cueText) cues.push({ start: srtSeconds(m[1]), end: srtSeconds(m[2]), text: cueText });
  }
  return cues;
}

function vttTime(seconds) {
  const ms = Math.round(seconds * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
  return `${h}:${m}:${s}.${String(ms % 1000).padStart(3, "0")}`;
}

export function cuesToVtt(cues) {
  const blocks = cues.map((c) => `${vttTime(c.start)} --> ${vttTime(c.end)}\n${c.text}`);
  return `WEBVTT\n\n${blocks.join("\n\n")}\n`;
}

export function parseVtt(vtt) {
  return parseCues(vtt.replace(/^WEBVTT.*\n/, ""));
}

// Untimed e-zine style transcript: collapse the word-per-line layout into paragraphs.
export function untimedParagraphs(text) {
  return text
    .split(/\n{3,}/)
    .map((block) => tidyCueText(block.split("\n").map((l) => l.trim()).filter(Boolean)))
    .filter(Boolean)
    .join("\n\n");
}
