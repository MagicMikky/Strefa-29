import { createHmac } from "node:crypto";

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { fallbackBusiness } from "@/lib/business/model";
import { readPublished } from "@/lib/business/store";
import { requestOnlineBooking } from "@/lib/confirmed-slots/store";
import { getRateLimitSalt } from "@/lib/inquiries/config";
import { validateOnlineBooking } from "@/lib/online-booking/model";
import { getPrisma } from "@/lib/prisma";
import { consumeInquiryRateLimit } from "@/lib/rate-limit";
import { fallbackSchedule } from "@/lib/schedule/model";
import { readScheduleSlot } from "@/lib/schedule/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const unavailable = "Rezerwacja jest chwilowo niedostępna. Spróbuj ponownie lub zadzwoń do obsługi.";
const response = (status: number, body: object) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

function sameOrigin(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const submitted = new URL(origin);
    const requestUrl = new URL(request.url);
    const host = request.headers.get("host");
    return submitted.origin === requestUrl.origin || (host !== null && submitted.host === host);
  } catch { return false; }
}

async function limitedJson(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length") ?? 0) > 4096 || !request.body) throw new Error("body");
  const reader = request.body.getReader();
  let size = 0;
  const chunks: Uint8Array[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) { await reader.cancel(); throw new Error("body"); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return response(403, { ok: false, message: "Żądanie pochodzi z niedozwolonego źródła." });
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return response(415, { ok: false, message: "Nieprawidłowy format formularza." });
  if (!process.env.DATABASE_URL) return response(503, { ok: false, message: unavailable });
  const salt = getRateLimitSalt();
  if (!salt) return response(503, { ok: false, message: unavailable });
  const address = (request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("cf-connecting-ip") ?? "unknown").split(",")[0].trim().slice(0, 128);
  const identity = address === "unknown" ? `${address}|${(request.headers.get("user-agent") ?? "unknown").slice(0, 256)}` : address;
  try {
    const limit = await consumeInquiryRateLimit(createHmac("sha256", salt).update(identity).digest("hex"));
    if (!limit.allowed) return response(429, { ok: false, message: "Wysłano zbyt wiele rezerwacji. Spróbuj później." });
  } catch { return response(503, { ok: false, message: unavailable }); }
  let input: unknown;
  try { input = await limitedJson(request); } catch { return response(400, { ok: false, message: "Nie udało się odczytać formularza." }); }
  if (input && typeof input === "object" && "website" in input && typeof input.website === "string" && input.website.trim()) return response(201, { ok: true, message: "Otrzymaliśmy Twoją rezerwację. Oczekuje na potwierdzenie obsługi." });

  try {
    const db = getPrisma();
    const company = await readPublished(db);
    const settings = company?.settings ?? fallbackBusiness().settings;
    const validation = validateOnlineBooking(input, settings);
    if (!validation.ok) return response(422, { ok: false, message: "Popraw zaznaczone pola.", fieldErrors: validation.errors });
    const schedule = await readScheduleSlot(db, "published", settings.slotStartTimes) ?? fallbackSchedule();
    const result = await requestOnlineBooking(db, validation.data, request.headers.get("idempotency-key") ?? "", new Date(), settings, schedule);
    if (!result.ok) return response(result.error === "invalid" ? 422 : 409, { ok: false, message: result.error === "unavailable" ? "Ten termin został właśnie zajęty. Wybierz inny slot." : "Nie udało się zapisać tego terminu." });
    revalidatePath("/rezerwacja");
    revalidatePath("/panel/dostepnosc");
    return response(result.status === "pending" ? 201 : 200, { ok: true, message: "Termin jest zajęty w kalendarzu i czeka na decyzję pracownika. Po akceptacji wyślemy potwierdzenie e-mailem." });
  } catch {
    return response(503, { ok: false, message: unavailable });
  }
}
