import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("the playing fields gallery shows every field once, with search and a buzzword filter, and a field page shows related fields", async ({ page }) => {
  await go(page, "/fields");
  const tiles = page.locator(".arena-grid li");
  expect(await tiles.count()).toBeGreaterThan(40);

  await page.getByRole("button", { name: "Care", exact: true }).click();
  await expect(tiles).toHaveCount(6);
  await page.getByRole("button", { name: "All", exact: true }).click();

  await page.getByLabel("Search fields").fill("Community Currency");
  await expect(tiles).toHaveCount(1);
  await tiles.first().locator("a").click();

  await expect(page.getByRole("heading", { name: "Under the same buzzwords" })).toBeVisible();
  expect(await page.locator(".rel").first().locator("li").count()).toBeGreaterThan(3);
  await expect(page.getByRole("heading", { name: "Played together on a wedge" })).toBeVisible();
});

test("an abbreviated field is titled by its full name, which the search finds, and its picture is not repeated", async ({ page }) => {
  await go(page, "/fields");
  await page.getByLabel("Search fields").fill("Decentralised");
  await expect(page.locator(".arena-grid li")).toHaveCount(1);
  await page.locator(".arena-grid li a").click();
  await expect(page.getByRole("heading", { name: "Decentralised Finance", level: 1 })).toBeVisible();
  await expect(page.locator("dl.facts")).toContainText("De-Fi");
  await expect(page.locator(".detail img")).toHaveCount(0);
});
