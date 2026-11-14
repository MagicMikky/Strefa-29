import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { MapEmbed } from "@/components/map-embed";
import { ButtonLink, Container, CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { formatBusinessAddress } from "@/lib/business/model";
import { getPublicBusiness } from "@/lib/business/public";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Kontakt i dojazd do Paintball Strefa 29 w Czaplach koło Gdańska.",
  alternates: { canonical: "/kontakt" },
};

export default async function ContactPage() {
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
        eyebrow="Kontakt"
        title={<>Masz ekipę? <em>Ustalmy szczegóły.</em></>}
        lead="Wybierz termin w kalendarzu i podaj liczbę graczy. Termin zostanie zajęty, a obsługa potwierdzi wizytę i szczegóły."
      >
        <ButtonLink href="/rezerwacja">Zarezerwuj termin</ButtonLink>
        <ButtonLink href="/dojazd" variant="ghost" icon="route">Sprawdź dojazd</ButtonLink>
      </PageHero>

      <section className="section section--paper">
        <Container>
          <SectionHeading
            eyebrow="Wybierz wygodną drogę"
            title="Najpierw formularz."
            body="Wybierz dzień i godzinę w kalendarzu. Rezerwacja zajmie termin, a pracownik potwierdzi wizytę e-mailem."
          />
          <p className="quiet-note">
            <Link href="/rezerwacja">Sprawdź dostępność i zarezerwuj</Link>. Termin czeka na akceptację pracownika.
          </p>
          <div className={phoneReady || emailReady ? "contact-grid" : "contact-grid contact-grid--single"}>
            <article className="contact-card contact-card--primary">
              <span><Icon name="calendar" width={27} height={27} /></span>
              <p className="contact-card__eyebrow">Najwięcej informacji od razu</p>
              <h2>Zarezerwuj wolny termin</h2>
              <p>Podaj datę, godzinę, liczbę graczy i dane kontaktowe. Rezerwacja zajmie miejsce w kalendarzu.</p>
              <ButtonLink href="/rezerwacja" variant="light">Przejdź do formularza</ButtonLink>
            </article>
            {phoneReady ? (
              <article className="contact-card">
                <span><Icon name="phone" width={27} height={27} /></span>
                <p className="contact-card__eyebrow">Telefon</p>
                <h2>{business.contact.phoneDisplay}</h2>
                <p>{business.contact.hours}.</p>
                <a className="text-link" href={business.contact.phoneHref}>Zadzwoń <Icon name="arrow" width={18} height={18} /></a>
              </article>
            ) : null}
            {emailReady ? (
              <article className="contact-card">
                <span><Icon name="mail" width={27} height={27} /></span>
                <p className="contact-card__eyebrow">E-mail</p>
                <h2>{business.contact.emailDisplay}</h2>
                <p>Napisz, jeśli wolisz ustalić szczegóły mailowo.</p>
                <a className="text-link" href={business.contact.emailHref}>Napisz e-mail <Icon name="arrow" width={18} height={18} /></a>
              </article>
            ) : null}
          </div>
        </Container>
      </section>

      <section className="section section--cream">
        <Container className="contact-location">
          <div>
            <SectionHeading eyebrow="Adres" title={address} body={business.contact.directions} />
            <ul className="contact-facts">
              <li><Icon name="map" width={21} height={21} /><span><strong>Adres</strong>{address}</span></li>
              <li><Icon name="route" width={21} height={21} /><span><strong>Wskazówka</strong>Okolice ul. Do Strzelenki. Ostatni zjazd dostaniesz z potwierdzeniem terminu.</span></li>
              <li><Icon name="clock" width={21} height={21} /><span><strong>Przyjazd</strong>Godzinę zbiórki potwierdzi obsługa</span></li>
            </ul>
          </div>
          <MapEmbed query={mapQuery} />
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
