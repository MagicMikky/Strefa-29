"use client";

import { useTranslation } from "@/components/locale-provider";

import { useRef, useState, type FormEvent } from "react";
import { localizeHref, intlLocales } from "@/lib/i18n/config";
import { useRouter } from "next/navigation";

type Feedback = { kind: "error" | "success"; message: string } | null;

export function OnlineBookingForm({ date, slot, players, privateSlot, onSuccess }: { date: string; slot: string; players: number; privateSlot: boolean; onSuccess: () => void }) {
  const { locale, t, format } = useTranslation();
  const displayDate = new Intl.DateTimeFormat(intlLocales[locale], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
  const translateMessage = (message: string) => {
    const group = /^Grupa musi liczyć (\d+)–(\d+) osób\.$/.exec(message);
    return locale !== "pl" && group ? format("Your group must have {min}–{max} people.", { min: group[1], max: group[2] }) : t(message);
  };
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const requestKey = useRef<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      date, slot, players, privateSlot,
      name: String(values.get("name") ?? ""),
      phone: String(values.get("phone") ?? ""),
      email: String(values.get("email") ?? ""),
      privacyAccepted: values.get("privacyAccepted") === "on",
      rentalRulesAccepted: values.get("rentalRulesAccepted") === "on",
      minorsStatementAccepted: values.get("minorsStatementAccepted") === "on",
      website: String(values.get("website") ?? ""),
    };
    requestKey.current ??= crypto.randomUUID();
    setBusy(true);
    setFeedback(null);
    setErrors({});
    try {
      const result = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": requestKey.current }, body: JSON.stringify(payload) });
      const data: unknown = await result.json();
      if (!data || typeof data !== "object" || !("ok" in data) || !("message" in data) || typeof data.message !== "string") throw new Error("response");
      if (!result.ok || data.ok !== true) {
        setErrors("fieldErrors" in data && data.fieldErrors && typeof data.fieldErrors === "object" ? data.fieldErrors as Record<string, string> : {});
        setFeedback({ kind: "error", message: data.message });
        if (result.status === 409) { requestKey.current = null; router.refresh(); }
        return;
      }
      setFeedback({ kind: "success", message: data.message });
      onSuccess();
    } catch {
      setFeedback({ kind: "error", message: "Nie udało się wysłać rezerwacji. Dane pozostały w formularzu. Spróbuj ponownie." });
    } finally { setBusy(false); }
  }

  return (
    <form className="online-booking-form" onSubmit={submit} onChange={() => { requestKey.current = null; }}>
      <div>
        <strong>{t("Rezerwacja:")} {displayDate}, {t("godz.")} {slot}</strong>
        <p>{players.toLocaleString(intlLocales[locale])} {t("osób")} · {privateSlot ? t("na wyłączność") : t("gra wspólna")}. {t("Termin zostanie zajęty od razu i będzie czekał na akceptację pracownika.")}</p>
      </div>
      <label>{t("Imię lub nazwa kontaktu")}<input name="name" autoComplete="name" minLength={2} maxLength={100} required disabled={busy || feedback?.kind === "success"} />{errors.name ? <small role="alert">{translateMessage(errors.name)}</small> : null}</label>
      <label>{t("Telefon")}<input name="phone" type="tel" autoComplete="tel" maxLength={30} required disabled={busy || feedback?.kind === "success"} />{errors.phone ? <small role="alert">{translateMessage(errors.phone)}</small> : null}</label>
      <label>{t("E-mail do potwierdzenia")}<input name="email" type="email" autoComplete="email" maxLength={254} required disabled={busy || feedback?.kind === "success"} />{errors.email ? <small role="alert">{translateMessage(errors.email)}</small> : null}</label>
      <label className="online-booking-form__privacy"><input name="privacyAccepted" type="checkbox" required disabled={busy || feedback?.kind === "success"} /><span>{t("Zapoznałem się z")} <a href={localizeHref("/polityka-prywatnosci", locale)} target="_blank" rel="noopener noreferrer">{t("polityką prywatności")}</a>{t(". Dane służą obsłudze rezerwacji.")}</span></label>
      {errors.privacyAccepted ? <small role="alert">{translateMessage(errors.privacyAccepted)}</small> : null}
      <label className="online-booking-form__privacy">
        <input name="rentalRulesAccepted" type="checkbox" required disabled={busy || feedback?.kind === "success"} aria-invalid={Boolean(errors.rentalRulesAccepted)} aria-describedby={errors.rentalRulesAccepted ? "booking-rental-rules-error" : undefined} />
        <span>{t("Akceptuję")} <a href="/dokumenty/regulamin-wynajmu-sprzetu-paintball.pdf" target="_blank" rel="noopener noreferrer">{t("regulamin wynajmu sprzętu paintball (PDF)")}</a>.</span>
      </label>
      {errors.rentalRulesAccepted ? <small id="booking-rental-rules-error" role="alert">{translateMessage(errors.rentalRulesAccepted)}</small> : null}
      <label className="online-booking-form__privacy">
        <input name="minorsStatementAccepted" type="checkbox" required disabled={busy || feedback?.kind === "success"} aria-invalid={Boolean(errors.minorsStatementAccepted)} aria-describedby={errors.minorsStatementAccepted ? "booking-minors-statement-error" : undefined} />
        <span>{t("Zapoznałem się z")} <a href="/dokumenty/oswiadczenie-dla-niepelnoletnich.pdf" target="_blank" rel="noopener noreferrer">{t("oświadczeniem dla uczestników niepełnoletnich (PDF)")}</a>{t(". Akceptuję wymóg zgody opiekuna prawnego, jeśli w grupie są osoby poniżej 18 lat.")}</span>
      </label>
      {errors.minorsStatementAccepted ? <small id="booking-minors-statement-error" role="alert">{translateMessage(errors.minorsStatementAccepted)}</small> : null}
      <label className="sr-only" aria-hidden="true">{t("Strona internetowa")}<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {feedback ? <p role={feedback.kind === "error" ? "alert" : "status"} className={`online-booking-form__${feedback.kind}`}>{translateMessage(feedback.message)}</p> : null}
      <button type="submit" disabled={busy || feedback?.kind === "success"}>{busy ? t("Zapisuję…") : t("Zarezerwuj termin")}</button>
      <small>{t("Nie pobieramy płatności online. Potwierdzenie otrzymasz e-mailem po decyzji obsługi.")}</small>
    </form>
  );
}
