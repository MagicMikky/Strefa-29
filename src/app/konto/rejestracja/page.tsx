import Link from "next/link";
import { CustomerAuthForm } from "@/components/customer-auth-form";
import { isAuthConfigured } from "@/lib/auth";

export default function CustomerRegisterPage() {
  const configured = isAuthConfigured();
  return <><h2>Załóż konto klienta</h2><p>Wystarczą imię, e-mail i hasło.</p>{!configured ? <p role="alert">Rejestracja jest chwilowo niedostępna.</p> : null}<CustomerAuthForm register disabled={!configured} /><p>Masz już konto? <Link href="/konto/logowanie">Zaloguj się</Link></p></>;
}
