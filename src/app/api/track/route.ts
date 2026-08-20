import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deviceTypeFromUserAgent } from "@/lib/device";

// Fired by CookieConsentBanner only after the visitor accepts —
// see the consent flow in the blueprint. No IP is ever stored,
// only a device shape and a country derived from Vercel's geo header.
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as {
    path?: string;
    referrer?: string | null;
    sessionId?: string;
  } | null;

  if (!body?.path || !body?.sessionId) {
    return NextResponse.json({ error: "Missing path or sessionId" }, { status: 400 });
  }

  const deviceType = deviceTypeFromUserAgent(req.headers.get("user-agent"));
  const country = req.headers.get("x-vercel-ip-country");

  await prisma.pageView.create({
    data: {
      path: body.path,
      referrer: body.referrer || null,
      deviceType,
      country: country || null,
      sessionId: body.sessionId,
    },
  });

  return NextResponse.json({ ok: true });
}
