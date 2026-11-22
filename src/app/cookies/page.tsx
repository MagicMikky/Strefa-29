import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({ title: "Polityka cookies", description: "Ustawienia cookies i podobnych technologii na stronie Paintball Strefa 29.", alternates: { canonical: "/cookies" } }, "/cookies");
}

export default async function CookiesPage() {
  const { t } = await getTranslator();
  return (
    <LegalPage eyebrow={t("Ustawienia")} title={t("Cookies")} lead={t("Niezbędne mechanizmy działają zawsze. Analityczne wybierasz samodzielnie.")} updated={t("Wersja robocza 1.0")}>
      <h2>{t("1. Kategorie")}</h2>
      <h3>{t("Niezbędne")}</h3>
      <p>{t("Zapamiętują wybór dotyczący cookies i wspierają bezpieczne działanie strony. Nie można ich wyłączyć w panelu, ponieważ bez nich wybór użytkownika nie mógłby zostać zachowany.")}</p>
      <h3>{t("Analityczne")}</h3>
      <p>{t("Po dobrowolnej zgodzie pozwalają mierzyć anonimowe zdarzenia, takie jak rozpoczęcie formularza, kliknięcie trasy lub przejście do cennika. Nie obejmują danych wpisywanych w formularzu.")}</p>
      <h2>{t("2. Mapa")}</h2>
      <p>{t("Osadzona mapa Google nie ładuje się automatycznie. Dopiero kliknięcie „Pokaż mapę” nawiązuje połączenie z usługą zewnętrzną.")}</p>
      <h2>{t("3. Zmiana wyboru")}</h2>
      <p>{t("Przycisk „Ustawienia cookies” pozostaje dostępny w dolnej części ekranu po zapisaniu decyzji. Pozwala w dowolnym momencie włączyć lub wyłączyć kategorię analityczną.")}</p>
      <h2>{t("4. Lista dostawców")}</h2>
      <p>{t("Finalna wersja dokumentu musi wskazywać rzeczywiście uruchomione narzędzia, okresy ważności, cele i dostawców. Aplikacja nie powinna deklarować narzędzi, których produkcyjnie nie używa.")}</p>
    </LegalPage>
  );
}
