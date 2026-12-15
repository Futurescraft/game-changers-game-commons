// Gives an edited, speaker-labelled transcript the times of an auto-generated one (YouTube SRT).
// The edited text is used wherever it follows what was actually said; where it diverges, the spoken (auto) text is kept.

const SPEAKER = /^(Rok|Max|Ela|Philip|Laura|Beth|Yael|Peerticipant|Audience member|Team Capitalism|Team Commonism)(?:\s*\[[^\]]*\])?\s*:\s*(.*)$/;
const PLAYERS = ["Max Haiven", "Ela Kagel", "Philip Horst", "Laura Lotti", "Beth McCarthy", "Yael Sherill"];

export function parseSrt(text) {
  const out = [];
  for (const block of text.replace(/\r\n/g, "\n").split(/\n\n+/)) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const at = lines.findIndex((l) => l.includes("-->"));
    if (at < 0) continue;
    const [a, b] = lines[at].split("-->").map((s) => s.trim());
    out.push({ start: clock(a), end: clock(b), text: lines.slice(at + 1).join(" ") });
  }
  return out;
}

function clock(stamp) {
  const [h, m, s] = stamp.replace(",", ".").split(":");
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

export function vttClock(seconds) {
  const ms = Math.round(seconds * 1000);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
}

// Words for matching: lower case, no punctuation, hyphens split, bracketed asides dropped.
export function tokens(text) {
  return text
    .replace(/\[[^\]]*\]/g, " ")
    .toLowerCase()
    .replace(/(\w)\s+(['’])(\w)/g, "$1$2$3")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\u00e0-\u024f]+/g, " ")
    .split(" ")
    .filter(Boolean);
}

function tidy(text) {
  return text
    .replace(/(\w) (['’])(\w)/g, "$1$2$3")
    .replace(/(\w) -(\w)/g, "$1-$2")
    .replace(/(\w)- (\w)/g, "$1-$2")
    .replace(/([“(\[]) /g, "$1")
    .replace(/ ([”)\]])/g, "$1")
    .replace(/ ([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

// Utterances of the edited transcript, each with the section (move, lightning round, ...) it belongs to.
export function parseEdited(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
  const start = lines.findIndex((l) => /^PLAYER INTRODUCTIONS$/.test(l));
  const sections = [{ kind: "intro" }];
  const utterances = [];
  let section = 0;
  let introFor = null;
  let inIntros = false;
  for (const line of lines.slice(Math.max(0, lines.findIndex((l) => l === "GENERAL INTRODUCTION")))) {
    let m;
    if ((m = line.match(/^Move (\d+): Team (Capitalism|Commonism)$/))) {
      sections.push({ kind: "move", n: Number(m[1]), team: m[2].toLowerCase() });
      section = sections.length - 1;
      inIntros = false;
      continue;
    }
    if ((m = line.match(/^Move (\d+): Lightning round$/))) {
      sections.push({ kind: "lightning", n: Number(m[1]) });
      section = sections.length - 1;
      continue;
    }
    if (/^Wheel of speculative fortune/i.test(line)) {
      sections.push({ kind: "wheel" });
      section = sections.length - 1;
      continue;
    }
    if (/^Comment from a Peerticipant/i.test(line)) {
      sections.push({ kind: "comment" });
      section = sections.length - 1;
      continue;
    }
    if (line === "PLAYER INTRODUCTIONS") { inIntros = true; continue; }
    if (/^(INTRODUCTION TO THE PLAYING FIELDS|THE RULES OF PEERTICIPATION|PROCEEDINGS)$/.test(line)) { inIntros = false; continue; }
    if (inIntros) {
      const player = PLAYERS.find((p) => p === line);
      if (player) introFor = player.split(" ")[0];
      else if (introFor && line.length > 120) {
        utterances.push({ speaker: introFor, text: tidy(line), section: 0 });
        introFor = null;
      }
      continue;
    }
    if ((m = line.match(SPEAKER))) {
      const speaker = m[1].startsWith("Team") ? m[1] : m[1];
      utterances.push({ speaker, text: tidy(m[2]), section });
    }
  }
  return { sections, utterances: utterances.filter((u) => u.text) };
}

// Longest chain of matches that keeps both transcripts in order.
function longestChain(pairs) {
  const tails = [];
  const prev = new Array(pairs.length).fill(-1);
  const tailIndex = [];
  pairs.forEach(([, s], i) => {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < s) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = s;
    tailIndex[lo] = i;
    prev[i] = lo > 0 ? tailIndex[lo - 1] : -1;
  });
  const chain = [];
  for (let i = tailIndex[tails.length - 1]; i >= 0; i = prev[i]) chain.push(pairs[i]);
  return chain.reverse();
}

const NOISE = /\[[^\]]*\]/g;

export function buildTimedTranscript({ srtText, editedText, minCoverage = 0.5, maxChars = 210 }) {
  const srt = parseSrt(srtText).map((c) => ({ ...c, text: c.text.replace(NOISE, " ").replace(/\s+/g, " ").trim() }));

  // spoken words with an estimated time each
  const spoken = [];
  srt.forEach((c) => {
    const ws = tokens(c.text);
    ws.forEach((w, i) => spoken.push({ w, t: c.start + ((i + 0.5) / ws.length) * (c.end - c.start) }));
  });
  const N = 4;
  const index = new Map();
  for (let i = 0; i + N <= spoken.length; i += 1) {
    const key = spoken.slice(i, i + N).map((x) => x.w).join(" ");
    (index.get(key) ?? index.set(key, []).get(key)).push(i);
  }

  const { sections, utterances } = parseEdited(editedText);

  // edited words, remembering which display word each token came from
  const edited = [];
  utterances.forEach((u, ui) => {
    u.words = u.text.split(" ");
    u.firstToken = edited.length;
    u.wordToken = u.words.map((word) => {
      const at = edited.length;
      tokens(word).forEach((w) => edited.push({ w, ui }));
      return at;
    });
    u.tokenCount = edited.length - u.firstToken;
  });

  const pairs = [];
  for (let e = 0; e + N <= edited.length; e += 1) {
    if (edited[e].ui !== edited[e + N - 1].ui) continue;
    const key = edited.slice(e, e + N).map((x) => x.w).join(" ");
    const hits = index.get(key);
    if (hits && hits.length <= 6) hits.forEach((s) => pairs.push([e, s]));
  }
  pairs.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const chain = longestChain(pairs);

  const time = new Array(edited.length).fill(null);
  const covered = new Array(edited.length).fill(false);
  chain.forEach(([e, s]) => {
    for (let k = 0; k < N; k += 1) {
      time[e + k] = spoken[s + k].t;
      covered[e + k] = true;
    }
  });

  const aligned = [];
  utterances.forEach((u) => {
    const slice = covered.slice(u.firstToken, u.firstToken + u.tokenCount);
    u.coverage = u.tokenCount ? slice.filter(Boolean).length / u.tokenCount : 0;
    u.aligned = u.coverage >= minCoverage && slice.filter(Boolean).length >= 2 * N;
    if (u.aligned) aligned.push(u);
  });

  // fill in times between anchors at a steady pace; clamp so time never runs backwards
  let last = 0;
  aligned.forEach((u) => {
    const idx = Array.from({ length: u.tokenCount }, (_, i) => u.firstToken + i);
    const anchors = idx.filter((i) => time[i] != null);
    const rate = 2.6;
    const first = anchors[0];
    const final = anchors.at(-1);
    idx.forEach((i) => {
      if (time[i] != null) return;
      if (i < first) time[i] = time[first] - (first - i) / rate;
      else if (i > final) time[i] = time[final] + (i - final) / rate;
      else {
        let a = i - 1;
        while (time[a] == null) a -= 1;
        let b = i + 1;
        while (time[b] == null) b += 1;
        time[i] = time[a] + ((time[b] - time[a]) * (i - a)) / (b - a);
      }
    });
    idx.forEach((i) => {
      time[i] = Math.max(time[i], last);
      last = time[i];
    });
    u.start = time[u.firstToken];
    u.end = time[u.firstToken + u.tokenCount - 1] + 0.5;
  });

  // cues from aligned utterances
  const cues = [];
  aligned.forEach((u) => {
    const sentences = u.text.match(/[^.!?…]+(?:[.!?…]+["”’)]*|$)\s*/g)?.map((s) => s.trim()).filter(Boolean) ?? [u.text];
    const groups = [];
    let current = [];
    sentences.forEach((s) => {
      if (current.length && current.join(" ").length + s.length > maxChars) {
        groups.push(current);
        current = [];
      }
      current.push(s);
    });
    if (current.length) groups.push(current);
    let wordAt = 0;
    groups.forEach((g, gi) => {
      const text = g.join(" ");
      const startWord = wordAt;
      wordAt += text.split(" ").length;
      const startToken = u.wordToken[Math.min(startWord, u.words.length - 1)];
      cues.push({ start: time[startToken], end: null, text: gi === 0 ? `${u.speaker}: ${text}` : text, edited: true, utterance: u });
    });
    cues.at(-1).end = u.end;
  });

  // the spoken text for stretches the edited text does not cover
  const intervals = aligned.map((u) => [u.start - 0.5, u.end + 0.5]);
  let overlap = 0;
  const raw = [];
  srt.forEach((c) => {
    if (!c.text || tokens(c.text).length < 2) return;
    while (overlap < intervals.length && intervals[overlap][1] < c.start) overlap += 1;
    const hit = intervals.some(([a, b]) => c.start < b && c.end > a);
    if (!hit) raw.push(c);
  });
  let block = null;
  raw.forEach((c) => {
    if (block && c.start - block.end < 2 && block.text.length < 140) {
      block.text += ` ${c.text}`;
      block.end = c.end;
    } else {
      if (block) cues.push(block);
      block = { start: c.start, end: c.end, text: c.text, edited: false };
    }
  });
  if (block) cues.push(block);

  cues.sort((a, b) => a.start - b.start);
  cues.forEach((c, i) => {
    const next = cues[i + 1]?.start;
    if (c.end == null || (next != null && c.end > next)) c.end = next ?? c.start + 3;
    if (c.end <= c.start) c.end = c.start + 0.5;
  });

  // when each section of the edited transcript was spoken
  const times = sections.map(() => ({ start: null, end: null }));
  aligned.forEach((u) => {
    const t = times[u.section];
    t.start = t.start == null ? u.start : Math.min(t.start, u.start);
    t.end = t.end == null ? u.end : Math.max(t.end, u.end);
  });

  return {
    cues,
    sections: sections.map((s, i) => ({ ...s, ...times[i] })),
    stats: {
      spokenWords: spoken.length,
      editedUtterances: utterances.length,
      alignedUtterances: aligned.length,
      alignedWords: aligned.reduce((n, u) => n + u.tokenCount, 0),
      editedWords: edited.length,
      editedCues: cues.filter((c) => c.edited).length,
      spokenCues: cues.filter((c) => !c.edited).length
    },
    unaligned: utterances.filter((u) => !u.aligned).map((u) => ({ speaker: u.speaker, coverage: Number(u.coverage.toFixed(2)), text: u.text.slice(0, 70) }))
  };
}

// True when the quote's words appear in the edited text as one unbroken run.
export function containsQuote(editedText, quote) {
  const hay = tokens(editedText.replace(/\\?\*Normal;heading[\s\S]*$/, ""));
  const needle = tokens(quote);
  if (!needle.length) return false;
  for (let i = 0; i + needle.length <= hay.length; i += 1) {
    if (needle.every((w, k) => hay[i + k] === w)) return true;
  }
  return false;
}

export function cuesToVtt(cues) {
  const body = cues.map((c) => `${vttClock(c.start)} --> ${vttClock(c.end)}\n${c.text}`).join("\n\n");
  return `WEBVTT\n\n${body}\n`;
}
