import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("a mirror documents a game: any card can be picked, the move is timed, a failure gets its story, and the game is sent in", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await expect(page.getByRole("status")).toContainText("Created");

  await go(page, "/play");
  await page.getByLabel(/mirroring a game played somewhere else/).check();
  await page.getByLabel("Your name, as the documenter").fill("Ela");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.getByText(/Mirroring: pick the card that was played/)).toBeVisible();

  await page.locator(".pick-grid button").first().click();
  await page.locator(".field-tile").first().click();
  await page.getByRole("button", { name: "Play card" }).click();

  await expect(page.getByRole("timer")).toContainText("Up to 2:00");
  await page.getByRole("button", { name: /Performance finished/ }).click();
  await page.locator(".dice-row").getByRole("button", { name: "5", exact: true }).click();
  await page.locator(".dice-row").getByRole("button", { name: "6", exact: true }).click();

  await expect(page.getByText("Why did it fail?")).toBeVisible();
  await expect(page.locator(".story")).toContainText("Compelling, but the die went the other way");
  await page.getByLabel("Told by").fill("Maya, audience");
  await page.getByLabel("The story").fill("Everyone nodded, but nobody believed the money would arrive.");
  await page.getByRole("button", { name: "Add the story" }).click();
  await expect(page.getByText("Why did it fail?")).toHaveCount(0);
  await expect(page.locator(".game-log")).toContainText("Why it failed, told by Maya, audience");

  await page.getByText("Send this game in").click();
  await page.getByLabel("Audio link").fill("https://example.org/session.mp3");
  await page.getByLabel("Notes for the moderators").fill("Recorded in the room.");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Submit for moderation" }).click();
  expect((await download).suggestedFilename()).toMatch(/-submission\.json$/);
  await expect(page.locator(".toast")).toContainText("moderators");
  await expect(page.getByText(/Send this game in \(with moderators\)/)).toBeVisible();
});

test("a step entered by mistake can be taken back with Undo, one step at a time", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  const undo = page.getByRole("button", { name: "Undo", exact: true });
  await expect(undo).toBeDisabled();

  await page.locator(".pick-grid button").first().click();
  await page.locator(".field-tile").first().click();
  await page.getByRole("button", { name: "Play card" }).click();
  await page.getByRole("button", { name: /Performance finished/ }).click();
  await expect(page.locator(".dice-row").first()).toBeVisible();

  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(page.getByRole("button", { name: /Performance finished/ })).toBeVisible();
  await undo.click();
  await expect(page.getByRole("button", { name: "Play card" })).toBeVisible();
  await expect(undo).toBeDisabled();
});

test("a failed move can skip its story, and the setup screen shows the longer, measured durations", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await expect(page.locator(".recommend")).toContainText(/about \d+ minutes/);
  await expect(page.locator(".recommend")).toContainText("with strict one-minute timers");
  await page.getByRole("button", { name: "Start game" }).click();

  await page.locator(".pick-grid button").first().click();
  await page.locator(".field-tile").first().click();
  await page.getByRole("button", { name: "Play card" }).click();
  await page.getByRole("button", { name: /Performance finished/ }).click();
  await page.locator(".dice-row").getByRole("button", { name: "1", exact: true }).click();
  await page.locator(".dice-row").getByRole("button", { name: "6", exact: true }).click();
  await expect(page.locator(".story")).toContainText("Not convincing yet");
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.locator(".story")).toHaveCount(0);
});

test("the wildcard the wheel lands on is shown at full size, then smaller beside what it does, and the help sheets stay closed until asked", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".starter-sheet")).not.toHaveAttribute("open", "");
  await expect(page.locator(".cheat-sheet")).not.toHaveAttribute("open", "");
  await page.getByRole("button", { name: "Pass" }).click();
  await page.getByRole("button", { name: "Pass" }).click();
  await page.locator(".dice-row").last().getByRole("button", { name: "5", exact: true }).click();

  const reveal = page.locator(".reveal");
  await expect(reveal).toContainText("The wheel landed on a wildcard");
  await expect(reveal.locator("img")).toBeVisible();
  await expect(page.locator(".effects")).toContainText("In effect now");
  await reveal.getByRole("button", { name: "Continue" }).click();
  await expect(reveal).toHaveCount(0);
  await expect(page.locator(".effects .effect-art").first()).toBeVisible();
  await expect(page.locator(".starter-sheet")).not.toHaveAttribute("open", "");
  await expect(page.locator(".cheat-sheet")).not.toHaveAttribute("open", "");
});

