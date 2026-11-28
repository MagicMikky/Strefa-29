"use client";
import { intlLocales, type Locale } from "@/lib/i18n/config";

import { useTranslation } from "@/components/locale-provider";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

import type { BusinessSettingsInput } from "@/lib/business/model";
import type { ScheduleCatalog } from "@/lib/schedule/model";
import { OnlineBookingForm } from "@/components/online-booking-form";
import { closureReason, evaluateDay, holdSummary, laterDatesInMonth, monthCells, shiftDate, slotsOverlap, weekDates, type DayTone, type SlotUse } from "@/lib/availability/model";

type CalendarSettings = Pick<
  BusinessSettingsInput,
  "minPlayersPerBooking" | "maxPlayersPerTeam" | "maxTeamsPerMatch" | "maxPlayersPerSlot" | "slotStartTimes" | "slotDurationMinutes"
>;

export function AvailabilityCalendar({
  settings,
  schedule,
  today,
  currentTime = "",
  holds = [],
  confirmedSlots = [],
  capacityKnown = true,
  allowPast = false,
  showOperations = false,
  initialDate,
  initialPlayers,
}: {
  initialDate?: string;
  initialPlayers?: number;
  settings: CalendarSettings;
  schedule: ScheduleCatalog;
  today: string;
  currentTime?: string;
  holds?: ReadonlyArray<SlotUse & { date: string; expiresAt?: string }>;
  confirmedSlots?: ReadonlyArray<{ date: string; slot: string; players: number; privateSlot: boolean }>;
  capacityKnown?: boolean;
  allowPast?: boolean;
  showOperations?: boolean;
}) {
  const { locale, t } = useTranslation();
  const [cursor, setCursor] = useState((initialDate ?? today).slice(0, 7));
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [weekAnchor, setWeekAnchor] = useState(initialDate ?? today);
  const [dayAnchor, setDayAnchor] = useState(initialDate ?? today);
  const [players, setPlayers] = useState(initialPlayers && Number.isInteger(initialPlayers) ? Math.min(settings.maxPlayersPerSlot, Math.max(settings.minPlayersPerBooking, initialPlayers)) : settings.minPlayersPerBooking);
  const [privateSlot, setPrivateSlot] = useState(true);
  const [selected, setSelected] = useState(initialDate ?? "");
  const [highlighted, setHighlighted] = useState(initialDate ?? "");
  const [focusDate, setFocusDate] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);
  const [bookingSlot, setBookingSlot] = useState("");
  const [newBookings, setNewBookings] = useState<Array<{ date: string; slot: string; players: number; privateSlot: boolean }>>([]);
  const selectDay = (date: string) => { setCursor(date.slice(0, 7)); setWeekAnchor(date); setDayAnchor(date); setHighlighted(date); setBookingSlot(""); setSelected(date); };
  const reserve = (date: string, slot: string) => { setBookingSlot(slot); setSelected(date); };
  const uses = [
    ...holds,
    ...confirmedSlots.flatMap(({ date, slot, players, privateSlot }) => settings.slotStartTimes
      .filter((start) => slotsOverlap(start, slot, settings.slotDurationMinutes))
      .map((start) => ({ date, slot: start, players: start === slot ? players : settings.maxPlayersPerSlot, teams: 1, privateSlot: start === slot ? privateSlot : true, confirmed: true }))),
    ...newBookings.map((item) => ({ ...item, teams: 1, confirmed: true })),
  ];
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [year, month] = cursor.split("-").map(Number);
  const cells = monthCells(year, month);
  const selectedDay = selected
    ? evaluateDay(selected, settings, schedule, usesOn(uses, selected), { players, privateSlot }, today, currentTime)
    : null;

  useEffect(() => {
    if (!selected) return;
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected("");
      if (event.key === "Tab") {
        const controls = Array.from(sheetRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])') ?? []);
        if (controls.length === 0) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      openerRef.current?.focus();
    };
  }, [selected]);

  useEffect(() => {
    if (focusDate) gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focusDate}"]`)?.focus();
  }, [focusDate]);

  function navigateDates(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLButtonElement)) return;
    const date = event.target.dataset.date;
    if (!date) return;
    let next = date;
    if (event.key === "ArrowRight") next = shiftDate(date, 1);
    else if (event.key === "ArrowLeft") next = shiftDate(date, -1);
    else if (event.key === "ArrowDown") next = shiftDate(date, 7);
    else if (event.key === "ArrowUp") next = shiftDate(date, -7);
    else if (event.key === "Home") next = weekDates(date)[0];
    else if (event.key === "End") next = weekDates(date)[6];
    else if (event.key === "PageUp" || event.key === "PageDown") {
      const target = shiftMonth(date.slice(0, 7), event.key === "PageUp" ? -1 : 1);
      const [targetYear, targetMonth] = target.split("-").map(Number);
      const last = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
      next = `${target}-${String(Math.min(Number(date.slice(-2)), last)).padStart(2, "0")}`;
    } else return;
    event.preventDefault();
    if (!allowPast && next < today) next = today;
    setCursor(next.slice(0, 7));
    setFocusDate(next);
  }

  function moveCursor(direction: -1 | 1) {
    if (view === "month") setCursor(shiftMonth(cursor, direction));
    if (view === "week") setWeekAnchor(shiftDate(weekAnchor, direction * 7));
    if (view === "day") setDayAnchor(shiftDate(dayAnchor, direction));
  }

  return (
    <section className="availability" aria-label={t("Kalendarz dostępności")}>
      <div className="availability__intro">
        <div>
          <span className="availability__eyebrow">{t("Kalendarz terminów")}</span>
          <h2>{t("Znajdź dogodny termin")}</h2>
          <p>{t("Wybierz liczbę graczy i rodzaj gry, a następnie sprawdź godziny dla wybranego dnia.")}</p>
        </div>
        <span className="availability__intro-mark" aria-hidden="true">29</span>
      </div>
      <aside className="availability__notices" aria-label={t("Ważne informacje o dostępności")}>
        <strong>{t("Zanim wybierzesz dzień")}</strong>
        <ul>
          <li>{showOperations ? t("Kalendarz uwzględnia rezerwacje oczekujące i potwierdzone.") : t("Wybierz godzinę i podaj kontakt. Termin zostanie zajęty od razu; wizytę potwierdzi pracownik e-mailem.")}</li>
          {!capacityKnown ? <li><span role="alert">{t("Nie udało się odczytać zajętych terminów. Dostępność jest chwilowo nieznana.")}</span></li> : null}
          {schedule.weekdays.length === 0 ? <li>{t("Dni tygodnia nie zostały jeszcze opublikowane.")}</li> : null}
        </ul>
      </aside>
      <div className="availability__filters" aria-label={t("Ustawienia grupy")}>
        <label>
          <span>{t("Liczba graczy w grupie")}</span>
          <input min={settings.minPlayersPerBooking} max={settings.maxPlayersPerSlot} type="number" value={players} onChange={(event) => setPlayers(clampPlayers(event.target.value, settings.minPlayersPerBooking, settings.maxPlayersPerSlot))} />
        </label>
        <fieldset>
          <legend>{t("Rodzaj gry")}</legend>
          <div className="availability__mode-options">
            <label><input checked={privateSlot} name="slot-mode" type="radio" onChange={() => setPrivateSlot(true)} /> <span>{t("Na wyłączność")}</span></label>
            <label><input checked={!privateSlot} name="slot-mode" type="radio" onChange={() => setPrivateSlot(false)} /> <span>{t("Mogą dołączyć inni (bez dopłaty)")}</span></label>
          </div>
        </fieldset>
      </div>
      <div className="availability__toolbar">
        <div className="availability__views" aria-label={t("Widok kalendarza")}>
          <button type="button" aria-pressed={view === "month"} onClick={() => setView("month")}>{t("Miesiąc")}</button>
          <button type="button" aria-pressed={view === "week"} onClick={() => setView("week")}>{t("Tydzień")}</button>
          <button type="button" aria-pressed={view === "day"} onClick={() => setView("day")}>{t("Dzień")}</button>
        </div>
        <div className="availability__nav">
          <button type="button" aria-label={t("Poprzedni okres")} onClick={() => moveCursor(-1)}>‹</button>
          <strong aria-live="polite">{view === "month" ? monthName(year, month, locale) : view === "week" ? `${formatDate(weekDates(weekAnchor)[0], locale)} – ${formatDate(weekDates(weekAnchor)[6], locale)}` : formatDate(dayAnchor, locale)}</strong>
          <button type="button" aria-label={t("Następny okres")} onClick={() => moveCursor(1)}>›</button>
          <button className="availability__today" type="button" onClick={() => { setCursor(today.slice(0, 7)); setWeekAnchor(today); setDayAnchor(today); }}>{t("Dziś")}</button>
        </div>
      </div>
      <div className="availability__legend">
        <span><i className="is-open" aria-hidden="true" /> {t("Dostępny")}</span>
        <span><i className="is-limited" aria-hidden="true" /> {t("Częściowo zajęty")}</span>
        <span><i className="is-unavailable" aria-hidden="true" /> {t("Niedostępny")}</span>
        <span><i className="is-undecided" aria-hidden="true" /> {t("Nieustalony")}</span>
        <span><i className="is-confirmed" aria-hidden="true" /> {t("Zajęty slot")}</span>
      </div>
      {view === "month" ? (
        <>
          <div className="availability__weekdays" aria-hidden="true">
            {(locale === "pl" ? ["Pn", "Wt", "Śr", "Cz", "Pt", "Sb", "Nd"] : Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(intlLocales[locale], { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 5 + index))))).map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="availability__grid" ref={gridRef} onKeyDown={navigateDates} role="group" aria-label={t("Dni miesiąca. Nawiguj strzałkami, Home, End oraz Page Up i Page Down.")}>
            {cells.map((cell) => (
              <DayButton key={cell.date} outside={!cell.inMonth} selected={highlighted === cell.date} allowPast={allowPast} capacityKnown={capacityKnown} currentTime={currentTime} date={cell.date} holds={uses} players={players} privateSlot={privateSlot} schedule={schedule} settings={settings} today={today} onSelect={selectDay} />
            ))}
          </div>
        </>
      ) : (
        <div className="availability__days">
          {(view === "week" ? weekDates(weekAnchor) : [dayAnchor]).map((date) => (
            <DaySlots key={date} capacityKnown={capacityKnown} currentTime={currentTime} date={date} holds={uses} players={players} privateSlot={privateSlot} schedule={schedule} settings={settings} showOperations={showOperations} suggest={view === "day"} today={today} onReserve={reserve} onSelect={selectDay} />
          ))}
        </div>
      )}
      {selectedDay ? (
        <div className="availability__dialog" role="dialog" aria-modal="true" aria-labelledby="availability-dialog-title">
          <div className="availability__sheet" ref={sheetRef}>
            <button className="availability__close" ref={closeRef} type="button" onClick={() => setSelected("")}>{t("Zamknij")} <span aria-hidden="true">×</span></button>
            <span className="availability__eyebrow">{t("Dostępność godzin")}</span>
            <h2 id="availability-dialog-title">{formatDate(selectedDay.date, locale)}</h2>
            <p className="availability__sheet-lead">{capacityKnown ? t(selectedDay.statusLabel) : t("Dostępność nieznana")}. {capacityKnown ? t("Wybierz godzinę zgodną z wielkością i trybem grupy.") : t("Spróbuj ponownie później.")}</p>
            <ul>
              {selectedDay.slots.map((slot) => (
                <li className="availability__slot" key={slot.start}>
                  <div><strong>{slot.start}–{slot.end}</strong><span className={slot.fitsRequest && capacityKnown ? "availability__slot-state is-open" : "availability__slot-state is-unavailable"}>{capacityKnown ? t(slot.statusLabel) : t("Nieznany")}</span></div>
                  <span>{capacityKnown && slot.fitsRequest ? `${t("Wolnych miejsc:")} ${slot.bookableSeats.toLocaleString(intlLocales[locale])}` : slot.privateReservation ? t("Termin zajęty") : t("Brak dostępności dla wybranej grupy")}.{showOperations && slot.closed ? ` Powód: ${closureReason(schedule, selectedDay.date, slot.start) ?? "niepodany"}.` : ""}</span>
                  {capacityKnown && selectedDay.date >= today && slot.fitsRequest && !showOperations ? (
                    <button type="button" onClick={() => setBookingSlot(slot.start)}>{t("Zarezerwuj ten slot")}</button>
                  ) : slot.fitsRequest && showOperations ? null : <em>{t("Niedostępny dla wybranej grupy")}</em>}
                  {bookingSlot === slot.start && !showOperations ? <OnlineBookingForm date={selectedDay.date} slot={slot.start} players={players} privateSlot={privateSlot} onSuccess={() => setNewBookings((current) => [...current, { date: selectedDay.date, slot: slot.start, players, privateSlot }])} /> : null}
                </li>
              ))}
            </ul>
            {showOperations ? <Operations capacityKnown={capacityKnown} date={selectedDay.date} holds={uses} schedule={schedule} /> : null}
            {!capacityKnown || selectedDay.slots.some((slot) => slot.fitsRequest) ? null : (
              <LaterDates date={selectedDay.date} holds={uses} players={players} privateSlot={privateSlot} schedule={schedule} settings={settings} today={today} onSelect={selectDay} />
            )}
          </div>
        </div>
      ) : null}
      <p className="availability__footer">{t("Rezerwacja klienta zajmuje termin w kalendarzu. Wizyta jest potwierdzona po akceptacji pracownika; płatność odbywa się poza stroną.")}</p>
    </section>
  );
}

