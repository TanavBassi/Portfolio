import Link from "next/link";
import { Button } from "@/components/ui/button";
import { readSection } from "@/lib/content/read-write";
import MobileNav from "@/components/ui/MobileNav";

type NavbarContent = {
  logoText: string;
  items: { label: string; href: string; visible: boolean }[];
  hireMeButton: { visible: boolean; label: string; href: string };
};

export default async function Navbar() {
  const navbar = (await readSection("navbar")) as NavbarContent | null;
  if (!navbar) return null;

  return (
    <nav className="relative bg-background/80 backdrop-blur-sm border-b border-white/10 w-full h-16 flex items-center justify-between px-4 md:px-8 sticky top-0 z-50">
      <Link href="/" className="text-xl font-heading font-bold text-white">
        {navbar.logoText}
        <span className="text-accent-teal">.</span>
      </Link>

      <ul className="hidden md:flex items-center gap-8 text-white/70 font-body text-sm">
        {navbar.items
          ?.filter((item) => item.visible)
          .map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="hover:text-white transition-colors">
                {item.label}
              </Link>
            </li>
          ))}
        {navbar.hireMeButton?.visible && (
          <li>
            <Button
              size="sm"
              className="rounded-full bg-white text-black hover:bg-white hover:scale-[1.03] hover:shadow-[0_8px_32px_rgba(255,255,255,0.18)] transition-[transform,box-shadow]"
              nativeButton={false}
              render={<Link href={navbar.hireMeButton.href}>{navbar.hireMeButton.label}</Link>}
            />
          </li>
        )}
      </ul>

      <MobileNav items={navbar.items ?? []} hireMeButton={navbar.hireMeButton} />
    </nav>
  );
}
