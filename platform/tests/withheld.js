import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/server/config.js";

// Pictures listed under /assets/ in the repository's .gitignore are withheld until their rights are cleared.
const ignoreFile = path.resolve(config.dataDir, "../.gitignore");
const withheld = new Set(
  fs.existsSync(ignoreFile)
    ? fs.readFileSync(ignoreFile, "utf8").split(/\r?\n/).filter((l) => l.startsWith("/assets/")).map((l) => l.slice(1))
    : [],
);

// True when the picture is on disk or is deliberately withheld from the repository.
export const pictureAvailable = (assetsDir, image) => {
  const rel = image.replace(/^assets\//, "");
  return fs.existsSync(path.join(assetsDir, ...rel.split("/"))) || withheld.has(`assets/${rel}`);
};
