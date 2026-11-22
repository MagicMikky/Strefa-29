import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import Link from "@/components/localized-link";
import { Icon } from "@/components/icons";
import { MapEmbed } from "@/components/map-embed";
import { ButtonLink, Container, CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { formatBusinessAddress } from "@/lib/business/model";
import { getPublicBusiness } from "@/lib/business/public";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({
  title: "Kontakt",
  description: "Kontakt i dojazd do Paintball Strefa 29 w Czaplach koło Gdańska.",
  alternates: { canonical: "/kontakt" },
}, "/kontakt");
}

export default async function ContactPage() {
  const { t } = await getTranslator();
  const business = await getPublicBusiness();
  const phoneReady = Boolean(business.contact.phoneHref);
  const emailReady = Boolean(business.contact.emailHref);
  const address = formatBusinessAddress(business.profile);
  const mapQuery = business.profile.latitude && business.profile.longitude
    ? `${business.profile.latitude},${business.profile.longitude}`
    : address;

  return (
    <>
      <PageHero
        eyebrow={t("Kontakt")}
        title={<>{t("Masz ekipę? ")}<em>{t("Ustalmy szczegóły.")}</em></>}
        lead={t("Wybierz termin w kalendarzu i podaj liczbę graczy. Termin zostanie zajęty, a obsługa potwierdzi wizytę i szczegóły.")}
      >
        <ButtonLink href="/rezerwacja">{t("Zarezerwuj termin")}</ButtonLink>
        <ButtonLink href="/dojazd" variant="ghost" icon="route">{t("Sprawdź dojazd")}</ButtonLink>
      </PageHero>

      <section className="section section--paper">
        <Container>
          <SectionHeading
            eyebrow={t("Wybierz wygodną drogę")}
            title={t("Najpierw formularz.")}
            body={t("Wybierz dzień i godzinę w kalendarzu. Rezerwacja zajmie termin, a pracownik potwierdzi wizytę e-mailem.")}
          />
          <p className="quiet-note">
            <Link href="/rezerwacja">{t("Sprawdź dostępność i zarezerwuj")}</Link>{t(". Termin czeka na akceptację pracownika. ")}</p>
          <div className={phoneReady || emailReady ? "contact-grid" : "contact-grid contact-grid--single"}>
            <article className="contact-card contact-card--primary">
              <span><Icon name="calendar" width={27} height={27} /></span>
              <p className="contact-card__eyebrow">{t("Najwięcej informacji od razu")}</p>
              <h2>{t("Zarezerwuj wolny termin")}</h2>
              <p>{t("Podaj datę, godzinę, liczbę graczy i dane kontaktowe. Rezerwacja zajmie miejsce w kalendarzu.")}</p>
              <ButtonLink href="/rezerwacja" variant="light">{t("Przejdź do formularza")}</ButtonLink>
            </article>
            {phoneReady ? (
              <article className="contact-card">
                <span><Icon name="phone" width={27} height={27} /></span>
                <p className="contact-card__eyebrow">{t("Telefon")}</p>
                <h2>{business.contact.phoneDisplay}</h2>
                <p>{t(business.contact.hours)}.</p>
                <a className="text-link" href={business.contact.phoneHref}>{t("Zadzwoń ")}<Icon name="arrow" width={18} height={18} /></a>
              </article>
            ) : null}
            {emailReady ? (
              <article className="contact-card">
                <span><Icon name="mail" width={27} height={27} /></span>
                <p className="contact-card__eyebrow">{t("E-mail")}</p>
                <h2>{business.contact.emailDisplay}</h2>
                <p>{t("Napisz, jeśli wolisz ustalić szczegóły mailowo.")}</p>
                <a className="text-link" href={business.contact.emailHref}>{t("Napisz e-mail ")}<Icon name="arrow" width={18} height={18} /></a>
              </article>
            ) : null}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container className="contact-location">
          <div>
            <SectionHeading eyebrow={t("Adres")} title={address} body={t(business.contact.directions)} />
            <ul className="contact-facts">
              <li><Icon name="map" width={21} height={21} /><span><strong>{t("Adres")}</strong>{address}</span></li>
              <li><Icon name="route" width={21} height={21} /><span><strong>{t("Wskazówka")}</strong>{t("Okolice ul. Do Strzelenki. Ostatni zjazd dostaniesz z potwierdzeniem terminu.")}</span></li>
              <li><Icon name="clock" width={21} height={21} /><span><strong>{t("Przyjazd")}</strong>{t("Godzinę zbiórki potwierdzi obsługa")}</span></li>
            </ul>
          </div>
          <MapEmbed query={mapQuery} />
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
