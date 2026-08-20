import { readSection } from "@/lib/content/read-write";
import AboutEditor, { type AboutData } from "@/components/admin/AboutEditor";

export default async function AdminAboutPage() {
  const data = await readSection("about");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">About</h1>
      <AboutEditor initialData={data as AboutData} />
    </div>
  );
}
