import Link from "next/link";
import { readSection } from "@/lib/content/read-write";

type NavbarContent = { logoText: string };

export default async function Footer() {
  const navbar = (await readSection("navbar")) as NavbarContent | null;
  const year = new Date().getFullYear();

  return (
    <footer className="px-4 md:px-12 py-10 border-t border-white/10 flex flex-col items-center gap-3 text-xs text-white/40 font-body">
      <span className="text-lg font-heading font-bold text-white">
        {navbar?.logoText ?? "Portfolio"}
        <span className="text-accent-teal">.</span>
      </span>
      <span>
        © {year} {navbar?.logoText ?? "Portfolio"} — all rights reserved.
      </span>
      <Link href="#hero" className="hover:text-white transition-colors">
        Back to top ↑
      </Link>
    </footer>
  );
}
