import type { PrismaClient } from "@prisma/client";

type MailConfig = { apiKey: string; from: string };

export function bookingMailConfig(): MailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.BOOKING_FROM_EMAIL?.trim() ?? "";
  return apiKey && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from) ? { apiKey, from } : null;
}

export async function sendAcceptedBookingEmail(booking: { id: string; date: string; slot: string; players: number; privateSlot: boolean; contactEmail: string; status?: string; notificationRevision?: number }, config: MailConfig, send: typeof fetch = fetch): Promise<boolean> {
  const revision = booking.notificationRevision ?? 0;
  const cancelled = booking.status === "cancelled";
  const subject = cancelled ? "Anulowanie rezerwacji" : revision ? "Zmiana rezerwacji" : "Potwierdzenie rezerwacji";
  const introduction = cancelled
    ? "Twoja rezerwacja gry w Paintball Strefa 29 została anulowana."
    : revision ? "Dane Twojej rezerwacji w Paintball Strefa 29 zostały zmienione. Poniżej znajdziesz aktualne informacje."
      : "Potwierdzamy rezerwację gry w Paintball Strefa 29.";
  const details = cancelled
    ? `Anulowany termin: ${booking.date}, godz. ${booking.slot}`
    : `Termin: ${booking.date}, godz. ${booking.slot}\nLiczba graczy: ${booking.players}\nTryb: ${booking.privateSlot ? "na wyłączność" : "gra wspólna"}\nMiejsce: Żurawia 29, 80-298 Czaple.\n\nSzczegóły organizacyjne i rozliczenie ustalisz z obsługą poza stroną.`;
  const response = await send("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json", "Idempotency-Key": revision ? `booking-${booking.id}-revision-${revision}` : `booking-confirmed-${booking.id}` },
    body: JSON.stringify({
      from: config.from,
      to: [booking.contactEmail],
      subject: `${subject} — Paintball Strefa 29`,
      text: `${introduction}\n\n${details}\n\nW razie pytań zadzwoń: 577 203 783.`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  return response.ok;
}

export async function deliverBookingConfirmation(db: PrismaClient, id: string, send: typeof fetch = fetch, revision?: number): Promise<"sent" | "unavailable" | "failed" | "skipped"> {
  const config = bookingMailConfig();
  if (!config) return "unavailable";
  const now = new Date();
  const leaseUntil = new Date(now.getTime() + 60_000);
  const booking = await db.confirmedSlot.findUnique({ where: { id } });
  if (!booking?.contactEmail || (revision !== undefined && booking.notificationRevision !== revision)) return "skipped";
  const claim = await db.confirmedSlot.updateMany({
    where: { id, source: "online", status: { in: ["confirmed", "cancelled"] }, notificationRevision: booking.notificationRevision, OR: [
      { confirmationEmailStatus: { in: ["pending", "failed"] } },
      { confirmationEmailStatus: "sending", confirmationEmailLeaseUntil: { lt: now } },
    ] },
    data: { confirmationEmailStatus: "sending", confirmationEmailLeaseUntil: leaseUntil, confirmationEmailAttempts: { increment: 1 } },
  });
  if (!claim.count) return "skipped";
  let sent = false;
  try {
    sent = await sendAcceptedBookingEmail({ ...booking, contactEmail: booking.contactEmail }, config, send);
  } catch {
    sent = false;
  }
  const updated = await db.confirmedSlot.updateMany({ where: { id, notificationRevision: booking.notificationRevision, confirmationEmailLeaseUntil: leaseUntil }, data: {
    confirmationEmailStatus: sent ? "sent" : "failed",
    confirmationEmailSentAt: sent ? new Date() : null,
    confirmationEmailLeaseUntil: null,
  } });
  return updated.count === 0 ? "skipped" : sent ? "sent" : "failed";
}
