import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("the sessions page lists the documented sessions first and the other past events under their own heading", async ({ page }) => {
  await go(page, "/sessions");
  const documented = page.locator("ul.rows").first().locator(".session-row");
  expect(await documented.count()).toBeGreaterThanOrEqual(2);
  const heading = page.getByRole("heading", { name: "Past events, not documented yet" });
  await expect(heading).toBeVisible();
  const documentedBox = await documented.last().boundingBox();
  const headingBox = await heading.boundingBox();
  expect(headingBox.y).toBeGreaterThan(documentedBox.y);
  await expect(page.locator("#past")).not.toContainText("Matadero Medialab");
  await expect(documented.filter({ hasText: "Matadero Medialab" })).toHaveCount(1);
  await expect(page.locator("#past")).toContainText("Crypto Commons Gathering #1");
  await expect(page.locator("#past")).not.toContainText("Next to process");
  await expect(documented.filter({ hasText: "From Commons to NFTs" })).toHaveCount(1);
  await expect(page.locator("#past")).not.toContainText("Regen Alliances Unconference");
});

test("the sessions page lists the ongoing collaborations between the documented sessions and the past events", async ({ page }) => {
  await go(page, "/sessions");
  const ongoing = page.locator("#ongoing");
  await expect(ongoing.getByRole("heading", { name: "Ongoing collaborations" })).toBeVisible();
  await expect(ongoing.locator(".session-row")).toHaveCount(3);
  await expect(ongoing.getByRole("link", { name: "Radical vs. Liberal Abundance Edition", exact: true })).toHaveAttribute("href", "/editions/radical-abundance");
  await expect(ongoing.getByRole("link", { name: "Accelerating Just Climate Transitions Edition", exact: true })).toHaveAttribute("href", "/editions/accelerating-just-climate-transitions");
  await expect(ongoing).toContainText("The event at Utrecht University · ACT, the research programme");
  await expect(ongoing.getByRole("link", { name: "Peerticipatory Worldplay", exact: true })).toHaveAttribute("href", "/editions/peerticipatory-worldplay");
  expect((await page.locator("#past").boundingBox()).y).toBeGreaterThan((await ongoing.boundingBox()).y);
  await ongoing.getByRole("link", { name: "About the branch" }).nth(1).click();
  await expect(page).toHaveURL(/\/branches#accelerating-just-climate-transitions$/);
});

test("the tree: an edition opens, the original deck is a bar to select, and the imagined views say so", async ({ page }) => {
  await go(page, "/branches");
  await expect(page.locator("svg.tree")).toBeVisible();
  await page.getByRole("button", { name: /^panke\.gallery Edition, leaf/ }).click();
  await expect(page.locator(".panel")).toContainText("panke.gallery Edition");
  await expect(page.locator(".panel")).toContainText("Based on");
  await expect(page.locator(".panel")).toContainText("Shares material with");
  await expect(page.locator(".panel").getByRole("link", { name: "Open this edition" })).toHaveAttribute("href", "/sessions/panke-gallery-edition");
  await page.getByRole("button", { name: /: the original version$/ }).click();
  await expect(page.locator(".panel")).toContainText("Game-Changers: the original deck");
  await expect(page.locator(".panel")).toContainText("Rok Kranjc");
  await expect(page.locator(".panel").getByRole("link", { name: "Open the original deck" })).toHaveAttribute("href", "/cards");
  await page.getByRole("button", { name: /^Radical vs\. Liberal Abundance Edition, branch/ }).dispatchEvent("click");
  await expect(page.locator(".panel")).toContainText("24 of the 16");
  await expect(page.locator(".panel").getByRole("link", { name: "Open this edition" })).toHaveAttribute("href", "/editions/radical-abundance");
  await expect(page.locator("svg.tree path.edge.on")).toHaveCount(1);

  // An event played with an edition's cards is a marker on its row, and a card-making experiment is a thread and not an edition.
  await page.getByRole("button", { name: /^panke\.gallery Edition, leaf/ }).click();
  await expect(page.locator(".panel")).toContainText("Also played with its cards: Regen Alliances Unconference");
  await expect(page.locator("svg.tree circle.play")).toHaveCount(1);
  await expect(page.getByRole("button", { name: /^Peerticipatory Worldplay, thread/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Regen Alliances/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Commons Hub Edition, pending/ })).toBeVisible();

  await page.getByRole("button", { name: /A year from now/ }).click();
  await expect(page.locator(".notice")).toContainText("not a forecast");
  await page.getByRole("button", { name: /Five years from now/ }).click();
  await expect(page.locator(".notice")).toContainText("not a forecast");
  expect(await page.locator("svg.tree g.node").count()).toBeGreaterThan(60);
});

test("an edition can say what it is based on and how much of it is its own", async ({ page }) => {
  await go(page, "/make/edition?fork=radical-abundance");
  await expect(page.getByLabel("Based on")).toHaveValue("radical-abundance");
  await expect(page.getByLabel(/I consent to this edition being on the tree/)).not.toBeChecked();
});

test("the card maker says when something like a card is already in the archive, and when it is a gap", async ({ page }) => {
  await go(page, "/make/card");
  await page.getByLabel("Prompt text").fill("Technological solutionism for every social and environmental problem keeps proving resilient.");
  await expect(page.getByRole("status").filter({ hasText: "We have seen this before" })).toBeVisible();
  await page.getByLabel("Prompt text").fill("Zzyzx quorble flimmering wuzzle blorptastic nonsense phrases without meaning anywhere.");
  await expect(page.getByRole("status").filter({ hasText: "That is a gap" })).toBeVisible();
});

test("a branch shows its proposed set and leads to the edition page, and anyone can fork it", async ({ page }) => {
  await go(page, "/branches");
  const branch = page.locator("#radical-abundance");
  await expect(branch).toContainText("The proposed set: 24 challenges and 24 interventions on 8 playing fields under 4 buzzwords. 24 are already in the archive and 24 are proposed from the book");
  await expect(branch.getByRole("link", { name: "Browse the cards and playing fields" })).toHaveAttribute("href", "/editions/radical-abundance");
  await branch.getByRole("button", { name: "Fork this branch" }).click();
  await page.getByLabel("Name of the branch").fill("Doughnut branch");
  await page.getByLabel("The book (title, authors, publisher)").fill("Doughnut Economics, Kate Raworth");
  await expect(page.getByLabel("A branch of")).toHaveValue("radical-abundance");
  await page.getByRole("button", { name: "Save the proposal" }).click();
  await expect(page.getByRole("status")).toContainText("Saved in this browser");
  await expect(page.locator("main")).toContainText("A fork of Radical vs. Liberal Abundance Edition.");
});
