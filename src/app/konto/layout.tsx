import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Konto klienta", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <section className="customer-account container"><div className="customer-account__intro"><p className="eyebrow">Paintball Strefa 29</p><h1>Twoje konto</h1><p>Zaloguj się lub dołącz do Strefy 29.</p></div><div className="customer-account__card">{children}</div></section>;
}
