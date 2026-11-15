import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { hashPassword } from "better-auth/crypto";

test("staff changes and cancels a confirmed reservation", async ({ page, baseURL }, testInfo) => {
  test.skip(!process.env.DATABASE_URL, "requires PostgreSQL");
  test.setTimeout(60_000);
  const db = new PrismaClient();
  const actorId = randomUUID();
  const bookingId = randomUUID();
  const email = `${actorId}@example.invalid`;
  const password = randomUUID();
  const date = new Date(Date.now() + (testInfo.project.name === "mobile" ? 540 : 539) * 86400000).toISOString().slice(0, 10);
  try {
    await db.user.create({ data: {
      id: actorId, email, name: "Test obsługi", role: "manager",
      accounts: { create: { id: randomUUID(), providerId: "credential", accountId: actorId, password: await hashPassword(password) } },
    } });
    await db.confirmedSlot.create({ data: {
      id: bookingId, source: "online", status: "confirmed", date, slot: "10:00", players: 8,
      contactName: "Test zmiany rezerwacji", contactEmail: `${bookingId}@example.invalid`,
    } });
    const login = await page.request.post("/api/staff/sign-in", { headers: { origin: baseURL! }, data: { login: email, password } });
    expect(login.ok()).toBe(true);
    await page.goto("/panel/rezerwacje-online");
    await page.getByRole("button", { name: "Tylko niezbędne" }).click();
    const booking = page.getByRole("listitem").filter({ hasText: `${bookingId}@example.invalid` });
    await booking.getByText("Zmień rezerwację", { exact: true }).click();
    await booking.getByLabel("Godzina").selectOption("12:00");
    await booking.getByLabel("Liczba osób").fill("10");
    await booking.getByRole("button", { name: "Zapisz zmianę i powiadom klienta" }).click();
    await expect(page.getByRole("status")).toContainText("Zmiana zapisana");
    await expect(booking.getByRole("heading")).toHaveText(`${date} · 12:00`);
    await booking.getByText("Anuluj rezerwację", { exact: true }).click();
    await booking.getByRole("checkbox", { name: /Potwierdzam anulowanie/ }).check();
    await booking.getByRole("button", { name: "Potwierdź anulowanie" }).click();
    await expect(page.getByRole("status")).toContainText("Rezerwacja anulowana. Termin zwolniony.");
    await expect(booking).toContainText("Anulowana · 10 osób");
    expect(await db.confirmedSlot.findUnique({ where: { id: bookingId } })).toMatchObject({ status: "cancelled", cancelledAt: expect.any(Date), notificationRevision: 2 });
  } finally {
    await db.staffAudit.deleteMany({ where: { targetId: bookingId } });
    await db.confirmedSlot.deleteMany({ where: { id: bookingId } });
    await db.user.deleteMany({ where: { id: actorId } });
    await db.$disconnect();
  }
});
