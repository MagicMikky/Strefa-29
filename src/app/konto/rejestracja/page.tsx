import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import Link from "@/components/localized-link";
import { CustomerAuthForm } from "@/components/customer-auth-form";
import { isAuthConfigured } from "@/lib/auth";

export default async function CustomerRegisterPage() {
  const { t } = await getTranslator();
  const configured = isAuthConfigured();
  return <><h2>{t("Załóż konto klienta")}</h2><p>{t("Wybierz login i podaj swoje dane.")}</p>{!configured ? <p role="alert">{t("Rejestracja jest chwilowo niedostępna.")}</p> : null}<CustomerAuthForm register disabled={!configured} /><p>{t("Masz już konto? ")}<Link href="/konto/logowanie">{t("Zaloguj się")}</Link></p></>;
}

export async function generateMetadata() { return localizedMetadata({title: "Rejestracja"}, "/konto/rejestracja"); }
