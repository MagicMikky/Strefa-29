import { getTranslator } from "@/lib/i18n/server";
import { ButtonLink, Container, TacticalMark } from "@/components/ui";

export default async function NotFound() {
  const { t } = await getTranslator();
  return (
    <section className="not-found">
      <Container className="not-found__inner">
        <div>
          <p className="eyebrow eyebrow--light">{t("Błąd 404")}</p>
          <h1>{t("Ta ścieżka wyszła poza pole.")}</h1>
          <p>{t("Nie znaleźliśmy strony pod tym adresem. Wróć do strony głównej albo sprawdź wolne terminy.")}</p>
          <div className="button-row">
            <ButtonLink href="/">{t("Strona główna")}</ButtonLink>
            <ButtonLink href="/rezerwacja" variant="ghost">{t("Zarezerwuj termin")}</ButtonLink>
          </div>
        </div>
        <TacticalMark />
      </Container>
    </section>
  );
}
