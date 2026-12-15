import { test, expect } from "@playwright/test";
import fs from "node:fs";

test.use({ launchOptions: { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }, permissions: ["microphone"] });

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("the recording starts with the session clock and downloads when the session stops", async ({ page }) => {
  page.on("dialog", (d) => d.accept());
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".board-box")).toBeVisible();

  await page.getByLabel("Record audio on this device").check();
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.getByLabel("Facilitator")).toContainText("recording audio");

  await page.locator(".pick-grid button").first().click();
  await page.locator(".field-tile:not([disabled])").first().click();
  await page.getByRole("button", { name: "Play card" }).click();
  await page.getByRole("button", { name: "Performance finished: audience vote" }).click();
  await page.locator(".dice-row").getByRole("button", { name: "4", exact: true }).click();
  await page.getByRole("button", { name: "Roll the die" }).click();

  await page.getByRole("button", { name: "Back to games" }).click();
  await expect(page.getByRole("alert")).toContainText("Stop the session first");

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Stop session" }).click()]);
  expect(download.suggestedFilename()).toMatch(/-session\.(webm|ogg|m4a)$/);
  const [draftDownload] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export session draft" }).click()]);
  const draft = JSON.parse(fs.readFileSync(await draftDownload.path(), "utf8"));
  expect(draft.timing.recording.source).toBe("browser");
  expect(draft.timing.recording.file).toBe(download.suggestedFilename());
  expect(draft.timing.recording.offset_seconds).toBe(0);
  expect(draft.moves.moves[0].start_seconds).toBeGreaterThanOrEqual(0);
});
