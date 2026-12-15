import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("the wildcard effects page lists every mechanic with its versions and numbers", async ({ page }) => {
  await go(page, "/wildcards");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wildcard effects");
  expect(await page.locator("li[id] h3").count()).toBe(23);
  await expect(page.locator("#time-squeeze")).toContainText("Less time to tell the story");
  await expect(page.locator("#sabotage")).toContainText("3 versions");
  await expect(page.locator("table")).toHaveCount(0);
});

test("a regular wildcard shows its default effect and the other effects that could fit, in one mechanics block", async ({ page }) => {
  await go(page, "/cards/wildcard-03");
  const mechanics = page.locator(".mechanics");
  await expect(mechanics).toContainText("Mechanics");
  await expect(mechanics).toContainText("Time Squeeze");
  await expect(mechanics).toContainText("20 seconds");
  await expect(mechanics.getByRole("heading", { name: "Other effects a table can choose" })).toBeVisible();
  await expect(mechanics.locator("li")).toHaveCount(3);
  await expect(mechanics.getByRole("link", { name: "wildcard effects page" })).toHaveAttribute("href", "/wildcards");
});

test("each mechanic links to the cards that use it", async ({ page }) => {
  await go(page, "/wildcards");
  await expect(page.locator("#time-squeeze")).toContainText("Default effect of Infrastructure Collapse");
  await expect(page.locator("#time-squeeze").getByRole("link", { name: "Infrastructure Collapse" })).toHaveAttribute("href", "/cards/wildcard-03");
  await expect(page.locator("#power-up")).toContainText("Default effect of");
  await expect(page.locator("#power-up a[href='/cards/scenario-covid-a']")).toBeVisible();
});

test("the card maker writes a wildcard's rule from a mechanic and its numbers", async ({ page }) => {
  await go(page, "/make/card");
  await page.getByRole("button", { name: "Wildcard" }).click();
  await page.locator("#mechanic").selectOption("time-squeeze");
  await expect(page.locator("#effect")).toHaveValue(/loses? ?20 seconds|20 seconds/);
  await page.locator("#mp-seconds").fill("30");
  await expect(page.locator("#effect")).toHaveValue(/30 seconds/);
  await page.locator("#mp-target").selectOption("both");
  await expect(page.locator("#effect")).toHaveValue(/both teams/);
  await expect(page.locator("#proposal")).toBeVisible();
});
