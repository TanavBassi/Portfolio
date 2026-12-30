import { readSection } from "@/lib/content/read-write";
import AiEditor from "@/components/admin/AiEditor";
import type { JsonContent } from "@/lib/content/types";

export default async function AdminAiPage() {
  const data = await readSection("ai");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">AI Work</h1>
      <AiEditor initialData={data as JsonContent["ai"]} />
    </div>
  );
}