test("a scenario wildcard shows the scenario that happened with its effect, and the effect is kept in the list of what is in effect", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  await page.getByRole("button", { name: "Pass" }).click();
  await page.getByRole("button", { name: "Pass" }).click();
  await page.locator(".dice-row").last().getByRole("button", { name: "6", exact: true }).click();

  const reveal = page.locator(".reveal");
  await expect(reveal).toContainText("The wheel landed on a scenario wildcard");
  await expect(reveal).toContainText("Effect.");
  await reveal.getByRole("button", { name: "Continue" }).click();
  await expect(reveal).toHaveCount(0);
  await expect(page.locator(".scenario-now")).toContainText("Effect.");
});

test("a game can keep a clock for each team, which counts down while the team performs, and can have an endless supply of cards", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "A clock for each team" }).click();
  await page.getByLabel("Minutes on each team's clock").fill("10");
  await page.getByLabel(/Endless supply/).check();
  await page.getByRole("button", { name: "Start game" }).click();

  const clocks = page.locator(".clocks");
  await expect(clocks.getByRole("timer")).toHaveCount(2);
  await expect(clocks).toContainText("10:00");
  await page.locator(".pick-grid button").first().click();
  await page.locator(".field-tile").first().click();
  await page.getByRole("button", { name: "Play card" }).click();
  await expect(page.getByRole("timer", { name: "Time left on the team clock" })).toContainText("left on");
  await expect(page.locator(".meter")).toBeVisible();
  await page.waitForTimeout(1600);
  await expect(clocks.locator(".clockface.running")).toContainText(/9:5\d/);
});

test("a played field opens to the cards used on it, and a token from the wheel is seen at full size and then beside the score", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  await page.locator(".pick-grid button").first().click();
  await page.locator(".field-tile").first().click();
  await page.getByRole("button", { name: "Play card" }).click();
  await page.getByRole("button", { name: /Performance finished/ }).click();
  await page.locator(".dice-row").getByRole("button", { name: "6", exact: true }).click();
  await page.locator(".dice-row").getByRole("button", { name: "1", exact: true }).click();
  await page.getByRole("button", { name: "Pass" }).click();
  await page.locator(".dice-row").last().getByRole("button", { name: "3", exact: true }).click();

  await expect(page.locator(".reveal")).toContainText("The wheel gave a token");
  await expect(page.locator(".reveal").getByRole("img", { name: "Co-optation token" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".scoreboard").getByRole("img", { name: "Co-optation token" })).toBeVisible();

  await page.locator(".field-tile.status-a").first().click();
  await expect(page.locator(".field-cards")).toContainText("it landed");
  await expect(page.locator(".field-cards .card-line img").first()).toBeVisible();
  await expect(page.locator(".preview .field-cards")).toHaveCount(0);
  await page.locator(".field-cards").getByRole("button", { name: "Close" }).click();
  await expect(page.locator(".field-cards")).toHaveCount(0);

  const line = page.locator(".game-log li", { hasText: "plays" }).first();
  await expect(line.locator(".log-cards")).toHaveCount(0);
  await line.getByRole("button", { name: "Show the cards" }).click();
  await expect(line.locator(".log-cards .card-line")).toHaveCount(1);
  await expect(line.locator(".log-cards")).toContainText("Prompt:");
  await line.getByRole("button", { name: "Hide the cards" }).click();
  await expect(line.locator(".log-cards")).toHaveCount(0);
});

test("anyone can comment on a move that landed, and a finished game looks back at how it went", async ({ page }) => {
  page.on("dialog", (d) => d.accept());
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  await page.locator(".pick-grid button").first().click();
  await page.locator(".field-tile").first().click();
  await page.getByRole("button", { name: "Play card" }).click();
  await page.getByRole("button", { name: /Performance finished/ }).click();
  await page.locator(".dice-row").getByRole("button", { name: "6", exact: true }).click();
  await page.locator(".dice-row").getByRole("button", { name: "1", exact: true }).click();

  const box = page.locator(".comment-box");
  await expect(box).not.toHaveAttribute("open", "");
  await box.getByText("Comment on the last move").click();
  await box.getByLabel("Name").fill("Maya");
  await box.getByLabel("Comment").fill("That landed for the whole room.");
  await box.getByRole("button", { name: "Add the comment" }).click();
  await expect(page.locator(".game-log")).toContainText("Comment on");
  await expect(box).toContainText("That landed for the whole room.");

  await page.getByRole("button", { name: "End game" }).click();
  const wrap = page.locator(".wrapup");
  await expect(wrap).toContainText("How it went");
  await expect(wrap).toContainText("Average audience score");
  await expect(wrap).toContainText("Highlights");
  await expect(wrap).toContainText("For the players");
  await expect(wrap).toContainText("Crowd favourite");
  await expect(wrap).toContainText("That landed for the whole room.");
});

