"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type NavItem = { label: string; href: string; visible: boolean };
type HireMeButton = { visible: boolean; label: string; href: string };

export default function MobileNav({
  items,
  hireMeButton,
}: {
  items: NavItem[];
  hireMeButton: HireMeButton;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="flex size-9 items-center justify-center text-white"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-16 bg-taupe-900 border-t border-white/10 px-8 py-6 flex flex-col gap-4 z-50">
          {items
            .filter((item) => item.visible)
            .map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-white text-lg font-body hover:text-teal-400 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          {hireMeButton?.visible && (
            <Button
              size="sm"
              nativeButton={false}
              className="self-start"
              render={
                <Link href={hireMeButton.href} onClick={() => setOpen(false)}>
                  {hireMeButton.label}
                </Link>
              }
            />
          )}
        </div>
      )}
    </div>
  );
}
