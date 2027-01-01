import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Bricolage_Grotesque, Roboto_Mono } from "next/font/google";
import "./global.css";
import { cn } from "@/lib/utils";
import { readSection } from "@/lib/content/read-write";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage-grotesque",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const hero = (await readSection("hero")) as { name?: string; description?: string } | null;
  return {
    title: hero?.name ? `${hero.name} — Portfolio` : "Portfolio",
    description: hero?.description ?? "Full stack developer portfolio.",
  };
}

// Just the document shell — no Navbar/Footer/CookieBanner here.
// Those only render inside app/(site)/layout.tsx, so /admin never gets them.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased",robotoMono.variable, bricolageGrotesque.variable, geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col bg-background">{children}</body>
    </html>
  );
}
