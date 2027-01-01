import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ActivityList from "@/components/admin/ActivityList";

// Kept outside the component: it's a plain time computation, not
// something the "components must be pure" rule should apply to.
function thirtyDaysAgo(): Date {
  return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
}

export default async function AdminDashboardPage() {
  const since = thirtyDaysAgo();
  const [visits30d, unreadMessages, projectCount, recentMessages, recentVisits] =
    await Promise.all([
      prisma.pageView.count({ where: { createdAt: { gte: since } } }),
      prisma.contactMessage.count({ where: { read: false } }),
      prisma.project.count(),
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.pageView.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { clicks: { orderBy: { createdAt: "asc" } } },
      }),
    ]);

  const cards = [
    { label: "Visits (30d)", value: visits30d, href: "/admin/analytics" },
    { label: "Unread messages", value: unreadMessages, href: "/admin/messages" },
    { label: "Projects listed", value: projectCount, href: "/admin/projects" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-heading text-2xl font-bold text-white">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-1 hover:border-blue-500/40 transition-colors"
          >
            <span className="font-heading text-3xl font-bold text-white">{card.value}</span>
            <span className="text-xs text-white/50">{card.label}</span>
          </Link>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between max-w-3xl">
          <h2 className="text-base font-medium text-white">Latest activity</h2>
          <Link href="/admin/activity" className="text-sm text-blue-400 hover:underline">See all activity</Link>
        </div>
        <ActivityList visits={recentVisits} messages={recentMessages} limit={{ from: 0, to: 5 }} withDay />
      </div>

      <p className="text-sm text-white/60">
        Every section on the public site is edited from the links on the left — changes show up
        the next time the page is opened.
      </p>
    </div>
  );
}
