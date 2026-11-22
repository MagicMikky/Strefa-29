import { describe, expect, it } from "vitest";
import { localizeHref, stripLocale, translator } from "./shared";
describe("public languages", () => {
  it("preserves queries and leaves staff, API and documents unlocalized", () => {
    expect(localizeHref("/rezerwacja?data=2027-01-12#calendar", "en")).toBe("/en/rezerwacja?data=2027-01-12#calendar");
    for (const path of ["/panel", "/api/bookings", "/dokumenty/zgoda.pdf", "https://example.com"]) expect(localizeHref(path, "en")).toBe(path);
    expect(localizeHref("/en/rezerwacja", "pl")).toBe("/rezerwacja");
    expect(stripLocale("/en")).toBe("/");
  });
  it("preserves spacing around inline translations and original custom text", () => {
    expect(translator("en")(" Zarezerwuj termin ")).toBe(" Book a slot ");
    expect(translator("pl")(" Zarezerwuj termin ")).toBe(" Zarezerwuj termin ");
    expect(translator("en")("Custom CMS copy")).toBe("Custom CMS copy");
  });
});

