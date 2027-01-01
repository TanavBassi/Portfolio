import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard" },
      { href: "/admin/activity", label: "Activity" },
      { href: "/admin/analytics", label: "Analytics" },
      { href: "/admin/messages", label: "Messages" },
    ],
  },
  {
    label: "Page content",
    items: [
      { href: "/admin/navbar", label: "Navbar" },
      { href: "/admin/hero", label: "Hero" },
      { href: "/admin/about", label: "About" },
      { href: "/admin/journey", label: "Education" },
      { href: "/admin/certificates", label: "Certificates" },
      { href: "/admin/techstack", label: "Skills" },
      { href: "/admin/projects", label: "Projects" },
      { href: "/admin/resume", label: "Experience and CV" },
      { href: "/admin/ai", label: "AI Work" },
      { href: "/admin/sections", label: "Your sections" },
      { href: "/admin/contact", label: "Contact" },
      { href: "/admin/cookie-banner", label: "Cookie Banner" },
    ],
  },
];

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/admin/login" });
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/admin/login");
  const email = session?.user?.email ?? "";
  const initial = email.charAt(0).toUpperCase() || "?";

  return (
    <div className="md:h-dvh md:flex bg-background md:overflow-hidden">
      <aside className="md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-white/10 flex flex-col gap-3 md:gap-6 p-4 md:p-5 md:h-full md:overflow-y-auto">
        <Link href="/admin" className="font-heading text-lg font-bold text-white">
          Admin
        </Link>

        <nav className="flex md:flex-col gap-1 md:gap-5 overflow-x-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex md:flex-col gap-1">
              <span className="hidden md:block text-xs text-white/50 px-2 mb-1">
                {group.label}
              </span>
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-white/70 hover:text-white hover:bg-white/5 rounded-md px-2 py-1.5 whitespace-nowrap transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="mt-auto flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 p-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold font-heading">
            {initial}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-white/80 truncate" title={email}>
              {email}
            </p>
            <form action={signOutAction}>
              <button
                type="submit"
                className="text-xs text-white/60 hover:text-red-400 transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 md:h-full md:overflow-y-auto p-4 md:p-8">{children}</main>
    </div>
  );
}
