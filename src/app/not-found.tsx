import { ButtonLink, Container, TacticalMark } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="not-found">
      <Container className="not-found__inner">
        <div>
          <p className="eyebrow eyebrow--light">Błąd 404</p>
          <h1>Ta ścieżka wyszła poza pole.</h1>
          <p>Nie znaleźliśmy strony pod tym adresem. Wróć do strony głównej albo sprawdź wolne terminy.</p>
          <div className="button-row">
            <ButtonLink href="/">Strona główna</ButtonLink>
            <ButtonLink href="/rezerwacja" variant="ghost">Zarezerwuj termin</ButtonLink>
          </div>
        </div>
        <TacticalMark />
      </Container>
    </section>
  );
}
