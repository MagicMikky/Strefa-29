import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

describe("language proxy", () => {
  it("derives the locale from the path instead of client headers", () => {
    const result = proxy(new NextRequest("http://localhost:3000/fr/rezerwacja", { headers: { "x-strefa-locale": "de" } }));
    expect(result.headers.get("Content-Language")).toBe("fr");
    expect(result.headers.get("x-middleware-request-x-strefa-locale")).toBe("fr");
  });
  it("keeps every localized account private and redirects staff aliases", () => {
    for (const language of ["en", "de", "fr", "it", "nb"]) {
      const account = proxy(new NextRequest(`http://localhost:3000/${language}/konto`));
      expect(account.headers.get("Cache-Control")).toContain("no-store");
      expect(account.headers.get("X-Robots-Tag")).toContain("noindex");
      const staff = proxy(new NextRequest(`http://localhost:3000/${language}/panel`));
      expect(new URL(staff.headers.get("location")!).pathname).toBe("/panel");
    }
    const guarded = proxy(new NextRequest("http://localhost:3000/panel"));
    expect(new URL(guarded.headers.get("location")!).pathname).toBe("/panel/logowanie");
  });
});
