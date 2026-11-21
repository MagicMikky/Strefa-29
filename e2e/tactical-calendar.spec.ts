import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("calendar includes adjacent dates and supports keyboard navigation", async ({ page }) => {
  await page.goto("/rezerwacja");
  await page.getByRole("button", { name: "Tylko niezbędne" }).click();
  await page.getByRole("button", { name: "Następny okres" }).click();
  const days = page.locator(".availability__grid [data-date]");
  expect(await days.count() % 7).toBe(0);
  for (const date of await days.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-date")))) {
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
  const day = page.locator(".availability__day:not(.is-outside)").nth(10);
  await day.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".availability__day:not(.is-outside)").nth(11)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".availability__day:not(.is-outside)").nth(11)).toBeFocused();
});

test("homepage date and group selection reach the booking calendar", async ({ page }) => {
  const future = new Date();
  future.setUTCMonth(future.getUTCMonth() + 2, 12);
  const date = future.toISOString().slice(0, 10);
  await page.goto("/");
  await page.getByRole("button", { name: "Tylko niezbędne" }).click();
  await page.getByLabel("Data gry", { exact: true }).fill(date);
  await page.getByLabel("Liczba graczy", { exact: true }).fill("12");
  await page.getByRole("button", { name: "Sprawdź dostępność" }).click();
  await expect(page).toHaveURL(new RegExp(`data=${date}.*gracze=12`));
  await expect(page.getByLabel("Liczba graczy w grupie")).toHaveValue("12");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const results = await new AxeBuilder({ page }).include(".availability__dialog").analyze();
  expect(results.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.locator(`[data-date='${date}']`)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Dzień", exact: true }).click();
  await expect(page.locator(".availability__nav strong")).toHaveText(date);
  await page.getByRole("button", { name: "Tydzień", exact: true }).click();
  const week = await page.locator(".availability__nav strong").innerText();
  const [first, last] = week.split(" – ");
  expect(first <= date && last >= date).toBe(true);
});

test("calendar fits a narrow screen and 200 percent text enlargement", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/rezerwacja");
  await page.getByRole("button", { name: "Tylko niezbędne" }).click();
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
