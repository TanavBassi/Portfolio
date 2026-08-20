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
    <nav className="relative bg-taupe-900 w-full h-16 flex items-center justify-between px-4 md:px-8">
      <Link
        href="/"
        className="text-2xl font-bold font-heading bg-linear-to-r from-blue-500 to-teal-500 bg-clip-text text-transparent"
      >
        {navbar.logoText}
      </Link>

      <ul className="hidden md:flex items-center gap-6 text-white font-body text-lg">
        {navbar.items
          ?.filter((item) => item.visible)
          .map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="hover:text-teal-400 transition-colors">
                {item.label}
              </Link>
            </li>
          ))}
        {navbar.hireMeButton?.visible && (
          <li>
            <Button
              size="sm"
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
