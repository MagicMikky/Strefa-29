import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { localeNames } from "../src/lib/i18n/config";
import { translator } from "../src/lib/i18n/shared";

for (const locale of ["de", "fr", "it", "nb"] as const) {
  test(`${locale}: translated booking, account, metadata and language menu`, async ({ page }) => {
    const t = translator(locale);
    const future = new Date(); future.setUTCMonth(future.getUTCMonth() + 2, 12);
    const day = future.toISOString().slice(0, 10);
    await page.goto(`/${locale}/rezerwacja?data=${day}&gracze=12#calendar`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${locale}/rezerwacja$`));
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(7);
    await page.getByRole("button", { name: t("Tylko niezbędne"), exact: true }).click();
    await expect(page.getByLabel(t("Liczba graczy w grupie"))).toHaveValue("12");
    await page.getByRole("button", { name: t("Zarezerwuj ten slot"), exact: true }).first().click();
    const form = page.locator(".online-booking-form");
    await form.locator('[name="name"]').fill("Test Languages");
    await form.locator('[name="phone"]').fill("500600700");
    await form.locator('[name="email"]').fill("languages@example.test");
    for (const checkbox of await form.getByRole("checkbox").all()) {
      await expect(checkbox).toHaveAttribute("required", ""); await checkbox.check();
    }
    await expect(form.getByRole("link", { name: t("regulamin wynajmu sprzętu paintball (PDF)"), exact: true })).toHaveAttribute("href", "/dokumenty/regulamin-wynajmu-sprzetu-paintball.pdf");
    await page.route("**/api/bookings", async (route) => {
      expect(route.request().postDataJSON()).toMatchObject({ date: day, players: 12, privateSlot: true, rentalRulesAccepted: true });
      await route.fulfill({ status: 422, json: { ok: false, message: "Popraw zaznaczone pola.", fieldErrors: { phone: "Podaj poprawny numer telefonu." } } });
    });
    await form.getByRole("button", { name: t("Zarezerwuj termin"), exact: true }).click();
    await expect(form.getByText(t("Podaj poprawny numer telefonu."), { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.locator(".language-switch summary").click();
    await expect(page.getByRole("link", { name: "EN English", exact: true })).toHaveAttribute("href", `/en/rezerwacja?data=${day}&gracze=12#calendar`);
    await expect(page.getByRole("link", { name: `${locale.toUpperCase()} ${localeNames[locale]}`, exact: true })).toHaveAttribute("aria-current", "true");
    await page.keyboard.press("Escape");
    await expect(page.locator(".language-switch")).not.toHaveAttribute("open", "");
    await page.goto(`/${locale}/konto`);
    await expect(page).toHaveURL(new RegExp(`/${locale}/konto/logowanie$`));
    await expect(page.getByLabel(t("Login lub e-mail"))).toBeVisible();
    const result = await new AxeBuilder({ page }).analyze();
    expect(result.violations.filter(v => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
    for (const width of [320, 375, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
