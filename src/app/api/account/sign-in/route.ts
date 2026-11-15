import { getAuth, isAuthConfigured } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { loginProblem, normalizeLogin } from "@/lib/staff/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const error = (status: number) => Response.json({ message: status === 503 ? "Logowanie jest chwilowo niedostępne." : "Nieprawidłowy login, e-mail lub hasło." }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!isAuthConfigured()) return error(503);
  if (!request.headers.get("content-type")?.includes("application/json")) return error(415);
  // Bound the request before parsing; passwords and request bodies are never logged.
  const reader = request.body?.getReader();
  if (!reader) return error(400);
  let body = "";
  const decoder = new TextDecoder();
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) { await reader.cancel(); return error(413); }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    let source: unknown;
    try { source = JSON.parse(body); } catch { return error(400); }
    if (!source || typeof source !== "object") return error(400);
    const { identity, password } = source as Record<string, unknown>;
    if (typeof identity !== "string" || typeof password !== "string" || identity.length > 254 || password.length > 128) return error(400);
    const value = identity.trim().toLowerCase();
    let email = value;
    let missing = false;
    if (!value.includes("@")) {
      if (loginProblem(value)) return error(401);
      const user = await getPrisma().user.findUnique({ where: { login: normalizeLogin(value) }, select: { email: true } });
      missing = !user;
      // Unknown logins still go through password authentication and its rate limit.
      email = user?.email ?? `${randomUUID()}@nonexistent.invalid`;
    }
    const url = new URL(request.url);
    url.pathname = "/api/auth/sign-in/email";
    url.search = "";
    const headers = new Headers(request.headers);
    headers.delete("content-length");
    // Use the HTTP handler so Better Auth's origin checks and rate limit remain active.
    const response = await getAuth().handler(new Request(url, { method: "POST", headers, body: JSON.stringify({ email, password }) }));
    return missing && response.status !== 429 ? error(401) : response;
  } catch { return error(503); }
}
import { randomUUID } from "node:crypto";

