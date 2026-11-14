import { bookingMailConfig } from "@/lib/online-booking/email";
import { getPrisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/staff/session";
import { decideOnlineBookingAction, retryBookingEmailAction } from "./actions";

export const dynamic = "force-dynamic";

const labels: Record<string, string> = { pending: "Oczekuje na akceptację", confirmed: "Potwierdzona", rejected: "Odrzucona", cancelled: "Anulowana" };
const mailLabels: Record<string, string> = { not_required: "—", pending: "Oczekuje na wysłanie", sending: "Wysyłanie", sent: "Wysłany", failed: "Nie wysłano" };

export default async function OnlineBookingsPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  await requireStaff("inquiries.read");
  const result = (await searchParams).result;
  if (!process.env.DATABASE_URL) return <p>Baza rezerwacji nie jest skonfigurowana.</p>;
  const bookings = await getPrisma().confirmedSlot.findMany({ where: { source: "online" }, orderBy: { createdAt: "desc" }, take: 100 });
  const emailReady = Boolean(bookingMailConfig());
  return <div className="grid gap-6">
    <header><h2 className="text-2xl font-black">Rezerwacje z kalendarza</h2><p className="mt-2 text-sm text-[var(--muted)]">Oczekujące rezerwacje zajmują pojemność slotu. Akceptacja potwierdza wizytę i uruchamia e-mail do klienta.</p></header>
    {!emailReady ? <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">E-mail nie jest skonfigurowany. Akceptacja zapisze wizytę, ale wiadomość pozostanie oczekująca do ustawienia RESEND_API_KEY i BOOKING_FROM_EMAIL.</p> : null}
    {result ? <p role="status" className="rounded-xl border border-black/15 bg-white p-4">{result === "confirmed-sent" || result === "email-sent" ? "Rezerwacja potwierdzona, e-mail wysłany." : result === "rejected" ? "Rezerwacja odrzucona. Slot zwolniony." : result === "confirmed-pending-email" || result === "email-pending" ? "Rezerwacja potwierdzona, ale e-mail czeka na wysłanie. Sprawdź konfigurację i ponów wysyłkę." : "Nie udało się wykonać operacji."}</p> : null}
    {bookings.length === 0 ? <p>Nie ma jeszcze rezerwacji z kalendarza.</p> : <ul className="grid gap-4">{bookings.map((booking) => <li className="rounded-2xl border border-black/10 bg-white p-5" key={booking.id}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-xl font-bold">{booking.date} · {booking.slot}</h3><p>{labels[booking.status] ?? booking.status} · {booking.players} osób · {booking.privateSlot ? "na wyłączność" : "gra wspólna"}</p></div><small>Wpływ: {booking.createdAt.toLocaleString("pl-PL", { timeZone: "Europe/Warsaw" })}</small></div>
      <p className="mt-3">{booking.contactName} · <a href={`tel:${booking.contactPhone}`}>{booking.contactPhone}</a> · <a href={`mailto:${booking.contactEmail}`}>{booking.contactEmail}</a></p>
      {booking.status === "confirmed" ? <p className="mt-2 text-sm">E-mail do klienta: {mailLabels[booking.confirmationEmailStatus] ?? booking.confirmationEmailStatus}{booking.confirmationEmailSentAt ? ` (${booking.confirmationEmailSentAt.toLocaleString("pl-PL", { timeZone: "Europe/Warsaw" })})` : ""}</p> : null}
      {booking.status === "pending" ? <div className="mt-4 flex flex-wrap gap-3"><form action={decideOnlineBookingAction}><input type="hidden" name="id" value={booking.id} /><input type="hidden" name="decision" value="confirmed" /><button className="rounded-full bg-[var(--forest)] px-5 py-2 font-semibold text-white" type="submit">Akceptuj i wyślij e-mail</button></form><form action={decideOnlineBookingAction}><input type="hidden" name="id" value={booking.id} /><input type="hidden" name="decision" value="rejected" /><button className="rounded-full border border-red-300 px-5 py-2 font-semibold text-red-900" type="submit">Odrzuć i zwolnij slot</button></form></div> : null}
      {booking.status === "confirmed" && booking.confirmationEmailStatus !== "sent" ? <form action={retryBookingEmailAction} className="mt-4"><input type="hidden" name="id" value={booking.id} /><button className="rounded-full border border-black/20 px-5 py-2 font-semibold" type="submit">Ponów wysyłkę e-maila</button></form> : null}
    </li>)}</ul>}
  </div>;
}
