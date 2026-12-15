import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("an edition page is a gallery of its cards, the new ones apart from the borrowed ones, and a card opens its details", async ({ page }) => {
  await go(page, "/editions/radical-abundance");
  await expect(page.getByRole("heading", { name: "Radical vs. Liberal Abundance", level: 1 })).toBeVisible();
  await expect(page.locator("main")).toContainText("48 cards: 24 new for this edition and 24 borrowed from the archive.");
  await expect(page.locator(".glance")).toContainText("Community Wealth Building");
  const fresh = page.locator("section[aria-labelledby=fresh-h] .tile");
  const borrowed = page.locator("section[aria-labelledby=borrowed-h] .tile");
  await expect(fresh).toHaveCount(24);
  await expect(borrowed).toHaveCount(24);
  await expect(page.getByRole("heading", { name: "New for this edition" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Borrowed from the archive" })).toBeVisible();

  await fresh.filter({ hasText: "Cheap Here Costly Elsewhere" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Cheap Here Costly Elsewhere");
  await expect(dialog).toContainText("Fields");
  await expect(dialog).toContainText("Transition");
  await expect(dialog).toContainText("Rana Plaza");
  await expect(dialog.getByRole("link", { name: "Source" })).toHaveAttribute("href", /commons\.wikimedia\.org/);
  await dialog.getByRole("button", { name: "Next card" }).click();
  await expect(dialog.locator("h2")).not.toHaveText("Cheap Here Costly Elsewhere");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await borrowed.filter({ hasText: "Institutional Trojan Horse" }).click();
  await expect(page.getByRole("dialog")).toContainText("Commons Hub Edition");
  await page.getByRole("dialog").getByRole("link", { name: "Open the card page" }).click();
  await expect(page).toHaveURL(/\/cards\/intervention-24$/);
});

test("the Accelerating Just Climate Transitions Edition shares rendered cards with the gallery, but not patronage", async ({ page }) => {
  await go(page, "/editions/accelerating-just-climate-transitions");
  await expect(page.getByRole("heading", { name: "Accelerating Just Climate Transitions", level: 1 })).toBeVisible();
  await expect(page.locator("figure.hero img")).toBeVisible();
  await expect(page.locator("main")).toContainText("42 cards: 38 new for this edition and 4 borrowed from the archive.");
  await expect(page.locator(".readings > div")).toHaveCount(16);
  await expect(page.locator(".readings").first()).toContainText("Commons:");
  await page.locator("section[aria-labelledby=fresh-h] .tile").filter({ hasText: "Uninsurable Start" }).click();
  await expect(page.getByRole("dialog")).toContainText("Source");
  await expect(page.getByRole("dialog")).toContainText("Personal contact crucial");
  await expect(page.getByRole("dialog")).toContainText("Car Sharing");
  const editionImages = await page.locator("section[aria-labelledby=fresh-h] .tile").evaluateAll((tiles) =>
    tiles.map((tile) => ({ title: tile.querySelector(".title").textContent, src: tile.querySelector("img").getAttribute("src") }))
  );
  expect(editionImages).toHaveLength(38);
  await page.keyboard.press("Escape");
  await go(page, "/cards");
  for (const card of editionImages) {
    const tile = page.locator(".card-tile").filter({ has: page.getByRole("link", { name: card.title, exact: true }) });
    await expect(tile).toHaveCount(1);
    await expect(tile.locator("img")).toHaveAttribute("src", card.src);
    expect(card.src).not.toContain("/photos/");
  }
  await page.getByRole("link", { name: "Free Work Expected", exact: true }).click();
  await expect(page.locator("main")).toContainText("Your project asks people to join in and learn. They expect you to do the work for them.");
  await expect(page.locator(".stage img.card-art")).toHaveAttribute("src", /\/act-n19\.jpg$/);
  await expect(page.locator(".stage img.card-art")).toBeVisible();
  expect(await page.locator(".stage img.card-art").evaluate((img) => img.complete && img.naturalWidth === 630)).toBe(true);
  await go(page, "/patronage");
  await expect(page.locator("main")).not.toContainText("Uninsurable Start");
});

test("the Stuck on the Platform Edition shows the board it was played on, and its cards can swap pictures", async ({ page }) => {
  await go(page, "/editions/stuck-on-the-platform");
  await expect(page.getByRole("heading", { name: "Stuck on the Platform", level: 1 })).toBeVisible();
  await expect(page.locator("figure.hero img")).toBeVisible();
  await expect(page.locator("figure.hero")).toContainText("Photograph by Rok Kranjc.");
  await expect(page.locator("main")).toContainText("32 cards: 24 new for this edition and 8 borrowed from the archive.");
  await expect(page.locator(".glance")).toContainText("Alternative Social Media");
  await expect(page.locator(".glance")).toContainText("Platform");
  await expect(page.locator(".readings > div")).toHaveCount(8);
  await expect(page.locator("section[aria-labelledby=fresh-h] .tile")).toHaveCount(24);
  await expect(page.locator("section[aria-labelledby=borrowed-h] .tile")).toHaveCount(8);
  await page.locator("section[aria-labelledby=fresh-h] .tile").filter({ hasText: "Cacophony and Burnout" }).click();
  await expect(page.getByRole("dialog")).toContainText("Participatory Budgeting");
  await expect(page.getByRole("dialog")).toContainText("Cone-speaker 1");
  await page.keyboard.press("Escape");
  await page.locator("section[aria-labelledby=borrowed-h] .tile").filter({ hasText: "Reality Fragmentation" }).click();
  await expect(page.getByRole("dialog")).toContainText("It was on the table in Taipei.");
  await page.keyboard.press("Escape");

  await go(page, "/cards/sotp-c09");
  await expect(page.locator("main")).toContainText("Artwork 1 of 2");
  await expect(page.locator(".stage img.card-art")).toHaveAttribute("src", /\/sotp-c09\.jpg$/);
  await page.getByRole("button", { name: "Next artwork" }).click({ force: true });
  await expect(page.locator("main")).toContainText("Harshanh");
  await expect(page.locator(".stage img.card-art")).toHaveAttribute("src", /\/sotp-c09--b\.jpg$/);
});

test("the Stuck on the Platform Edition was made for one event: it is not an ongoing collaboration, and the event leads to it", async ({ page }) => {
  await go(page, "/sessions");
  await expect(page.locator("#ongoing")).not.toContainText("Stuck on the Platform");
  await expect(page.locator("#for-event")).toContainText("Stuck on the Platform");
  await expect(page.locator("#for-event img")).toBeVisible();
  await page.locator("#past").getByRole("link", { name: "Stuck on the Platform" }).click();
  await expect(page).toHaveURL(/\/editions\/stuck-on-the-platform$/);
  await go(page, "/editions/stuck-on-the-platform/print");
  await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeEnabled({ timeout: 30000 });
  await expect(page.locator(".sheet.credits").filter({ hasText: "Amazon Pantry box" })).toHaveCount(1);
});

test("the Peerticipatory Worldplay Edition has ten interventions of its own and borrows its challenges", async ({ page }) => {
  await go(page, "/editions/peerticipatory-worldplay");
  await expect(page.getByRole("heading", { name: "Peerticipatory Worldplay", level: 1 })).toBeVisible();
  await expect(page.locator("main")).toContainText("18 cards: 10 new for this edition and 8 borrowed from the archive.");
  await expect(page.locator(".readings > div")).toHaveCount(4);
  await expect(page.locator("figure.hero")).toContainText("Photograph: School of Commons.");
  await expect(page.locator("section[aria-labelledby=fresh-h] .tile")).toHaveCount(10);
  await page.locator("section[aria-labelledby=fresh-h] .tile").filter({ hasText: "Worldplay Missions" }).click();
  await expect(page.getByRole("dialog")).toContainText("Yarn bombing on a footpath sign at Solfach");
  await expect(page.getByRole("dialog")).toContainText("Rok Kranjc");
  await page.keyboard.press("Escape");
  await go(page, "/cards/pw-i08");
  await expect(page.locator("main")).toContainText("Artwork 1 of 2");
  await expect(page.locator("main")).toContainText("The Last Party");
});

test("the edition of the session From Commons to NFTs is a gallery too, and says which fields are new", async ({ page }) => {
  await go(page, "/sessions/commons-to-nfts-2022");
  await page.getByRole("link", { name: "Browse the cards and playing fields" }).click();
  await expect(page).toHaveURL(/\/editions\/commons-to-nfts-2022$/);
  await expect(page.locator(".glance")).toContainText("NFT Collection");
  expect(await page.locator("section[aria-labelledby=fresh-h] .tile").count()).toBeGreaterThan(0);
  expect(await page.locator("section[aria-labelledby=borrowed-h] .tile").count()).toBeGreaterThan(0);
});

test("the proposed set of an edition can be played from its page, on its own board with its own cards", async ({ page }) => {
  await go(page, "/editions/radical-abundance");
  await page.getByRole("link", { name: "Play this proposed set" }).click();
  await expect(page).toHaveURL(/\/play\?edition=radical-abundance$/);
  await expect(page.locator("#edition")).toHaveValue("edition-radical-abundance");
  await expect(page.locator("#edition")).toContainText("Radical vs. Liberal Abundance Edition (Liberal Abundance vs Radical Abundance)");
  await expect(page.locator("#board")).toContainText("8 fields");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".field-tile")).toHaveCount(8);
  await expect(page.locator("main")).toContainText("Transition");
  await expect(page.locator("main")).toContainText("Community Wealth Building");
});

test("the proposed set offers its own cards when a game is mirrored", async ({ page }) => {
  await go(page, "/play?edition=radical-abundance");
  await page.getByLabel(/mirroring a game played somewhere else/).check();
  await page.getByLabel("Your name, as the documenter").fill("Ela");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.getByText(/Mirroring: pick the card that was played/)).toBeVisible();
  await expect(page.locator(".pick-grid img[src*='Radical%20Abundance'], .pick-grid img[src*='Radical Abundance']").first()).toBeVisible();
});
test("an edition can be printed: the cover, the board on A4 sheets, every card in nine to a sheet, and the credits", async ({ page }) => {
  await go(page, "/editions/radical-abundance");
  await expect(page.getByRole("link", { name: "Play this proposed set online" })).toBeVisible();
  await page.getByRole("link", { name: "Print this edition" }).click();
  await expect(page).toHaveURL(/\/editions\/radical-abundance\/print$/);
  await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeEnabled({ timeout: 30000 });
  await expect(page.locator(".sheet.cover")).toContainText("Liberal Abundance is the status quo team");
  await expect(page.locator(".sheet.cover")).toContainText("Radical Abundance is the transformation team");
  await expect(page.locator(".sheet.cover")).toContainText("24 challenges");
  await expect(page.locator(".sheet.cover")).toContainText("24 interventions");
  await expect(page.locator(".sheet.cover")).toContainText("16 wildcards");
  expect(await page.locator(".sheet.tile").count()).toBeGreaterThan(0);
  await expect(page.locator(".sheet.fronts")).toHaveCount(8);
  await expect(page.locator(".sheet.fronts img")).toHaveCount(64);
  await expect(page.locator(".sheet.credits").filter({ hasText: "Rana Plaza" })).toHaveCount(1);
  expect(await page.locator(".sheet.credits").count()).toBeGreaterThan(1);
  await expect(page.locator(".sheet.cover a[href^='https://']")).toHaveCount(1);

  await page.getByLabel(/A page of card backs/).check();
  await expect(page.locator(".sheet.backs")).toHaveCount(8);
  await page.getByLabel("On one A3 sheet").check();
  await expect(page.locator(".sheet.board-a3")).toHaveCount(1);
  await expect(page.locator(".sheet.tile")).toHaveCount(0);
});

test("a documented session's edition prints too, with its own cards and board", async ({ page }) => {
  await go(page, "/editions/panke-gallery-2023/print");
  await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeEnabled({ timeout: 30000 });
  expect(await page.locator(".sheet.fronts img").count()).toBeGreaterThan(0);
  await expect(page.locator(".sheet.credits")).toBeVisible();
});
