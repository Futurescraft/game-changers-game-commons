import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { config } from "./config.js";
import { hash, readLock } from "./translate.js";
import { url } from "../paths.js";

// Letters and digits of any script stay, so a heading in Chinese or Spanish still gets an id; plain English headings give the same ids as before.
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

const marked = new Marked({
  gfm: true,
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      return `<h${depth} id="${slugify(text)}">${text}</h${depth}>\n`;
    },
    // Internal links get the base path when the site lives in a subfolder.
    link({ href, title, tokens }) {
      const q = (s) => String(s).replace(/"/g, "&quot;");
      return `<a href="${q(url(href))}"${title ? ` title="${q(title)}"` : ""}>${this.parser.parseInline(tokens)}</a>`;
    }
  }
});

function parse(raw) {
  const m = raw.replace(/^\uFEFF/, "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = Object.fromEntries(
    m[1].split(/\r?\n/).map((line) => {
      const i = line.indexOf(":");
      return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
    })
  );
  return { meta, body: m[2] };
}

// The knowledge commons: short markdown documents in data/knowledge, in file-name order.
// A translation is a file with the same name in data/knowledge/<lang>/, with the same slug. A page without one is shown in English and says so.
// If the English page changed after the translation was last checked (data/translations/<lang>/lock.json), the translation is marked stale.
export function readKnowledge(lang = "en") {
  const dir = path.join(config.dataDir, "knowledge");
  if (!fs.existsSync(dir)) return [];
  const locked = readLock(lang)?.docs;
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      const english = parse(raw);
      const file = lang === "en" ? null : path.join(dir, lang, f);
      const translated = file && fs.existsSync(file) ? parse(fs.readFileSync(file, "utf8")) : null;
      const { meta, body } = translated ?? english;
      const toc = marked
        .lexer(body)
        .filter((t) => t.type === "heading" && t.depth === 2)
        .map((t) => ({ text: t.text.replace(/[*_`]/g, ""), id: slugify(marked.parseInline(t.text)) }));
      return {
        slug: english.meta.slug ?? f.replace(/^\d+-|\.md$/g, ""),
        tab: meta.tab ?? meta.title,
        title: meta.title,
        summary: meta.summary ?? "",
        toc,
        html: marked.parse(body),
        lang: translated ? lang : "en",
        translation: translated ? (meta.translation ?? "machine-made, not yet reviewed") : null,
        stale: Boolean(translated && locked && f in locked && locked[f] !== hash(raw))
      };
    });
}
