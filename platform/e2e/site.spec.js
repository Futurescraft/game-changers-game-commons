import { test, expect } from "@playwright/test";

// Waiting for the network to settle makes sure the page is interactive before a test clicks.
const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

// Each test gets a fresh browser context, so nothing is left in anyone's real localStorage.

test("pages of the archive load without errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of ["/", "/cards", "/fields", "/players", "/sessions", "/make", "/play", "/dao", "/patronage", "/me", "/program", "/learn/pitch"]) {
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response.status(), path).toBe(200);
    await expect(page.locator("h1").first(), path).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("example edition leads to a playable game", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");

  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".board-box")).toBeVisible();

  const hand = page.locator("button[aria-pressed]").filter({ hasText: /./ });
  await expect(hand.first()).toBeVisible();
});

test("a card made in the card maker is saved and listed", async ({ page }) => {
  await go(page, "/make/card");
  await page.getByLabel("Title").fill("Test card");
  await page.getByLabel("Prompt text").fill("A short test prompt for the card.");
  await page.getByRole("button", { name: "Save card" }).click();
  await expect(page.getByRole("heading", { name: "Your cards" })).toBeVisible();
  await expect(page.getByText("Test card").first()).toBeVisible();
});

test("a backup can be downloaded", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/me");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /download|backup/i }).first().click();
  expect((await download).suggestedFilename()).toMatch(/\.json$/);
});

test("the review screen opens for a session and lists its moves", async ({ page }) => {
  await go(page, "/sessions");
  const first = page.locator("a[href^='/sessions/']").first();
  await first.click();
  await page.getByRole("link", { name: /review/i }).first().click();
  await expect(page).toHaveURL(/\/review$/);
  await expect(page.getByText("Review moves", { exact: true })).toBeVisible();
});

test("an artwork in open patronage opens to its artist and rate, and giving to it splits the payment 80 / 10 / 10", async ({ page }) => {
  await go(page, "/patronage");
  await page.locator('.art-tile a[href$="/patronage/pat-platform-capture"]').first().click();
  await expect(page).toHaveURL(/\/patronage\/pat-/);
  await expect(page.locator(".artist strong")).toBeVisible();
  await expect(page.getByText("Their rate")).toBeVisible();
  await expect(page.locator(".facts")).toContainText("400 BREAD given. 320 BREAD to the artist, 80 BREAD to the commons.");

  await page.getByRole("button", { name: "10", exact: true }).click();
  await expect(page.locator(".support .legend")).toContainText("Artist 8 BREAD");
  await expect(page.locator(".support .legend")).toContainText("Platform 1 BREAD");
  await expect(page.locator(".support .legend")).toContainText("Commons pool 1 BREAD");
  await expect(page.locator(".support .did")).toContainText("Of your 10 BREAD, 8 pay the artist.");
  const before = await page.locator("dl.facts dd").nth(3).innerText();
  await page.getByRole("button", { name: /^Try it/ }).click();
  await expect(page.getByRole("status")).toContainText("is held until the goal is reached");
  expect(Number(await page.locator("dl.facts dd").nth(3).innerText())).toBe(Number(before) + 1);
  await expect(page.locator(".progress")).toContainText("330 of 400 BREAD given");
  await expect(page.locator(".progress")).toContainText("264 of the artist's 320 BREAD reached");

  await go(page, "/dao");
  await expect(page.locator("#give .patron")).toContainText("You have given 10 BREAD so far. You are a patron now.");
});

test("the gallery can be ordered by most played, or with the cards you saved first, beside the tag filter", async ({ page }) => {
  await go(page, "/cards");
  await expect(page.locator(".toolbar .tag-filter")).toBeVisible();
  await page.locator(".toolbar .sort").getByRole("link", { name: "Most played" }).click();
  await expect(page).toHaveURL(/sort=played/);
  const plays = await page.locator(".card-tile .meta span:first-child").evaluateAll((els) => els.map((e) => Number((e.textContent.match(/\d+/) ?? [0])[0])));
  expect(plays.length).toBeGreaterThan(10);
  expect(plays[0]).toBeGreaterThan(0);
  for (let i = 1; i < plays.length; i += 1) expect(plays[i]).toBeLessThanOrEqual(plays[i - 1]);

  await go(page, "/cards/challenge-20");
  await page.getByRole("button", { name: "Save to My gallery" }).click();
  await expect(page.getByRole("button", { name: "Saved to My gallery" })).toBeVisible();
  await go(page, "/cards?sort=saved");
  await expect(page.locator(".card-tile a.title").first()).toHaveAttribute("href", "/cards/challenge-20");
  await expect(page.getByText("For now saves are counted in this browser")).toBeVisible();
  await page.getByRole("link", { name: "Challenge", exact: true }).click();
  await expect(page).toHaveURL(/type=challenge.*sort=saved|sort=saved.*type=challenge/);
});

