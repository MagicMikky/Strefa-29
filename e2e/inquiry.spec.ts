import { randomUUID } from "node:crypto";

import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";

test("old inquiry address opens the booking calendar", async ({ page }) => {
  await page.goto("/zapytaj-o-termin");
  await expect(page).toHaveURL(/\/rezerwacja$/);
  await expect(page.getByRole("heading", { name: "Znajdź dogodny termin" })).toBeVisible();
});

test("pricing call to action opens booking", async ({ page }) => {
  await page.goto("/cennik");
  await page.getByRole("button", { name: "Tylko niezbędne" }).click();
  await page.getByRole("link", { name: "Poproś o wycenę" }).click();
  await expect(page).toHaveURL(/\/rezerwacja$/);
});

test("cookie dialog can be accepted from the keyboard", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("/");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Akceptuj analityczne" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
});

test("booking occupies the selected slot while staff approval is pending", async ({ page }, testInfo) => {
  test.skip(!process.env.DATABASE_URL, "requires PostgreSQL");
  const email = `${randomUUID()}@example.invalid`;
  const db = new PrismaClient();
  try {
    await page.goto("/rezerwacja");
    await page.getByRole("button", { name: "Tylko niezbędne" }).click();
    await page.getByRole("button", { name: "Dzień", exact: true }).click();
    await page.getByRole("button", { name: "Następny okres" }).click();
    await page.getByRole("button", { name: "Zarezerwuj ten slot" }).nth(testInfo.project.name === "mobile" ? 1 : 0).click();
    await page.locator("input[name='name']").fill("Test rezerwacji");
    await page.locator("input[name='phone']").fill("577203783");
    await page.locator("input[name='email']").fill(email);
    await page.locator("input[name='privacyAccepted']").check();
    const submit = page.getByRole("button", { name: "Zarezerwuj termin", exact: true }).last();
    for (const [name, document] of [
      ["rentalRulesAccepted", "regulamin-wynajmu-sprzetu-paintball.pdf"],
      ["minorsStatementAccepted", "oswiadczenie-dla-niepelnoletnich.pdf"],
    ]) {
      const path = `/dokumenty/${document}`;
      const link = page.locator(`form a[href='${path}']`);
      await expect(link).toBeVisible();
      const pdf = await page.request.get(path);
      expect(pdf.ok()).toBe(true);
      expect(pdf.headers()["content-type"]).toContain("application/pdf");
      const checkbox = page.locator(`input[name='${name}']`);
      await submit.click();
      await expect(checkbox).toBeFocused();
      await checkbox.check();
    }
    const bookingResponse = page.waitForResponse((response) => response.url().endsWith("/api/bookings"));
    await submit.click();
    const savedResponse = await bookingResponse;
    expect(savedResponse.status(), await savedResponse.text()).toBe(201);
    await expect(page.getByRole("status")).toContainText("czeka na decyzję pracownika");
    const saved = await db.confirmedSlot.findFirst({ where: { source: "online", contactEmail: email } });
    expect(saved?.status).toBe("pending");
    expect(saved?.cancelledAt).toBeNull();
  } finally {
    await db.confirmedSlot.deleteMany({ where: { source: "online", contactEmail: email } });
    await db.$disconnect();
  }
});
