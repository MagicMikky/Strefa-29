import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { InfoNotice, NumberedSteps } from "@/components/content";
import {
  ButtonLink,
  Container,
  CtaBand,
  PageHero,
  SectionHeading,
} from "@/components/ui";
import { audiences, eventTypeForAudience } from "@/data/site";

const metadataDescription =
  "Paintball Strefa 29 dla znajomych, na urodziny, kawalerskie i panieńskie, integracje firmowe, szkoły oraz grupy zorganizowane.";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({
  title: "Dla kogo",
  description: metadataDescription,
  keywords: [
    "paintball dla znajomych Gdańsk",
    "urodziny paintball Trójmiasto",
    "wieczór kawalerski paintball Gdańsk",
    "integracja firmowa paintball",
    "paintball dla szkół",
  ],
  alternates: {
    canonical: "/dla-kogo",
  },
  openGraph: {
    type: "website",
    locale: "pl_PL",
    url: "/dla-kogo",
    title: "Dla kogo jest Strefa 29",
    description: metadataDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: "Dla kogo jest Strefa 29",
    description: metadataDescription,
  },
}, "/dla-kogo");
}

const audienceBenefits: Record<(typeof audiences)[number]["slug"], readonly string[]> = {
  znajomi: [
    "tempo dopasowane do doświadczenia ekipy",
    "kilka różnych zadań zamiast jednej długiej rundy",
    "czytelny plan dla osób grających pierwszy raz",
  ],
  urodziny: [
    "scenariusze budujące wspólny finał wydarzenia",
    "możliwość omówienia zaplecza po grze",
    "program dostosowany do wieku i charakteru okazji",
  ],
  kawalerskie: [
    "dynamiczna rywalizacja angażująca całą ekipę",
    "możliwość finału z rakietą V2",
    "ustalenie dodatków organizacyjnych przed wizytą",
  ],
  firmy: [
    "zadania wymagające komunikacji i podziału ról",
    "oferta dopasowana do liczebności zespołu",
    "możliwość ustalenia danych do dokumentu sprzedaży",
  ],
  szkoly: [
    "wcześniejsze potwierdzenie wieku i zasad opieki",
    "tempo oraz scenariusze dopasowane do grupy",
    "jasne informacje organizacyjne dla opiekunów",
  ],
};

const planningSteps = [
  {
    number: "01",
    title: "Opisz grupę",
    description:
      "Podaj liczbę uczestników, przybliżony wiek, doświadczenie i okazję, z której organizujecie spotkanie.",
  },
  {
    number: "02",
    title: "Ustalcie format",
    description:
      "Obsługa dopasuje tempo, wariant gry, scenariusze i możliwe dodatki do potrzeb oraz warunków na polu.",
  },
  {
    number: "03",
    title: "Potwierdź szczegóły",
    description:
      "Termin, cena, długość wizyty i zasady organizacyjne stają się ustalone dopiero po bezpośrednim potwierdzeniu.",
  },
] as const;

export default async function AudiencesPage() {
  const { t } = await getTranslator();
  return (
    <div className="audiences-page">
      <PageHero
        eyebrow={t("Znajomi · okazje · firmy · szkoły")}
        title={
          <>{t(" Jeden teren. ")}<em>{t("Różne powody, żeby wejść do gry.")}</em>
          </>
        }
        lead={t("Pierwsza rozgrywka ze znajomymi potrzebuje innego tempa niż wydarzenie firmowe lub wyjazd szkolny. W Strefie 29 punktem wyjścia jest grupa, jej cel i bezpieczeństwo uczestników.")}
      >
        <ButtonLink href="/rezerwacja">{t("Opisz swoją grupę")}</ButtonLink>
        <ButtonLink href="/oferta" variant="ghost">{t(" Zobacz teren i scenariusze ")}</ButtonLink>
      </PageHero>

      <section className="section section--paper audiences-overview">
        <Container>
          <SectionHeading
            eyebrow={t("Dla kogo")}
            title={t("Format dopasowany do ludzi, nie odwrotnie.")}
            body={t("Każda rezerwacja jest sprawdzana indywidualnie. Dzięki temu można ustalić właściwe tempo, przebieg spotkania i wymagania organizacyjne, zanim grupa przyjedzie na miejsce.")}
          />
          <nav className="audiences-overview__nav" aria-label={t("Rodzaje grup")}>
            {audiences.map((audience) => (
              <a href={"#" + audience.slug} key={audience.slug}>
                <span>{audience.number}</span>
                {t(audience.title)}
              </a>
            ))}
          </nav>
        </Container>
      </section>

      <section className="section section--cream audience-profiles" aria-label={t("Oferta dla grup")}>
        <Container className="audience-profiles__list">
          {audiences.map((audience, index) => (
            <article
              className={
                "audience-profile" +
                (index % 2 === 1 ? " audience-profile--reverse" : "")
              }
              id={audience.slug}
              key={audience.slug}
            >
              <div className="audience-profile__marker" aria-hidden="true">
                <span>{audience.number}</span>
              </div>
              <div className="audience-profile__content">
                <p className="audience-profile__eyebrow">{t("Wariant dla grupy")}</p>
                <h2>{t(audience.title)}</h2>
                <p>{t(audience.description)}</p>
                <ul>
                  {audienceBenefits[audience.slug].map((benefit) => (
                    <li key={t(benefit)}>{t(benefit)}</li>
                  ))}
                </ul>
                <ButtonLink
                  href={"/rezerwacja?wydarzenie=" + eventTypeForAudience(audience.slug)}
                  variant="secondary"
                >
                  {t(audience.prompt)}
                </ButtonLink>
              </div>
            </article>
          ))}
        </Container>
      </section>

      <section className="section section--sand audiences-planning">
        <Container className="audiences-planning__layout">
          <div>
            <SectionHeading
              eyebrow={t("Jak dopasowujemy wydarzenie")}
              title={t("Trzy kroki do konkretnego planu.")}
              body={t("Kalendarz pozwala wybrać dostępny termin. Wizytę potwierdza pracownik po sprawdzeniu szczegółów grupy.")}
            />
            <InfoNotice title={t("Termin oczekuje na akceptację")}>{t(" Rezerwacja zajmuje pojemność terminu. Obsługa potwierdza możliwość organizacji, cenę i wszystkie wymagania dla grupy. ")}</InfoNotice>
          </div>
          <NumberedSteps items={planningSteps} />
        </Container>
      </section>

      <section className="section section--paper audiences-organized">
        <Container>
          <SectionHeading
            eyebrow={t("Szkoły i osoby niepełnoletnie")}
            title={t("Najpierw zasady opieki i bezpieczeństwa.")}
            body={t("Osoby poniżej 18 lat potrzebują oświadczenia zgody opiekuna prawnego. Szczegóły opieki i organizacji grupy potwierdzi obsługa przed wizytą.")}
            align="center"
          />
          <div className="audiences-organized__actions">
            <ButtonLink href="/faq" variant="secondary">{t(" Przeczytaj FAQ ")}</ButtonLink>
            <ButtonLink href="/rezerwacja">{t(" Zarezerwuj termin dla grupy ")}</ButtonLink>
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow={t("Jaki macie plan?")}
        title={t("Napisz, kto gra i z jakiej okazji.")}
        body={t("Wybierz termin i podaj liczbę osób. Szczegóły organizacyjne grupy uzgodnisz z obsługą przed potwierdzeniem wizyty.")}
      />
    </div>
  );
}
