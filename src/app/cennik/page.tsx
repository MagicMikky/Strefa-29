import { formatMessage } from "@/lib/i18n/shared";
import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import Link from "@/components/localized-link";
import { InfoNotice, NumberedSteps, PackageCard } from "@/components/content";
import {
  ButtonLink,
  Container,
  CtaBand,
  PageHero,
  SectionHeading,
} from "@/components/ui";
import { addOns } from "@/data/site";
import { packagesForDisplay } from "@/lib/content/model";
import { getPublishedSiteCopy } from "@/lib/content/public";
import { AnalyticsView } from "@/components/analytics-view";
import { getPublicBusiness } from "@/lib/business/public";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPublishedSiteCopy();
  return localizedMetadata({
  title: copy.seo.cennik.title,
  description: copy.seo.cennik.description,
  keywords: [
    "cennik paintball Gdańsk",
    "pakiety paintball Czaple",
    "ile kosztuje paintball Trójmiasto",
    "paintball dla grup cennik",
  ],
  alternates: {
    canonical: "/cennik",
  },
  openGraph: {
    type: "website",
    locale: "pl_PL",
    url: "/cennik",
    title: copy.seo.cennik.title,
    description: copy.seo.cennik.description,
  },
  twitter: {
    card: "summary_large_image",
    title: copy.seo.cennik.title,
    description: copy.seo.cennik.description,
  },
  }, "/cennik");
}

const priceConfirmationSteps = [
  {
    number: "01",
    title: "Wybierz punkt startu",
    description:
      "Wskaż pakiet, który najlepiej odpowiada planowi grupy. Jeśli nie masz pewności, wybierz najbliższy wariant i opisz potrzeby.",
  },
  {
    number: "02",
    title: "Podaj szczegóły grupy",
    description:
      "Prześlij preferowaną datę, liczbę graczy, rodzaj wydarzenia i informacje o osobach niepełnoletnich.",
  },
  {
    number: "03",
    title: "Odbierz potwierdzenie",
    description:
      "Obsługa sprawdzi możliwość organizacji gry i przekaże wiążącą zawartość pakietu, cenę oraz zasady płatności poza stroną.",
  },
] as const;

export default async function PricingPage() {
  const { t, locale } = await getTranslator();
  const [copy, business] = await Promise.all([getPublishedSiteCopy(), getPublicBusiness()]);
  const packages = packagesForDisplay(copy);
  const money = (value: string) => `${value.replace(/\.00$/, "").replace(".", ",")} zł`;
  return (
    <div className="pricing-page">
      <AnalyticsView event="pricing_view" />
      <PageHero
        eyebrow={t("Pakiety · wyposażenie · dodatki")}
        title={
          <>{t(" Jasny punkt startu. ")}<em>{t("Końcowa cena po potwierdzeniu.")}</em>
          </>
        }
        lead={t("Warianty opisują charakter gry. Kwotę, wyposażenie i warunki dla grupy potwierdza obsługa. Nic na tej stronie nie jest wiążącą ofertą.")}
      >
        <ButtonLink href="/rezerwacja">{t("Poproś o wycenę")}</ButtonLink>
        <ButtonLink href="/oferta" variant="ghost">{t(" Poznaj pole ")}</ButtonLink>
      </PageHero>

      <section className="section section--cream pricing-packages">
        <Container>
          <SectionHeading
            eyebrow={t("Warianty gry")}
            title={t("Wybierz charakter gry.")}
            body={t("Każdy wariant obejmuje organizację rozgrywki, ale jego ostateczna zawartość zależy od zatwierdzonego cennika i ustaleń dla konkretnej grupy.")}
            align="center"
          />
          <p className="pricing-note">{t("Kwotę każdego wariantu potwierdza obsługa. Poniżej jest charakter gry, nie wiążący cennik.")}</p>
          <div className="package-grid">
            {packages.map((item) => (
              <PackageCard item={item} key={item.id} />
            ))}
          </div>
          <p className="section-footnote">{t(" Wybór pakietu nie ustala jeszcze ceny końcowej. ")}<Link href="/rezerwacja">{t("Sprawdź termin i zarezerwuj")}</Link>.
          </p>
        </Container>
      </section>

      <section className="section section--paper pricing-addons">
        <Container className="pricing-addons__layout">
          <div>
            <SectionHeading
              eyebrow={t("Dodatki")}
              title={t("Rozszerzenia ustalane przed wizytą.")}
              body={locale !== "pl" ? formatMessage(locale, "Campfire: {campfire}. Barbecue: {grill}. You can choose both. Prices include preparing the area with wood or charcoal; food is not included.", { campfire: money(business.settings.campfirePrice), grill: money(business.settings.grillPrice) }) : `Ognisko: ${money(business.settings.campfirePrice)}. Grill: ${money(business.settings.grillPrice)}. Oba dodatki można wybrać razem. Ceny obejmują przygotowanie miejsca z drewnem lub węglem, bez produktów spożywczych.`}
            />
            <ButtonLink href="/rezerwacja" variant="secondary">{t(" Sprawdź terminy ")}</ButtonLink>
          </div>
          <ul className="pricing-addons__list">
            {addOns.map((item, index) => (
              <li key={t(item)}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{t(item)}</strong>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="section section--sand pricing-process">
        <Container className="pricing-process__layout">
          <div>
            <SectionHeading
              eyebrow={t("Od wariantu do potwierdzonej ceny")}
              title={t("Najpierw szczegóły, potem konkretna oferta.")}
              body={t("Liczebność, wiek uczestników i charakter wydarzenia mogą wpływać na właściwy wariant. Obsługa sprawdza je przed przedstawieniem końcowych warunków.")}
            />
          </div>
          <NumberedSteps items={priceConfirmationSteps} />
        </Container>
      </section>

      <section className="section section--dark pricing-payment">
        <Container className="pricing-payment__inner">
          <SectionHeading
            eyebrow={t("Płatność")}
            title={t("Ta strona nie pobiera pieniędzy.")}
            body={locale !== "pl" ? formatMessage(locale, "The deposit is {deposit} per group and is deducted from the final bill. Pay by cash, BLIK or bank transfer; invoices are available. This website does not collect payments — arrange the details with our team.", { deposit: money(business.settings.depositAmount) }) : `Zadatek wynosi ${money(business.settings.depositAmount)} za grupę i jest odliczany od końcowego rachunku. Płatność gotówką, BLIK-iem lub przelewem; możliwa jest faktura. Strona nie pobiera pieniędzy — szczegóły uzgodnisz z obsługą.`}
            light
          />
          <InfoNotice title={t("Nie przesyłaj danych karty")} tone="dark">{t(" Formularz i e-mail nie służą do przekazywania numerów kart, kodów płatniczych ani innych poufnych danych finansowych. ")}</InfoNotice>
        </Container>
      </section>

      <CtaBand
        eyebrow={t("Potrzebujesz konkretnej wyceny?")}
        title={t("Podaj liczbę osób i charakter wydarzenia.")}
        body={t("Wybierz termin w kalendarzu. Rezerwacja zajmie pojemność slotu, a obsługa potwierdzi szczegóły i cenę. Strona nie przyjmuje płatności.")}
      />
    </div>
  );
}
