// Parses WebVTT/SRT cue blocks into [{ start, end, text }] (seconds).
const CUE = /(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/;

function seconds(stamp) {
  const [h, m, s] = stamp.replace(",", ".").split(":");
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

export function parseVtt(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const cues = [];
  for (let i = 0; i < lines.length; i += 1) {
    const match = lines[i].match(CUE);
    if (!match) continue;
    const words = [];
    i += 1;
    while (i < lines.length && lines[i].trim() !== "" && !CUE.test(lines[i])) {
      words.push(lines[i].trim());
      i += 1;
    }
    i -= 1;
    if (words.length) cues.push({ start: seconds(match[1]), end: seconds(match[2]), text: words.join(" ") });
  }
  return cues;
}
