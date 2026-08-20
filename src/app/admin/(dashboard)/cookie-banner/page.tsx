import { readSection } from "@/lib/content/read-write";
import CookieBannerEditor, { type CookieBannerData } from "@/components/admin/CookieBannerEditor";

export default async function AdminCookieBannerPage() {
  const data = await readSection("cookieBanner");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">Cookie Banner</h1>
      <CookieBannerEditor initialData={data as CookieBannerData} />
    </div>
  );
}
