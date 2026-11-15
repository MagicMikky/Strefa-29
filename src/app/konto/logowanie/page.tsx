import Link from "next/link";
import { CustomerAuthForm } from "@/components/customer-auth-form";
import { isAuthConfigured } from "@/lib/auth";

export default function CustomerLoginPage() {
  const configured = isAuthConfigured();
  return <><h2>Logowanie</h2><p>Podaj login lub e-mail oraz hasło do swojego konta.</p>{!configured ? <p role="alert">Logowanie jest chwilowo niedostępne.</p> : null}<CustomerAuthForm disabled={!configured} /><p>Nie masz konta? <Link href="/konto/rejestracja">Zarejestruj się</Link></p><Link className="customer-account__staff" href="/panel/logowanie">Logowanie pracownika →</Link></>;
}