function DaySlots({
  date,
  settings,
  schedule,
  holds,
  players,
  privateSlot,
  today,
  suggest,
  showOperations,
  capacityKnown,
  currentTime,
  onReserve,
  onSelect,
}: {
  date: string;
  settings: CalendarSettings;
  schedule: ScheduleCatalog;
  holds: ReadonlyArray<SlotUse & { date: string; expiresAt?: string }>;
  players: number;
  privateSlot: boolean;
  today: string;
  suggest: boolean;
  showOperations: boolean;
  capacityKnown: boolean;
  currentTime: string;
  onReserve: (date: string, slot: string) => void;
  onSelect: (date: string) => void;
}) {
  const { locale, t } = useTranslation();
  const day = evaluateDay(date, settings, schedule, usesOn(holds, date), { players, privateSlot }, today, currentTime);
  return (
    <article className="availability__day-panel">
      <h2>{formatDate(date, locale)} <small>{capacityKnown ? t(day.statusLabel) : t("Dostępność nieznana")}</small></h2>
      <ul>
        {day.slots.map((slot) => (
          <li className="availability__slot" key={slot.start}>
            <div><strong>{slot.start}–{slot.end}</strong><span className={capacityKnown && slot.fitsRequest ? "availability__slot-state is-open" : "availability__slot-state is-unavailable"}>{capacityKnown ? t(slot.statusLabel) : t("Nieznany")}</span></div>
            <span>{capacityKnown && slot.fitsRequest ? `${t("Wolnych miejsc dla drużyny:")} ${slot.bookableSeats.toLocaleString(intlLocales[locale])}` : slot.confirmed || slot.privateReservation ? t("Termin zajęty") : t("Brak dostępności dla wybranej grupy")}.{showOperations && slot.closed ? ` Powód: ${closureReason(schedule, date, slot.start) ?? "niepodany"}.` : ""}</span>
            {capacityKnown && date >= today && slot.fitsRequest && !showOperations ? <button type="button" onClick={() => onReserve(date, slot.start)}>{t("Zarezerwuj ten slot")}</button> : slot.fitsRequest && showOperations ? null : <em>{t("Niedostępny dla wybranej grupy")}</em>}
          </li>
        ))}
      </ul>
      {showOperations ? <Operations capacityKnown={capacityKnown} date={date} holds={holds} schedule={schedule} /> : null}
      {capacityKnown && suggest && !day.slots.some((slot) => slot.fitsRequest) ? (
        <LaterDates date={date} holds={holds} players={players} privateSlot={privateSlot} schedule={schedule} settings={settings} today={today} onSelect={onSelect} />
      ) : null}
    </article>
  );
}

