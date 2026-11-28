import { formatMessage } from "@/lib/i18n/shared";
import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { MapEmbed } from "@/components/map-embed";
import { ButtonLink, Container, CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { formatBusinessAddress } from "@/lib/business/model";
import { getPublicBusiness } from "@/lib/business/public";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({
  title: "Dojazd do pola",
  description: "Mapa i informacje organizacyjne dotyczące dojazdu do Paintball Strefa 29 w Czaplach.",
  alternates: { canonical: "/dojazd" },
}, "/dojazd");
}

export default async function DirectionsPage() {
  const { t, locale } = await getTranslator();
  const business = await getPublicBusiness();
  const address = formatBusinessAddress(business.profile);
  const mapQuery = business.profile.latitude && business.profile.longitude
    ? `${business.profile.latitude},${business.profile.longitude}`
    : address;
  return (
    <>
      <PageHero
        eyebrow={t("Dojazd")}
        title={<>{t("Najpierw cel. ")}<em>{t("Potem trasa.")}</em></>}
        lead={locale !== "pl" ? formatMessage(locale, "The field is at {address}, around 20 minutes from central Gdańsk. {directions}", { address, directions: t(business.contact.directions) }) : `Adres poligonu to ${address}, około 20 minut od centrum Gdańska. ${business.contact.directions}`}
      >
        <ButtonLink href="/rezerwacja">{t("Zarezerwuj termin")}</ButtonLink>
        <ButtonLink href="/kontakt" variant="ghost">{t("Kontakt")}</ButtonLink>
      </PageHero>

      <section className="section section--paper">
        <Container>
          <div className="directions-layout">
            <div>
              <SectionHeading eyebrow={t("Punkt docelowy")} title={address} body={t(business.profile.mapNote || business.contact.directions)} />
              <div className="directions-cards">
                <article><span><Icon name="route" width={24} height={24} /></span><h3>{t("Od strony Gdańska")}</h3><p>{t("Jedź w kierunku Czapli, w okolice ul. Do Strzelenki. Ostatni zjazd dostaniesz razem z potwierdzeniem terminu.")}</p></article>
                <article><span><Icon name="clock" width={24} height={24} /></span><h3>{t("Przyjedź wcześniej")}</h3><p>{t("Dokładną godzinę zbiórki, odprawy i rozpoczęcia gry otrzymasz po uzgodnieniu wizyty.")}</p></article>
                <article><span><Icon name="map" width={24} height={24} /></span><h3>{t("Parking i wejście")}</h3><p>{t("Potrzeby dotyczące parkingu i dojazdu uzgodnij telefonicznie z obsługą. Przed wizytą otrzymasz aktualne instrukcje organizacyjne.")}</p></article>
              </div>
            </div>
            <MapEmbed query={mapQuery} />
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
