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
  const where = since ? { createdAt: { gte: since } } : {};

  const [total, byDevice, byPath, byReferrer, byCountry, rows] = await Promise.all([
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
    prisma.pageView.findMany({ where, select: { createdAt: true, sessionId: true } }),
  ]);

  const uniqueSessions = new Set(rows.map((r) => r.sessionId)).size;

  const byDay = new Map<string, number>();
  for (const row of rows) {
    const key = row.createdAt.toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + 1);
  }
  const visitsByDay = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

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
