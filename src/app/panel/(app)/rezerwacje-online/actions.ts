"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { decideOnlineBooking } from "@/lib/confirmed-slots/store";
import { deliverBookingConfirmation } from "@/lib/online-booking/email";
import { getPrisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/staff/session";

const path = "/panel/rezerwacje-online";
const go = (result: string): never => redirect(`${path}?result=${encodeURIComponent(result)}`);

export async function decideOnlineBookingAction(form: FormData) {
  const staff = await requireStaff("inquiries.update");
  const id = String(form.get("id") ?? "");
  const decision = String(form.get("decision") ?? "");
  if (!process.env.DATABASE_URL || !id) go("invalid");
  if (decision !== "confirmed" && decision !== "rejected") go("invalid");
  const db = getPrisma();
  const result = await decideOnlineBooking(db, id, decision as "confirmed" | "rejected", staff.id);
  if (result === "missing") go("invalid");
  revalidatePath("/rezerwacja");
  revalidatePath("/panel/dostepnosc");
  revalidatePath(path);
  if (decision === "rejected") go("rejected");
  const delivery = await deliverBookingConfirmation(db, id).catch(() => "failed" as const);
  go(delivery === "sent" ? "confirmed-sent" : "confirmed-pending-email");
}

export async function retryBookingEmailAction(form: FormData) {
  await requireStaff("inquiries.update");
  const id = String(form.get("id") ?? "");
  if (!process.env.DATABASE_URL || !id) go("invalid");
  const delivery = await deliverBookingConfirmation(getPrisma(), id).catch(() => "failed" as const);
  revalidatePath(path);
  go(delivery === "sent" ? "email-sent" : "email-pending");
}
