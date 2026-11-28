import { describe, expect, it } from "vitest";
import { dictionaries, formatMessage } from "./shared";
import { locales, localizeHref, localeFromPath, stripLocale } from "./config";

describe("additional language coverage", () => {
  for (const locale of ["de", "fr", "it", "nb"] as const) {
    it(`${locale} covers all existing public messages`, () => {
      const missing = Object.keys(dictionaries.en).filter(key => !dictionaries[locale][key]?.trim());
      expect(missing).toEqual([]);
      expect(formatMessage(locale, "Your group must have {min}–{max} people.", { min: 8, max: 50 })).toMatch(/8.*50/);
      expect(formatMessage(locale, "Your group must have {min}–{max} people.", { min: 8, max: 50 })).not.toContain("Your group");
    });
  }
  it("switches between all prefixes without duplicating them or modifying private endpoints", () => {
    for (const from of locales) for (const to of locales) {
      const source = localizeHref("/rezerwacja?gracze=12#calendar", from);
      expect(localizeHref(source, to)).toBe(localizeHref("/rezerwacja?gracze=12#calendar", to));
      expect(localeFromPath(source)).toBe(from);
      expect(stripLocale(source)).toBe("/rezerwacja?gracze=12#calendar");
      for (const privatePath of ["/api/bookings", "/panel", "/dokumenty/zgoda.pdf"]) expect(localizeHref(privatePath, to)).toBe(privatePath);
    }
    expect(stripLocale("/nb?x=1")).toBe("/?x=1");
    expect(localeFromPath("/nbother")).toBe("pl");
  });
});
