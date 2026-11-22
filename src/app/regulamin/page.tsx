import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({ title: "Regulamin", description: "Robocze zasady korzystania z pola Paintball Strefa 29 i rezerwacji terminu.", alternates: { canonical: "/regulamin" } }, "/regulamin");
}

export default async function TermsPage() {
  const { t } = await getTranslator();
  return (
    <LegalPage eyebrow={t("Dokumenty")} title={t("Regulamin")} lead={t("Zasady strony, kontaktu i bezpiecznego udziału w grze.")} updated={t("Wersja robocza 1.0 — do zatwierdzenia")}>
      <h2>{t("1. Charakter strony")}</h2>
      <p>{t("Strona przedstawia ofertę Paintball Strefa 29 i pozwala wybrać termin w kalendarzu. Po zapisaniu rezerwacji wybrana pojemność jest zajęta dla innych klientów. Strona nie przyjmuje płatności online.")}</p>
      <h2>{t("2. Rezerwacja terminu")}</h2>
      <p>{t("Rezerwacja klienta czeka na decyzję pracownika. Sam zapis nie oznacza potwierdzenia wizyty ani uzgodnienia ceny. Po akceptacji pracownik uruchamia potwierdzenie e-mailowe; szczegóły organizacyjne i rozliczenie są ustalane poza stroną.")}</p>
      <h2>{t("3. Dane podawane w formularzu")}</h2>
      <p>{t("Użytkownik powinien podawać dane prawdziwe i potrzebne do odpowiedzi. W polu wiadomości nie należy umieszczać danych karty płatniczej, szczegółowych informacji o zdrowiu ani danych innych osób bez podstawy do ich przekazania.")}</p>
      <h2>{t("4. Bezpieczeństwo na polu")}</h2>
      <p>{t("Udział wymaga przestrzegania odprawy, poleceń prowadzącego oraz prawidłowego używania wyposażenia ochronnego. Ostateczne zasady wieku, opieki nad osobami niepełnoletnimi i odpowiedzialności muszą zostać uzupełnione przez właściciela.")}</p>
      <h2>{t("5. Ceny, zadatek i anulowanie")}</h2>
      <p>{t("Ceny pakietów wymagają potwierdzenia przez obsługę. Zadatek 500 zł za grupę jest odliczany od rachunku i rozliczany poza stroną. Warunki zmiany terminu, anulowania i zwrotu są uzgadniane indywidualnie do czasu zatwierdzenia pełnego regulaminu.")}</p>
      <h2>{t("6. Pogoda i zdarzenia niezależne")}</h2>
      <p>{t("Decyzja o przeprowadzeniu gry zależy od bezpieczeństwa i warunków terenowych. Szczegółowa procedura odwołania przez organizatora lub obiekt wymaga zatwierdzenia przed publikacją regulaminu.")}</p>
      <h2>{t("7. Kontakt")}</h2>
      <p>{t("Oficjalne dane podmiotu, telefon i e-mail należy uzupełnić przed publikacją. Do tego czasu dokument nie może zostać uznany za finalny regulamin konsumencki.")}</p>
    </LegalPage>
  );
}