function Operations({
  date,
  schedule,
  holds,
  capacityKnown,
}: {
  date: string;
  schedule: ScheduleCatalog;
  holds: ReadonlyArray<SlotUse & { date: string; expiresAt?: string }>;
  capacityKnown: boolean;
}) {
  const lines = holds.filter((hold) => hold.date === date && hold.expiresAt).map((hold) => holdSummary({ ...hold, expiresAt: hold.expiresAt ?? "" }));
  const confirmations = holds.filter((hold) => hold.date === date && !hold.expiresAt);
  const closures = schedule.blocks.filter((block) => block.date === date);
  return (
    <div>
      <h3>Zajęte terminy i blokady</h3>
      {confirmations.map((item, index) => <p key={`${item.slot}-${index}`}>Zajęty termin: {item.slot} — {item.players} osób{item.privateSlot ? ", na wyłączność" : ", gra wspólna"}.</p>)}
      {capacityKnown ? lines.length === 0 ? <p>Brak niewygasłych blokad pojemności.</p> : <ul>{lines.map((line, index) => <li key={`${line}-${index}`}>{line}</li>)}</ul> : <p>Odczyt blokad pojemności nie powiódł się.</p>}
      {closures.map((block) => <p key={`${block.slot}-${block.reason}`}>Zamknięcie {block.slot === "day" ? "całego dnia" : block.slot}: {block.reason}</p>)}
    </div>
  );
}

