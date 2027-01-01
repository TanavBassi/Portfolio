import { MessageSquare, Eye } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { clock, dayOf, duration, startOfDay, TIME_ZONE } from "@/lib/time";
import DateFilter from "@/components/admin/DateFilter";
import Pagination from "@/components/admin/Pagination";

const PAGE_SIZE = 20;

type Row = {
  id: string;
  kind: "message" | "visit";
  label: string;
  detail: string;
  clicks?: string[];
  createdAt: Date;
};

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; page?: string }>;
}) {
  const { date: dateParam, page: pageParam } = await searchParams;
  const date = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : dayOf(new Date());
  const page = Math.max(1, Number(pageParam) || 1);

  const start = startOfDay(date);
  const end = new Date(start.getTime() + 86_400_000);
  const where = { createdAt: { gte: start, lt: end } };

  // Only as many rows as this page could need, not the whole day
  const [messageCount, visitCount] = await Promise.all([
    prisma.contactMessage.count({ where }),
    prisma.pageView.count({ where }),
  ]);
  const total = messageCount + visitCount;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const newest = { where, orderBy: { createdAt: "desc" }, take: currentPage * PAGE_SIZE } as const;
  const [messages, visits] = await Promise.all([
    prisma.contactMessage.findMany(newest),
    prisma.pageView.findMany({ ...newest, include: { clicks: { orderBy: { createdAt: "asc" }, select: { label: true } } } }),
  ]);

  const allRows: Row[] = [
    ...messages.map((m) => ({
      id: `msg-${m.id}`,
      kind: "message" as const,
      label: `New message from ${m.name}`,
      detail: m.email,
      createdAt: m.createdAt,
    })),
    ...visits.map((v) => ({
      id: `visit-${v.id}`,
      kind: "visit" as const,
      label: `Visit on ${v.path}`,
      detail: [
        [v.city, v.region, v.country].filter(Boolean).join(", "),
        v.browser ? `${v.browser} on ${v.os}, ${v.deviceType}` : v.deviceType,
        v.seconds ? `stayed ${duration(v.seconds)}` : "",
        v.referrer ? `came from ${v.referrer}` : "",
      ].filter(Boolean).join("; "),
      clicks: v.clicks.map((c) => c.label),
      createdAt: v.createdAt,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const rows = allRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-heading text-2xl font-bold text-white">Activity</h1>
        <DateFilter date={date} />
      </div>

      <p className="text-sm text-white/60">
        {total} event{total === 1 ? "" : "s"} on{" "}
        {start.toLocaleDateString("en-IN", { timeZone: TIME_ZONE, weekday: "long", month: "long", day: "numeric" })}
      </p>

      <div className="rounded-lg border border-white/10 divide-y divide-white/5 max-w-3xl">
        {rows.length === 0 && (
          <p className="text-sm text-white/50 p-6 text-center">No activity on this day.</p>
        )}
        {rows.map((row) => (
          <div
            key={row.id}
            className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors"
          >
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
                row.kind === "message"
                  ? "bg-blue-400/10 text-blue-400"
                  : "bg-teal-400/10 text-teal-400"
              }`}
            >
              {row.kind === "message" ? <MessageSquare size={13} /> : <Eye size={13} />}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white/80 truncate">{row.label}</p>
              <p className="text-xs text-white/60 break-words">{row.detail}</p>
              {row.clicks && row.clicks.length > 0 && <p className="text-xs text-teal-400 break-words">Clicked: {row.clicks.join(", ")}</p>}
            </div>
            <span className="text-xs text-white/50 font-mono shrink-0">
              {clock(row.createdAt)}
            </span>
          </div>
        ))}
      </div>

      <div className="max-w-3xl">
        <Pagination page={currentPage} pageCount={pageCount} basePath="/admin/activity" />
      </div>
    </div>
  );
}
