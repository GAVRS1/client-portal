import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("tbody tr")).toHaveCount(10);
});
test("Начальная заявка, поиск, фильтр, итог и PDF", async ({ page }) => {
  await expect(page.locator(".invoice h2")).toHaveText("131 786 ₽");
  await page
    .getByRole("button", { name: "Показать позицию в подборе" })
    .click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody tr")).toContainText("Ожидает подбора");
  await expect(page.locator(".totals h2")).toHaveText("131 786 ₽");
  await page.getByRole("textbox").fill("DEMO-009");
  await page.getByText("Сбросить фильтры").click();
  await expect(page.locator("tbody tr")).toHaveCount(10);
  for (const area of [".invoice", ".totals", ".historyPanel"]) {
    if (area === ".historyPanel")
      await page
        .getByRole("button", { name: "История заявки и документов" })
        .click();
    const link = page.locator(area).getByRole("link");
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      link.click(),
    ]);
    expect(
      readFileSync(await file.path()).equals(
        readFileSync("public/materials/invoice-demo.pdf"),
      ),
    ).toBeTruthy();
  }
});
test("Реквизиты, деморежим и единый статус до обработки", async ({ page }) => {
  await page.getByRole("button", { name: "Реквизиты плательщика" }).click();
  await expect(page.getByRole("dialog")).toContainText("buyer@example.com");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Деморежим" }).click();
  await page.locator(".options button").first().click();
  await expect(page.getByRole("link")).toHaveCount(0);
  await expect(page.locator("tbody tr").first()).toContainText(
    "Ожидает обработки",
  );
  await page.locator(".thumb").first().click();
  await expect(page.getByRole("dialog")).toContainText("Ожидает обработки");
});
test("Ожидание, согласование, история и оплата", async ({ page }) => {
  const choose = () =>
    page.getByRole("button", { name: /^Демо, этап 3/ }).click();
  await choose();
  await page.getByText("Продолжить ожидание").click();
  await expect(page.locator(".process h2")).toHaveText("Подбираем товары");
  await choose();
  await page.getByRole("button", { name: /Согласовать ·/ }).click();
  await expect(page.locator(".payment")).toHaveText("Не оплачен");
  await expect(page.locator("tbody tr").last()).toContainText(
    "Исключено по согласованию",
  );
  await page.getByRole("button", { name: /^Демо, этап 5/ }).click();
  await expect(page.locator(".payment")).toHaveText("Оплачен");
  await page
    .getByRole("button", { name: "История заявки и документов" })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Версия 1");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^Демо, этап 6/ }).click();
  await expect(page.locator("tbody tr").first()).toContainText("Отгружено");
  await page.reload();
  await expect(page.locator(".process h2")).toHaveText("Подбираем товары");
});
test("Все этапы от телефона до компьютера", async ({ page }) => {
  for (const width of [320, 390, 768, 920, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const step of [1, 3, 4, 5, 6, 2]) {
      await page
        .getByRole("button", { name: new RegExp("^Демо, этап " + step) })
        .click();
      await expect(page.locator(".kicker")).toHaveText(
        "Этап " + step + " из 6",
      );
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBeTruthy();
    }
  }
});
test("Шрифты и изображения на двух экранах", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    if (width === 390)
      await page.getByRole("button", { name: /^Демо, этап 3/ }).click();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (img) => img.decode()));
    });
    if (process.env.CAPTURE_DOCS)
      await page.screenshot({
        path: "docs/" + (width === 1440 ? "desktop" : "mobile") + ".png",
      });
  }
});
