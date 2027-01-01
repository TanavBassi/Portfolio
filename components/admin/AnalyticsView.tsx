"use client";

import { useState } from "react";
import type { AnalyticsRange, AnalyticsSnapshot } from "@/lib/analytics";

const RANGE_LABELS: Record<AnalyticsRange, string> = { "7d": "7 days", "30d": "30 days", "90d": "90 days", all: "All time" };
const LISTS: [keyof AnalyticsSnapshot["lists"], string][] = [
  ["places", "City and state (approximate)"],
  ["browsers", "Browser and system"],
  ["devices", "Device"],
  ["screens", "Screen size"],
  ["languages", "Language"],
  ["referrers", "Came from"],
  ["pages", "Pages"],
];
const panel = "rounded-xl border border-white/10 bg-white/5 p-5";

const time = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);

function Ranked({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className={panel}>
      <h2 className="text-sm font-medium text-white/80 mb-3">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-white/50">Nothing yet.</p>}
      <ul className="flex flex-col gap-2.5">
        {rows.map((r) => (
          <li key={r.label} className="text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-white/80 truncate" title={r.label}>{r.label}</span>
              <span className="text-white/60 tabular-nums">{r.count}</span>
            </div>
            <div className="h-1 mt-1 rounded bg-white/5"><div className="h-full rounded bg-teal-400" style={{ width: `${(r.count / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AnalyticsView({ initial }: { initial: AnalyticsSnapshot }) {
  const [data, setData] = useState(initial);
  const [range, setRange] = useState<AnalyticsRange>(initial.range);
  const [loading, setLoading] = useState(false);

  async function changeRange(next: AnalyticsRange) {
    setRange(next);
    setLoading(true);
    const res = await fetch(`/api/admin/analytics?range=${next}`).catch(() => null);
    if (res?.ok) setData(await res.json());
    setLoading(false);
  }

  const max = Math.max(1, ...data.visitsByDay.map((d) => d.count));
  const totals = [
    { value: data.everyone, label: "All visits", note: "Everyone, counted anonymously" },
    { value: data.visits, label: "Detailed visits", note: "People who agreed" },
    { value: data.people, label: "Different visitors", note: "Among those who agreed" },
    { value: time(data.seconds), label: "Average time on the page", note: "Among those who agreed" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-heading text-2xl font-bold text-white">Analytics</h1>
        <div className="flex gap-1 rounded-lg border border-white/10 p-1">
          {(Object.keys(RANGE_LABELS) as AnalyticsRange[]).map((r) => (
            <button
              key={r}
              onClick={() => changeRange(r)}
              aria-pressed={range === r}
              className={`text-sm px-3 py-1.5 rounded-md transition-colors ${range === r ? "bg-primary text-primary-foreground" : "text-white/70 hover:bg-white/5"}`}
            >
              {RANGE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      <div className={`flex flex-col gap-4 transition-opacity ${loading ? "opacity-50" : ""}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {totals.map((t) => (
            <div key={t.label} className={panel}>
              <p className="font-heading text-3xl font-bold text-white tabular-nums">{t.value}</p>
              <p className="text-sm text-white/80 mt-1">{t.label}</p>
              <p className="text-xs text-white/60">{t.note}</p>
            </div>
          ))}
        </div>

        <div className={panel}>
          <h2 className="text-sm font-medium text-white/80 mb-4">All visits by day</h2>
          <div className="flex items-end gap-1 h-32">
            {data.visitsByDay.length === 0 && <span className="text-sm text-white/50">No visits yet.</span>}
            {data.visitsByDay.map((d) => (
              <div key={d.date} title={`${d.date}: ${d.count}`} className="flex-1 max-w-12 bg-blue-500/70 hover:bg-blue-400 rounded-t transition-colors" style={{ height: `${(d.count / max) * 100}%`, minHeight: 2 }} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <Ranked title="What they clicked" rows={data.clicks} />
          {LISTS.map(([key, title]) => <Ranked key={key} title={title} rows={data.lists[key]} />)}
        </div>
      </div>
    </div>
  );
}
