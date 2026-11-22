# Wersje językowe PL / EN

Polska wersja zachowuje dotychczasowe adresy. Angielska działa pod `/en` z tymi samymi nazwami podstron, np. `/en/rezerwacja`. Przełącznik PL / EN zachowuje podstronę, parametry terminu i fragment adresu.

Tłumaczenia obejmują publiczne podstrony, nawigację, konto klienta, kalendarz, formularz rezerwacji, zgody, błędy i informacje po wysłaniu. Daty angielskie mają format brytyjski; reguły rezerwacji nadal używają strefy Europe/Warsaw. Obie wersje korzystają z tej samej bazy i limitów dostępności.

Panel pracowników i powiadomienia e-mail pozostają po polsku. Pliki regulaminu i oświadczenia pozostają oryginałami polskimi, co zaznaczono przy angielskich linkach. Nie opublikowano roboczej polityki prywatności.

Słowniki w `src/lib/i18n` zawierają tłumaczenia obecnych tekstów i wartości domyślnych CMS. Nowy tekst wpisany przez właściciela w CMS wymaga dodania angielskiego odpowiednika; nie jest automatycznie wysyłany do zewnętrznego tłumacza. Nieznane teksty zachowują oryginał. Dane kontaktowe, kwoty i zasady pochodzą nadal ze wspólnych ustawień.

Angielskie pliki tras jedynie eksportują te same komponenty co wersja polska, dzięki czemu nie powstają dwie implementacje kalendarza. Język jest ustalany z adresu przez proxy, a nie z nagłówka podanego przez klienta. Konto zachowuje `noindex` i `no-store`; panel i API nie mają angielskich kopii.

## Sprawdzenie wdrożenia — 2026-11-22

- `npm run lint` i `npm run typecheck`: zaliczone.
- `npm test`: 133 zaliczone, 8 pominiętych.
- `npm run build`: zaliczony.
- Pełny `npm run test:e2e -- --workers=2`: 166 zaliczonych (desktop i mobile).
- Sprawdzono przełączanie języka z parametrami rezerwacji, etykiety i błędy angielskiego formularza, wymagane zgody oraz szerokości 320, 375, 768, 1280 i 1440 px.
