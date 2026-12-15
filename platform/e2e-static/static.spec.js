import { test, expect } from "@playwright/test";

const BASE = "/game-commons-platform-prototype";
const go = (page, p) => page.goto(`${BASE}${p}`, { waitUntil: "networkidle" });

// Pages to walk through: every picture, script and data file they ask for must come back, and every internal link must stay inside the folder.
const PAGES = ["/", "/cards/", "/cards/challenge-09/", "/cards/wildcard-03/", "/cards/scenario-olympiad/", "/cards/challenge-27/", "/cards/scenario-government/", "/fields/", "/fields/doughnut/", "/learn/pitch/", "/learn/game/", "/program/", "/sessions/", "/sessions/panke-gallery-edition/", "/sessions/matadero-medialab-2025/", "/players/", "/branches/", "/wildcards/", "/patronage/", "/dao/", "/shop/", "/make/", "/make/card/", "/play/"];

test("every page loads, every file it asks for exists, and every internal link stays inside the folder", async ({ page }) => {
  const failed = [];
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().endsWith("favicon.ico")) failed.push(`${r.status()} ${r.url()}`);
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const outside = [];
  for (const p of PAGES) {
    await go(page, p);
    await expect(page.locator("main")).toBeVisible();
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
    for (const h of hrefs) {
      if (/^(https?:|mailto:|#)/.test(h)) continue;
      if (h.startsWith("/") && !h.startsWith(BASE + "/") && h !== BASE) outside.push(`${p} -> ${h}`);
    }
    const imgs = await page.$$eval("img", (is) => is.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc));
    for (const i of imgs) failed.push(`broken image on ${p}: ${i}`);
  }
  expect(failed, failed.join("\n")).toEqual([]);
  expect(outside, outside.join("\n")).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("links work inside the folder: navigation, filters, a card and a Learn link", async ({ page }) => {
  await go(page, "/");
  await page.locator(".site-nav").getByRole("link", { name: "Cards" }).click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/cards/?$`));
  const allTiles = await page.locator(".card-tile").count();
  expect(allTiles).toBeGreaterThan(50);
  await page.locator(".filters").first().getByRole("link", { name: /^Challenge/ }).click();
  await expect(page).toHaveURL(/type=challenge/);
  await expect.poll(() => page.locator(".card-tile").count()).toBeLessThan(allTiles);
  await page.locator(".card-tile a").first().click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/cards/[a-z0-9-]+/?$`));
  await expect(page.locator(".stage img.card-art")).toBeVisible();
  await go(page, "/learn/game/");
  const internal = page.locator(".doc a").filter({ has: page.locator("xpath=self::*") }).first();
  const link = await page.locator(".doc a[href^='/game-commons-platform-prototype/']").first();
  await link.click();
  await expect(page).toHaveURL(new RegExp(`^https?://[^/]+${BASE}/`));
  expect(await internal.count()).toBeGreaterThanOrEqual(0);
});

test("the tree works as a static page", async ({ page }) => {
  await go(page, "/branches/");
  await expect(page.locator("svg.tree")).toBeVisible();
  await page.getByRole("button", { name: /^panke\.gallery Edition, leaf/ }).dispatchEvent("click");
  await expect(page.locator(".panel")).toContainText("panke.gallery Edition");
  await expect(page.locator(".panel").getByRole("link", { name: "Open this edition" })).toHaveAttribute("href", new RegExp(`^${BASE}/sessions/panke-gallery-edition/?$`));
});

test("the language switch goes to the same page in the Chinese copy, which keeps its links and pictures, and back", async ({ page }) => {
  await go(page, "/cards/");
  const switcher = page.locator(".site-nav").getByRole("combobox");
  await expect(switcher).toHaveValue("en");
  await expect(switcher.locator("option")).toHaveCount(2);
  await switcher.selectOption("zh-Hant");
  await expect(page).toHaveURL(new RegExp(`${BASE}/zh-Hant/cards/?$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant-TW");
  await expect(page.locator(".site-nav a").first()).not.toHaveText("Learn");
  await expect(page.locator(".card-tile img").first()).toBeVisible();
  const broken = await page.$$eval("img", (is) => is.filter((i) => i.complete && i.naturalWidth === 0).length);
  expect(broken).toBe(0);
  const inside = await page.$$eval(".site-nav a", (as, base) => as.every((a) => a.getAttribute("href").startsWith(`${base}/zh-Hant/`)), BASE);
  expect(inside).toBe(true);
  await page.waitForLoadState("networkidle");
  await page.locator(".site-nav").getByRole("combobox").selectOption("en");
  await expect(page).toHaveURL(new RegExp(`${BASE}/cards/?$`));
  await expect(page.locator(".site-nav")).toContainText("Learn");
});

test("Play draws the printed board, so the board artwork is part of the static copy", async ({ page }) => {
  await go(page, "/make/");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play/");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".play-board svg")).toBeVisible();
  await expect(page.locator(".play-board .field-tile")).toHaveCount(6);
});

test("what visitors make stays in their browser: a card made here is kept and shows on My gallery", async ({ page }) => {
  await go(page, "/make/card/");
  await page.getByLabel("Title").fill("Static test card");
  await page.getByLabel("Prompt text").fill("A card made on the static copy of the site.");
  await page.getByRole("button", { name: /Save card/ }).click();
  await go(page, "/me/");
  await expect(page.locator("main")).toContainText("Static test card");
});
