# Redesign Tactical Battlefield — dostosowanie do Strefy 29

Właściciel zatwierdził wdrożenie kierunku wizualnego 15 listopada 2026.

## Zakres

- Ciemna oliwka, żółte CTA, wspólne tokeny kolorów, oryginalny nowy emblemat z `layout/logo.png` jako osobny publiczny asset. Zdjęcia wyłącznie z istniejącej opublikowanej galerii.
- Filmowy hero, szybki wybór daty i liczby graczy, spójne karty, formularze, FAQ, kontakt i konta klientów. Istniejące fonty z polskimi znakami, bez dodatkowych zależności.
- Na telefonie przycisk rezerwacji po przewinięciu hero; ukryty na stronach formularzy, kont i panelu oraz przy otwartym dialogu/menu.
- Kalendarz: pełne tygodnie z sąsiednimi miesiącami, osobne oznaczenia minionych dat, dzisiejszego i wybranego dnia, kompaktowe pola, nawigacja strzałkami/Home/End/PageUp/PageDown. Status nadal pochodzi z istniejącego modelu dostępności.
- Zachowane konta, CMS, galeria, panel obsługi, zgłoszenia, wpisy telefoniczne, edycja/anulowanie rezerwacji i e-maile. Panel zachowuje neutralną paletę roboczą.

## Rozstrzygnięcie nieaktualnych założeń briefu

Obowiązują grupy 8–50 osób, 50 miejsc na slot, cztery starty 10:00/12:00/15:00/18:00 przez siedem dni, domyślna wyłączność i opcjonalna gra wspólna. Rezerwacja zajmuje miejsca od razu; potwierdza ją pracownik. Zadatek jest rozliczany poza stroną. Redesign nie zmienia schematu bazy ani opublikowanych ustawień.

Nie dodano drużyn, limitu 32 osób, godzin 08:00/11:00/14:00, płatności online ani niezatwierdzonych cen, quada, minimalnego wieku czy opinii. Utrzymano istniejące routingi zamiast przenosić panel pod `/admin`.

## Weryfikacja

Wymagane bramki: typecheck, lint, testy jednostkowe, build, pełne E2E z PostgreSQL, axe oraz ręczny podgląd desktop/mobile. Dodatkowe regresje obejmują sąsiednie miesiące, przełom roku, rok przestępny, nawigację klawiaturą, przekazanie daty/grupy ze strony głównej i 320 px przy powiększeniu tekstu.

Wdrożenie lokalne nie jest publikacją produkcyjną. Wysyłka rzeczywistych e-maili nadal wymaga skonfigurowanego nadawcy.
