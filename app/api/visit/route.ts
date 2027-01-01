import { NextRequest, NextResponse } from "next/server";
import { hasDatabase, prisma } from "@/lib/prisma";
import { clientIp, tooMany } from "@/lib/rate-limit";
import { dayOf } from "@/lib/time";

/** Adds one to today's total. Nothing about the visitor is read into the database. */
export async function POST(req: NextRequest) {
  if (!hasDatabase || tooMany(`visit:${clientIp(req)}`, 60, 10)) return new NextResponse(null, { status: 204 });
  const day = dayOf(new Date());
  try {
    await prisma.dailyVisit.upsert({ where: { day }, create: { day, count: 1 }, update: { count: { increment: 1 } } });
  } catch (err) {
    console.error(err);
  }
  return new NextResponse(null, { status: 204 });
}
