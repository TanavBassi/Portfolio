import SectionsEditor, { type SectionRow } from "@/components/admin/SectionsEditor";
import { readSection } from "@/lib/content/read-write";

export default async function AdminSectionsPage() {
  const rows = await readSection("sections");
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Your sections</h1>
        <p className="text-sm text-white/60 mt-1">Add your own sections to the site. Choose how each one looks and where it goes.</p>
      </div>
      <SectionsEditor initialRows={rows as SectionRow[]} />
    </div>
  );
}