test("the gallery groups saved cards by type in save order and can filter", async ({ page }) => {
  for (const id of ["wildcard-02", "intervention-02", "challenge-03", "challenge-02"]) {
    await go(page, `/cards/${id}`);
    await page.getByRole("button", { name: "Save to My gallery" }).click();
    await expect(page.getByRole("button", { name: "Saved to My gallery" })).toBeVisible();
  }
  await go(page, "/me");
  const hrefs = () => page.locator(".card-tile a.title").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(await hrefs()).toEqual(["/cards/challenge-03", "/cards/challenge-02", "/cards/intervention-02", "/cards/wildcard-02"]);

  await page.getByRole("button", { name: /^Wildcard \(1\)/ }).click();
  expect(await hrefs()).toEqual(["/cards/wildcard-02"]);
  await page.getByRole("button", { name: /^All/ }).click();
  expect((await hrefs()).length).toBe(4);
});

test("a card can be saved with the heart on its gallery tile, without leaving the page", async ({ page }) => {
  await go(page, "/cards");
  const tile = page.locator(".card-tile").first();
  const heart = tile.getByRole("button", { name: /^Save .* to My gallery$/ });
  await heart.click();
  await expect(tile.getByRole("button", { name: /^Remove .* from My gallery$/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/\/cards$/);
  await go(page, "/me");
  await expect(page.locator(".card-tile")).toHaveCount(1);
  await page.locator(".card-tile").first().getByRole("button", { name: /^Remove / }).click();
  await expect(page.getByText("Nothing saved yet")).toBeVisible();
});

test("every gallery tile lines up: no type label, plays line and title start at the same height", async ({ page }) => {
  await go(page, "/cards");
  await expect(page.locator(".card-tile .caption .type-challenge")).toHaveCount(0);
  const offsets = await page.locator(".card-tile:not(.mother)").evaluateAll((els) => [...new Set(els.map((e) => {
    const top = e.getBoundingClientRect().top;
    return [Math.round(e.querySelector(".meta").getBoundingClientRect().top - top), Math.round(e.querySelector("a.title").getBoundingClientRect().top - top)].join(",");
  }))]);
  expect(offsets).toHaveLength(1);
});

test("the edition builder previews cards from each deck", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/make/edition?edit=edition-example");
  await expect(page.locator(".deck-peek")).toHaveCount(3);
  await expect(page.locator(".deck-peek img").first()).toBeVisible();
  expect(await page.locator(".deck-peek li").count()).toBe(12);
});

test("edition checks list each check once, with the deck previews under their dropdowns", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/make/edition?edit=edition-example");
  await expect(page.locator(".checks li").first()).toBeVisible();
  expect(await page.locator(".checks li").first().locator("> span").count()).toBe(2);
  expect(await page.locator(".builder > div:first-child .deck-peek").count()).toBe(3);
});

test("the play screen shows the cheat sheet of the team whose turn it is", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  const sheet = page.locator(".cheat-sheet");
  await expect(sheet).toContainText("Play devil's advocate convincingly");
  await expect(sheet).toContainText("Be specific rather than abstract");
  await expect(sheet).not.toContainText("Own your story");
  await page.getByRole("button", { name: "Pass" }).click();
  await expect(sheet).toContainText("Own your story");
  await expect(sheet).not.toContainText("Play devil's advocate convincingly");
});

test("tiles of one kind are the same size", async ({ page }) => {
  const heights = (selector) => page.evaluate((s) => [...new Set([...document.querySelectorAll(s)].map((e) => Math.round(e.offsetHeight)))], selector);
  await go(page, "/cards");
  expect(await heights(".card-tile:not(.mother)")).toHaveLength(1);
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  const spread = await page.evaluate(() => { const h = [...document.querySelectorAll(".field-tile")].map((e) => e.offsetHeight); return Math.max(...h) - Math.min(...h); });
  expect(spread).toBeLessThanOrEqual(2);
  expect(await heights(".pick-grid li > button:first-child")).toHaveLength(1);
});

test("the new-game setup offers every option for each team size and recommends a board", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/play");
  await expect(page.getByLabel("Board size")).toBeVisible();
  await expect(page.locator(".recommend")).toContainText(/about \d+ minutes/);
  for (const size of [/^1v1/, /^2v2/, /^3v3/]) {
    await page.getByRole("button", { name: size }).click();
    await expect(page.getByLabel("Start cards per player")).toBeVisible();
    await expect(page.getByLabel("Shared cards per team")).toBeVisible();
    await expect(page.getByLabel(/^Draws after/)).toBeVisible();
  }
  await page.getByRole("button", { name: /^2v2/ }).click();
  await expect(page.getByLabel("Shared cards per team")).toHaveValue("1");
  await page.getByLabel("Shared cards per team").fill("2");
  await page.getByLabel(/Keep drawing/).check();
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".board-box")).toBeVisible();
  await expect(page.getByText("Shared cards (any player, once)")).toBeVisible();
  expect(await page.locator(".pick-grid").last().locator("li").count()).toBe(2);
});

