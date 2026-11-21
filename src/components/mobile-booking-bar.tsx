"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";

export function MobileBookingBar() {
  const pathname = usePathname();
  const [state, setState] = useState({ pathname: "", visible: false });
  const eligible = ["/", "/oferta", "/cennik", "/galeria", "/dla-kogo", "/faq", "/kontakt", "/dojazd"].includes(pathname);

  useEffect(() => {
    if (!eligible) return;
    const hero = document.querySelector(".home-hero, .page-hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      setState({ pathname, visible: !entry.isIntersecting && entry.boundingClientRect.top < 0 });
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [pathname, eligible]);

  if (!eligible || state.pathname !== pathname || !state.visible) return null;
  return <aside className="mobile-booking-bar" aria-label="Szybka rezerwacja"><Link className="button button--primary" href="/rezerwacja">Zarezerwuj termin <Icon name="arrow" width={18} height={18} /></Link></aside>;
}
