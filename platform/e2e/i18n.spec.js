import { test, expect } from "@playwright/test";

const go = (page, path) => page.goto(path, { waitUntil: "networkidle" });
const setLang = (context, value) => context.addCookies([{ name: "gc-lang", value, url: "http://localhost:5173" }]);

test("Spanish: interface, card words, Learn page and program come in Spanish", async ({ page, context }) => {
  await setLang(context, "es");
  await go(page, "/cards");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByText("Encuadre del comportamiento del consumidor").first()).toBeVisible();

  await go(page, "/cards/challenge-02");
  await expect(page.locator("h1").first()).toContainText("Encuadre del comportamiento del consumidor");
  await expect(page.getByText("Texto traducido. La imagen de la carta conserva sus palabras originales.").first()).toBeVisible();

  await go(page, "/learn/layers");
  await expect(page.locator("h1").first()).toContainText("Capas de peerticipación");
  await expect(page.getByText(/traducción hecha con ayuda de IA/).first()).toBeVisible();

  await go(page, "/program");
  await expect(page.getByText("Primera sesión mensual").first()).toBeVisible();
});

test("Traditional Chinese: the same pages come in Traditional Chinese", async ({ page, context }) => {
  await setLang(context, "zh-Hant");
  await go(page, "/cards/intervention-19");
  await expect(page.locator("html")).toHaveAttribute("lang", /zh/);
  await expect(page.locator("h1").first()).toContainText("平行共有基礎設施");

  await go(page, "/learn/funding");
  await expect(page.locator("h1").first()).toContainText("資金模式");

  await go(page, "/shop");
  await expect(page.getByRole("heading", { name: "卡牌版" })).toBeVisible();
});

test("the language switch changes the page and is remembered", async ({ page }) => {
  await go(page, "/");
  await page.locator("label.lang select").selectOption("es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await go(page, "/cards");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.locator("label.lang select").selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("a card with no translation, or a missing language, falls back to English", async ({ page, context }) => {
  await setLang(context, "xx");
  const response = await go(page, "/cards/challenge-02");
  expect(response.status()).toBe(200);
  await expect(page.locator("h1").first()).toContainText("Consumer Behaviour Framing");
});
