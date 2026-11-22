"use client";

import { useTranslation } from "@/components/locale-provider";


import Link from "@/components/localized-link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { localizeHref, stripLocale } from "@/lib/i18n/shared";
import { mainNavigation } from "@/data/site";

export function SiteHeader({ addressLabel }: { addressLabel: string }) {
  const { t, locale } = useTranslation();
  const pathname = usePathname();
  const [menuState, setMenuState] = useState({ open: false, pathname });
  const [nickname, setNickname] = useState<string | null>(null);
  const open = menuState.open && menuState.pathname === pathname;
  const accountLabel = nickname ? `${t("Zalogowany jako")} ${nickname}` : t("Moje konto");

  useEffect(() => {
    const controller = new AbortController();

    async function updateNickname() {
      try {
        const response = await fetch("/api/account/header", { signal: controller.signal, cache: "no-store" });
        const data = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setNickname(typeof data?.nickname === "string" ? data.nickname : null);
      } catch {
        if (!controller.signal.aborted) setNickname(null);
      }
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) void updateNickname();
    }

    void updateNickname();
    window.addEventListener("pageshow", onPageShow);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pathname]);

  useEffect(() => {
    document.body.dataset.menuOpen = open ? "true" : "false";
    return () => {
      delete document.body.dataset.menuOpen;
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="site-header__main container">
        <div className="site-header__brand">
          <Logo />
        </div>
        <nav className="desktop-nav" aria-label={t("Główna nawigacja")}>
          {mainNavigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={stripLocale(pathname) === item.href ? "page" : undefined}>
              {t(item.label)}
            </Link>
          ))}
        </nav>
        <Link className="site-header__address" href="/dojazd" title={addressLabel}>{t("Gdzie jesteśmy")} </Link>
        <Link className="site-header__account" href="/konto" title={nickname ? accountLabel : undefined}>
          {nickname ? <><span>{t("Zalogowany jako")}</span>{" "}<strong>{nickname}</strong></> : accountLabel}
        </Link>
        <Link className="button button--header" href="/rezerwacja">
          <span>{t("Zarezerwuj termin")}</span><Icon name="arrow" width={18} height={18} />
        </Link>
        <nav className="language-switch" aria-label={t("Język strony")}>
          {(["pl", "en"] as const).map((language) => (
            <a key={language} href={localizeHref(stripLocale(pathname), language)}
              hrefLang={language} lang={language} aria-label={language === "pl" ? "PL — Polski" : "EN — English"}
              aria-current={locale === language ? "true" : undefined}
              onClick={(event) => { event.currentTarget.href = localizeHref(stripLocale(pathname), language) + window.location.search + window.location.hash; }}>
              {language.toUpperCase()}
            </a>
          ))}
        </nav>
        <button
          className="menu-toggle"
          type="button"
          aria-label={open ? t("Zamknij menu") : t("Otwórz menu")}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setMenuState({ open: !open, pathname })}
        >
          <Icon name={open ? "close" : "menu"} width={24} height={24} />
        </button>
      </div>
      <div className={`mobile-menu${open ? " mobile-menu--open" : ""}`} id="mobile-menu">
        <nav aria-label={t("Nawigacja mobilna")}>
          {mainNavigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={stripLocale(pathname) === item.href ? "page" : undefined}>
              {t(item.label)}<Icon name="arrow" width={20} height={20} />
            </Link>
          ))}
          <Link href="/dojazd">{t("Gdzie jesteśmy")}<Icon name="arrow" width={20} height={20} /></Link>
          <Link href="/konto"><span className="mobile-menu__account-label">{nickname ? accountLabel : t("Logowanie i rejestracja")}</span><Icon name="arrow" width={20} height={20} /></Link>
          <Link href="/faq">{t("FAQ")}<Icon name="arrow" width={20} height={20} /></Link>
          <Link className="mobile-menu__cta" href="/rezerwacja">{t("Zarezerwuj termin")} <Icon name="arrow" width={20} height={20} />
          </Link>
        </nav>
        <p>{t("Wybrany termin jest zajęty po zapisaniu rezerwacji; wizytę potwierdza pracownik.")}</p>
      </div>
    </header>
  );
}
