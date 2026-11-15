"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { fallbackBusiness } from "@/lib/business/model";
import { readPublished } from "@/lib/business/store";
import { changeConfirmedOnlineBooking, decideOnlineBooking } from "@/lib/confirmed-slots/store";
import { deliverBookingConfirmation } from "@/lib/online-booking/email";
import { getPrisma } from "@/lib/prisma";
import { fallbackSchedule } from "@/lib/schedule/model";
import { readScheduleSlot } from "@/lib/schedule/store";
import { requireStaff } from "@/lib/staff/session";

const path = "/panel/rezerwacje-online";
const go = (result: string): never => redirect(`${path}?result=${encodeURIComponent(result)}`);

function refreshBookingViews() {
  revalidatePath("/rezerwacja");
  revalidatePath("/panel/dostepnosc");
  revalidatePath(path);
}

export async function decideOnlineBookingAction(form: FormData) {
  const staff = await requireStaff("inquiries.update");
  const id = String(form.get("id") ?? "");
  const decision = String(form.get("decision") ?? "");
  if (!process.env.DATABASE_URL || !id) go("invalid");
  if (decision !== "confirmed" && decision !== "rejected") go("invalid");
  const db = getPrisma();
  const result = await decideOnlineBooking(db, id, decision as "confirmed" | "rejected", staff.id);
  if (result === "missing") go("invalid");
  refreshBookingViews();
  if (decision === "rejected") go("rejected");
  const delivery = await deliverBookingConfirmation(db, id, fetch, 0).catch(() => "failed" as const);
  go(delivery === "sent" ? "confirmed-sent" : "confirmed-pending-email");
}

export async function changeOnlineBookingAction(form: FormData) {
  const staff = await requireStaff("inquiries.update");
  const id = String(form.get("id") ?? "");
  const revisionText = String(form.get("revision") ?? "");
  const revision = Number(revisionText);
  const action = form.get("operation");
  const mode = form.get("mode");
  if (!process.env.DATABASE_URL || !id || !/^\d+$/.test(revisionText) || !Number.isSafeInteger(revision)) return go("invalid");
  if (action !== "cancel" && (action !== "change" || (mode !== "private" && mode !== "shared"))) return go("invalid");
  if (action === "cancel" && form.get("confirmCancellation") !== "on") return go("invalid");

  const db = getPrisma();
  const result = await (async () => {
    const settings = (await readPublished(db))?.settings ?? fallbackBusiness().settings;
    const schedule = await readScheduleSlot(db, "published", settings.slotStartTimes) ?? fallbackSchedule();
    const change = action === "cancel" ? { kind: "cancel" as const } : {
      kind: "change" as const,
      date: String(form.get("date") ?? ""),
      slot: String(form.get("slot") ?? ""),
      players: Number(form.get("players")),
      privateSlot: mode === "private",
    };
    return changeConfirmedOnlineBooking(db, { id, revision, actorId: staff.id, now: new Date(), change }, settings, schedule);
  })().catch(() => "unavailable-db" as const);
  if (result !== "updated") return go(result);

  refreshBookingViews();
  const delivery = await deliverBookingConfirmation(db, id, fetch, revision + 1).catch(() => "failed" as const);
  go(`${action === "cancel" ? "cancelled" : "changed"}-${delivery === "sent" ? "sent" : "pending"}`);
}

export async function retryBookingEmailAction(form: FormData) {
  await requireStaff("inquiries.update");
  const id = String(form.get("id") ?? "");
  if (!process.env.DATABASE_URL || !id) go("invalid");
  const delivery = await deliverBookingConfirmation(getPrisma(), id).catch(() => "failed" as const);
  revalidatePath(path);
  go(delivery === "sent" ? "email-sent" : "email-pending");
}