test("while a team chooses, the screen says what to do next, so the table knows it is not stuck", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  const next = page.locator(".next-step");
  await expect(next).toContainText("Next: pick a card from Player 1's hand or a shared card");
  await page.locator(".pick-grid button").first().click();
  await expect(next).toContainText("Next: pick a field on the board");
  await page.locator(".field-tile").first().click();
  await expect(next).toContainText("Next: press Play card");
});

test("a wedge held by one team is outlined, and a token against it must win a flip", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.locator(".play-board .lock")).toHaveCount(0);
  await page.evaluate(() => {
    const games = JSON.parse(localStorage.getItem("gc:v1:game"));
    const g = games[0];
    g.fields[0].status = "b";
    g.fields[1].status = "b";
    g.teams[0].tokens = ["trojan-horse"];
    localStorage.setItem("gc:v1:game", JSON.stringify(games));
  });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator(".play-board .lock-b")).toHaveCount(1);

  await page.locator(".play-board .field-tile.status-b").first().click();
  await expect(page.getByText("That wedge is locked in")).toBeVisible();
  await expect(page.getByRole("button", { name: "Flip trojan-horse token" })).toBeVisible();
  await page.getByRole("button", { name: "blank side up" }).click();
  await expect(page.getByText(/The lock holds and the token is lost/).first()).toBeVisible();
  await expect(page.locator(".play-board .lock-b")).toHaveCount(1);
});
test("a round belongs to one player, the board is the printed one, and a player who is stuck has things to say", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();

  await expect(page.locator(".play-board svg")).toBeVisible();
  await expect(page.locator(".play-board .field-tile")).toHaveCount(6);
  await expect(page.locator(".play-board .field-tile").first()).toContainText(/Open/);

  await expect(page.getByText("Round 1 · Capitalism to play, Player 1 is up")).toBeVisible();
  await expect(page.getByText("Player 1 · up this round")).toBeVisible();
  await expect(page.getByText("Player 2 · sits this round out")).toBeVisible();
  const locked = page.locator(".pick-grid button.locked");
  expect(await locked.count()).toBeGreaterThan(0);
  await expect(locked.first()).toBeDisabled();

  await expect(page.getByText("Stuck? Things you can say")).toBeVisible();
  await page.getByText("Stuck? Things you can say").click();
  await expect(page.locator(".starter-sheet")).toContainText("Say what the card says");
  await expect(page.locator(".starter-sheet")).toContainText("Make it an opening");

  await page.getByRole("button", { name: "Pass" }).click();
  await expect(page.getByText("Round 1 · Commonism to play, Player 1 is up")).toBeVisible();
  await expect(page.locator(".starter-sheet")).toContainText("Ask who it is for");
  await page.getByRole("button", { name: "Pass" }).click();
  await page.getByRole("button", { name: "Skip this round" }).click();
  await expect(page.getByText("Round 2 · Capitalism to play, Player 2 is up")).toBeVisible();
  await expect(page.getByText("Player 2 · up this round")).toBeVisible();
});

