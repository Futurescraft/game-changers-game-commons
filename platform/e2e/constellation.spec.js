import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("the cards page ends with a map of themes, and a theme shows which interventions answer which challenges", async ({ page }) => {
  await go(page, "/cards");
  const map = page.locator("#map");
  await expect(map.getByRole("heading", { name: "The constellation of cards" })).toBeVisible();
  const lastCard = await page.locator(".scenario-list").boundingBox();
  expect((await map.boundingBox()).y, "the map is under all the cards").toBeGreaterThan(lastCard.y);
  expect(await map.locator("svg.sky g.theme").count()).toBe(12);
  await expect(map.locator(".panel")).toContainText("cross between themes");

  await map.locator("svg.sky").getByRole("button", { name: /^Platform Power & Surveillance/ }).click();
  await expect(map.locator(".panel")).toContainText("Big tech's hold on infrastructure");
  await expect(map.locator(".panel")).toContainText("Tags that set it apart");
  await expect(map.locator(".detail-view")).toContainText("Platform Realism");
  await expect(map.locator(".node-panel")).toContainText("Select a card");

  await map.getByRole("button", { name: /^Platform Realism, Challenge/ }).click();
  await expect(map.locator(".node-panel")).toContainText("Answered by");
  await expect(map.locator(".node-panel").getByRole("button", { name: "Public Digital Infrastructure" })).toBeVisible();
  await expect(map.locator(".node-panel").getByRole("link", { name: "Open the challenge" })).toHaveAttribute("href", "/cards/sotp-c05");
  await expect(map.locator("svg.detail-svg path.line.on").first()).toBeVisible();

  // An answer can come from another theme: following it opens that theme.
  await map.locator(".node-panel").getByRole("button", { name: "Meeting Points" }).click();
  await expect(map.locator(".detail-view")).toContainText("Open Innovation & Digital Commons");
  await expect(map.locator(".node-panel")).toContainText("in Platform Power & Surveillance");
});

test("a card with no line in its theme says where its link is, or that it is a gap", async ({ page }) => {
  await go(page, "/cards");
  const map = page.locator("#map");
  await map.locator("svg.sky").getByRole("button", { name: /^Captured & Fragmented Institutions/ }).click();
  const detail = map.locator(".detail-view");
  await expect(detail).toContainText("No line in this theme");
  await expect(detail.locator("svg.detail-svg")).toContainText("Governance Discontent");
  await expect(detail.locator("svg.detail-svg")).toContainText("Answered in Who Gets a Say");
  await expect(detail.locator("details")).toHaveCount(0);
});

test("on a narrow screen a theme is a list, each challenge with what answers it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await go(page, "/cards");
  const map = page.locator("#map");
  await map.locator("svg.sky").getByRole("button", { name: /^Who Gets a Say/ }).click();
  await expect(map.locator("svg.detail-svg")).toBeHidden();
  const list = map.locator(".as-list");
  await expect(list).toContainText("The Loudest Voice");
  await expect(list).toContainText("Answered by: Think Aloud in Small Groups");
});

test("the playing fields page ends with a map of buzzwords and fields, joined by the pairings the board suggests", async ({ page }) => {
  await go(page, "/fields");
  const map = page.locator("#map");
  await expect(map.getByRole("heading", { name: "The map of buzzwords and playing fields" })).toBeVisible();
  const grid = await page.locator(".arena-grid").boundingBox();
  expect((await map.boundingBox()).y, "the map is under the gallery of fields").toBeGreaterThan(grid.y);
  expect(await map.locator("svg.sky g.theme").count()).toBe(10);

  await map.locator("svg.sky").getByRole("button", { name: /^Sharing, Making & Repair/ }).click();
  await expect(map.locator(".detail-view")).toContainText("Skill Sharing");
  await map.getByRole("button", { name: /^Sharing, Buzzword/ }).click();
  await expect(map.locator(".node-panel")).toContainText("Suggested fields");
  await expect(map.locator(".node-panel").getByRole("button", { name: "Digital Inclusion" })).toBeVisible();
  await expect(map.locator(".node-panel")).toContainText("in Digital Systems & Data Power");

  await map.locator(".node-panel").getByRole("button", { name: "Skill Sharing" }).click();
  await expect(map.locator(".node-panel").getByRole("link", { name: "Open the playing field" })).toHaveAttribute("href", "/fields/skill-sharing");
  await expect(map.locator(".node-panel")).toContainText("Suggested under");
});

test("a field paired only with buzzwords of another theme says where, instead of floating unexplained", async ({ page }) => {
  await go(page, "/fields");
  const map = page.locator("#map");
  await map.locator("svg.sky").getByRole("button", { name: /^Digital Systems & Data Power/ }).click();
  const svg = map.locator("svg.detail-svg");
  await expect(svg).toContainText("No line in this theme");
  await expect(svg).toContainText("Data Sharing");
  await expect(svg).toContainText("Suggested under buzzwords in Sharing, Making & Repair");
});
