import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { AnalyticsView } from "@/components/analytics-view";
import { GalleryCoverflow } from "@/components/gallery-coverflow";
import { ButtonLink, Container, CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { getPublishedGallery } from "@/lib/gallery/public";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({
  title: "Galeria pola",
  description: "Poznaj strefy i charakter terenowego pola Paintball Strefa 29 w Czaplach.",
  alternates: { canonical: "/galeria" },
}, "/galeria");
}

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ filtr?: string }>;
}) {
  const { t } = await getTranslator();
  const params = await searchParams;
  const galleryPhotos = await getPublishedGallery();

  return (
    <>
      <PageHero
        eyebrow={t("Galeria pola")}
        title={<>{t("Zobacz przestrzeń. ")}<em>{t("Zaplanuj ruch.")}</em></>}
        lead={t("Każda strefa ma inny rytm: otwarte podejście, ciasne okopy, wysoki punkt obserwacyjny i finał przy rakiecie V2.")}
      >
        <ButtonLink href="/rezerwacja">{t("Zarezerwuj termin")}</ButtonLink>
        <ButtonLink href="/oferta" variant="ghost">{t("Poznaj atrakcje")}</ButtonLink>
      </PageHero>

      <section className="section section--paper">
        <Container>
          <SectionHeading
            eyebrow={t("Autentyczny obraz pola")}
            title={t("Miejsca, które tworzą scenariusz.")}
            body={t("Okopy, osłona w lesie i punkt przy rakiecie V2. Tak wygląda teren, na którym rozgrywa się scenariusz.")}
          />
          <GalleryCoverflow photos={galleryPhotos} empty={params.filtr === "pusta"} />
          <AnalyticsView event="gallery_view" />
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
