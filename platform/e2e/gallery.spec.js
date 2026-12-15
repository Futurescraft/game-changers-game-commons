import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });

test("a commissioned rendition becomes the default artwork once funded, and a card's artworks can be swapped", async ({ page }) => {
  await go(page, "/cards/intervention-19");
  await expect(page.locator(".invite")).toContainText("seeking support");
  const before = await page.locator(".thumbs li").count();
  expect(before).toBeGreaterThanOrEqual(2);

  await go(page, "/patronage/pat-parallel-commons-infrastructure");
  await expect(page.locator(".art-only")).toBeVisible();
  await expect(page.locator(".prompt")).toContainText("Pekko Koskinen");
  await expect(page.locator(".prompt")).toContainText("A structure parallel to or a parasite");
  await page.getByLabel("Other amount").fill("300");
  await page.getByRole("button", { name: /^Try it/ }).click();
  await expect(page.getByRole("status")).toContainText("released");

  await go(page, "/cards/intervention-19");
  await expect(page.locator(".thumbs li")).toHaveCount(before + 1);
  await expect(page.locator(".stage-caption")).toContainText("FungiFriendly");
  await expect(page.locator(".stage-caption")).toContainText("shown by default");
  await page.getByRole("button", { name: "Next artwork" }).click({ force: true });
  await expect(page.locator(".stage-caption")).toContainText("Superflux");
  await expect(page.locator(".art-profile")).toContainText("Artist to be asked");
  await go(page, "/cards");
  await expect(page.locator('.card-tile a[href="/cards/intervention-19"] img').first()).toHaveAttribute("src", /^data:image\/jpeg/);
});

test("the Abundance edition cards show their source and the artwork apart from the text", async ({ page }) => {
  await go(page, "/patronage");
  await expect(page.getByRole("heading", { name: "Fund a branch" })).toBeVisible();
  await expect(page.locator("#branch")).toContainText("Radical vs. Liberal Abundance Edition");
  await page.locator(".art-tile a[href='/patronage/pat-asset-manager-rule']").click();
  await expect(page.locator(".prompt")).toContainText("Asset managers govern water");
  await expect(page.locator(".prompt")).toContainText("Keir Milburn");
  await expect(page.locator(".prompt")).toContainText("Inspired by this passage in Radical Abundance, p. 97");
  await expect(page.locator(".facts")).toContainText("600 BREAD given. 270 BREAD to the fund, 60 BREAD to the platform, 270 BREAD to the commons pool.");
  await expect(page.locator(".example-note")).toContainText("These are examples of what the page will show");
  await expect(page.locator(".artwork")).toContainText("An existing picture used here as a stand-in");
  await expect(page.locator(".artwork")).not.toContainText("Asset managers govern water");
});

test("the played Abundance Edition is no longer announced as coming up, the next event is, and the Abundance session is a spotlighted session on the landing page", async ({ page }) => {
  await go(page, "/program");
  await expect(page.locator("#abundance")).toHaveCount(0);
  await expect(page.locator(".event")).toHaveCount(1);
  await expect(page.locator(".event")).toContainText("Another World Is Playable");
  await expect(page.locator(".event")).toContainText("Friday, 11 December 2026, 7pm");
  await expect(page.locator(".event .games li")).toHaveCount(3);
  await go(page, "/");
  await expect(page.locator("#soon")).toContainText("Another World Is Playable");
  await expect(page.locator("#soon")).not.toContainText("Radical Abundance");
  await expect(page.locator("main")).not.toContainText("need not have played before");
  const rows = page.locator(".session-row");
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toContainText("Radical vs. Liberal Abundance Edition");
  await rows.first().getByRole("link").click();
  await expect(page).toHaveURL(/\/sessions\/radical-vs-liberal-abundance-2026$/);
});

