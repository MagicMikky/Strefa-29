import { describe, expect, it, vi } from "vitest";

import { sendAcceptedBookingEmail } from "./email";

describe("accepted booking email", () => {
  it("sends only the approved slot with a stable provider idempotency key", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 200 }));
    const result = await sendAcceptedBookingEmail({ id: "booking-1", date: "2026-12-12", slot: "12:00", players: 8, privateSlot: true, contactEmail: "client@example.invalid" }, { apiKey: "test-key", from: "bookings@example.invalid" }, send);
    expect(result).toBe(true);
    const [url, options] = send.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect((options?.headers as Record<string, string>)["Idempotency-Key"]).toBe("booking-confirmed-booking-1");
    const body = JSON.parse(String(options?.body));
    expect(body.to).toEqual(["client@example.invalid"]);
    expect(body.text).toContain("2026-12-12, godz. 12:00");
    expect(body.text).not.toContain("test-key");
  });
});
