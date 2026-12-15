import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("a card page shows who made the artwork and under what licence, and the original stays an option", async ({ page }) => {
  await go(page, "/cards/intervention-02");
  await expect(page.locator(".art-profile")).toContainText("Island of Utopia");
  await expect(page.locator(".art-profile")).toContainText("Cleared for print");
  const thumbs = page.locator(".thumbs li");
  expect(await thumbs.count()).toBeGreaterThanOrEqual(2);
  await thumbs.nth(1).locator(".thumb").click();
  await expect(page.locator(".art-profile")).toContainText("labelled as AI-made");
});

test("an artist we expect to agree can be the default, and the original AI picture stays an option", async ({ page }) => {
  await go(page, "/cards/intervention-03");
  await expect(page.locator(".stage-caption")).toContainText("shown by default");
  await expect(page.locator(".art-profile")).toContainText("Artist to be asked");
  await page.locator(".thumbs li", { hasText: "AI-made" }).first().locator(".thumb").click();
  await expect(page.locator(".art-profile")).toContainText("labelled as AI-made");
});

test("an alternative whose permission is pending is shown but not for printing", async ({ page }) => {
  await go(page, "/cards/intervention-05");
  await page.locator(".thumbs li", { hasText: "Permission pending" }).first().locator(".thumb").click();
  await expect(page.locator(".art-profile")).toContainText("Permission pending");
  await expect(page.locator(".art-profile")).toContainText("not used in printed editions");
});

test("the set builder starts from a struggle, says what is missing, and a shared link restores the selection", async ({ page, browser }) => {
  await go(page, "/shop/mix");
  await expect(page.locator(".summary")).toContainText("3 things missing");
  await page.getByRole("button", { name: /Platform power/ }).click();
  await expect(page.locator(".summary")).toContainText("Playable");
  await expect(page.locator(".summary")).toContainText("12 of 12");
  await expect(page.locator(".summary").getByRole("button", { name: "Order this set" })).toBeEnabled();
  await page.locator(".yours summary").click();
  await page.locator(".yours .link-btn").first().click();
  await expect(page.locator(".summary")).toContainText("1 thing missing");
  await expect(page.locator("#check")).toContainText("Add 1 more");
  await expect(page.locator(".summary").getByRole("button", { name: "Order this set" })).toBeDisabled();
  const link = await page.getByLabel("Link to this selection").inputValue();
  const fresh = await browser.newContext();
  const other = await fresh.newPage();
  await go(other, link);
  await expect(other.locator(".summary")).toContainText("1 thing missing");
  await expect(other.locator(".yours summary")).toContainText("Your cards (23)");
  await fresh.close();
});

test("giving 10 BREAD earns the patron perk, and saved cards start a set in the shop", async ({ page }) => {
  await go(page, "/shop");
  await expect(page.locator(".perk")).toContainText("Not yet");
  await page.evaluate(() => localStorage.setItem("gc:v1:governance", JSON.stringify({ pledges: { "pat-platform-capture": 10 } })));
  await go(page, "/shop");
  await expect(page.locator(".perk")).toContainText("10% off");
  await expect(page.locator(".perk")).toContainText("GC-PATRON-");
  await go(page, "/cards/challenge-02");
  await page.getByRole("button", { name: "Save to My gallery" }).click();
  await go(page, "/shop/mix#start=saved");
  await expect(page.locator(".yours summary")).toContainText("Your cards (1)");
  await page.getByRole("button", { name: /^Expansion/ }).click();
  await page.locator(".summary").getByRole("button", { name: "Order this set" }).click();
  await expect(page.getByRole("status").filter({ hasText: /shared version|server/i }).first()).toBeVisible();
});

test("interest in the founding run is kept in the browser and can be removed", async ({ page }) => {
  await go(page, "/shop");
  await expect(page.locator("#run")).toContainText("101 orders");
  await expect(page.locator("#run").getByLabel("Edition")).toHaveValue("card-edition");
  await page.locator("#run").getByLabel("How many").fill("2");
  await page.locator("#run").getByRole("button", { name: "Tell me when it opens" }).click();
  await expect(page.locator("#run").getByRole("status")).toContainText("Saved in this browser");
  await expect(page.locator("#run")).toContainText("2 × Card edition");
  await page.locator("#run").getByRole("button", { name: "Remove" }).click();
  await expect(page.locator("#run")).not.toContainText("2 × Card edition");
});

test("an existing artwork can be offered, and an offer for someone else's work says the artist is asked first", async ({ page }) => {
  await go(page, "/patronage/offer");
  await page.getByLabel("Someone else's").check();
  await expect(page.locator(".offer")).toContainText("We write to the artist");
  await page.getByLabel("Title of the work").fill("Harvest Map");
  await page.getByLabel("Where the work can be seen (a link)").fill("https://example.org/harvest-map");
  await page.getByLabel("The artist's name").fill("Ana Example");
  await page.getByLabel("How to reach the artist (website, email or handle)").fill("@anaexample");
  await page.getByLabel("The picture stays open to everyone, and a printed card or the original is sold or auctioned for the artist or for a project").check();
  await page.getByLabel("Who the money goes to, and what it supports").fill("A print studio for the neighbourhood");
  await page.getByRole("button", { name: "Send the offer" }).click();
  await expect(page.getByRole("status")).toContainText("we will write to the artist");
  await expect(page.locator("#mine-h")).toBeVisible();
  await expect(page.locator(".rows")).toContainText("Harvest Map");
  await expect(page.locator(".rows")).toContainText("the artist will be asked");
});

test("an artist offering an existing work can claim a share of what is given, between 1% and 50%, and the offer page explains it", async ({ page }) => {
  await go(page, "/patronage/offer");
  await expect(page.locator(".how")).toContainText("The platform keeps 10% and the rest goes into the commons pool");
  await page.getByLabel("Title of the work").fill("Harvest Map");
  await page.getByLabel("Where the work can be seen (a link)").fill("https://example.org/harvest-map");
  await page.getByLabel("Your name or handle").fill("Ana Example");
  await page.getByLabel("I made this work, or I act for its maker, and I agree to these terms.").check();
  await page.getByLabel("A claim on what people give to the card").check();
  await page.getByLabel("The artist's claim (%)").fill("60");
  await page.getByRole("button", { name: "Send the offer" }).click();
  await expect(page.locator("#mine-h")).toHaveCount(0);
  await page.getByLabel("The artist's claim (%)").fill("1");
  await page.getByRole("button", { name: "Send the offer" }).click();
  await expect(page.locator(".rows")).toContainText("claims 1% of what is given to the card");
});

test("the program says a researcher writes the month's set and the community votes on which gets the artwork", async ({ page }) => {
  await go(page, "/program");
  await expect(page.locator("main")).toContainText("votes on which prompt goes to the artist");
  await expect(page.locator(".phases")).toContainText("Commissions");
  await expect(page.locator(".phases")).toContainText("The community votes on which prompt gets the artwork");
});
