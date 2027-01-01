import { prisma } from "@/lib/prisma";
import { dayOf, startOfDay, TIME_ZONE } from "@/lib/time";
import ActivityList from "@/components/admin/ActivityList";
import DateFilter from "@/components/admin/DateFilter";
import Pagination from "@/components/admin/Pagination";

const PAGE_SIZE = 10;

export default async function AdminActivityPage({ searchParams }: { searchParams: Promise<{ date?: string; page?: string }> }) {
  const { date: dateParam, page: pageParam } = await searchParams;
  const date = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : dayOf(new Date());
  const start = startOfDay(date);
  const where = { createdAt: { gte: start, lt: new Date(start.getTime() + 86_400_000) } };

  // Only as many rows as this page could need, not the whole day
  const [messageCount, visitCount] = await Promise.all([prisma.contactMessage.count({ where }), prisma.pageView.count({ where })]);
  const total = messageCount + visitCount;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(pageParam) || 1), pageCount);
  const newest = { where, orderBy: { createdAt: "desc" }, take: page * PAGE_SIZE } as const;
  const [messages, visits] = await Promise.all([
    prisma.contactMessage.findMany(newest),
    prisma.pageView.findMany({ ...newest, include: { clicks: { orderBy: { createdAt: "asc" } } } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-heading text-2xl font-bold text-white">Activity</h1>
        <DateFilter date={date} />
      </div>
      <p className="text-sm text-white/60">
        {total} event{total === 1 ? "" : "s"} on {start.toLocaleDateString("en-IN", { timeZone: TIME_ZONE, weekday: "long", month: "long", day: "numeric" })}. Click one to see everything about it.
      </p>
      <ActivityList key={`${date} ${page}`} visits={visits} messages={messages} limit={{ from: (page - 1) * PAGE_SIZE, to: page * PAGE_SIZE }} />
      <div className="max-w-3xl"><Pagination page={page} pageCount={pageCount} basePath="/admin/activity" /></div>
    </div>
  );
}