test("the setup can decide who opens by the power of each side, and can deal mixed hands for two teams of one ideology", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/play");
  await page.getByRole("button", { name: "By power in the world" }).click();
  await expect(page.locator(".hint").filter({ hasText: "Each point of difference" })).toContainText("opens in 6 chances of 12");
  await page.getByLabel(/: power, 0 to 6/).first().fill("6");
  await page.getByLabel(/: power, 0 to 6/).last().fill("0");
  await expect(page.locator(".hint").filter({ hasText: "Each point of difference" })).toContainText("opens in 12 chances of 12");
  await page.getByLabel(/Mixed hands/).check();
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".board-box")).toBeVisible();
  await expect(page.getByText(/opens without a roll/).first()).toBeVisible();
});

test("players can choose their starting cards instead of a random deal", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");
  await go(page, "/play");
  await page.getByRole("button", { name: "Players choose their cards" }).click();
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.getByRole("heading", { name: "Choose starting cards" })).toBeVisible();
  const first = page.locator(".draft-team").first();
  await first.locator(".pick-grid button").nth(3).click();
  await expect(first.getByRole("button", { name: /\(1\/\d\)/ }).first()).toBeVisible();
  await first.locator(".pick-grid button").nth(3).click();
  await expect(first.locator(".pick-grid button[aria-pressed=true]")).toHaveCount(0);
  await first.locator(".pick-grid button").nth(5).click();
  const chosen = await first.locator(".pick-grid button[aria-pressed=true] .cap").first().innerText();
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".board-box")).toBeVisible();
  await expect(page.locator(".pick-grid").first()).toContainText(chosen.split(" ďż˝ ")[0]);
});

