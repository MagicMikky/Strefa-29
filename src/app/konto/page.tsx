import { getTranslator } from "@/lib/i18n/server";
import { localizeHref } from "@/lib/i18n/shared";
import Link from "@/components/localized-link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CustomerSignOut } from "@/components/customer-auth-form";
import { getAuth, isAuthConfigured } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { isStaffRole } from "@/lib/staff/permissions";

export default async function CustomerAccountPage() {
  const { t, locale } = await getTranslator();
  if (!isAuthConfigured()) redirect(localizeHref("/konto/logowanie", locale));
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session?.user) redirect(localizeHref("/konto/logowanie", locale));
  const user = await getPrisma().user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true, status: true, role: true } });
  if (!user || user.status !== "active") redirect(localizeHref("/konto/logowanie", locale));
  return <><h2>{t("Witaj, ")}{user.name}!</h2><p>{t("Jesteś zalogowany jako ")}<strong>{user.email}</strong>.</p><Link className="button button--primary" href="/rezerwacja">{t("Przejdź do rezerwacji")}</Link>{isStaffRole(user.role) ? <p><Link href="/panel">{t("Przejdź do panelu pracownika →")}</Link></p> : null}<CustomerSignOut /></>;
}
