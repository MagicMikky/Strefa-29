import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";

import { AvailabilityCalendar } from "@/components/availability-calendar";
import { Container, PageHero } from "@/components/ui";
import { warsawDate, warsawTime } from "@/lib/availability/model";
import { getPublicBusiness } from "@/lib/business/public";
import { getPublicConfirmedSlots } from "@/lib/confirmed-slots/public";
import { getPublicCapacityHolds } from "@/lib/holds/public";
import { getPublishedSchedule } from "@/lib/schedule/public";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({
  title: "Rezerwacja terminu",
  description: "Wybierz dzień i godzinę gry. Termin zostanie zajęty i będzie czekał na akceptację pracownika.",
  alternates: { canonical: "/rezerwacja" },
}, "/rezerwacja");
}

export const dynamic = "force-dynamic";

export default async function AvailabilityPage({ searchParams }: { searchParams: Promise<{ data?: string; gracze?: string }> }) {
  const { t } = await getTranslator();
  const query = await searchParams;
  const requestedDate = typeof query.data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(query.data) ? query.data : "";
  const parsedDate = new Date(`${requestedDate}T12:00:00Z`);
  const initialDate = !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === requestedDate && requestedDate >= warsawDate() ? requestedDate : undefined;
  const [business, schedule, capacity, confirmed] = await Promise.all([getPublicBusiness(), getPublishedSchedule(), getPublicCapacityHolds(), getPublicConfirmedSlots(warsawDate())]);
  const { settings } = business;
  return (
    <div className="booking-page">
      <PageHero
        eyebrow={t("Rezerwacja")}
        title={<>{t("Wybierz dzień. ")}<em>{t("Zarezerwuj grę.")}</em></>}
        lead={t("Wybierz wolną godzinę i podaj dane kontaktowe. Termin od razu zajmie miejsce w kalendarzu, a pracownik potwierdzi wizytę e-mailem.")}
      >
        <ol className="booking-steps" aria-label={t("Jak zarezerwować")}>
          <li><b>01</b>{t("Wybierz termin")}</li><li><b>02</b>{t("Podaj dane grupy")}</li><li><b>03</b>{t("Odbierz potwierdzenie")}</li>
        </ol>
      </PageHero>
      <section className="section">
        <Container>
          <AvailabilityCalendar
            initialDate={initialDate}
            initialPlayers={Number(query.gracze)}
            capacityKnown={Boolean(process.env.DATABASE_URL) && capacity.known && confirmed.known}
            confirmedSlots={confirmed.slots}
            holds={capacity.holds}
            schedule={schedule}
            settings={{
              minPlayersPerBooking: settings.minPlayersPerBooking,
              maxPlayersPerTeam: settings.maxPlayersPerTeam,
              maxTeamsPerMatch: settings.maxTeamsPerMatch,
              maxPlayersPerSlot: settings.maxPlayersPerSlot,
              slotStartTimes: settings.slotStartTimes,
              slotDurationMinutes: settings.slotDurationMinutes,
            }}
            today={warsawDate()}
            currentTime={warsawTime()}
          />
        </Container>
      </section>
    </div>
  );
}