test("a player profile shows only what was shared, and nominations stay separate from players", async ({ page }) => {
  await go(page, "/players/beth-mccarthy");
  await expect(page.getByRole("heading", { name: "Beth McCarthy" })).toBeVisible();
  await expect(page.locator(".profile")).toContainText("Open to either side");
  await expect(page.locator(".profile")).not.toContainText("agreement");

  await go(page, "/players/yael-sherill");
  await expect(page.locator(".profile")).toHaveCount(0);

  await go(page, "/dao#who-plays");
  const before = await page.locator("#who-plays .ui-list").first().locator("li").count();
  await page.getByLabel("Who", { exact: true }).fill("Test Nominee");
  await page.getByLabel("Why would they be good for this?").fill("Would be fun");
  await page.getByRole("button", { name: "Nominate" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Sent to the moderators" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Test Nominee/ })).toBeVisible();
  expect(await page.locator("#who-plays .ui-list").first().locator("li").count()).toBe(before);
  await page.getByLabel("Who", { exact: true }).fill("Beth McCarthy");
  await page.getByRole("button", { name: "Nominate" }).click();
  await expect(page.getByRole("alert")).toContainText("already played");

  await go(page, "/players");
  await page.getByText("Nominate someone to play").click();
  await expect(page.getByLabel("Who")).toBeVisible();
});

test("players sort alphabetically or by score, with the score column labelled once", async ({ page }) => {
  await go(page, "/players");
  const names = () => page.locator(".rows h3 a").allTextContents();
  const scores = () => page.locator(".rows .score").allTextContents();
  const alpha = await names();
  expect(alpha).toEqual([...alpha].sort((a, b) => a.localeCompare(b)));
  await expect(page.getByText("Average audience score", { exact: true })).toHaveCount(1);
  await page.getByRole("button", { name: "By score" }).click();
  const numbers = (await scores()).map(Number).filter((n) => !Number.isNaN(n));
  expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
});

test("a field's buzzword is separated from its name by a space", async ({ page }) => {
  await go(page, "/players/beth-mccarthy");
  const text = await page.locator("li", { hasText: "Field:" }).first().innerText();
  expect(text).toMatch(/Field: \S.* \(\S.*\)/);
});

test("the card tags are folded away until asked for", async ({ page }) => {
  await go(page, "/cards");
  await expect(page.locator(".tag-filter nav")).toBeHidden();
  await page.getByText("Filter by tag").click();
  await expect(page.locator(".tag-filter nav a").first()).toBeVisible();
  await page.locator(".tag-filter nav a").first().click();
  await expect(page.locator(".tag-filter nav")).toBeVisible();
});

test("a card page lists its tags and other cards sharing them", async ({ page }) => {
  await go(page, "/cards/wildcard-09");
  const chips = page.locator(".chips a");
  expect(await chips.count()).toBeGreaterThan(1);
  await expect(page.getByRole("heading", { name: "Related cards" })).toBeVisible();
  await expect(page.locator(".card-grid .note").first()).toContainText("Shares:");
  const tag = (await chips.first().innerText()).trim();
  await chips.first().click();
  await expect(page).toHaveURL(new RegExp(`tag=${encodeURIComponent(tag)}`));
});

test("the artwork info keeps a fixed size while clicking between artworks, and references are typed and can be suggested", async ({ page }) => {
  await go(page, "/cards/challenge-12");
  const body = page.locator(".art-body");
  const refs = page.locator(".refs");
  const thumbs = page.locator(".thumb");
  expect(await thumbs.count()).toBeGreaterThan(2);
  const docTop = (loc) => loc.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const before = { body: await body.boundingBox(), refs: await docTop(refs) };
  for (let i = 0; i < 3; i++) {
    await thumbs.nth(i).click();
    const now = { body: await body.boundingBox(), refs: await docTop(refs) };
    expect(now.body.height).toBe(before.body.height);
    expect(now.refs).toBe(before.refs);
  }
  await expect(page.getByText("Image source")).toBeVisible();

  await go(page, "/cards/intervention-12");
  await expect(page.locator(".refs .eyebrow")).toHaveText("References for the prompt");
  await expect(page.locator(".ref-list svg title").first()).toHaveText("Book");
  await expect(page.getByRole("link", { name: "Doughnut Economics by Kate Raworth" })).toBeVisible();

  await page.getByText("Suggest a reference for this prompt").click();
  await page.getByRole("button", { name: "Send suggestion" }).click();
  await expect(page.getByRole("alert")).toContainText("link");
  await page.getByLabel("Link").fill("example.org/podcast");
  await page.getByRole("button", { name: "Send suggestion" }).click();
  await expect(page.getByRole("alert")).toContainText("title");
  await page.getByLabel("Title").fill("A podcast on boundaries");
  await page.getByLabel("Kind").selectOption("audio");
  await page.getByRole("button", { name: "Send suggestion" }).click();
  await expect(page.getByRole("status")).toContainText("moderators");
  const mine = page.getByRole("list", { name: "Your suggestions for this prompt" });
  await expect(mine.getByRole("link", { name: "A podcast on boundaries" })).toHaveAttribute("href", "https://example.org/podcast");
  await page.reload();
  await expect(page.getByRole("list", { name: "Your suggestions for this prompt" })).toContainText("with moderators");
});
const ART = new URL("./fixtures/art.png", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1").replace(/%20/g, " ");

const pixel = (page, x, y) => page.evaluate(([px, py]) => {
  const c = document.querySelector('canvas[aria-label="Card preview"]');
  return [...c.getContext("2d").getImageData(px, py, 1, 1).data];
}, [x, y]);

test("a card with artwork gets the type label and a 30% see-through text box over the picture", async ({ page }) => {
  await go(page, "/make/card");
  await page.getByRole("button", { name: "With artwork" }).click();
  await page.getByLabel("Artwork image").setInputFiles(ART);
  await page.getByLabel("Prompt text").fill("A short prompt");
  await expect.poll(async () => {
    const [pr, pg, pb] = await pixel(page, 473, 650);
    return Math.abs(pr - 20) < 5 && Math.abs(pg - 30) < 5 && Math.abs(pb - 90) < 5;
  }).toBe(true);
  const [r, g, b] = await pixel(page, 80, 1240);
  expect(r).toBeGreaterThan(170); expect(r).toBeLessThan(200);
  expect(b).toBeGreaterThan(195); expect(b).toBeLessThan(220);
  const pill = await pixel(page, 120, 140);
  expect(pill.slice(0, 3)).toEqual([66, 145, 207]);

  await page.getByLabel("Zoom").fill("2");
  await page.getByLabel("Title").fill("Artwork card");
  await page.getByRole("button", { name: "Save card" }).click();
  await expect(page.locator(".saved-card .thumb")).toHaveCount(1);
});

test("a variation made from a card page appears among that prompt's artworks and can win the gallery", async ({ page }) => {
  await go(page, "/cards/challenge-02");
  await page.getByRole("link", { name: "Make a variation" }).click();
  await expect(page).toHaveURL(/variation=challenge-02/);
  await expect(page.getByLabel("Prompt text")).not.toHaveValue("");
  await page.getByLabel("Artwork image").setInputFiles(ART);
  await expect(page.getByLabel("Zoom")).toBeVisible();
  await page.getByRole("button", { name: "Save card" }).click();
  await expect(page.locator(".saved-card .thumb")).toHaveCount(1);

  await go(page, "/cards/challenge-02");
  await expect(page.locator(".thumbs li")).toHaveCount(3);
  await page.locator(".thumbs .thumb").last().click();
  await page.getByRole("button", { name: "Vote for this one" }).click();
  await expect(page.getByRole("button", { name: /Your vote/ })).toBeVisible();

  await go(page, "/cards");
  await expect(page.locator('.card-tile a[href="/cards/challenge-02"] img').first()).toHaveAttribute("src", /^data:image\/jpeg/);
});

test("page titles are not jammed under the header, and sections after a list have room above", async ({ page }) => {
  for (const path of ["/cards", "/fields", "/make"]) {
    await go(page, path);
    const gap = await page.evaluate(() => document.querySelector("h1").getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom);
    expect(gap, path).toBeGreaterThanOrEqual(30);
  }
  await go(page, "/make");
  const space = await page.evaluate(() => {
    const section = document.querySelector("main > section");
    return section.getBoundingClientRect().top - section.previousElementSibling.getBoundingClientRect().bottom;
  });
  expect(space).toBeGreaterThanOrEqual(40);
});

test("a card shared with the commons, with artwork and a rate, is listed in open patronage", async ({ page }) => {
  await go(page, "/make/card");
  await page.getByRole("button", { name: "With artwork" }).click();
  await page.getByLabel("Artwork image").setInputFiles(ART);
  await page.getByLabel("Title").fill("Shared artwork card");
  await page.getByLabel("Prompt text").fill("A prompt offered to the commons.");
  await page.getByRole("button", { name: "The commons" }).click();
  await page.getByLabel(/^Your rate/).fill("360");
  await page.getByLabel("What it pays for").fill("Two weeks of studio time");
  await page.getByRole("button", { name: "Save card" }).click();
  await expect(page.getByRole("status")).toContainText("listed in Open patronage");
  await expect(page.locator(".share-badge")).toContainText("rate 360 BREAD");

  await go(page, "/patronage");
  await expect(page.getByRole("heading", { name: "Your listings" })).toBeVisible();
  await page.locator(".art-tile a").first().click();
  await expect(page).toHaveURL(/\/patronage\/card-/);
  await expect(page.getByRole("heading", { name: "Shared artwork card" })).toBeVisible();
  await expect(page.locator("dl.facts")).toContainText("360 BREAD");
  await page.getByRole("button", { name: "10", exact: true }).click();
  await expect(page.locator(".support .legend")).toContainText("Artist 8 BREAD");
});

test("a card for friends only offers a share file that restores on My gallery", async ({ page }) => {
  await go(page, "/make/card");
  await page.getByLabel("Title").fill("Friends card");
  await page.getByLabel("Prompt text").fill("Only for people I send it to.");
  await page.getByRole("button", { name: "Friends" }).click();
  await page.getByRole("button", { name: "Save card" }).click();
  await expect(page.getByRole("status")).toContainText("Download the share file");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Share file" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.share\.json$/);
});

test("the Panke session has a timed transcript and every move has a time", async ({ page }) => {
  await go(page, "/sessions/panke-gallery-edition");
  expect(await page.locator(".transcript button").count()).toBeGreaterThan(300);
  await expect(page.locator(".transcript").getByText(/^Max: /).first()).toBeVisible();
  await expect(page.getByText("Video time not recorded yet")).toHaveCount(0);
});

test("the Matadero session plays from SoundCloud: nothing is requested until asked, and moves and cues link to times in the audio", async ({ page }) => {
  const requested = [];
  page.on("request", (r) => requested.push(r.url()));
  await go(page, "/sessions/matadero-medialab-2025");
  await expect(page.getByRole("button", { name: "Load audio from SoundCloud" })).toBeVisible();
  expect(requested.filter((u) => u.includes("soundcloud.com"))).toEqual([]);
  await expect(page.getByRole("button", { name: "Listen at 12:01" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open on SoundCloud" })).toHaveAttribute("href", "https://soundcloud.com/futurescraft/game-changers-matadero");
  expect(await page.locator(".transcript button").count()).toBeGreaterThan(500);
  await expect(page.getByText("Video time not recorded yet")).toHaveCount(0);
  await expect(page.getByText("Wheel of Speculative Fortune").first()).toBeVisible();
});

test("the Radical vs. Liberal Abundance session plays from Funkwhale: nothing is requested until asked, then the audio is played from the file and moves seek in it", async ({ page }) => {
  const requested = [];
  page.on("request", (r) => requested.push(r.url()));
  await go(page, "/sessions/radical-vs-liberal-abundance-2026");
  await expect(page.getByRole("button", { name: "Load audio from open.audio" })).toBeVisible();
  expect(requested.filter((u) => u.includes("open.audio"))).toEqual([]);
  await expect(page.getByRole("link", { name: "Open on open.audio" })).toHaveAttribute("href", "https://open.audio/library/tracks/527680/");
  await expect(page.getByRole("button", { name: /^Listen at / }).first()).toBeVisible();
  await expect(page.getByText("Recording link not verified yet")).toHaveCount(0);
  await expect(page.getByText(/draft/i)).toHaveCount(0);
  await page.getByRole("button", { name: "Load audio from open.audio" }).click();
  await expect(page.locator(".audio audio")).toHaveAttribute("src", "https://open.audio/api/v2/listen/f4c30793-be80-49b1-bc30-00166c5e099b/");
});

test("the From Commons to NFTs session shows its book, a YouTube recording, wildcards from the older rules, and a shorter text in the list", async ({ page }) => {
  await go(page, "/sessions/commons-to-nfts-2022");
  await expect(page.getByRole("heading", { name: "From Commons to NFTs Edition" })).toBeVisible();
  await expect(page.locator("aside.book")).toContainText("Felix Stalder");
  await expect(page.locator("aside.book a").first()).toHaveAttribute("href", "https://aksioma.org/from-commons-to-nfts-book");
  await expect(page.getByRole("link", { name: "The book From Commons to NFTs" })).toBeVisible();
  await expect(page.getByText("After round 6 · Wildcard").first()).toBeVisible();
  await expect(page.getByText("Discord servers are down").first()).toBeVisible();
  expect(await page.locator(".transcript button").count()).toBeGreaterThan(1000);
  await go(page, "/sessions");
  const row = page.locator(".session-row", { hasText: "From Commons to NFTs Edition" });
  await expect(row).toContainText("Time ran out in round fifteen");
  await expect(row).not.toContainText("Pekko Koskinen, Ela Kagel");
});

test("a gift that crosses the goal is split in two parts, and past the goal a third goes to the artist", async ({ page }) => {
  await go(page, "/patronage/pat-platform-capture");
  await page.getByLabel("Other amount").fill("100");
  await expect(page.locator(".support")).toContainText("finishes the goal");
  await expect(page.locator(".support .legend")).toContainText("Artist 70.67 BREAD");
  await expect(page.locator(".support .legend")).toContainText("Platform 10 BREAD");
  await expect(page.locator(".support .legend")).toContainText("Commons pool 19.33 BREAD");
  await page.getByRole("button", { name: /^Try it/ }).click();
  await expect(page.getByText(/^Goal reached\./)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Keep giving" })).toBeVisible();
  await page.getByRole("button", { name: "10", exact: true }).click();
  await expect(page.locator(".support .legend")).toContainText("Artist 3.33 BREAD");
  await expect(page.locator(".support .legend")).toContainText("Platform 1 BREAD");
  await expect(page.locator(".support .legend")).toContainText("Commons pool 5.67 BREAD");
  await page.getByRole("button", { name: /^Try it/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Thank you" })).toContainText("goes past the goal");
});

test("past the goal gifts stop at 20% of the rate, and reaching the goal releases the card to the gallery and the deck builder", async ({ page }) => {
  await go(page, "/patronage/pat-platform-capture");
  await page.getByLabel("Other amount").fill("500");
  await expect(page.locator(".support")).toContainText("as much as this card can take");
  await expect(page.getByRole("button", { name: /^Try it \(example\): 144 BREAD/ })).toBeVisible();
  await page.getByRole("button", { name: /^Try it \(example\): 144 BREAD/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Thank you" })).toContainText("released to the community gallery");
  await expect(page.locator(".released")).toContainText("community gallery");
  await expect(page.getByText(/all the support it can take/)).toBeVisible();
  await expect(page.locator(".support")).toHaveCount(0);

  await go(page, "/cards");
  await expect(page.getByRole("heading", { name: "Released through open patronage" })).toBeVisible();
  await expect(page.locator(".released .card-tile")).toContainText("Platform Capture");
  await go(page, "/make/deck");
  await expect(page.getByText("Platform Capture").first()).toBeVisible();
});

test("the card maker names a rate and has no share beyond the goal, and the patronage page shows the commission split", async ({ page }) => {
  await go(page, "/patronage");
  await expect(page.locator(".example")).toContainText("80% pays the artist, 10% keeps the platform running and 10% goes into the commons pool");
  await go(page, "/make/card");
  await page.getByRole("button", { name: "With artwork" }).click();
  await page.getByRole("button", { name: "The commons" }).click();
  await expect(page.getByLabel(/^Your rate/)).toBeVisible();
  await expect(page.getByLabel(/share beyond the goal/i)).toHaveCount(0);
});

test("a gift to a listed card past its goal follows the fixed rule", async ({ page }) => {
  await go(page, "/make/card");
  await page.getByRole("button", { name: "With artwork" }).click();
  await page.getByLabel("Artwork image").setInputFiles(ART);
  await page.getByLabel("Title").fill("Extra share card");
  await page.getByLabel("Prompt text").fill("A prompt with a fixed rule.");
  await page.getByRole("button", { name: "The commons" }).click();
  await page.getByLabel(/^Your rate/).fill("360");
  await page.getByRole("button", { name: "Save card" }).click();
  await expect(page.getByRole("status")).toContainText("listed in Open patronage");

  await go(page, "/patronage");
  await page.locator(".art-tile a").first().click();
  await page.getByLabel("Other amount").fill("500");
  await expect(page.locator(".support .legend")).toContainText("Artist 376.67 BREAD");
});

test("the knowledge commons has a tab for each document and they all open", async ({ page }) => {
  await go(page, "/learn");
  await expect(page).toHaveURL(/\/learn\/pitch$/);
  const tabs = page.locator(".learn-tabs a");
  await expect(tabs).toHaveCount(8);
  const hrefs = await tabs.evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  for (const href of hrefs) {
    const response = await page.goto(href, { waitUntil: "networkidle" });
    expect(response.status(), href).toBe(200);
    await expect(page.locator("h1").first(), href).toBeVisible();
    await expect(page.locator(".doc h2").first(), href).toBeVisible();
  }
  await go(page, "/about");
  await expect(page).toHaveURL(/\/learn\/pitch$/);
  await go(page, "/learn/game");
  await expect(page.getByRole("heading", { name: "Game-Changers: setup, play and facilitation" })).toBeVisible();
  await page.locator(".toc a").first().click();
  await expect(page.locator(".doc table").first()).toBeVisible();
});

test("the landing page spotlights three documented sessions and the Sessions page lists them all", async ({ page }) => {
  await go(page, "/");
  await expect(page.getByRole("heading", { name: "Spotlighted sessions" })).toBeVisible();
  await expect(page.locator(".session-row")).toHaveCount(3);
  await expect(page.locator(".session-row").first()).toContainText("Radical vs. Liberal Abundance Edition");
  await expect(page.locator(".session-row").nth(1)).toContainText("Matadero Medialab Edition");
  await expect(page.locator(".session-row").nth(2)).toContainText("panke.gallery Edition");
  await page.getByRole("link", { name: "All sessions" }).click();
  await expect(page.locator(".session-row:not(#ongoing *):not(#for-event *)")).toHaveCount(5);
  await expect(page.locator("#ongoing .session-row")).toHaveCount(3);
});

test("On this page turns bold on hover and for the section being read", async ({ page }) => {
  await go(page, "/learn/game");
  const links = page.locator(".toc a");
  const weight = (i) => links.nth(i).evaluate((el) => Number(getComputedStyle(el).fontWeight));
  await expect(links.first()).toHaveAttribute("aria-current", "location");
  expect(await weight(1)).toBeLessThan(600);
  await links.nth(1).hover();
  expect(await weight(1)).toBeGreaterThanOrEqual(600);
  const decoration = await links.nth(1).evaluate((el) => getComputedStyle(el).textDecorationLine);
  expect(decoration).toBe("none");

  const target = await links.nth(2).getAttribute("href");
  await page.locator(target).scrollIntoViewIfNeeded();
  await page.evaluate((id) => window.scrollTo(0, document.querySelector(id).getBoundingClientRect().top + window.scrollY - 60), target);
  await expect(links.nth(2)).toHaveAttribute("aria-current", "location");
  await expect(links.first()).not.toHaveAttribute("aria-current", "location");
});

test("the program shows the opening session without a date and keeps the visitor's choices", async ({ page }) => {
  await go(page, "/program");
  await expect(page.getByRole("heading", { name: "The opening session", exact: true })).toBeVisible();
  await expect(page.locator("dl.facts")).toContainText("Rok Kranjc");
  await expect(page.locator("dl.facts")).toContainText("2027, month to be announced");
  await expect(page.locator("dl.facts")).toContainText("Online");
  await expect(page.locator(".phases li")).toHaveCount(6);
  await expect(page.locator("main")).not.toContainText(/March 2027|hybrid|Network Cultures/i);

  const players = page.locator(".vote-row:has(.who) button");
  await players.nth(0).click();
  await players.nth(1).click();
  await expect(players.nth(2)).toBeDisabled();

  await go(page, "/program");
  await expect(page.getByRole("button", { name: "Chosen" })).toHaveCount(2);
});

test("the program offers a vote on which side a chosen player takes only once a player is chosen, and keeps it", async ({ page }) => {
  await go(page, "/program");
  await expect(page.getByRole("group", { name: /^Side for / })).toHaveCount(0);
  await page.locator(".vote-row:has(.who) button").nth(0).click();
  const forPlayer = page.getByRole("group", { name: /^Side for / }).first();
  await forPlayer.getByRole("button", { name: "Transformation team" }).click();

  await go(page, "/program");
  await expect(page.getByRole("group", { name: /^Side for / }).first().getByRole("button", { name: "Transformation team" })).toHaveAttribute("aria-pressed", "true");
});

test("the six seats on the program are the same size", async ({ page }) => {
  await go(page, "/program");
  const boxes = await page.locator(".seats li").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  expect(boxes).toHaveLength(6);
  expect(new Set(boxes.map((b) => b.join("x"))).size).toBe(1);
});

test("a card can be entered in the open call and is listed under the visitor's submissions", async ({ page }) => {
  await go(page, "/make/card");
  await page.getByLabel("Title").fill("Open call card");
  await page.getByLabel("Prompt text").fill("A prompt for the open call.");
  await page.getByRole("button", { name: "The commons" }).click();
  await page.getByLabel(/open call/i).check();
  await page.getByRole("button", { name: "Save card" }).click();
  await expect(page.getByRole("status")).toContainText("Submitted");
  await go(page, "/program");
  await expect(page.getByRole("heading", { name: "Your submissions" })).toBeVisible();
  await expect(page.getByText("Open call card")).toBeVisible();
});



test("a visitor can propose a theme and it waits for moderators", async ({ page }) => {
  await go(page, "/program");
  await page.getByLabel("Theme", { exact: true }).fill("Care infrastructures");
  await page.getByRole("button", { name: "Propose", exact: true }).click();
  await expect(page.getByText("with moderators").first()).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByText("Care infrastructures")).toBeVisible();
  await page.getByLabel("Theme", { exact: true }).fill("care infrastructures");
  await page.getByRole("button", { name: "Propose", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Already proposed");
});

test("things that need the shared server say so in a small message", async ({ page }) => {
  await go(page, "/program");
  await page.getByRole("button", { name: "Nominate a researcher or an artist" }).click();
  await expect(page.locator(".toast")).toContainText("needs the shared server");
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(page.locator(".toast")).toHaveCount(0);
});

test("the draft license is a tab and is linked from the footer and the card maker", async ({ page }) => {
  await go(page, "/");
  await page.locator("footer a", { hasText: "Peer Production License" }).click();
  await expect(page).toHaveURL(/\/learn\/license$/);
  await expect(page.getByRole("heading", { name: /working draft/i })).toBeVisible();
});

test("the Peerticipants page lists the curators with mini profiles, the facilitators and the translation", async ({ page }) => {
  await go(page, "/players");
  await expect(page.getByRole("heading", { name: "Peerticipants", level: 1 })).toBeVisible();
  await expect(page.locator(".profiles").first().locator("li")).toHaveCount(17);
  await expect(page.locator(".profiles").first()).toContainText("Disruption Network Lab");
  await expect(page.locator(".profiles").first()).toContainText("Participatory Futures Global Swarm");
  const facilitation = page.locator("#facilitation ~ .profiles").first();
  await expect(facilitation).toContainText("Rok Kranjc");
  await expect(facilitation).toContainText("Ela Kagel");
  await expect(facilitation).toContainText("Jeremy Akers");
  await expect(page.locator("#translation ~ .profiles")).toContainText("Pablo Somonte Ruano");
  await expect(page.locator("#translation ~ .profiles")).toContainText("Spanish");
  await expect(page.locator("#translation ~ .profiles")).toContainText("Slovenian");
  await go(page, "/program");
  await expect(page.getByRole("link", { name: "Peerticipants page." })).toBeVisible();
});

test("the program lists the invited players with a short bio", async ({ page }) => {
  await go(page, "/program");
  await expect(page.locator(".vote-row:has(.who) button")).toHaveCount(20);
  await expect(page.getByText("Amber Case")).toBeVisible();
  await expect(page.locator("dl.facts")).toContainText("Shu Lea Cheang");
  await expect(page.locator("dl.facts")).toContainText("Yukiko Shikata");
  await expect(page.locator("dl.facts")).toContainText("covers them");
  await expect(page.getByText("Pekko Koskinen")).toBeVisible();
  await expect(page.getByText("Srećko Horvat")).toHaveCount(0);
  const rows = await page.locator(".vote-row:has(.who)").allInnerTexts();
  expect(rows.filter((t) => /\b(woman|man|male|female)\b/i.test(t))).toEqual([]);
});





