import type { ConfirmedSlot } from "@prisma/client";
import { warsawDate, warsawTime } from "@/lib/availability/model";
import { getPublicBusiness } from "@/lib/business/public";
import { bookingMailConfig } from "@/lib/online-booking/email";
import { getPrisma } from "@/lib/prisma";
import { can } from "@/lib/staff/permissions";
import { requireStaff } from "@/lib/staff/session";
import { changeOnlineBookingAction, decideOnlineBookingAction, retryBookingEmailAction } from "./actions";

export const dynamic = "force-dynamic";

const labels: Record<string, string> = { pending: "Oczekuje na akceptację", confirmed: "Potwierdzona", rejected: "Odrzucona", cancelled: "Anulowana" };
const mailLabels: Record<string, string> = { not_required: "—", pending: "Oczekuje na wysłanie", sending: "Wysyłanie", sent: "Wysłany", failed: "Nie wysłano" };
const messages = new Map(Object.entries({
  "confirmed-sent": "Rezerwacja potwierdzona. E-mail wysłany.",
  "confirmed-pending-email": "Rezerwacja potwierdzona. Sprawdź stan wysyłki w panelu.",
  "email-sent": "E-mail wysłany.",
  "email-pending": "Sprawdź konfigurację i stan wysyłki w panelu.",
  "changed-sent": "Zmiana zapisana. E-mail wysłany.",
  "changed-pending": "Zmiana zapisana. Sprawdź stan wysyłki w panelu.",
  "cancelled-sent": "Rezerwacja anulowana. Termin zwolniony, e-mail wysłany.",
  "cancelled-pending": "Rezerwacja anulowana. Termin zwolniony. Sprawdź stan wysyłki w panelu.",
  rejected: "Rezerwacja odrzucona. Termin zwolniony.",
  unavailable: "Nowy termin jest zajęty lub brakuje miejsc. Dotychczasowy termin pozostaje zarezerwowany.",
  stale: "Stan rezerwacji zmienił się. Sprawdź aktualne dane i spróbuj ponownie.",
  sending: "Trwa wysyłanie wiadomości. Spróbuj ponownie za chwilę.",
  unchanged: "Nie wprowadzono zmian.",
  invalid: "Sprawdź termin, dane rezerwacji lub potwierdzenie anulowania.",
}));

function BookingChanges({ booking, times, today, min, max }: {
  booking: ConfirmedSlot; times: string[]; today: string; min: number; max: number;
}) {
  const reference = <><input type="hidden" name="id" value={booking.id} /><input type="hidden" name="revision" value={booking.notificationRevision} /></>;
  return <div className="mt-4 grid gap-3">
    <details>
      <summary className="cursor-pointer font-semibold">Zmień rezerwację</summary>
      <form action={changeOnlineBookingAction} className="mt-3 grid gap-3">
        {reference}
        <input type="hidden" name="operation" value="change" />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">Data<input className="border p-2" type="date" name="date" defaultValue={booking.date} min={today} required /></label>
          <label className="grid gap-1">Godzina<select className="border p-2" name="slot" defaultValue={booking.slot} required>
            {!times.includes(booking.slot) ? <option value={booking.slot} disabled>{booking.slot} (poprzednia godzina)</option> : null}
            {times.map((time) => <option key={time} value={time}>{time}</option>)}
          </select></label>
          <label className="grid gap-1">Liczba osób<input className="border p-2" type="number" name="players" defaultValue={booking.players} min={min} max={max} required /></label>
          <label className="grid gap-1">Tryb gry<select className="border p-2" name="mode" defaultValue={booking.privateSlot ? "private" : "shared"}>
            <option value="private">Na wyłączność</option><option value="shared">Gra wspólna</option>
          </select></label>
        </div>
        <button className="justify-self-start rounded-full bg-[var(--forest)] px-5 py-2 font-semibold text-white" type="submit">Zapisz zmianę i powiadom klienta</button>
      </form>
    </details>
    <details>
      <summary className="cursor-pointer font-semibold text-red-900">Anuluj rezerwację</summary>
      <form action={changeOnlineBookingAction} className="mt-3 grid gap-3">
        {reference}
        <input type="hidden" name="operation" value="cancel" />
        <label className="flex items-start gap-2"><input className="mt-1" type="checkbox" name="confirmCancellation" required />Potwierdzam anulowanie. Termin zostanie zwolniony, a klient otrzyma informację e-mailem.</label>
        <button className="justify-self-start rounded-full border border-red-300 px-5 py-2 font-semibold text-red-900" type="submit">Potwierdź anulowanie</button>
      </form>
    </details>
  </div>;
}

