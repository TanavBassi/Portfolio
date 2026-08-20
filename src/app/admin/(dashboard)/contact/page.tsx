import { readSection } from "@/lib/content/read-write";
import ContactEditor, { type ContactData } from "@/components/admin/ContactEditor";

export default async function AdminContactPage() {
  const data = await readSection("contact");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">Contact</h1>
      <ContactEditor initialData={data as ContactData} />
    </div>
  );
}
