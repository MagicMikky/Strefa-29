import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import Link from "@/components/localized-link";
import { CustomerAuthForm } from "@/components/customer-auth-form";
import { isAuthConfigured } from "@/lib/auth";

export default async function CustomerLoginPage() {
  const { t } = await getTranslator();
  const configured = isAuthConfigured();
  return <><h2>{t("Logowanie")}</h2><p>{t("Podaj login lub e-mail oraz hasło do swojego konta.")}</p>{!configured ? <p role="alert">{t("Logowanie jest chwilowo niedostępne.")}</p> : null}<CustomerAuthForm disabled={!configured} /><p>{t("Nie masz konta? ")}<Link href="/konto/rejestracja">{t("Zarejestruj się")}</Link></p><Link className="customer-account__staff" href="/panel/logowanie">{t("Logowanie pracownika →")}</Link></>;
}

export async function generateMetadata() { return localizedMetadata({title: "Logowanie"}, "/konto/logowanie"); }
