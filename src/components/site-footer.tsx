"use client";

import { useTranslation } from "@/components/locale-provider";
import Link from "@/components/localized-link";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { mainNavigation, visitNavigation } from "@/data/site";
import { formatBusinessAddress, type BusinessBundle } from "@/lib/business/model";

export function SiteFooter({ business }: { business: BusinessBundle }) {
  const { t } = useTranslation();
  return (
    <footer className="site-footer">
      <div className="site-footer__paint" aria-hidden="true" />
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logo light />
          <p>{t("Terenowa rozgrywka, mocne scenariusze i przestrzeń, w której drużyna naprawdę musi działać razem.")} </p>
          <div className="status-pill"><span />{t("Rezerwacje przyjmujemy online")}</div>
        </div>
        <div>
          <p className="footer-title">{t("Odkrywaj")}</p>
          <ul className="footer-links">
            {mainNavigation.map((item) => (
              <li key={item.href}><Link href={item.href}>{t(item.label)}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-title">{t("Przygotuj wizytę")}</p>
          <ul className="footer-links">
            {visitNavigation.map((item) => (
              <li key={item.href}><Link href={item.href}>{t(item.label)}</Link></li>
            ))}
          </ul>
        </div>
        <div className="site-footer__contact">
          <p className="footer-title">{t("Kontakt")}</p>
          <p><Icon name="map" width={19} height={19} /> {formatBusinessAddress(business.profile)}</p>
          <p><Icon name="clock" width={19} height={19} /> {t(business.contact.hours)}</p>
          {business.contact.phoneHref ? (
            <p><a href={business.contact.phoneHref}>{business.contact.phoneDisplay}</a></p>
          ) : null}
          <Link className="footer-route" href="/kontakt">{t("Dane kontaktowe")} <Icon name="arrow" width={17} height={17} /></Link>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <p>© {new Date().getFullYear()} {business.profile.tradeName}</p>
        <p className="site-footer__notice">{t("Rezerwacja zajmuje termin; wizytę potwierdza pracownik.")}</p>
        <div>
          <Link href="/polityka-prywatnosci">{t("Prywatność")}</Link>
          <Link href="/cookies">{t("Cookies")}</Link>
          <Link href="/konto">{t("Moje konto")}</Link>
          <Link href="/panel/logowanie">{t("Panel pracownika")}</Link>
        </div>
      </div>
    </footer>
  );
}
