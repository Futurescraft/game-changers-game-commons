import { test, expect } from "@playwright/test";
import fs from "node:fs";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

async function startExampleGame(page) {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".board-box")).toBeVisible();
}

async function playOneMove(page) {
  await page.locator(".pick-grid button").first().click();
  await page.locator(".field-tile:not([disabled])").first().click();
  await page.getByRole("button", { name: "Play card" }).click();
  await page.getByRole("button", { name: "Performance finished: audience vote" }).click();
  await page.locator(".dice-row").getByRole("button", { name: "4", exact: true }).click();
  await page.getByRole("button", { name: "Roll the die" }).click();
}

async function exportedDraft(page) {
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export session draft" }).click()]);
  return JSON.parse(fs.readFileSync(await download.path(), "utf8"));
}

test("the facilitator's Start and Stop time-stamp the moves, and the exported draft carries the times", async ({ page }) => {
  page.on("dialog", (d) => d.accept());
  await startExampleGame(page);
  await expect(page.getByLabel("Facilitator")).toContainText("Start the session to time-stamp the game");
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByRole("timer", { name: "Session time" })).toBeVisible();
  await expect(page.getByLabel("Facilitator")).toContainText("Session running.");

  await playOneMove(page);
  await expect(page.locator(".game-log")).toContainText("0:00:");

  const draft = await exportedDraft(page);
  expect(draft.timing.source).toBe("facilitator-clock");
  expect(draft.timing.recording).toBeNull();
  const move = draft.moves.moves[0];
  expect(move.start_seconds).toBeGreaterThanOrEqual(0);
  expect(move.end_seconds).toBeGreaterThanOrEqual(move.start_seconds);
  expect(move.provenance.notes[0]).toContain("session clock");

  await page.getByRole("button", { name: "Stop session" }).click();
  await expect(page.getByLabel("Facilitator")).toContainText("Session stopped");
  await expect(page.getByRole("button", { name: "Start session" })).toHaveCount(0);
  const after = await exportedDraft(page);
  expect(after.timing.duration_seconds).toBeGreaterThanOrEqual(0);
});

test("a game played without starting the clock exports with no times", async ({ page }) => {
  await startExampleGame(page);
  await playOneMove(page);
  const draft = await exportedDraft(page);
  expect(draft.timing).toBeNull();
  expect(draft.moves.moves[0].start_seconds).toBeNull();
});

test("a recording from another device can be lined up by saying how many seconds earlier it started", async ({ page }) => {
  await startExampleGame(page);
  await page.getByLabel("I am recording somewhere else").check();
  await page.getByLabel("My recording started this many seconds before I pressed Start").fill("20");
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByLabel("Facilitator")).toContainText("timed to your own recording");
  await playOneMove(page);
  const draft = await exportedDraft(page);
  expect(draft.timing.recording.source).toBe("external");
  expect(draft.timing.recording.offset_seconds).toBe(20);
  expect(draft.moves.moves[0].start_seconds).toBeGreaterThanOrEqual(20);
});