function LaterDates({
  date,
  settings,
  schedule,
  holds,
  players,
  privateSlot,
  today,
  onSelect,
}: {
  date: string;
  settings: CalendarSettings;
  schedule: ScheduleCatalog;
  holds: ReadonlyArray<SlotUse & { date: string }>;
  players: number;
  privateSlot: boolean;
  today: string;
  onSelect: (date: string) => void;
}) {
  const { locale, t } = useTranslation();
  const dates = laterDatesInMonth(date, settings, schedule, holds, { players, privateSlot }, today);
  if (dates.length === 0) return <p>{t("W tym miesiącu nie ma późniejszego dnia dla tej grupy.")}</p>;
  return (
    <div>
      <p>{t("Inne dni w tym samym miesiącu")}</p>
      <ul>
        {dates.map((item) => <li key={item}><button type="button" onClick={() => onSelect(item)}>{t("Zobacz")} {formatDate(item, locale)}</button></li>)}
      </ul>
    </div>
  );
}

function DayButton({
  date,
  outside,
  selected,
  settings,
  schedule,
  holds,
  players,
  privateSlot,
  today,
  allowPast,
  capacityKnown,
  currentTime,
  onSelect,
}: {
  date: string;
  outside: boolean;
  selected: boolean;
  settings: CalendarSettings;
  schedule: ScheduleCatalog;
  holds: ReadonlyArray<SlotUse & { date: string }>;
  players: number;
  privateSlot: boolean;
  today: string;
  allowPast: boolean;
  capacityKnown: boolean;
  currentTime: string;
  onSelect: (date: string) => void;
}) {
  const { locale, t } = useTranslation();
  const day = evaluateDay(date, settings, schedule, usesOn(holds, date), { players, privateSlot }, today, currentTime);
  const tone = capacityKnown ? day.tone : "undecided";
  const dayNumber = String(Number(date.slice(-2)));
  const past = date < today && !allowPast;
  return (
    <button className={`${toneClass(tone)}${date === today ? " is-today" : ""}${outside ? " is-outside" : ""}${date < today ? " is-past" : ""}`} aria-pressed={selected} aria-current={date === today ? "date" : undefined} data-date={date} disabled={past} type="button" onClick={() => onSelect(date)}>
      <b>{dayNumber}</b>
      <span className="availability__status-dot" aria-hidden="true" />
      <small>{date < today ? t("Miniony") : capacityKnown ? t(shortLabel(tone)) : t("Nieznany")}</small>
      {capacityKnown && day.confirmedSlots > 0 ? <span className="availability__confirmed-count" aria-hidden="true"><span>{day.confirmedSlots}</span><span className="availability__confirmed-word"> {day.confirmedSlots === 1 ? t("zajęty") : t("zajęte")}</span></span> : null}
      <span className="sr-only">{formatDate(date, locale)}{outside ? t(", sąsiedni miesiąc") : ""}, {date < today ? t("Termin miniony") : capacityKnown ? t(day.statusLabel) : t("Dostępność nieznana")}{capacityKnown && day.confirmedSlots > 0 ? `, ${day.confirmedSlots.toLocaleString(intlLocales[locale])} ${t("zajętych slotów")}` : ""}</span>
    </button>
  );
}

function usesOn(holds: ReadonlyArray<SlotUse & { date: string; expiresAt?: string }>, date: string): SlotUse[] {
  return holds.filter((hold) => hold.date === date).map(({ slot, players, teams, privateSlot, confirmed }) => ({ slot, players, teams, privateSlot, confirmed }));
}

function toneClass(tone: DayTone): string {
  return `availability__day is-${tone}`;
}

function shortLabel(tone: DayTone): string {
  if (tone === "open") return "Dostępny";
  if (tone === "limited") return "Częściowo";
  if (tone === "undecided") return "Nieustalony";
  return "Niedostępny";
}

function clampPlayers(value: string, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) return min;
  return Math.min(max, Math.max(min, parsed));
}

function shiftMonth(cursor: string, delta: number): string {
  const [year, month] = cursor.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthName(year: number, month: number, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocales[locale], { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function formatDate(date: string, locale: Locale): string {
  if (locale === "pl") return date;
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(intlLocales[locale], { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}
