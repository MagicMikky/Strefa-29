import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({ title: "Polityka prywatności", description: "Informacje o przetwarzaniu danych na stronie Paintball Strefa 29.", alternates: { canonical: "/polityka-prywatnosci" } }, "/polityka-prywatnosci");
}

export default async function PrivacyPage() {
  const { t } = await getTranslator();
  return (
    <LegalPage eyebrow={t("Prywatność")} title={t("Polityka prywatności")} lead={t("Jakie dane wykorzystuje strona i w jakim celu.")} updated={t("Wersja robocza 1.1 — administrator, podstawa prawna i okres retencji do uzupełnienia")}>
      <h2>{t("1. Administrator danych")}</h2>
      <p>{t("Pełna nazwa prawna, adres, e-mail oraz pozostałe dane administratora wymagają bezpośredniego potwierdzenia przez właściciela przed uruchomieniem strony produkcyjnej.")}</p>
      <h2>{t("2. Formularz rezerwacji")}</h2>
      <p>{t("Formularz rezerwacji przetwarza imię lub nazwę kontaktu, telefon, e-mail, liczbę graczy, wybrany dzień i godzinę oraz zgodę na grę wspólną. Dane służą zajęciu pojemności terminu, decyzji pracownika i przekazaniu potwierdzenia. Publiczny kalendarz nie ujawnia danych kontaktowych.")}</p>
      <p>{t("Po rozmowie telefonicznej uprawniony pracownik może zapisać w panelu imię lub nazwę kontaktu, telefon, liczbę uczestników, termin, tryb gry i wewnętrzną notatkę. Publiczny kalendarz pokazuje tylko dostępność bez danych kontaktowych.")}</p>
      <h2>{t("3. Zapis rezerwacji")}</h2>
      <p>{t("Formularz zapisuje rezerwację w bazie PostgreSQL strony wraz ze stanem akceptacji i wersją informacji o prywatności. Podstawa prawna i okres retencji pozostają do zatwierdzenia przez właściciela.")}</p>
      <p>{t("Dane kontaktowe są dostępne wyłącznie dla uprawnionych pracowników. Po akceptacji adres e-mail i treść potwierdzenia są przekazywane do skonfigurowanego dostawcy poczty. Treść formularza nie trafia do analityki.")}</p>
      <h2>{t("4. Odbiorcy i dostawcy")}</h2>
      <p>{t("Zapisane zgłoszenia odczytują zalogowani pracownicy panelu. Przed publikacją produkcyjną należy wskazać dostawcę hostingu, mapy, ochrony antyspamowej oraz opcjonalnej analityki, a także opisać miejsce przetwarzania i wymagane umowy.")}</p>
      <h2>{t("5. Retencja")}</h2>
      <p>{t("Okres przechowywania zgłoszenia w bazie nie został zatwierdzony. Do tej decyzji automatyczne usuwanie zapisanych zgłoszeń jest wyłączone. Po ustaleniu okresu dane powinny zostać usunięte lub zanonimizowane, gdy nie są już potrzebne do kontaktu, realizacji uzgodnionej usługi albo obowiązków prawnych.")}</p>
      <h2>{t("6. Prawa osoby")}</h2>
      <p>{t("Finalna polityka powinna opisywać prawo dostępu, sprostowania, usunięcia, ograniczenia, sprzeciwu, przenoszenia danych oraz wniesienia skargi — wraz z prawidłową podstawą i kanałem realizacji wniosku.")}</p>
      <h2>{t("7. Analityka i mapa")}</h2>
      <p>{t("Opcjonalne zdarzenia analityczne są uruchamiane dopiero po zgodzie i nie zawierają danych formularza. Mapa zewnętrzna ładuje się dopiero po świadomym kliknięciu użytkownika.")}</p>
      <h2>{t("8. Bezpieczeństwo")}</h2>
      <p>{t("Strona stosuje walidację serwerową, szyfrowaną transmisję, ograniczenia wysyłki, ochronę antyspamową oraz redakcję danych osobowych z logów. Żaden formularz nie prosi o dane karty.")}</p>
    </LegalPage>
  );
}
