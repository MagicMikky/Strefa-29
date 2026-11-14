import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CustomerSignOut } from "@/components/customer-auth-form";
import { getAuth, isAuthConfigured } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { isStaffRole } from "@/lib/staff/permissions";

export default async function CustomerAccountPage() {
  if (!isAuthConfigured()) redirect("/konto/logowanie");
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/konto/logowanie");
  const user = await getPrisma().user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true, status: true, role: true } });
  if (!user || user.status !== "active") redirect("/konto/logowanie");
  return <><h2>Witaj, {user.name}!</h2><p>Jesteś zalogowany jako <strong>{user.email}</strong>.</p><Link className="button button--primary" href="/rezerwacja">Przejdź do rezerwacji</Link>{isStaffRole(user.role) ? <p><Link href="/panel">Przejdź do panelu pracownika →</Link></p> : null}<CustomerSignOut /></>;
}
