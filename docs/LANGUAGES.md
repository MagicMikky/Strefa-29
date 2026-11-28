# Wersje językowe strony

Dostępne języki: polski (bez prefiksu), angielski (`/en`), niemiecki (`/de`), francuski (`/fr`), włoski (`/it`) i norweski Bokmål (`/nb`). Niemiecki stosuje szwajcarską pisownię z `ss`; formatowanie dat dla DE/FR/IT używa regionu Szwajcarii. Przełącznik rozwija pełne nazwy języków i zachowuje podstronę, parametry rezerwacji oraz fragment adresu, także przy otwieraniu linku w nowej karcie.

Zakres: publiczne podstrony, nawigacja, konto klienta, kalendarz, formularz rezerwacji, zgody, błędy i informacje po wysłaniu. Każda wersja używa tej samej bazy i reguł dostępności. Strefa czasu rezerwacji to nadal Europe/Warsaw, kwoty pozostają w PLN.

Panel pracowników i powiadomienia e-mail pozostają po polsku. Pliki regulaminu i oświadczenia pozostają oryginałami polskimi, co zaznaczono przy przetłumaczonych linkach. Nie opublikowano roboczej polityki prywatności.

Słowniki w `src/lib/i18n` obejmują obecne teksty oraz wartości domyślne CMS. Nowy tekst wpisany przez właściciela w CMS wymaga dodania odpowiedników językowych; nie jest automatycznie wysyłany do zewnętrznego tłumacza. Nieznane teksty zachowują oryginał. Dane kontaktowe, kwoty i zasady pochodzą ze wspólnych ustawień.

Każda trasa językowa eksportuje wspólny komponent strony. Język ustalany jest z adresu, nie z nagłówka przesłanego przez klienta. Konto zachowuje `noindex` i `no-store`; panel i API nie mają kopii językowych. Metadane i mapa strony uwzględniają wszystkie sześć wersji. Przeglądarka otrzymuje wyłącznie słownik wybranego języka.

## Poprzednie sprawdzenie PL/EN — 2026-11-22

Lint, kontrola typów i build zaliczone; 133 testy kodu zaliczone, 8 pominiętych; 166 testów przeglądarkowych zaliczonych.

## Sprawdzenie czterech dodatkowych języków — 2026-11-25

- Niemiecki, francuski, włoski i norweski Bokmål: po 647 wpisów, bez brakujących kluczy względem obecnej wersji angielskiej.
- Lint, kontrola typów i build: zaliczone.
- Testy kodu: 140 zaliczonych, 8 pominiętych.
- Testy językowe desktop/mobile: 16 zaliczonych.
- Pełny przebieg przeglądarkowy: wszystkie 174 przypadki mają wynik OK w logu; proces Windows nie zapisał końcowego podsumowania przed przerwaniem sesji.
- Ręczna kontrola przeglądarkowa podstron oraz wyglądu na telefonie i komputerze: wykonana.
