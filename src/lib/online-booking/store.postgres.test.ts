import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";

import { shiftDate, warsawDate } from "@/lib/availability/model";
import { fallbackBusiness } from "@/lib/business/model";
import { changeConfirmedOnlineBooking, createPhoneBooking, decideOnlineBooking, readConfirmedSlots, requestOnlineBooking } from "@/lib/confirmed-slots/store";
import { fallbackSchedule } from "@/lib/schedule/model";
import { deliverBookingConfirmation } from "./email";
import type { ValidBooking } from "./model";

const enabled = process.env.CONFIRMED_PG_TEST === "1" && Boolean(process.env.DATABASE_URL);

describe.skipIf(!enabled)("online bookings on PostgreSQL", () => {
  const db = new PrismaClient();
  const settings = fallbackBusiness().settings;
  const schedule = fallbackSchedule();
  const date = shiftDate(warsawDate(), 420);
  const actorId = randomUUID();
  const ids: string[] = [];
  const phoneIds: string[] = [];
  const booking = (slot: string, players: number, privateSlot: boolean): ValidBooking => ({ date, slot, players, privateSlot, name: "Testowa grupa", phone: "577203783", email: "test@example.invalid", privacyAccepted: true, privacyNoticeVersion: "1.1", rentalRulesAccepted: true, minorsStatementAccepted: true });
  const create = async (value: ValidBooking) => {
    const result = await requestOnlineBooking(db, value, randomUUID(), new Date(), settings, schedule);
    if (result.ok) ids.push(result.id);
    return result;
  };

  beforeAll(async () => {
    await db.user.create({ data: { id: actorId, name: "Test booking", email: `${actorId}@example.invalid`, role: "employee" } });
  });

  afterAll(async () => {
    await db.staffAudit.deleteMany({ where: { targetId: { in: [...ids, ...phoneIds] } } });
    await db.confirmedSlot.deleteMany({ where: { id: { in: [...ids, ...phoneIds] } } });
    await db.user.deleteMany({ where: { id: actorId } });
    await db.$disconnect();
  });

  it("occupies a private slot before approval and releases it on rejection", async () => {
    const results = await Promise.all([create(booking("10:00", 8, true)), create(booking("10:00", 8, true))]);
    expect(results.filter((item) => item.ok)).toHaveLength(1);
    const first = results.find((item) => item.ok);
    if (!first?.ok) throw new Error("missing booking");
    expect(first.status).toBe("pending");
    expect((await readConfirmedSlots(db, date)).filter((item) => item.date === date && item.slot === "10:00")).toHaveLength(1);
    const publicSlot = (await readConfirmedSlots(db, date)).find((item) => item.date === date && item.slot === "10:00");
    expect(publicSlot).not.toHaveProperty("contactEmail");
    expect(await decideOnlineBooking(db, first.id, "rejected", actorId)).toBe("updated");
    expect((await create(booking("10:00", 8, true))).ok).toBe(true);
  });

  it("sends only after approval and retries a failed delivery without duplicate sends", async () => {
    const result = await create(booking("18:00", 8, true));
    if (!result.ok) throw new Error("missing booking");
    const { id } = result;
    const send = vi.fn<typeof fetch>();
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("BOOKING_FROM_EMAIL", "bookings@example.invalid");
    try {
      await decideOnlineBooking(db, id, "confirmed", actorId);
      expect(await deliverBookingConfirmation(db, id, send)).toBe("unavailable");
      expect(send).not.toHaveBeenCalled();
      expect((await db.confirmedSlot.findUniqueOrThrow({ where: { id } })).confirmationEmailStatus).toBe("pending");

      vi.stubEnv("RESEND_API_KEY", "fake-key-for-test-only");
      const other = await create(booking("12:00", 8, true));
      if (!other.ok) throw new Error("missing pending booking");
      expect(await deliverBookingConfirmation(db, other.id, send)).toBe("skipped");
      expect(await decideOnlineBooking(db, other.id, "rejected", actorId)).toBe("updated");
      expect(await deliverBookingConfirmation(db, other.id, send)).toBe("skipped");
      expect(send).not.toHaveBeenCalled();

      send.mockResolvedValueOnce(new Response(null, { status: 503 }));
      expect(await deliverBookingConfirmation(db, id, send)).toBe("failed");
      const failed = await db.confirmedSlot.findUniqueOrThrow({ where: { id } });
      expect(failed).toMatchObject({ status: "confirmed", confirmationEmailStatus: "failed", confirmationEmailAttempts: 1 });

      send.mockResolvedValue(new Response(null, { status: 200 }));
      const attempts = await Promise.all([deliverBookingConfirmation(db, id, send), deliverBookingConfirmation(db, id, send)]);
      expect(attempts.sort()).toEqual(["sent", "skipped"]);
      expect(await deliverBookingConfirmation(db, id, send)).toBe("skipped");
      expect(send).toHaveBeenCalledTimes(2);
      expect(send.mock.calls[1][1]?.headers).toMatchObject({ "Idempotency-Key": `booking-confirmed-${id}` });
      expect(JSON.parse(String(send.mock.calls[1][1]?.body)).to).toEqual(["test@example.invalid"]);
      expect(await db.confirmedSlot.findUniqueOrThrow({ where: { id } })).toMatchObject({
        confirmationEmailStatus: "sent", confirmationEmailAttempts: 2, confirmationEmailSentAt: expect.any(Date),
      });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("shares up to fifty seats, blocks phone collisions, and approves once", async () => {
    const first = await create(booking("15:00", 30, false));
    const second = await create(booking("15:00", 20, false));
    expect(first.ok && second.ok).toBe(true);
    expect((await create(booking("15:00", 8, false))).ok).toBe(false);
    const phone = await createPhoneBooking(db, { date, slot: "15:00", players: 8, privateSlot: true, contactName: "Telefon", contactPhone: "577203783", notes: "", actorId, now: new Date() }, settings, schedule);
    expect(phone.ok).toBe(false);
    if (!first.ok) throw new Error("missing booking");
    expect(await decideOnlineBooking(db, first.id, "confirmed", actorId)).toBe("updated");
    expect(await decideOnlineBooking(db, first.id, "confirmed", actorId)).toBe("unchanged");
    const saved = await db.confirmedSlot.findUniqueOrThrow({ where: { id: first.id } });
    expect(saved.confirmationEmailStatus).toBe("pending");
    expect(await db.staffAudit.count({ where: { targetId: first.id } })).toBe(1);
  });

  it("moves capacity atomically, rejects stale updates, and sends the latest change or cancellation", async () => {
    const movingDate = shiftDate(date, 1);
    const original = await create({ ...booking("10:00", 8, true), date: movingDate });
    const occupied = await create({ ...booking("12:00", 8, true), date: movingDate });
    if (!original.ok || !occupied.ok) throw new Error("missing bookings");
    const { id } = original;
    await decideOnlineBooking(db, id, "confirmed", actorId);
    const base = { id, revision: 0, actorId, now: new Date() };
    const move = { kind: "change" as const, date: movingDate, slot: "12:00", players: 10, privateSlot: false };
    expect(await changeConfirmedOnlineBooking(db, { ...base, change: move }, settings, schedule)).toBe("unavailable");
    expect(await db.confirmedSlot.findUnique({ where: { id } })).toMatchObject({ slot: "10:00", notificationRevision: 0 });
    expect(await changeConfirmedOnlineBooking(db, { ...base, change: { ...move, slot: "15:00" } }, settings, schedule)).toBe("updated");
    expect(await changeConfirmedOnlineBooking(db, { ...base, change: { kind: "cancel" } }, settings, schedule)).toBe("stale");
    expect((await readConfirmedSlots(db, movingDate)).filter((row) => row.date === movingDate).map((row) => row.slot)).toEqual(["12:00", "15:00"]);

    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubEnv("RESEND_API_KEY", "fake-key-for-test-only");
    vi.stubEnv("BOOKING_FROM_EMAIL", "bookings@example.invalid");
    try {
      expect(await deliverBookingConfirmation(db, id, send, 0)).toBe("skipped");
      expect(await deliverBookingConfirmation(db, id, send, 1)).toBe("sent");
      const changed = JSON.parse(String(send.mock.calls[0][1]?.body));
      expect(changed.subject).toContain("Zmiana rezerwacji");
      expect(changed.text).toContain(`${movingDate}, godz. 15:00`);
      expect(changed.text).toContain("Liczba graczy: 10");

      expect(await changeConfirmedOnlineBooking(db, { ...base, revision: 1, change: { kind: "cancel" } }, settings, schedule)).toBe("updated");
      expect((await readConfirmedSlots(db, movingDate)).filter((row) => row.date === movingDate).map((row) => row.slot)).toEqual(["12:00"]);
      expect(await deliverBookingConfirmation(db, id, send, 2)).toBe("sent");
      expect(await deliverBookingConfirmation(db, id, send, 2)).toBe("skipped");
      const cancelled = JSON.parse(String(send.mock.calls[1][1]?.body));
      expect(cancelled.subject).toContain("Anulowanie rezerwacji");
      expect(cancelled.text).toContain(`${movingDate}, godz. 15:00`);
      expect(send.mock.calls[0][1]?.headers).not.toEqual(send.mock.calls[1][1]?.headers);
      expect(await db.staffAudit.count({ where: { targetId: id } })).toBe(3);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
