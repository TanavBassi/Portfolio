import { prisma } from "@/lib/prisma";
import { dayOf, TIME_ZONE } from "@/lib/time";

export const ANALYTICS_RANGES = ["7d", "30d", "90d", "all"] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

const RANGE_DAYS: Record<AnalyticsRange, number | null> = { "7d": 7, "30d": 30, "90d": 90, all: null };

export function isAnalyticsRange(value: string): value is AnalyticsRange {
  return (ANALYTICS_RANGES as readonly string[]).includes(value);
}

type Ranked = { label: string; count: number }[];

// What each list groups by. These are fixed pieces of SQL, never text from a request.
const LISTS = {
  places: `concat_ws(', ', nullif("city", ''), nullif("region", ''), nullif("country", ''))`,
  devices: `initcap("deviceType"::text)`,
  browsers: `"browser" || ' on ' || "os"`,
  screens: `"screen"`,
  languages: `"language"`,
  referrers: `coalesce("referrer", 'Opened directly')`,
  pages: `"path"`,
} as const;

export async function getAnalytics(range: AnalyticsRange) {
  const days = RANGE_DAYS[range];
  const from = days ? new Date(Date.now() - days * 86_400_000) : new Date(0);

  const top = (group: string) =>
    prisma.$queryRawUnsafe<Ranked>(
      `select coalesce(nullif(${group}, ''), 'Unknown') as label, count(*)::int as count
       from page_views where "createdAt" >= $1 group by 1 order by 2 desc, 1 limit 6`,
      from,
    );
  const keys = Object.keys(LISTS) as (keyof typeof LISTS)[];

  const [summary, everyone, visitsByDay, clicks, ...lists] = await Promise.all([
    prisma.$queryRaw<{ visits: number; people: number; seconds: number }[]>`
      select count(*)::int as visits, count(distinct "sessionId")::int as people,
             coalesce(round(avg("seconds") filter (where "seconds" > 0)), 0)::int as seconds
      from page_views where "createdAt" >= ${from}`,
    prisma.dailyVisit.aggregate({ _sum: { count: true }, where: { day: { gte: dayOf(from) } } }),
    prisma.$queryRaw<{ date: string; count: number }[]>`
      select "day" as date, "count" from daily_visits where "day" >= ${dayOf(from)} order by 1`,
    prisma.$queryRaw<Ranked>`
      select "label", count(*)::int as count from clicks where "createdAt" >= ${from} group by 1 order by 2 desc, 1 limit 10`,
    ...keys.map((k) => top(LISTS[k])),
  ]);

  return {
    range,
    timeZone: TIME_ZONE,
    everyone: everyone._sum.count ?? 0,
    ...summary[0],
    visitsByDay,
    clicks,
    lists: Object.fromEntries(keys.map((k, i) => [k, lists[i]])) as Record<keyof typeof LISTS, Ranked>,
  };
}

export type AnalyticsSnapshot = Awaited<ReturnType<typeof getAnalytics>>;
