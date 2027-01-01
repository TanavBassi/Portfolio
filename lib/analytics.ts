import { prisma } from "@/lib/prisma";

export const ANALYTICS_RANGES = ["7d", "30d", "90d", "all"] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

const RANGE_DAYS: Record<AnalyticsRange, number | null> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  all: null,
};

export function isAnalyticsRange(value: string): value is AnalyticsRange {
  return (ANALYTICS_RANGES as readonly string[]).includes(value);
}

export async function getAnalytics(range: AnalyticsRange) {
  const days = RANGE_DAYS[range];
  const since = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000) : undefined;
  const from = since ?? new Date(0);
  const where = since ? { createdAt: { gte: since } } : {};

  const [total, byDevice, byPath, byReferrer, byCountry, sessions, visitsByDay] = await Promise.all([
    prisma.pageView.count({ where }),
    prisma.pageView.groupBy({ by: ["deviceType"], where, _count: true }),
    prisma.pageView.groupBy({
      by: ["path"],
      where,
      _count: true,
      orderBy: { _count: { path: "desc" } },
      take: 5,
    }),
    prisma.pageView.groupBy({
      by: ["referrer"],
      where,
      _count: true,
      orderBy: { _count: { referrer: "desc" } },
      take: 5,
    }),
    prisma.pageView.groupBy({
      by: ["country"],
      where,
      _count: true,
      orderBy: { _count: { country: "desc" } },
      take: 5,
    }),
    prisma.$queryRaw<{ n: number }[]>`select count(distinct "sessionId")::int as n from page_views where "createdAt" >= ${from}`,
    prisma.$queryRaw<{ date: string; count: number }[]>`
      select to_char("createdAt", 'YYYY-MM-DD') as date, count(*)::int as count
      from page_views where "createdAt" >= ${from} group by 1 order by 1`,
  ]);

  const uniqueSessions = sessions[0]?.n ?? 0;

  return {
    range,
    totalVisits: total,
    uniqueSessions,
    visitsByDay,
    byDevice: byDevice.map((d) => ({ device: d.deviceType, count: d._count })),
    topPages: byPath.map((p) => ({ path: p.path, count: p._count })),
    topReferrers: byReferrer.map((r) => ({ referrer: r.referrer ?? "Direct", count: r._count })),
    byCountry: byCountry.map((c) => ({ country: c.country ?? "Unknown", count: c._count })),
  };
}

export type AnalyticsSnapshot = Awaited<ReturnType<typeof getAnalytics>>;
