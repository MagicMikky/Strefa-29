import { describe, expect, it } from "vitest";

import { fallbackBusiness } from "@/lib/business/model";
import { validateOnlineBooking } from "./model";

const settings = fallbackBusiness().settings;
const now = new Date("2026-11-14T10:00:00Z");
const valid = { date: "2026-11-21", slot: "12:00", players: 8, privateSlot: true, name: "Anna Test", phone: "577 203 783", email: "ANNA@example.com", privacyAccepted: true, rentalRulesAccepted: true, minorsStatementAccepted: true };

describe("online booking validation", () => {
  it("accepts the published slots and normalizes contact data", () => {
    const result = validateOnlineBooking(valid, settings, now);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.email).toBe("anna@example.com");
  });

  it.each(["rentalRulesAccepted", "minorsStatementAccepted"] as const)("requires explicit acceptance of %s", (field) => {
    for (const value of [undefined, false, "true"]) {
      const result = validateOnlineBooking({ ...valid, [field]: value }, settings, now);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.errors[field]).toBeTruthy();
    }
  });

  it("rejects stale dates, unconfigured times, undersized groups and missing email", () => {
    const result = validateOnlineBooking({ ...valid, date: "2026-11-13", slot: "09:00", players: 7, email: "", privacyAccepted: false }, settings, now);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors)).toEqual(expect.arrayContaining(["date", "slot", "players", "email", "privacyAccepted"]));
  });
});
