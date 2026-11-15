import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";

test("customer can register, sign out and sign in but cannot access staff panel", async ({ page }) => {
  test.setTimeout(60_000);
  test.skip(!process.env.DATABASE_URL, "requires PostgreSQL");
  const db = new PrismaClient();
  const email = `account-${randomUUID()}@example.invalid`;
  const password = `Test-${randomUUID()}`;
  const login = `user-${randomUUID().slice(0, 12)}`;
  try {
    await page.goto("/");
    await page.getByRole("button", { name: "Tylko niezbędne" }).click();
    await page.locator(".site-header__account").click();
    await expect(page).toHaveURL(/\/konto\/logowanie$/);
    await page.getByRole("link", { name: "Zarejestruj się", exact: true }).click();
    await page.getByLabel("Imię", { exact: true }).fill("Klient testowy");
    await page.getByLabel("Login", { exact: true }).fill(login);
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Hasło", { exact: true }).fill(password);
    await page.getByLabel("Powtórz hasło").fill(password);
    const registered = page.waitForResponse((response) => response.url().endsWith("/api/auth/sign-up/email"));
    await page.getByRole("button", { name: "Utwórz konto" }).click();
    expect((await registered).status()).toBe(200);
    await expect(page).toHaveURL(/\/konto$/);
    await expect(page.getByRole("heading", { name: "Witaj, Klient testowy!" })).toBeVisible();
    await expect(page.locator(".site-header__account")).toHaveAccessibleName(`Zalogowany jako ${login}`);
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    expect(user.role).toBe("member");
    expect(user.login).toBe(login);
    expect(user.emailVerified).toBe(false);
    const duplicate = await page.request.post("/api/auth/sign-up/email", { headers: { origin: new URL(page.url()).origin }, data: { name: "Inny klient", login: login.toUpperCase(), email: `duplicate-${email}`, password } });
    expect(duplicate.ok()).toBe(false);
    expect(await db.user.findUnique({ where: { email: `duplicate-${email}` } })).toBeNull();
    await page.goto("/panel/zgloszenia");
    await expect(page).toHaveURL(/\/panel\/logowanie\?error=staff$/);
    await page.goto("/konto");
    await page.getByRole("button", { name: "Wyloguj się" }).click();
    await expect(page).toHaveURL(/\/konto\/logowanie$/);
    await expect(page.locator(".site-header__account")).toHaveText("Moje konto");
    await page.getByLabel("Login lub e-mail", { exact: true }).fill(email);
    await page.getByLabel("Hasło", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Zaloguj się", exact: true }).click();
    await expect(page).toHaveURL(/\/konto$/);
    await page.getByRole("button", { name: "Wyloguj się" }).click();
    await expect(page).toHaveURL(/\/konto\/logowanie$/);
    await page.getByLabel("Login lub e-mail", { exact: true }).fill(login.toUpperCase());
    await page.getByLabel("Hasło", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Zaloguj się", exact: true }).click();
    await expect(page).toHaveURL(/\/konto$/);
  } finally {
    await db.user.deleteMany({ where: { email: { in: [email, `duplicate-${email}`] } } });
    await db.$disconnect();
  }
});

for (const width of [375, 768, 1280, 1440]) {
  test(`account navigation fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/konto/rejestracja");
    await page.getByRole("button", { name: "Tylko niezbędne" }).click();
    await expect(page.locator(".site-header__account")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width <= 1080) {
      await page.getByRole("button", { name: "Otwórz menu" }).click();
      await expect(page.getByRole("navigation", { name: "Nawigacja mobilna" }).getByRole("link", { name: "Gdzie jesteśmy" })).toBeVisible();
    } else if (width >= 1440) {
      await expect(page.locator(".site-header__address")).toHaveText("Gdzie jesteśmy");
    }
  });
}
