"use client";

import { useTranslation } from "@/components/locale-provider";
import type { ReactNode } from "react";
import { Container, PageHero } from "@/components/ui";

export function LegalPage({
  eyebrow,
  title,
  lead,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  updated: string;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <>
      <PageHero eyebrow={t(eyebrow)} title={t(title)} lead={t(lead)} />
      <section className="section section--paper">
        <Container className="legal-layout">
          <aside>
            <p className="eyebrow">{t("Status dokumentu")}</p>
            <strong>{t(updated)}</strong>
            <p>{t("Treść robocza wymaga zatwierdzenia właściciela i doradcy prawnego przed publikacją.")}</p>
          </aside>
          <article className="legal-copy">{typeof children === "string" ? t(children) : children}</article>
        </Container>
      </section>
    </>
  );
}
