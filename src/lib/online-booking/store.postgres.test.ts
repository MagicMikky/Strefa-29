import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";

import { shiftDate, warsawDate } from "@/lib/availability/model";
import { fallbackBusiness } from "@/lib/business/model";
import { createPhoneBooking, decideOnlineBooking, readConfirmedSlots, requestOnlineBooking } from "@/lib/confirmed-slots/store";
import { fallbackSchedule } from "@/lib/schedule/model";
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
  const booking = (slot: string, players: number, privateSlot: boolean): ValidBooking => ({ date, slot, players, privateSlot, name: "Testowa grupa", phone: "577203783", email: "test@example.invalid", privacyAccepted: true, privacyNoticeVersion: "1.1" });
  const create = async (value: ValidBooking) => {
    const result = await requestOnlineBooking(db, value, randomUUID(), new Date(), settings, schedule);
    if (result.ok) ids.push(result.id);
    return result;
  };

  afterAll(async () => {
    await db.staffAudit.deleteMany({ where: { targetId: { in: [...ids, ...phoneIds] } } });
    await db.confirmedSlot.deleteMany({ where: { id: { in: [...ids, ...phoneIds] } } });
    await db.user.deleteMany({ where: { id: actorId } });
    await db.$disconnect();
  });

  it("occupies a private slot before approval and releases it on rejection", async () => {
    await db.user.create({ data: { id: actorId, name: "Test booking", email: `${actorId}@example.invalid`, role: "employee" } });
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
});