test("each Abundance card is found by the edition filter in the gallery and tagged with the edition on its page", async ({ page }) => {
  await go(page, "/patronage");
  await expect(page.locator(".art-tile")).toHaveCount(19);
  await page.getByRole("button", { name: "Radical vs. Liberal Abundance Edition" }).click();
  await expect(page.locator(".art-tile")).toHaveCount(4);
  await expect(page.getByText("Showing 4 of 19.")).toBeVisible();
  await go(page, "/patronage/pat-power-to-decide");
  await expect(page.locator(".edition-tag")).toContainText("Radical vs. Liberal Abundance Edition");
  await expect(page.locator(".edition-tag")).toContainText("1 November 2026, 1pm");
});

test("the Commons pool is one page with linkable sections, says other sessions can use the pool, and keeps the roadmap in Learn", async ({ page }) => {
  await go(page, "/dao");
  await expect(page.getByRole("heading", { name: "Commons pool", level: 1 })).toBeVisible();
  for (const id of ["next-session", "who-plays", "the-pool", "keeping-it-running"]) await expect(page.locator(`#${id}`)).toBeVisible();
  await expect(page.getByText("Other sessions can use the pool too").first()).toBeVisible();
  const form = page.locator("#ask-the-pool");
  await form.getByLabel("What is it").fill("A seminar on commons");
  await form.getByLabel("Who is involved").fill("A reading group");
  await form.getByLabel("What it needs").fill("A facilitator");
  await form.getByLabel("Amount in euros").fill("240");
  await form.getByRole("button", { name: "Save my request" }).click();
  await expect(form.getByRole("alert")).toContainText("what comes back");
  await form.getByLabel("What comes back to the commons").fill("Documented in the archive");
  await form.getByRole("button", { name: "Save my request" }).click();
  await expect(form.getByRole("status")).toContainText("Saved in this browser");
  await form.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status").filter({ hasText: /shared version|server/i }).first()).toBeVisible();
  const keep = page.locator("#keeping-it-running");
  for (const h of ["Technical care", "Moderation and care", "Official sessions"]) await expect(keep).toContainText(h);
  await expect(keep).toContainText("20,000 BREAD");
  await expect(keep).toContainText("whole fund goes to maintenance");
  await expect(keep).not.toContainText("Stretch goals");
  await expect(keep.locator("progress")).toHaveCount(0);
  await expect(keep.getByRole("link", { name: "Funding page" }).last()).toHaveAttribute("href", /\/learn\/funding#first-steps/);
});

test("scenario wildcards are sets of their own in the gallery, apart from the regular wildcards, each with its general card, its two scenarios and the odds by who leads", async ({ page }) => {
  await go(page, "/cards?type=wildcard");
  const regular = page.locator('section[aria-labelledby="regular-h"]');
  await expect(regular.locator("h2")).toHaveText("Regular wildcards");
  await expect(regular.locator(".card-grid .card-tile")).toHaveCount(10);
  const scenarioSection = page.locator('section[aria-labelledby="scenario-h"]');
  const sets = scenarioSection.locator(".set");
  await expect(scenarioSection).toContainText("A scenario wildcard is a big shift with two possible outcomes");
  await expect(sets).toHaveCount(5);
  expect(await regular.evaluate((el) => el.compareDocumentPosition(document.querySelector("#scenario-h")) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
  const covid = sets.filter({ has: page.locator('a[href="/cards/scenario-covid"]') });
  await expect(covid.locator(".outcome")).toHaveCount(2);
  await expect(covid.locator(".outcome").first()).toContainText("Scenario for the status quo team (Capitalism)");
  await expect(covid.locator(".outcome").nth(1)).toContainText("Scenario for the transformation team (Commonism)");
  await covid.locator('a.title[href="/cards/scenario-covid-b"]').click();
  await expect(page).toHaveURL(/\/cards\/scenario-covid-b$/);

  await go(page, "/cards");
  await expect(page.locator('section[aria-labelledby="regular-h"]')).toHaveCount(0);
  await expect(page.locator('section[aria-labelledby="scenario-h"] .set')).toHaveCount(5);
  await expect(page.locator("main > .card-grid a.title[href='/cards/wildcard-03']")).toBeVisible();
  await expect(page.locator("main > .card-grid a[href^='/cards/scenario-']")).toHaveCount(0);
  await expect(page.locator(".card-tile a[href$='-a'], .card-tile a[href$='-b']")).toHaveCount(0);

  await go(page, "/cards?type=challenge");
  await expect(page.locator('section[aria-labelledby="scenario-h"]')).toHaveCount(0);

  await go(page, "/cards/scenario-covid");
  await expect(page.getByRole("heading", { name: "How it plays out" })).toBeVisible();
  await expect(page.locator(".outcomes-block .outcome")).toHaveCount(2);
  await expect(page.locator(".outcomes-block")).toContainText("A Pandemic Solution in Record Time");
  await expect(page.locator(".outcomes-block")).toContainText("no effect of its own");
  await expect(page.locator(".odds")).toContainText("Status quo team, by 2 or more");
  await expect(page.locator(".odds tbody tr").nth(1)).toContainText("4 in 6");
  await expect(page.locator(".odds tbody tr").nth(2)).toContainText("3 in 6");
  await expect(page.locator(".mechanics")).toHaveCount(0);

  await go(page, "/cards/scenario-covid-a");
  const notice = page.locator("#parent");
  await expect(notice).toContainText("one of the two scenarios of Covid");
  await expect(notice).toContainText("status quo team (Capitalism)");
  await expect(notice.getByRole("link", { name: "Reevaluating What Matters" })).toHaveAttribute("href", "/cards/scenario-covid-b");
  await expect(page.locator(".mechanics")).toContainText("Power-Up");
  await expect(page.locator(".mechanics li")).toHaveCount(2);
  await expect(page.locator(".when tbody tr").nth(0)).toContainText("Certain");
  await expect(page.locator(".when tbody tr").nth(1)).toContainText("4 in 6 (die 1 to 4)");
  await expect(page.locator(".when tbody tr").nth(4)).toContainText("Does not happen");
  await go(page, "/cards/scenario-covid-b");
  await expect(page.locator(".when tbody tr").nth(1)).toContainText("2 in 6 (die 5 or 6)");
  await expect(page.locator(".when tbody tr").nth(2)).toContainText("3 in 6 (die 4 to 6)");
});

test("the Matadero cards are in the archive with their makers, and the pictures carry their licences", async ({ page }) => {
  await go(page, "/cards/wildcard-10");
  await expect(page.locator("main")).toContainText("Release the Epstein files!");
  await expect(page.locator("main")).toContainText("Esben Holk (KTown team)");
  await expect(page.locator("main")).toContainText("Matadero Medialab Edition");
  await expect(page.locator(".stage img.card-art")).toBeVisible();
  await expect(page.locator("main")).toContainText("Geoff Livingston");
  await go(page, "/cards/scenario-government");
  await expect(page.locator(".outcomes-block .outcome")).toHaveCount(2);
  await expect(page.locator(".outcomes-block")).toContainText("Crackdown on the Gift Economy");
  await go(page, "/cards/scenario-government-b");
  await expect(page.locator("main")).toContainText("Lance Cheung");
  await expect(page.locator("main")).toContainText("Artwork 1 of 3");
});

test("supporting a card earns a supporter's copy", async ({ page }) => {
  await go(page, "/patronage/pat-platform-capture");
  await expect(page.locator(".perks")).toContainText("supporter's copy");
  await expect(page.getByRole("img", { name: /supporter's badge in the top right corner/ })).toBeVisible();
  await page.getByRole("button", { name: /^Try it/ }).click();
  await expect(page.getByRole("status")).toContainText("supporter's copy");
  await go(page, "/me");
  await expect(page.getByText(/Supporter's copy/).first()).toBeVisible();
});

test("Play lets friends bring decks from a file", async ({ page }) => {
  await go(page, "/play");
  await expect(page.getByText("Load a deck from a file").first()).toBeVisible();
});
