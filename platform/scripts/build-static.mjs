// Builds the static copy of the site: a folder of plain files that any web host can serve, with no Node, PHP or database.
//   node scripts/build-static.mjs [--base /game-commons-platform-prototype] [--all-assets]
// Output: platform/build-static/ (upload its contents into the folder named by --base on the host).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const platform = path.resolve(here, "..");
const repo = path.resolve(platform, "..");
const out = path.join(platform, "build-static");
const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const base = String(flag("--base", "/game-commons-platform-prototype")).replace(/\/+$/, "");
const allAssets = args.includes("--all-assets");
// One copy of the site per language: English at the root of the folder, the others in a subfolder named by the language code.
const langs = String(flag("--langs", "en,zh-Hant")).split(",").filter(Boolean);
const assetsDir = path.join(repo, "assets");
const sessionsDir = path.join(repo, "data", "sessions");

function runBuild(lang, outDir) {
  const langBase = lang === "en" ? base : `${base}/${lang}`;
  console.log(`Building the ${lang} copy of the static site for ${langBase || "/"} ...`);
  const build = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx", ["vite", "build"], {
    cwd: platform,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env, GC_STATIC: "1", GC_BASE: langBase, GC_ROOT: base, GC_LANG: lang, GC_LANGS: langs.join(","), GC_OUT: path.relative(platform, outDir).split(path.sep).join("/") }
  });
  if (build.status !== 0) {
    console.error(`The ${lang} build failed.`);
    process.exit(build.status ?? 1);
  }
}

if (langs.includes("en")) fs.rmSync(out, { recursive: true, force: true });
for (const lang of langs) {
  if (lang !== "en") fs.rmSync(path.join(out, lang), { recursive: true, force: true });
}
if (langs.includes("en")) runBuild("en", out);

// Pictures: copy the ones the pages mention (or all of them with --all-assets).
const IMAGE = /\.(png|jpe?g|webp|gif|svg)$/i;
const wanted = new Set();
if (allAssets) {
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (IMAGE.test(e.name)) wanted.add("assets/" + path.relative(assetsDir, p).split(path.sep).join("/"));
    }
  })(assetsDir);
} else {
  const refs = [/\/files\/((?:assets|sessions)\/[^"'<>\s?#\\]+)/g, /\b(assets\/[^"'`<>\\?#]+?\.(?:png|jpe?g|webp|gif|svg))/gi];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(html|json|js|css)$/.test(e.name)) {
        const text = fs.readFileSync(p, "utf8");
        for (const re of refs) for (const m of text.matchAll(re)) {
          let ref = m[1];
          try { ref = decodeURIComponent(ref); } catch { /* keep as it is */ }
          if (IMAGE.test(ref)) wanted.add(ref);
        }
      }
    }
  })(out);
}
// Session bundles keep their pictures next to the data, named without a folder in the pages.
// The board artwork is named in code by parts (a folder, then a file), so pages never spell the whole path.
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/template-transparent\.svg$/.test(e.name)) wanted.add("assets/" + path.relative(assetsDir, p).split(path.sep).join("/"));
  }
})(path.join(assetsDir, "board", "Wedge"));
for (const d of fs.existsSync(sessionsDir) ? fs.readdirSync(sessionsDir, { withFileTypes: true }) : []) {
  if (!d.isDirectory()) continue;
  for (const f of fs.readdirSync(path.join(sessionsDir, d.name))) if (IMAGE.test(f)) wanted.add(`sessions/${d.name}/${f}`);
}

let copied = 0;
let bytes = 0;
const missing = [];
for (const ref of wanted) {
  const [root, ...rest] = ref.split("/");
  const from = path.join(root === "assets" ? assetsDir : sessionsDir, ...rest);
  if (!fs.existsSync(from)) { missing.push(ref); continue; }
  const to = path.join(out, "files", root, ...rest);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  copied++;
  bytes += fs.statSync(from).size;
}

// Apache settings for a shared host. Folder URLs end with a slash, and every page is a folder with an index.html.
const htaccessFor = (b) => `# Game Commons platform prototype: a static site. No PHP, Node or database is needed.
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 ${b}/404.html

<IfModule mod_mime.c>
  AddType application/json .json
  AddType image/svg+xml .svg
  AddType text/javascript .js
</IfModule>
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json image/svg+xml
</IfModule>
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/png "access plus 1 hour"
  ExpiresByType image/jpeg "access plus 1 hour"
  ExpiresByType image/svg+xml "access plus 1 hour"
  ExpiresByType text/javascript "access plus 1 week"
  ExpiresByType text/css "access plus 1 week"
</IfModule>
# While this is a prototype, keep it out of search engines. Remove the next two lines to allow indexing.
<IfModule mod_headers.c>
  Header set X-Robots-Tag "noindex, nofollow"
  # Pages and the page data (__data.json, version.json) are checked on every visit, so moving between tabs never shows an old version.
  <FilesMatch "\\.(html|json)$">
    Header unset Expires
    Header set Cache-Control "no-cache"
  </FilesMatch>
  # Files under _app/immutable have a hash in their name and never change.
  SetEnvIf Request_URI "/_app/immutable/" hashed
  Header set Cache-Control "public, max-age=31536000, immutable" env=hashed
</IfModule>
`;
if (langs.includes("en")) fs.writeFileSync(path.join(out, ".htaccess"), htaccessFor(base));

// The other languages are built after the English copy has its pictures, and into their own subfolder. They load pictures from the English copy.
for (const lang of langs.filter((l) => l !== "en")) {
  const dir = path.join(out, lang);
  runBuild(lang, dir);
  fs.writeFileSync(path.join(dir, ".htaccess"), htaccessFor(`${base}/${lang}`));
}

const total = (function sum(d) { return fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? sum(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0); })(out);
const files = (function count(d) { return fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0); })(out);
console.log(`\nDone: ${files} files, ${(total / 1048576).toFixed(1)} MB in ${out}`);
console.log(`Pictures copied: ${copied} (${(bytes / 1048576).toFixed(1)} MB)${missing.length ? `; mentioned but not found: ${missing.length}` : ""}`);
if (missing.length) console.log(missing.slice(0, 15).map((m) => "  missing " + m).join("\n"));
console.log(`Upload the CONTENTS of build-static into the folder ${base || "/"} on the host.`);
