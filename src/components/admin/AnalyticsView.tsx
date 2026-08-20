"use client";

import { useState } from "react";
import type { AnalyticsRange, AnalyticsSnapshot } from "@/lib/analytics";

const RANGE_LABELS: Record<AnalyticsRange, string> = {
  "7d": "7 days",
  "30d": "30 days",
  "90d": "90 days",
  all: "All time",
};

function Bars({ data }: { data: { date: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="flex items-end gap-1 h-32">
      {data.length === 0 && <span className="text-sm text-white/30">No visits yet.</span>}
      {data.map((d) => (
        <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group relative">
          <div
            className="w-full bg-blue-500/60 rounded-t hover:bg-blue-400 transition-colors"
            style={{ height: `${(d.count / max) * 100}%`, minHeight: 2 }}
            title={`${d.date}: ${d.count}`}
          />
        </div>
      ))}
    </div>
  );
}

function RankedList({ rows, labelKey }: { rows: { count: number }[]; labelKey: string }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {rows.length === 0 && <span className="text-sm text-white/30">No data yet.</span>}
      {rows.map((row, i) => (
        <li key={i} className="flex items-center justify-between text-sm">
          <span className="text-white/70 truncate">
            {String((row as unknown as Record<string, unknown>)[labelKey] ?? "—")}
          </span>
          <span className="text-white/40 font-mono">{row.count}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AnalyticsView({ initial }: { initial: AnalyticsSnapshot }) {
  const [data, setData] = useState(initial);
  const [range, setRange] = useState<AnalyticsRange>(initial.range);
  const [loading, setLoading] = useState(false);

  async function changeRange(next: AnalyticsRange) {
    setRange(next);
    setLoading(true);
    const res = await fetch(`/api/admin/analytics?range=${next}`);
    if (res.ok) setData(await res.json());
    setLoading(false);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-heading text-2xl font-bold text-white">Analytics</h1>
        <div className="flex gap-1 rounded-lg border border-white/10 p-1">
          {(Object.keys(RANGE_LABELS) as AnalyticsRange[]).map((r) => (
            <button
              key={r}
              onClick={() => changeRange(r)}
              className={`text-xs px-3 py-1.5 rounded-md transition-colors ${
                range === r ? "bg-primary text-primary-foreground" : "text-white/60 hover:bg-white/5"
              }`}
            >
              {RANGE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      <div className={loading ? "opacity-50 transition-opacity" : "transition-opacity"}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <span className="font-heading text-3xl font-bold text-white">{data.totalVisits}</span>
            <p className="text-xs text-white/50 mt-1">Total visits</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <span className="font-heading text-3xl font-bold text-white">{data.uniqueSessions}</span>
            <p className="text-xs text-white/50 mt-1">Unique sessions</p>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-5 mb-8">
          <h2 className="text-sm font-medium text-white/70 mb-4">Visits over time</h2>
          <Bars data={data.visitsByDay} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-sm font-medium text-white/70 mb-3">Top pages</h2>
            <RankedList rows={data.topPages} labelKey="path" />
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-sm font-medium text-white/70 mb-3">Top referrers</h2>
            <RankedList rows={data.topReferrers} labelKey="referrer" />
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-sm font-medium text-white/70 mb-3">By device</h2>
            <RankedList rows={data.byDevice} labelKey="device" />
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-sm font-medium text-white/70 mb-3">By country</h2>
            <RankedList rows={data.byCountry} labelKey="country" />
          </div>
        </div>
      </div>
    </div>
  );
}
