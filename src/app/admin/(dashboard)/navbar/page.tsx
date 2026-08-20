import { readSection } from "@/lib/content/read-write";
import NavbarEditor, { type NavbarData } from "@/components/admin/NavbarEditor";

export default async function AdminNavbarPage() {
  const data = await readSection("navbar");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">Navbar</h1>
      <NavbarEditor initialData={data as NavbarData} />
    </div>
  );
}
