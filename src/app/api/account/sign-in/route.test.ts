import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUnique, handler } = vi.hoisted(() => ({ findUnique: vi.fn(), handler: vi.fn() }));
vi.mock("@/lib/auth", () => ({ isAuthConfigured: () => true, getAuth: () => ({ handler }) }));
vi.mock("@/lib/prisma", () => ({ getPrisma: () => ({ user: { findUnique } }) }));
import { POST } from "./route";

const request = (identity: string) => new Request("http://localhost:3000/api/account/sign-in", { method: "POST", headers: { "content-type": "application/json", origin: "http://localhost:3000" }, body: JSON.stringify({ identity, password: "example-password-123" }) });
beforeEach(() => { vi.resetAllMocks(); handler.mockResolvedValue(new Response(null, { status: 200 })); });

describe("login or email", () => {
  it("resolves normalized login and preserves authentication origin checks", async () => {
    findUnique.mockResolvedValue({ email: "stored@example.com" });
    expect((await POST(request(" Kopik1230 "))).status).toBe(200);
    expect(findUnique).toHaveBeenCalledWith({ where: { login: "kopik1230" }, select: { email: true } });
    const forwarded: Request = handler.mock.calls[0][0];
    expect(forwarded.url).toBe("http://localhost:3000/api/auth/sign-in/email");
    expect(forwarded.headers.get("origin")).toBe("http://localhost:3000");
    expect((await forwarded.json()).email).toBe("stored@example.com");
  });
  it("preserves email authentication for accounts without a login", async () => {
    expect((await POST(request("OLD@EXAMPLE.COM"))).status).toBe(200);
    expect(findUnique).not.toHaveBeenCalled();
    expect((await handler.mock.calls[0][0].json()).email).toBe("old@example.com");
  });
  it("does not authenticate an unknown login and retains rate limiting", async () => {
    findUnique.mockResolvedValue(null);
    expect((await POST(request("unknown"))).status).toBe(401);
    expect(handler).toHaveBeenCalledOnce();
    handler.mockResolvedValue(new Response(null, { status: 429 }));
    expect((await POST(request("unknown"))).status).toBe(429);
  });
  it("rejects invalid logins without exposing details", async () => {
    const response = await POST(request("bad login"));
    expect(response.status).toBe(401);
    expect(findUnique).not.toHaveBeenCalled();
    expect(await response.text()).not.toContain("example-password-123");
  });
});
