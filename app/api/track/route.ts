import { NextRequest, NextResponse } from "next/server";
import { readPlace, readUserAgent } from "@/lib/device";
import { hasDatabase, prisma } from "@/lib/prisma";
import { clientIp, tooMany } from "@/lib/rate-limit";

const short = (v: unknown, max: number) => (typeof v === "string" && v ? v.slice(0, max) : null);

/** Starts a visit. The page calls this only after the visitor agrees. No IP address is stored. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const { path, sessionId } = body ?? {};
  if (typeof path !== "string" || !path.startsWith("/") || typeof sessionId !== "string" || !/^[\w-]{8,64}$/.test(sessionId)) {
    return NextResponse.json({ error: "Missing path or sessionId" }, { status: 400 });
  }
  if (!hasDatabase || tooMany(`track:${clientIp(req)}`, 60, 10)) return NextResponse.json({ id: null });

  try {
    const { id } = await prisma.pageView.create({
      data: {
        path: path.slice(0, 300),
        referrer: short(body?.referrer, 300),
        screen: /^\d{2,5} × \d{2,5}$/.test(String(body?.screen)) ? String(body?.screen) : null,
        language: short(body?.language, 20),
        sessionId,
        ...readUserAgent(req.headers.get("user-agent") ?? ""),
        ...readPlace(req.headers),
      },
      select: { id: true },
    });
    return NextResponse.json({ id });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ id: null });
  }
}
