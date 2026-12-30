import type { Metadata } from "next";
import { font } from "@/lib/font";
import "./admin.css";

export const metadata: Metadata = { title: "Admin, Tanav Bassi", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body className="bg-background text-foreground font-sans antialiased">{children}</body>
    </html>
  );
}
