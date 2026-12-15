// Uploads build-static/ to the shared host over SFTP. Nothing outside the target folder is touched.
//   node scripts/deploy-sftp.mjs [--dry-run] [--only=prefix,prefix] [--full] [--verify] [--verify-only] [--prune]
// Only files that changed since the last successful upload are sent (their hashes are kept in .deploy-manifest.json, which holds no secrets),
// several at a time. --full sends everything. The slow comparison of the whole remote folder runs only with --verify, --verify-only or --prune,
// so leave those off for ordinary deploys. --dry-run lists what would be sent. --only=files/assets/cards/X,sessions/y/ sends just the files whose
// path in build-static starts with one of the prefixes (for a changed picture or page when nothing else changed).
// Environment (nothing else is written to disk):
//   FTP_HOST, FTP_USER, FTP_PASSWORD
//   FTP_REMOTE  full path ending in /game-commons-platform-prototype
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import SftpClient from "ssh2-sftp-client";

const here = path.dirname(fileURLToPath(import.meta.url));
const local = path.resolve(here, "../build-static");
const manifestFile = path.resolve(here, "../.deploy-manifest.json");
const args = process.argv.slice(2);
const dry = args.includes("--dry-run");
const verifyOnly = args.includes("--verify-only");
const full = args.includes("--full");
const check = verifyOnly || args.includes("--verify") || args.includes("--prune");
const CONCURRENCY = 6;
const remote = String(process.env.FTP_REMOTE || "").replace(/\/+$/, "");

if (!fs.existsSync(path.join(local, "index.html"))) {
  console.error("There is no build yet. Run: npm run build:static");
  process.exit(1);
}
if (!remote.endsWith("/game-commons-platform-prototype")) {
  console.error("Set FTP_REMOTE to a full path ending in /game-commons-platform-prototype.");
  process.exit(1);
}

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(p);
  }
})(local);
const rel = (f) => path.relative(local, f).split(path.sep).join("/");
const only = (args.find((a) => a.startsWith("--only=")) ?? "").slice(7).split(",").filter(Boolean);
const wanted = (f) => !only.length || only.some((p) => rel(f).startsWith(p));
const total = files.reduce((n, f) => n + fs.statSync(f).size, 0);
console.log(`${files.length} files, ${(total / 1048576).toFixed(1)} MB, to ${remote}${only.length ? ` (only ${only.join(", ")})` : ""}`);
const hashOf = (f) => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex");
const readManifest = () => {
  try {
    const m = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
    return m.remote === remote && !full ? m.files : {};
  } catch { return {}; /* no manifest yet: everything is sent */ }
};
if (dry) {
  const before = readManifest();
  const todo = files.filter((f) => wanted(f) && before[rel(f)] !== hashOf(f));
  console.log(`Dry run: ${todo.length} files would be sent.`);
  todo.slice(0, 25).forEach((f) => console.log("  " + rel(f)));
  process.exit(0);
}

const sftp = new SftpClient();
let failed = false;
try {
  await sftp.connect({ host: process.env.FTP_HOST, username: process.env.FTP_USER, password: process.env.FTP_PASSWORD, readyTimeout: 30000 });
  const hashes = new Map(files.map((f) => [rel(f), hashOf(f)]));
  const before = readManifest();
  if (!verifyOnly) {
    await sftp.mkdir(remote, true);
    const todo = files.filter((f) => wanted(f) && before[rel(f)] !== hashes.get(rel(f)));
    const made = new Set();
    for (const f of todo) {
      const dir = path.posix.dirname(`${remote}/${rel(f)}`);
      if (!made.has(dir)) { await sftp.mkdir(dir, true); made.add(dir); }
    }
    let sent = 0;
    const queue = [...todo];
    await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
      for (let f = queue.shift(); f; f = queue.shift()) {
        await sftp.fastPut(f, `${remote}/${rel(f)}`);
        if (++sent % 50 === 0) console.log(`  ${sent} of ${todo.length} sent`);
      }
    }));
    console.log(`Upload done: ${sent} sent, ${files.length - todo.length} not sent.`);
    // Files that were not part of this upload keep what the manifest said about them.
    const kept = Object.fromEntries(Object.entries(only.length ? before : {}).filter(([k]) => hashes.has(k) && !wanted(path.join(local, k))));
    const sentNow = Object.fromEntries([...hashes].filter(([k]) => wanted(path.join(local, k))));
    fs.writeFileSync(manifestFile, JSON.stringify({ remote, files: { ...kept, ...sentNow } }));
  }
  if (check) {
  // Compare the remote folder with the build: every file present, same size, nothing extra.
  const remoteFiles = new Map();
  async function walkRemote(dir, prefix) {
    for (const e of await sftp.list(dir)) {
      const name = prefix ? `${prefix}/${e.name}` : e.name;
      if (e.type === "d") await walkRemote(`${dir}/${e.name}`, name);
      else remoteFiles.set(name, e.size);
    }
  }
  await walkRemote(remote, "");
  const localMap = new Map(files.map((f) => [rel(f), fs.statSync(f).size]));
  const missing = [...localMap.keys()].filter((k) => !remoteFiles.has(k));
  const wrong = [...localMap].filter(([k, v]) => remoteFiles.has(k) && remoteFiles.get(k) !== v).map(([k]) => k);
  const extra = [...remoteFiles.keys()].filter((k) => !localMap.has(k));
  console.log(`Check: ${localMap.size} local, ${remoteFiles.size} remote, ${missing.length} missing, ${wrong.length} different size, ${extra.length} extra.`);
  [...missing, ...wrong, ...extra].slice(0, 10).forEach((k) => console.log("  " + k));
  if (missing.length || wrong.length) failed = true;
  // Old hashed files from earlier builds: removed only with --prune, and only inside the target folder.
  if (args.includes("--prune") && !failed) {
    for (const k of extra) await sftp.delete(`${remote}/${k}`);
    console.log(`Pruned ${extra.length} old files.`);
  }
  }
} catch (e) {
  console.error("The upload stopped: " + e.message);
  failed = true;
} finally {
  await sftp.end().catch(() => {});
}
process.exitCode = failed ? 1 : 0;
