import { headers } from "next/headers";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslator, localizedMetadata } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({ title: "Konto klienta", robots: { index: false, follow: false } }, (await headers()).get("x-strefa-pathname") ?? "/konto");
}
export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const { t } = await getTranslator();
  return <section className="customer-account container"><div className="customer-account__intro"><p className="eyebrow">Paintball Strefa 29</p><h1>{t("Twoje konto")}</h1><p>{t("Zaloguj się lub dołącz do Strefy 29.")}</p></div><div className="customer-account__card">{children}</div></section>;
}
