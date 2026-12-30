import type { Metadata, Viewport } from "next";
import CookieBanner from "@/components/CookieBanner";
import { getSiteContent } from "@/lib/content/site";
import { font } from "@/lib/font";
import "./globals.css";

// Runs before the first paint: picks the saved or system theme, then shows the
// loading screen. The timer is a safety net.
const pickTheme = `var t;try{t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";`;
const startLoader = `if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var c=document.documentElement.classList;c.add("ld");setTimeout(function(){c.remove("ld")},8000)}`;

export async function generateMetadata(): Promise<Metadata> {
  const { hero } = await getSiteContent();
  return { title: `${hero.name}, ${(hero.roles[0] ?? "developer").toLowerCase()}`, description: hero.description };
}
export const viewport: Viewport = { themeColor: "#0f5a41" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { cookieBanner } = await getSiteContent();
  return (
    <html lang="en" className={font.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: pickTheme + startLoader }} /></head>
      <body>{children}<CookieBanner content={cookieBanner} /></body>
    </html>
  );
}
