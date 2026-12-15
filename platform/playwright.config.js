import { defineConfig } from "@playwright/test";

// Drives the real site in Microsoft Edge (already on Windows) or Chrome, so no browser download is needed.
// Run with `npm run test:e2e`. It starts the dev server if one is not already running on the port (5173, or GC_PORT when several runs go at once).
const port = process.env.GC_PORT || 5173;
export default defineConfig({
  testDir: "e2e",
  timeout: 30000,
  workers: 1,
  use: { baseURL: `http://localhost:${port}`, channel: process.env.GC_BROWSER || "msedge" },
  webServer: { command: `npm run dev -- --port ${port}`, url: `http://localhost:${port}/healthz`, reuseExistingServer: true, timeout: 60000 }
});
