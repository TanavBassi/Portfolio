import { NextRequest, NextResponse } from "next/server";
import { hasDatabase, prisma } from "@/lib/prisma";
import { clientIp, tooMany } from "@/lib/rate-limit";
import { townAt } from "@/lib/town";

const done = () => new NextResponse(null, { status: 204 });

/** Adds time spent, one click, or the town they chose to share, to a visit the visitor agreed to. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { id?: unknown; seconds?: unknown; click?: unknown; lat?: unknown; lon?: unknown } | null;
  if (typeof body?.id !== "string" || !/^[\w-]{36}$/.test(body.id)) return new NextResponse(null, { status: 400 });
  if (!hasDatabase || tooMany(`update:${clientIp(req)}`, 200, 10)) return done();

  const { id, seconds, click, lat, lon } = body;
  try {
    if (typeof seconds === "number" && seconds > 0) {
      const s = Math.min(Math.round(seconds), 6 * 60 * 60);
      await prisma.pageView.updateMany({ where: { id, seconds: { lt: s } }, data: { seconds: s } });
    }
    if (typeof lat === "number" && typeof lon === "number") {
      const town = await townAt(req, lat, lon);
      if (town) await prisma.pageView.updateMany({ where: { id }, data: town });
    }
    if (typeof click === "string" && click.trim() && (await prisma.click.count({ where: { pageViewId: id } })) < 50) {
      await prisma.click.create({ data: { pageViewId: id, label: click.trim().slice(0, 80) } });
    }
  } catch (err) {
    // An unknown visit id lands here too; there is nothing to do for it
    if ((err as { code?: string }).code !== "P2003") console.error(err);
  }
  return done();
}