test("the board and the action panel scroll on their own, the next action stays in view, and a card enlarges on hover or click", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();

  const inView = async (name) => {
    const box = await page.getByRole("button", { name }).boundingBox();
    return box.y >= 0 && box.y + box.height <= 720;
  };
  expect(await inView("Play card")).toBe(true);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  const card = page.locator(".hand-grid li").first();
  await card.hover();
  await expect(page.locator(".zoom-card")).toBeVisible();
  const big = await page.locator(".zoom-card").boundingBox();
  expect(big.y).toBeGreaterThanOrEqual(0);
  expect(big.y + big.height).toBeLessThanOrEqual(720);
  expect(big.x).toBeGreaterThanOrEqual(0);
  expect(big.x + big.width).toBeLessThanOrEqual(1280);
  await page.mouse.move(5, 5);
  await expect(page.locator(".zoom-card")).toHaveCount(0);

  await card.hover();
  await card.getByRole("button", { name: /^Enlarge/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await card.locator("button").first().click();
  await page.locator(".field-tile.status-unclaimed:not([disabled])").first().click();
  await page.getByRole("button", { name: "Play card" }).click();
  await expect(page.getByRole("button", { name: /Performance finished/ })).toBeVisible();
  expect(await inView("Performance finished: audience vote")).toBe(true);
});

test("a field in a lightning round already shows as contested, and takes the winner's colour when the round is decided", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();

  const move = async (needsField) => {
    await page.locator(".pick-grid li > button:first-child:not([disabled])").first().click();
    if (needsField) await page.locator(".field-tile.status-unclaimed:not([disabled])").first().click();
    await page.getByRole("button", { name: "Play card" }).click();
    await page.getByRole("button", { name: /Performance finished/ }).click();
    await page.locator(".dice-row").getByRole("button", { name: "5", exact: true }).click();
    await page.locator(".dice-row").getByRole("button", { name: "1", exact: true }).click();
  };
  await move(true);
  await move(false);

  await expect(page.getByText("Lightning round", { exact: true })).toBeVisible();
  await expect(page.getByRole("timer", { name: "Lightning round time" })).toContainText("Up to 1:00");
  await expect(page.locator(".field-tile.status-contested")).toHaveCount(1);
  await expect(page.locator(".field-tile.status-contested")).toContainText("Contested");

  await page.getByRole("button", { name: /wins clearly/ }).first().click();
  await expect(page.locator(".field-tile.status-contested")).toHaveCount(0);
  await expect(page.locator(".field-tile.status-a")).toHaveCount(1);
});

test("with the audience picking, a team's new card is chosen from three at the start of its next turn", async ({ page }) => {
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByLabel(/The audience picks each new card/).check();
  await page.getByRole("button", { name: "Start game" }).click();

  const heading = page.getByText("A new card for", { exact: false });
  for (let i = 0; i < 24 && !(await heading.count()); i++) {
    const skip = ["About 50:50", "Skip this round", "Skip"].map((n) => page.getByRole("button", { name: n, exact: n === "Skip" }));
    let handled = false;
    for (const b of skip) if (await b.count()) { await b.first().click(); handled = true; break; }
    if (handled) continue;
    await page.locator(".hand-grid li > button:first-child:not([disabled])").first().click();
    if (await page.getByRole("button", { name: "Play card" }).isDisabled()) await page.locator(".field-tile.status-unclaimed:not([disabled])").first().click();
    await page.getByRole("button", { name: "Play card" }).click();
    await page.getByRole("button", { name: /Performance finished/ }).click();
    await page.locator(".dice-row").getByRole("button", { name: "5", exact: true }).click();
    await page.locator(".dice-row").getByRole("button", { name: "1", exact: true }).click();
  }
  await expect(heading).toBeVisible();
  await page.locator(".hand-grid li > button:first-child:not([disabled])").first().click();
  await expect(page.getByRole("button", { name: "Play card" })).toBeDisabled();

  const before = await page.locator(".hand-grid li").count();
  await page.getByRole("button", { name: "Show three cards to the audience" }).click();
  await expect(page.locator(".offer-grid li")).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Pass" })).toBeDisabled();
  await page.locator(".offer-grid li > button:first-child").nth(1).click();
  await expect(page.locator(".draw-pick")).toHaveCount(0);
  await expect(page.locator(".game-log")).toContainText("The audience chose");
  expect(await page.locator(".hand-grid li").count()).toBeGreaterThanOrEqual(before);
});

test("full screen takes the interface to the edges of the window, and leaves again", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await go(page, "/make");
  await page.getByRole("button", { name: "Create an example edition" }).click();
  await go(page, "/play");
  await page.getByRole("button", { name: "Start game" }).click();

  const width = async () => (await page.locator(".play-layout").boundingBox()).width;
  const normal = await width();
  expect(normal).toBeLessThan(1200);
  await expect(page.locator(".site-header")).toBeVisible();

  await page.getByRole("button", { name: "Full screen" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-stage", "on");
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.getByRole("button", { name: "Exit full screen" })).toBeVisible();
  expect(await width()).toBeGreaterThan(1750);
  const play = await page.getByRole("button", { name: "Play card" }).boundingBox();
  expect(play.y + play.height).toBeLessThanOrEqual(1080);

  await page.keyboard.press("f");
  await expect(page.locator("html")).not.toHaveAttribute("data-stage", "on");
  await expect(page.locator(".site-header")).toBeVisible();
  await page.keyboard.press("f");
  await expect(page.locator("html")).toHaveAttribute("data-stage", "on");
  await page.getByRole("button", { name: "Exit full screen" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-stage", "on");
});
