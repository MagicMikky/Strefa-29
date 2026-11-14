import type { PrismaClient } from "@prisma/client";

type MailConfig = { apiKey: string; from: string };

export function bookingMailConfig(): MailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.BOOKING_FROM_EMAIL?.trim() ?? "";
  return apiKey && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from) ? { apiKey, from } : null;
}

export async function sendAcceptedBookingEmail(booking: { id: string; date: string; slot: string; players: number; privateSlot: boolean; contactEmail: string }, config: MailConfig, send: typeof fetch = fetch): Promise<boolean> {
  const response = await send("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `booking-confirmed-${booking.id}` },
    body: JSON.stringify({
      from: config.from,
      to: [booking.contactEmail],
      subject: "Potwierdzenie rezerwacji — Paintball Strefa 29",
      text: `Potwierdzamy rezerwację gry w Paintball Strefa 29.\n\nTermin: ${booking.date}, godz. ${booking.slot}\nLiczba graczy: ${booking.players}\nTryb: ${booking.privateSlot ? "na wyłączność" : "gra wspólna"}\nMiejsce: Żurawia 29, 80-298 Czaple.\n\nSzczegóły organizacyjne i rozliczenie ustalisz z obsługą poza stroną. W razie pytań zadzwoń: 577 203 783.`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  return response.ok;
}

export async function deliverBookingConfirmation(db: PrismaClient, id: string, send: typeof fetch = fetch): Promise<"sent" | "unavailable" | "failed" | "skipped"> {
  const config = bookingMailConfig();
  if (!config) return "unavailable";
  const now = new Date();
  const claim = await db.confirmedSlot.updateMany({
    where: { id, source: "online", status: "confirmed", contactEmail: { not: null }, OR: [
      { confirmationEmailStatus: { in: ["pending", "failed"] } },
      { confirmationEmailStatus: "sending", confirmationEmailLeaseUntil: { lt: now } },
    ] },
    data: { confirmationEmailStatus: "sending", confirmationEmailLeaseUntil: new Date(now.getTime() + 60_000), confirmationEmailAttempts: { increment: 1 } },
  });
  if (!claim.count) return "skipped";
  const booking = await db.confirmedSlot.findUnique({ where: { id } });
  if (!booking?.contactEmail) return "skipped";
  let sent = false;
  try {
    sent = await sendAcceptedBookingEmail({ ...booking, contactEmail: booking.contactEmail }, config, send);
  } catch {
    sent = false;
  }
  await db.confirmedSlot.update({ where: { id }, data: {
    confirmationEmailStatus: sent ? "sent" : "failed",
    confirmationEmailSentAt: sent ? new Date() : null,
    confirmationEmailLeaseUntil: null,
  } });
  return sent ? "sent" : "failed";
}
