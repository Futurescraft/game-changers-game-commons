import { defineConfig } from "@playwright/test";

// Checks the static copy of the site (build-static/) served under a subfolder, as the shared host will serve it.
// Set GC_LIVE=https://host to run the same checks against the live site instead of the local copy.
const live = process.env.GC_LIVE;
export default defineConfig({
  testDir: "e2e-static",
  timeout: 60000,
  workers: 1,
  use: { baseURL: live || "http://localhost:4173", channel: "msedge" },
  webServer: live ? undefined : { command: "node scripts/serve-static.mjs --port 4173", url: "http://localhost:4173/game-commons-platform-prototype/", reuseExistingServer: true }
});
