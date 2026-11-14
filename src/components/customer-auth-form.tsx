"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function CustomerAuthForm({ register = false, disabled = false }: { register?: boolean; disabled?: boolean }) {
  const router = useRouter();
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
      const response = await fetch(`/api/auth/${register ? "sign-up" : "sign-in"}/email`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(form.get("email") ?? "").trim().toLowerCase(), password, ...(register ? { name: String(form.get("name") ?? "").trim() } : {}) }),
      });
      if (!response.ok) {
        setError(response.status === 429 ? "Zbyt wiele prób. Spróbuj ponownie za kilka minut." : register ? "Nie udało się utworzyć konta. Sprawdź dane lub zaloguj się, jeśli masz już konto." : "Nieprawidłowy e-mail lub hasło albo konto jest zablokowane.");
        return;
      }
      router.replace("/konto");
      router.refresh();
    } catch { setError("Połączenie jest chwilowo niedostępne. Spróbuj ponownie."); }
    finally { setPending(false); }
  }
  return <form className="customer-form" onSubmit={submit}>
    {register ? <label htmlFor="customer-name">Imię<input id="customer-name" name="name" autoComplete="given-name" minLength={2} maxLength={100} required disabled={disabled || pending} /></label> : null}
    <label htmlFor="customer-email">E-mail<input id="customer-email" name="email" type="email" autoComplete="email" maxLength={254} required disabled={disabled || pending} /></label>
    <label htmlFor="customer-password">Hasło<input id="customer-password" name="password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={register ? 12 : undefined} maxLength={128} required disabled={disabled || pending} aria-describedby={register ? "password-help" : undefined} /></label>
    {register ? <><p id="password-help" className="customer-form__hint">Co najmniej 12 znaków.</p><label htmlFor="customer-repeat">Powtórz hasło<input id="customer-repeat" name="repeat" type="password" autoComplete="new-password" minLength={12} maxLength={128} required disabled={disabled || pending} /></label><p className="customer-form__hint">Dane wykorzystujemy do obsługi konta. Przeczytaj <Link href="/polityka-prywatnosci">politykę prywatności</Link>.</p></> : null}
    {error ? <p role="alert" className="customer-form__error">{error}</p> : null}
    <button className="button button--primary" type="submit" disabled={disabled || pending}>{pending ? "Proszę czekać…" : register ? "Utwórz konto" : "Zaloguj się"}</button>
  </form>;
}

export function CustomerSignOut() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return <div><button className="button button--secondary" disabled={pending} onClick={async () => {
    setPending(true); setError("");
    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      if (!response.ok) throw new Error("signout");
      router.replace("/konto/logowanie"); router.refresh();
    } catch { setError("Nie udało się wylogować. Spróbuj ponownie."); }
    finally { setPending(false); }
  }}>{pending ? "Wylogowywanie…" : "Wyloguj się"}</button>{error ? <p role="alert">{error}</p> : null}</div>;
}
