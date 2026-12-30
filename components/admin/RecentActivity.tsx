import Link from "next/link";

export type ActivityItem = {
  id: string;
  kind: "message" | "visit";
  label: string;
  createdAt: Date;
};

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function RecentActivity({
  items,
  viewAllHref,
}: {
  items: ActivityItem[];
  viewAllHref?: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-white/70">Recent activity</h2>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-xs text-blue-400 hover:underline">
            View all →
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-white/60">Nothing yet — visits and messages will show up here.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 text-sm">
              <span
                className={`size-1.5 rounded-full shrink-0 ${
                  item.kind === "message" ? "bg-blue-400" : "bg-teal-400"
                }`}
              />
              <span className="text-white/70 flex-1 truncate">{item.label}</span>
              <span className="text-white/50 text-xs font-mono shrink-0">
                {timeAgo(item.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
