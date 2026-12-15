import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("a printed deck ends with a credits sheet naming each picture's maker and licence", async ({ page }) => {
  await go(page, "/");
  await page.evaluate(() => localStorage.setItem("gc:v1:deck", JSON.stringify([{ id: "d1", name: "Credits test", type: "challenge", card_ids: ["challenge-09", "challenge-12"], updated_at: new Date().toISOString() }])));
  await go(page, "/print?deck=d1");
  await expect(page.locator(".sheet.credits")).toBeVisible();
  await expect(page.locator(".sheet.credits")).toContainText("Growth Lock-In");
  await expect(page.locator(".sheet.credits")).toContainText("Thomas Cole");
  await expect(page.locator(".sheet.credits")).toContainText("Public domain");
  await expect(page.locator(".sheet.credits")).toContainText("Hogarth");
});

test("the wildcard effects page lists a proposed mechanic for moderators", async ({ page }) => {
  await go(page, "/");
  await page.evaluate(() => localStorage.setItem("gc:v1:card", JSON.stringify([{ id: "my-wild", type: "wildcard", title: "Storm", text: "A storm.", tags: [], in_game_effect: "Something odd.", mechanic_proposal: "Swap the sides for one move.", visibility: "me", status: "private", updated_at: new Date().toISOString() }])));
  await go(page, "/wildcards");
  await expect(page.locator("#proposed")).toContainText("Swap the sides for one move.");
  await page.locator("#proposed").getByRole("button", { name: "Add to the menu" }).click();
  await expect(page.getByRole("status")).toContainText("shared version");
});
