import { readSection } from "@/lib/content/read-write";
import HeroEditor, { type HeroData } from "@/components/admin/HeroEditor";

export default async function AdminHeroPage() {
  const hero = (await readSection("hero")) as Partial<HeroData> | null;
  const initialData: HeroData = {
    greeting: hero?.greeting ?? "",
    name: hero?.name ?? "",
    roles: hero?.roles ?? [],
    description: hero?.description ?? "",
    image: hero?.image ?? null,
    ctaButtons: hero?.ctaButtons ?? [],
    badgeText: hero?.badgeText ?? "",
    badgeVisible: hero?.badgeVisible ?? false,
    stats: hero?.stats ?? [],
    codeSnippet: hero?.codeSnippet ?? "",
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">Hero</h1>
      <HeroEditor initialData={initialData} />
    </div>
  );
}
