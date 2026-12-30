import { NextRequest, NextResponse } from "next/server";
import { deviceTypeFromUserAgent } from "@/lib/device";
import { hasDatabase, prisma } from "@/lib/prisma";
import { clientIp, tooMany } from "@/lib/rate-limit";

/** Counts a visit. The cookie banner calls this only after the visitor agrees. No IP is stored. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const { path, referrer, sessionId } = body ?? {};
  if (typeof path !== "string" || !path.startsWith("/") || typeof sessionId !== "string" || !/^[\w-]{8,64}$/.test(sessionId)) {
    return NextResponse.json({ error: "Missing path or sessionId" }, { status: 400 });
  }
  if (!hasDatabase || tooMany(`track:${clientIp(req)}`, 60, 10)) return NextResponse.json({ ok: false });

  try {
    await prisma.pageView.create({
      data: {
        path: path.slice(0, 300),
        referrer: typeof referrer === "string" && referrer ? referrer.slice(0, 300) : null,
        deviceType: deviceTypeFromUserAgent(req.headers.get("user-agent")),
        country: req.headers.get("x-vercel-ip-country"),
        sessionId,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ ok: false });
  }
  return NextResponse.json({ ok: true });
}