export default async function OnlineBookingsPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  const staff = await requireStaff("inquiries.read");
  const canEdit = can(staff.role, "inquiries.update");
  const result = (await searchParams).result;
  if (!process.env.DATABASE_URL) return <p>Baza rezerwacji nie jest skonfigurowana.</p>;
  const [bookings, { settings }] = await Promise.all([
    getPrisma().confirmedSlot.findMany({ where: { source: "online" }, orderBy: { createdAt: "desc" }, take: 100 }),
    getPublicBusiness(),
  ]);
  const now = new Date();
  const today = warsawDate(now);
  const currentTime = warsawTime(now);
  const emailReady = Boolean(bookingMailConfig());
  return <div className="grid gap-6">
    <header><h2 className="text-2xl font-black">Rezerwacje z kalendarza</h2><p className="mt-2 text-sm text-[var(--muted)]">Oczekujące rezerwacje zajmują pojemność slotu. Akceptacja potwierdza wizytę i uruchamia e-mail do klienta.</p></header>
    {!emailReady ? <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">Wysyłka e-maili nie jest skonfigurowana. Operacje w panelu zapiszą się, a powiadomienia będą czekały na wysłanie.</p> : null}
    {result ? <p role="status" className="rounded-xl border border-black/15 bg-white p-4">{messages.get(result) ?? "Nie udało się wykonać operacji."}</p> : null}
    {bookings.length === 0 ? <p>Nie ma jeszcze rezerwacji z kalendarza.</p> : <ul className="grid gap-4">{bookings.map((booking) => <li className="rounded-2xl border border-black/10 bg-white p-5" key={booking.id}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-xl font-bold">{booking.date} · {booking.slot}</h3><p>{labels[booking.status] ?? booking.status} · {booking.players} osób · {booking.privateSlot ? "na wyłączność" : "gra wspólna"}</p></div><small>Wpływ: {booking.createdAt.toLocaleString("pl-PL", { timeZone: "Europe/Warsaw" })}</small></div>
      <p className="mt-3">{booking.contactName} · <a href={`tel:${booking.contactPhone}`}>{booking.contactPhone}</a> · <a href={`mailto:${booking.contactEmail}`}>{booking.contactEmail}</a></p>
      {booking.confirmationEmailStatus !== "not_required" ? <p className="mt-2 text-sm">E-mail do klienta ({booking.status === "cancelled" ? "anulowanie" : booking.notificationRevision > 0 ? "zmiana" : "potwierdzenie"}): {mailLabels[booking.confirmationEmailStatus]}{booking.confirmationEmailSentAt ? ` (${booking.confirmationEmailSentAt.toLocaleString("pl-PL", { timeZone: "Europe/Warsaw" })})` : ""}</p> : null}
      {canEdit && booking.status === "pending" ? <div className="mt-4 flex flex-wrap gap-3"><form action={decideOnlineBookingAction}><input type="hidden" name="id" value={booking.id} /><input type="hidden" name="decision" value="confirmed" /><button className="rounded-full bg-[var(--forest)] px-5 py-2 font-semibold text-white" type="submit">Akceptuj i wyślij e-mail</button></form><form action={decideOnlineBookingAction}><input type="hidden" name="id" value={booking.id} /><input type="hidden" name="decision" value="rejected" /><button className="rounded-full border border-red-300 px-5 py-2 font-semibold text-red-900" type="submit">Odrzuć i zwolnij slot</button></form></div> : null}
      {canEdit && booking.status === "confirmed" && (booking.date > today || (booking.date === today && booking.slot > currentTime)) ? <BookingChanges booking={booking} times={settings.slotStartTimes} today={today} min={settings.minPlayersPerBooking} max={settings.maxPlayersPerSlot} /> : null}
      {canEdit && ["pending", "failed", "sending"].includes(booking.confirmationEmailStatus) ? <form action={retryBookingEmailAction} className="mt-4"><input type="hidden" name="id" value={booking.id} /><button className="rounded-full border border-black/20 px-5 py-2 font-semibold" type="submit">Ponów wysyłkę e-maila</button></form> : null}
    </li>)}</ul>}
  </div>;
}
