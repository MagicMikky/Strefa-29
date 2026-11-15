import { createHash } from "node:crypto";

import { warsawDate } from "@/lib/availability/model";
import { PRIVACY_NOTICE_VERSION } from "@/lib/inquiry";

export interface OnlineBookingInput {
  date: string;
  slot: string;
  players: number;
  privateSlot: boolean;
  name: string;
  phone: string;
  email: string;
  privacyAccepted: boolean;
  rentalRulesAccepted: boolean;
  minorsStatementAccepted: boolean;
  website?: string;
}

export type BookingField = Exclude<keyof OnlineBookingInput, "website">;
export type BookingErrors = Partial<Record<BookingField, string>>;
export type ValidBooking = Omit<OnlineBookingInput, "website"> & {
  privacyAccepted: true;
  rentalRulesAccepted: true;
  minorsStatementAccepted: true;
  privacyNoticeVersion: string;
};

const textControls = /[\u0000-\u001f\u007f<>]/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateOnlineBooking(input: unknown, settings: { minPlayersPerBooking: number; maxPlayersPerSlot: number; slotStartTimes: readonly string[] }, now = new Date()):
  | { ok: true; data: ValidBooking }
  | { ok: false; errors: BookingErrors } {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, errors: { date: "Uzupełnij formularz." } };
  const source = input as Record<string, unknown>;
  const errors: BookingErrors = {};
  const date = typeof source.date === "string" ? source.date.trim() : "";
  const slot = typeof source.slot === "string" ? source.slot.trim() : "";
  const name = typeof source.name === "string" ? source.name.trim() : "";
  const phone = typeof source.phone === "string" ? source.phone.trim() : "";
  const email = typeof source.email === "string" ? source.email.trim().toLowerCase() : "";
  const players = source.players;
  const privateSlot = source.privateSlot;
  const realDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T12:00:00Z`)) && new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) === date;
  if (!realDate || date < warsawDate(now)) errors.date = "Wybierz przyszły termin z kalendarza.";
  if (!settings.slotStartTimes.includes(slot)) errors.slot = "Wybierz dostępną godzinę z kalendarza.";
  if (!Number.isInteger(players) || (players as number) < settings.minPlayersPerBooking || (players as number) > settings.maxPlayersPerSlot) errors.players = `Grupa musi liczyć ${settings.minPlayersPerBooking}–${settings.maxPlayersPerSlot} osób.`;
  if (typeof privateSlot !== "boolean") errors.privateSlot = "Wybierz tryb gry.";
  if (name.length < 2 || name.length > 100 || textControls.test(name)) errors.name = "Podaj imię lub nazwę kontaktu (2–100 znaków).";
  const digits = phone.replace(/\D/g, "");
  if (!/^[+0-9 ()-]+$/.test(phone) || digits.length < 7 || digits.length > 15 || phone.length > 30) errors.phone = "Podaj poprawny numer telefonu.";
  if (email.length > 254 || !emailPattern.test(email) || textControls.test(email)) errors.email = "Podaj poprawny adres e-mail do potwierdzenia.";
  if (source.privacyAccepted !== true) errors.privacyAccepted = "Potwierdź zapoznanie się z polityką prywatności.";
  if (source.rentalRulesAccepted !== true) errors.rentalRulesAccepted = "Zaakceptuj regulamin wynajmu sprzętu paintball.";
  if (source.minorsStatementAccepted !== true) errors.minorsStatementAccepted = "Potwierdź zapoznanie się z oświadczeniem dla uczestników niepełnoletnich.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      date, slot, players: players as number, privateSlot: privateSlot as boolean, name, phone, email,
      privacyAccepted: true,
      privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
      rentalRulesAccepted: true,
      minorsStatementAccepted: true,
    },
  };
}

export function bookingContentHash(booking: ValidBooking): string {
  return createHash("sha256").update(JSON.stringify(booking)).digest("hex");
}
