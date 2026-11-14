import { expect, test } from "@playwright/test";

test("panel requires a staff session", async ({ page }) => {
  await page.goto("/panel/zgloszenia");
  await expect(page).toHaveURL(/\/panel\/logowanie/);
  await expect(page.getByRole("heading", { name: "Logowanie pracownika" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
