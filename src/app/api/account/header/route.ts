import { getAuth, isAuthConfigured } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const reply = (nickname: string | null, status = 200) =>
  Response.json({ nickname }, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request: Request) {
  if (!isAuthConfigured() || !request.headers.has("cookie")) return reply(null);

  try {
    const session = await getAuth().api.getSession({ headers: request.headers, query: { disableRefresh: true } });
    if (!session) return reply(null);

    const user = await getPrisma().user.findUnique({
      where: { id: session.user.id },
      select: { login: true, name: true, status: true },
    });
    return reply(user?.status === "active" ? user.login || user.name : null);
  } catch {
    return reply(null, 503);
  }
}
