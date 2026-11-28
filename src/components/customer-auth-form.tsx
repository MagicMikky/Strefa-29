"use client";

import { useTranslation } from "@/components/locale-provider";


import { localizeHref } from "@/lib/i18n/config";
import Link from "@/components/localized-link";
import { useState, useSyncExternalStore, type FormEvent } from "react";

const subscribe = () => () => {};
const readySnapshot = () => true;
const serverSnapshot = () => false;

export function CustomerAuthForm({ register = false, disabled = false }: { register?: boolean; disabled?: boolean }) {
  const { t, locale } = useTranslation();
  const ready = useSyncExternalStore(subscribe, readySnapshot, serverSnapshot);
  disabled = disabled || !ready;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    setError("");
    if (register && password !== form.get("repeat")) { setError("Hasła muszą być identyczne."); return; }
    setPending(true);
    try {
      const response = await fetch(register ? "/api/auth/sign-up/email" : "/api/account/sign-in", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, ...(register ? { email: String(form.get("email") ?? "").trim().toLowerCase(), login: String(form.get("login") ?? "").trim().toLowerCase(), name: String(form.get("name") ?? "").trim() } : { identity: String(form.get("identity") ?? "").trim() }) }),
      });
      if (!response.ok) {
        setError(response.status === 429 ? "Zbyt wiele prób. Spróbuj ponownie za kilka minut." : register ? "Nie udało się utworzyć konta. Login lub e-mail może być zajęty. Sprawdź dane lub zaloguj się, jeśli masz już konto." : "Nieprawidłowy login, e-mail lub hasło albo konto jest zablokowane.");
        return;
      }
      // A fresh document drops cached guest redirects after the session cookie changes.
      window.location.assign(localizeHref("/konto", locale));
    } catch { setError("Połączenie jest chwilowo niedostępne. Spróbuj ponownie."); }
    finally { setPending(false); }
  }
  return <form className="customer-form" onSubmit={submit}>
    {register ? <label htmlFor="customer-name">{t("Imię")}<input id="customer-name" name="name" autoComplete="given-name" minLength={2} maxLength={100} required disabled={disabled || pending} /></label> : null}
    {register ? <><label htmlFor="customer-login">{t("Login")}<input id="customer-login" name="login" autoComplete="username" minLength={3} maxLength={40} pattern="[a-zA-Z0-9][a-zA-Z0-9._\-]{2,39}" required disabled={disabled || pending} aria-describedby="login-help" /></label><p id="login-help" className="customer-form__hint">{t("3–40 znaków: litery bez polskich znaków, cyfry, kropka, podkreślenie lub myślnik. Wielkość liter nie ma znaczenia.")}</p><label htmlFor="customer-email">{t("E-mail")}<input id="customer-email" name="email" type="email" autoComplete="email" maxLength={254} required disabled={disabled || pending} /></label></> : <label htmlFor="customer-identity">{t("Login lub e-mail")}<input id="customer-identity" name="identity" type="text" autoComplete="username" maxLength={254} required disabled={disabled || pending} /></label>}
    <label htmlFor="customer-password">{t("Hasło")}<input id="customer-password" name="password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={register ? 12 : undefined} maxLength={128} required disabled={disabled || pending} aria-describedby={register ? "password-help" : undefined} /></label>
    {register ? <><p id="password-help" className="customer-form__hint">{t("Co najmniej 12 znaków.")}</p><label htmlFor="customer-repeat">{t("Powtórz hasło")}<input id="customer-repeat" name="repeat" type="password" autoComplete="new-password" minLength={12} maxLength={128} required disabled={disabled || pending} /></label><p className="customer-form__hint">{t("Dane wykorzystujemy do obsługi konta. Przeczytaj")} <Link href="/polityka-prywatnosci">{t("politykę prywatności")}</Link>.</p></> : null}
    {error ? <p role="alert" className="customer-form__error">{t(error)}</p> : null}
    <button className="button button--primary" type="submit" disabled={disabled || pending}>{t(pending ? "Proszę czekać…" : register ? "Utwórz konto" : "Zaloguj się")}</button>
  </form>;
}

export function CustomerSignOut() {
  const { t, locale } = useTranslation();
  const ready = useSyncExternalStore(subscribe, readySnapshot, serverSnapshot);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return <div><button className="button button--secondary" disabled={!ready || pending} onClick={async () => {
    setPending(true); setError("");
    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      if (!response.ok) throw new Error("signout");
      // Discard authenticated page state after the session has been revoked.
      window.location.assign(localizeHref("/konto/logowanie", locale));
    } catch { setError("Nie udało się wylogować. Spróbuj ponownie."); }
    finally { setPending(false); }
  }}>{t(pending ? "Wylogowywanie…" : "Wyloguj się")}</button>{error ? <p role="alert">{t(error)}</p> : null}</div>;
}
