// Serves build-static/ under a subfolder, the way the shared host will, so the site can be checked before it is uploaded.
//   node scripts/serve-static.mjs [--base /game-commons-platform-prototype] [--port 4173]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../build-static");
const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const base = String(flag("--base", "/game-commons-platform-prototype")).replace(/\/+$/, "");
const port = Number(flag("--port", 4173));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain" };

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    let p = decodeURIComponent(url.pathname);
    if (base && p !== base && !p.startsWith(base + "/")) {
      res.writeHead(404).end("Outside the site folder");
      return;
    }
    p = p.slice(base.length) || "/";
    let file = path.join(root, p);
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      // Like Apache: a folder without a trailing slash is redirected, and a folder shows its index.html.
      if (!p.endsWith("/")) {
        res.writeHead(301, { location: `${base}${p}/${url.search}` }).end();
        return;
      }
      file = path.join(file, "index.html");
    }
    if (!fs.existsSync(file)) {
      res.writeHead(404, { "content-type": TYPES[".html"] }).end(fs.existsSync(path.join(root, "404.html")) ? fs.readFileSync(path.join(root, "404.html")) : "Not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream" }).end(fs.readFileSync(file));
  })
  .listen(port, () => console.log(`http://localhost:${port}${base}/`));
