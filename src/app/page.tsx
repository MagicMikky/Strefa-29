import { getTranslator, localizedMetadata } from "@/lib/i18n/server";
import { localizeHref } from "@/lib/i18n/shared";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/localized-link";
import { FaqList, MissionPanel, PackageCard } from "@/components/content";
import { Icon } from "@/components/icons";
import { ButtonLink, Container, CtaBand, Eyebrow, SectionHeading, TacticalMark } from "@/components/ui";
import { audiences, eventTypeForAudience } from "@/data/site";
import type { GalleryPhoto } from "@/data/gallery";
import { warsawDate } from "@/lib/availability/model";
import { getPublicBusiness } from "@/lib/business/public";
import { attractionsForDisplay, packagesForDisplay } from "@/lib/content/model";
import { getPublishedSiteCopy } from "@/lib/content/public";
import { getPublishedGallery } from "@/lib/gallery/public";

// Date constraints and published group settings must be fresh for each visit.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return localizedMetadata({
  alternates: { canonical: "/" },
}, "/");
}

function leadPhoto(photos: readonly GalleryPhoto[]) {
  return photos.find((photo) => photo.id === "okopy" || photo.src.includes("okopy")) ?? photos[0];
}

export default async function HomePage() {
  const { t, locale } = await getTranslator();
  const [copy, galleryPhotos, business] = await Promise.all([
    getPublishedSiteCopy(),
    getPublishedGallery(),
    getPublicBusiness(),
  ]);
  const attractions = attractionsForDisplay(copy);
  const packages = packagesForDisplay(copy);
  const faqItems = copy.faq;
  const hero = leadPhoto(galleryPhotos);
  const frames = galleryPhotos.slice(0, 3);

  return (
    <>
      <section className="home-hero">
        <Container className="home-hero__inner">
          <div className="home-hero__copy">
            <div className="home-hero__kicker">
              <Image className="home-hero__mark" src="/strefa29-crest.png" alt="" width={112} height={112} />
              <Eyebrow light>{t("Paintball terenowy · Czaple")}</Eyebrow>
            </div>
            <h1>{t("Więcej niż gra.")}<br /><em>{t("Wejdź do ")}<span className="home-hero__brand-name">{t("Strefy 29.")}</span></em></h1>
            <p>{t(" Zbierz ekipę, zostaw codzienność za sobą. Paintball w Czaplach — około 20 minut od centrum Gdańska. ")}</p>
            <div className="button-row">
              <ButtonLink href="/rezerwacja">{t("Zarezerwuj termin")}</ButtonLink>
              <ButtonLink href="/oferta" variant="ghost">{t("Poznaj nasze pole")}</ButtonLink>
            </div>
            <p className="home-hero__disclaimer"><Icon name="shield" width={17} height={17} />{t(" Rezerwacja zajmuje termin. Wizytę potwierdzi pracownik e-mailem.")}</p>
          </div>
          <div className="home-hero__visual">
            {hero ? (
              <figure className="home-hero__frame">
                <Image
                  src={hero.src}
                  alt={t(hero.alt)}
                  width={hero.width}
                  height={hero.height}
                  sizes="(max-width: 760px) 100vw, 70vw"
                  preload
                />
                <figcaption>{t(hero.label)}</figcaption>
              </figure>
            ) : (
              <TacticalMark />
            )}
          </div>
        </Container>
      </section>

      <section className="home-quick" aria-label={t("Szybki wybór terminu")}>
        <Container className="home-quick__inner">
          <div><h2>{t("Twoja ekipa. Wasz termin.")}</h2><p>{business.settings.minPlayersPerBooking}–{business.settings.maxPlayersPerSlot}{t(" osób · domyślnie na wyłączność")}</p></div>
          <form action={localizeHref("/rezerwacja", locale)} method="get">
            <label>{t("Data gry")}<input name="data" type="date" min={warsawDate()} required /></label>
            <label>{t("Liczba graczy")}<input name="gracze" type="number" min={business.settings.minPlayersPerBooking} max={business.settings.maxPlayersPerSlot} defaultValue={business.settings.minPlayersPerBooking} required /></label>
            <button className="button button--primary" type="submit">{t("Sprawdź dostępność ")}<Icon name="arrow" width={18} height={18} /></button>
          </form>
        </Container>
      </section>

      <section className="section section--sand home-gallery-section">
        <Container>
          <div className="heading-row">
            <SectionHeading
              eyebrow={t("Poznaj Strefę 29")}
              title={t("Tutaj zaczyna się rozgrywka.")}
              body={t("Poznaj pole Strefy 29. Prawdziwe zdjęcia terenu, na którym spotkamy się podczas gry.")}
            />
            <Link className="text-link" href="/galeria">{t("Zobacz całą galerię ")}<Icon name="arrow" width={18} height={18} /></Link>
          </div>
          {frames.length > 0 ? (
            <div className="home-frames">
              {frames.map((photo) => (
                <figure key={photo.id}>
                  <Image
                    src={photo.src}
                    alt={t(photo.alt)}
                    width={photo.width}
                    height={photo.height}
                    sizes="(max-width: 760px) 92vw, 360px"
                  />
                  <figcaption>{t(photo.title)}</figcaption>
                </figure>
              ))}
            </div>
          ) : null}
        </Container>
      </section>

      <section className="section section--paper home-terrain-section">
        <Container>
          <div className="heading-row">
            <SectionHeading
              eyebrow={t("To nie jest płaskie boisko")}
              title={t("Teren, który wymusza taktykę.")}
              body={t("Każdy element pola daje inne możliwości. Znajdź osłonę, utrzymaj pozycję i komunikuj się, zanim zrobi to druga drużyna.")}
            />
            <Link className="text-link" href="/oferta">{t("Poznaj pełną ofertę ")}<Icon name="arrow" width={18} height={18} /></Link>
          </div>
          <ul className="terrain-list">
            {attractions.map((item) => (
              <li key={t(item.title)}>
                <Icon name={item.icon as Parameters<typeof Icon>[0]["name"]} width={28} height={28} />
                <div>
                  <h3>{t(item.title)}</h3>
                  <p>{t(item.description)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="section section--dark mission-section">
        <Container className="split split--mission">
          <div>
            <SectionHeading
              eyebrow={t("Misja specjalna")}
              title={t("Rakieta V2 zmienia finał gry.")}
              body={t("Jedna drużyna próbuje uruchomić sekwencję. Druga ma dziesięć minut, by przerwać odliczanie. Ostatnie chwile rozgrywki wymagają chłodnej głowy i dobrego podziału ról.")}
              light
            />
            <ul className="check-list check-list--light">
              <li><Icon name="check" width={18} height={18} />{t(" aktywacja przez utrzymanie pozycji")}</li>
              <li><Icon name="check" width={18} height={18} />{t(" wyraźne odliczanie do finału")}</li>
              <li><Icon name="check" width={18} height={18} />{t(" scenariusz oparty na współpracy")}</li>
            </ul>
            <ButtonLink href="/oferta#rakieta-v2" variant="ghost">{t("Jak działa scenariusz")}</ButtonLink>
          </div>
          <MissionPanel />
        </Container>
      </section>

      <section className="section section--cream home-packages-section">
        <Container>
          <SectionHeading
            eyebrow={t("Wybierz poziom wejścia")}
            title={t("Pakiet dopasowany do tempa ekipy.")}
            body={t("Warianty opisują charakter gry. Zawartość, cenę i dodatki potwierdzi obsługa przed wizytą.")}
            align="center"
          />
          <div className="package-grid">
            {packages.map((item) => <PackageCard key={item.id} item={item} />)}
          </div>
          <p className="section-footnote">{t("Cenę ustala obsługa przed potwierdzeniem wizyty. Strona nie pobiera płatności online.")}</p>
        </Container>
      </section>

      <section className="section section--paper home-audiences-section">
        <Container>
          <SectionHeading
            eyebrow={t("Jeden teren, różne okazje")}
            title={t("Zbierz ludzi. Resztę dopasujemy.")}
            body={t("Inaczej wygląda pierwsza gra ze znajomymi, inaczej integracja firmy. Zarezerwuj termin, a szczegóły grupy uzgodnisz z obsługą.")}
          />
          <div className="audience-list">
            {audiences.map((item) => (
              <Link key={item.slug} href={`/rezerwacja?wydarzenie=${eventTypeForAudience(item.slug)}`}>
                <span>{item.number}</span>
                <div><h3>{t(item.title)}</h3><p>{t(item.description)}</p></div>
                <Icon name="arrow" width={23} height={23} />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="section section--sand home-faq-section">
        <Container className="faq-preview">
          <div>
            <SectionHeading
              eyebrow={t("Przed kontaktem")}
              title={t("Najczęstsze pytania")}
              body={t("Nie znalazłeś odpowiedzi? Zadzwoń do obsługi albo wybierz termin w kalendarzu.")}
            />
            <ButtonLink href="/faq" variant="secondary">{t("Wszystkie odpowiedzi")}</ButtonLink>
          </div>
          <FaqList items={faqItems} limit={4} />
        </Container>
      </section>

      <CtaBand
        phoneHref={business.contact.phoneHref || undefined}
        phoneLabel={business.contact.phoneDisplay || undefined}
      />
    </>
  );
}
