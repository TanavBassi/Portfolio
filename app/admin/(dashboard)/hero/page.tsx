import { readSection } from "@/lib/content/read-write";
import HeroEditor, { type HeroData } from "@/components/admin/HeroEditor";

export default async function AdminHeroPage() {
  const data = await readSection("hero");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">Hero</h1>
      <HeroEditor initialData={data as HeroData} />
    </div>
  );
}
