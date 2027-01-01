import { Eye, MessageSquare } from "lucide-react";
import { clock, duration, TIME_ZONE } from "@/lib/time";

type Visit = {
  id: string; path: string; referrer: string | null; deviceType: string; createdAt: Date;
  city: string | null; region: string | null; country: string | null;
  browser: string | null; os: string | null; screen: string | null; language: string | null;
  seconds: number; clicks: { label: string; createdAt: Date }[];
};
type Message = { id: string; name: string; email: string; message: string; createdAt: Date };

const day = (d: Date) => d.toLocaleDateString("en-IN", { timeZone: TIME_ZONE, day: "numeric", month: "short" });

function Row({ icon, title, side, children }: { icon: "visit" | "message"; title: string; side: string; children: React.ReactNode }) {
  const Icon = icon === "message" ? MessageSquare : Eye;
  return (
    <details className="group">
      <summary className="flex items-center gap-3 px-4 py-3 cursor-pointer list-none hover:bg-white/5 transition-colors [&::-webkit-details-marker]:hidden">
        <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${icon === "message" ? "bg-blue-400/15 text-blue-400" : "bg-teal-400/15 text-teal-400"}`}><Icon size={14} /></span>
        <span className="flex-1 min-w-0 truncate text-sm text-white">{title}</span>
        <span className="text-xs text-white/60 shrink-0">{side}</span>
        <span aria-hidden="true" className="text-white/50 transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="px-4 pb-5 sm:pl-15 text-sm">{children}</div>
    </details>
  );
}

function Facts({ rows }: { rows: [string, string | null | false][] }) {
  return (
    <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1.5">
      {rows.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="contents"><dt className="text-white/60">{k}</dt><dd className="text-white/90 break-words">{v}</dd></div>
      ))}
    </dl>
  );
}

/** Visits and messages, newest first. Each row opens to show everything that was recorded. */
export default function ActivityList({ visits, messages, limit, withDay }: { visits: Visit[]; messages: Message[]; limit?: { from: number; to: number }; withDay?: boolean }) {
  const rows = [...visits.map((v) => ({ kind: "visit" as const, v })), ...messages.map((v) => ({ kind: "message" as const, v }))]
    .sort((a, b) => b.v.createdAt.getTime() - a.v.createdAt.getTime())
    .slice(limit?.from ?? 0, limit?.to);
  const when = (d: Date) => (withDay ? `${day(d)}, ${clock(d)}` : clock(d));

  return (
    <div className="rounded-lg border border-white/10 divide-y divide-white/10 max-w-3xl">
      {rows.length === 0 && <p className="text-sm text-white/60 p-6 text-center">No activity yet.</p>}
      {rows.map((r) => r.kind === "message" ? (
        <Row key={r.v.id} icon="message" title={`Message from ${r.v.name}`} side={when(r.v.createdAt)}>
          <Facts rows={[["Email", r.v.email], ["Message", r.v.message]]} />
        </Row>
      ) : (
        <Row key={r.v.id} icon="visit" title={`Visit from ${r.v.region ?? r.v.country ?? "an unknown place"}`} side={when(r.v.createdAt)}>
          <Facts rows={[
            ["Location", [r.v.city, r.v.region, r.v.country].filter(Boolean).join(", ") || "Unknown"],
            ["Page", r.v.path],
            ["Device", r.v.browser ? `${r.v.deviceType}, ${r.v.browser} on ${r.v.os}` : r.v.deviceType],
            ["Screen", r.v.screen],
            ["Language", r.v.language],
            ["Stayed", r.v.seconds > 0 && duration(r.v.seconds)],
            ["Came from", r.v.referrer ?? "Opened directly"],
          ]} />
          {r.v.clicks.length > 0 && (
            <div className="mt-3">
              <p className="text-white/60 mb-1">Clicked</p>
              <ol className="flex flex-col gap-1">{r.v.clicks.map((c, i) => <li key={i} className="flex justify-between gap-4 text-teal-400"><span>{c.label}</span><span className="text-white/60">{clock(c.createdAt)}</span></li>)}</ol>
            </div>
          )}
        </Row>
      ))}
    </div>
  );
}
