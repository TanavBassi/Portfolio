import Navbar from "@/components/ui/navbar";
import Footer from "@/components/site/Footer";
import CookieConsentBanner from "@/components/site/CookieConsentBanner";
import { readSection } from "@/lib/content/read-write";

type CookieBannerContent = {
  message: string;
  acceptLabel: string;
  declineLabel: string;
  policyUrl: string;
};

// Everything public-facing lives under this route group, so the
// navbar/footer/cookie banner only ever render here — never on /admin.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const cookieBanner = (await readSection("cookieBanner")) as CookieBannerContent | null;

  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="px-8 flex-1">{children}</main>
      <Footer />
      <CookieConsentBanner content={cookieBanner} />
    </div>
  );
}
