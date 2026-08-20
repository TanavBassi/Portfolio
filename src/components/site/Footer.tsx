import { readSection } from "@/lib/content/read-write";

type NavbarContent = { logoText: string };

export default async function Footer() {
  const navbar = (await readSection("navbar")) as NavbarContent | null;
  const year = new Date().getFullYear();

  return (
    <footer className="px-4 md:px-12 py-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/40 font-body">
      <span>
        © {year} {navbar?.logoText ?? "Portfolio"}. All rights reserved.
      </span>
      <span>Built with Next.js</span>
    </footer>
  );
}
