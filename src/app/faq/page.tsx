import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { FaqList, InfoNotice } from "@/components/content";
import {
  ButtonLink,
  Container,
  CtaBand,
  PageHero,
  SectionHeading,
} from "@/components/ui";
import { getPublishedSiteCopy } from "@/lib/content/public";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPublishedSiteCopy();
  return localizedMetadata({
  title: copy.seo.faq.title,
  description: copy.seo.faq.description,
  keywords: [
    "paintball FAQ",
    "jak przygotować się na paintball",
    "ile osób na paintball",
    "paintball dla niepełnoletnich",
    "paintball Gdańsk pytania",
  ],
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    type: "website",
    locale: "pl_PL",
    url: "/faq",
    title: copy.seo.faq.title,
    description: copy.seo.faq.description,
  },
  twitter: {
    card: "summary_large_image",
    title: copy.seo.faq.title,
    description: copy.seo.faq.description,
  },
  }, "/faq");
}

const inquiryChecklist = [
  "wybrany dzień i godzina rozpoczęcia gry",
  "liczba graczy od 8 do 50 oraz tryb na wyłączność lub wspólny",
  "imię lub nazwa kontaktu, telefon i e-mail do potwierdzenia",
  "w razie dodatkowych potrzeb: kontakt telefoniczny z obsługą",
] as const;

export default async function FaqPage() {
  const { t } = await getTranslator();
  const copy = await getPublishedSiteCopy();
  const faqItems = copy.faq.map((item) => item.question === "Czy wysłanie formularza rezerwuje termin?"
    ? { question: "Czy wybrany termin jest od razu zajęty?", answer: "Tak. Po zapisaniu rezerwacji wybrana pojemność slotu jest zajęta. Wizyta czeka na akceptację pracownika; po akceptacji otrzymasz potwierdzenie e-mailem. Cena i rozliczenie są ustalane poza stroną." }
    : item);
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
  return (
    <div className="faq-page">
      <PageHero
        eyebrow={t("FAQ · organizacja · przygotowanie")}
        title={
          <>{t(" Najpierw odpowiedzi. ")}<em>{t("Potem wejście do gry.")}</em>
          </>
        }
        lead={t("Zebraliśmy najważniejsze informacje o rezerwacji, przebiegu wizyty, przygotowaniu i zasadach. Szczegóły zależne od grupy potwierdza obsługa.")}
      >
        <ButtonLink href="/rezerwacja">{t("Zarezerwuj termin")}</ButtonLink>
        <ButtonLink href="/kontakt" variant="ghost">{t(" Przejdź do kontaktu ")}</ButtonLink>
      </PageHero>

      <section className="section section--paper faq-content">
        <Container className="faq-content__layout">
          <div className="faq-content__intro">
            <SectionHeading
              eyebrow={t("Najczęstsze pytania")}
              title={t("To warto wiedzieć przed kontaktem.")}
              body={t("Lista obejmuje wszystkie obecnie przygotowane odpowiedzi. Szczegóły konkretnej wizyty obsługa potwierdza indywidualnie.")}
            />
            <InfoNotice title={t("Termin czeka na akceptację")}>{t(" Rezerwacja zajmuje pojemność wybranego slotu. Pracownik potwierdza wizytę e-mailem; strona nie pobiera płatności. ")}</InfoNotice>
            <InfoNotice title={t("Aktualne zasady wizyty")}>{t(" Przyjmujemy grupy 8–50 osób przez cały rok, także w weekendy i święta. Terminy standardowo są na wyłączność; możesz bez dopłaty zgodzić się na wspólną grę. Osoby poniżej 18 lat potrzebują oświadczenia zgody opiekuna prawnego. W sprawie pogorszenia pogody i ewentualnego zwrotu zadatku skontaktuj się telefonicznie. ")}</InfoNotice>
          </div>
          <FaqList items={faqItems} />
        </Container>
      </section>

      <section className="section section--sand faq-checklist">
        <Container className="faq-checklist__layout">
          <div>
            <SectionHeading
              eyebrow={t("Sprawniejsza odpowiedź")}
              title={t("Co przygotować do rezerwacji?")}
              body={t("Wybierz termin, liczbę uczestników i tryb gry. Dane kontaktowe posłużą do potwierdzenia przez obsługę.")}
            />
            <ButtonLink href="/rezerwacja" variant="secondary">{t(" Otwórz formularz ")}</ButtonLink>
          </div>
          <ul className="faq-checklist__items">
            {inquiryChecklist.map((item, index) => (
              <li key={t(item)}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{t(item)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="section section--cream faq-more-help">
        <Container>
          <SectionHeading
            eyebrow={t("Nie ma tu Twojego pytania?")}
            title={t("Napisz bez zobowiązań.")}
            body={t("Nie wysyłaj przez formularz danych kart, kodów płatniczych ani informacji medycznych. Wystarczy opis potrzeb grupy i preferowany sposób kontaktu.")}
            align="center"
          />
          <div className="faq-more-help__actions">
            <ButtonLink href="/rezerwacja">{t("Zarezerwuj termin")}</ButtonLink>
            <ButtonLink href="/kontakt" variant="secondary">{t(" Inne dane kontaktowe ")}</ButtonLink>
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow={t("Gotowi na kolejny krok?")}
        title={t("Prześlij preferencje swojej grupy.")}
        body={t("Obsługa sprawdzi możliwość organizacji gry, aktualny wariant i cenę. Dopiero osobne potwierdzenie oznacza uzgodnienie wizyty.")}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqStructuredData).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
