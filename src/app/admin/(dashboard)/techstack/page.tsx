import { readSection } from "@/lib/content/read-write";
import SectionTableEditor, { type FieldDef } from "@/components/admin/SectionTableEditor";
import SectionHeadingEditor from "@/components/admin/SectionHeadingEditor";

const CATEGORY_FIELDS: FieldDef[] = [
  { name: "name", label: "Category name", type: "text" },
  { name: "order", label: "Order", type: "number" },
];

type CategoryRow = { id: string; name: string };

export default async function AdminTechStackPage() {
  const [meta, categories, skills] = await Promise.all([
    readSection("techstackMeta"),
    readSection("techstackCategories") as Promise<CategoryRow[]>,
    readSection("techstack"),
  ]);
  const { heading, subtitle } = (meta as { heading: string; subtitle: string } | null) ?? {
    heading: "",
    subtitle: "",
  };

  const categoryOptions = categories.map((c) => ({ label: c.name, value: c.id }));

  const SKILL_FIELDS: FieldDef[] = [
    { name: "name", label: "Name", type: "text" },
    { name: "categoryId", label: "Category", type: "select", options: categoryOptions },
    { name: "icon", label: "Icon (lucide name, fallback)", type: "text" },
    { name: "imageUrl", label: "Logo image (overrides icon)", type: "image" },
    { name: "proficiency", label: "Proficiency % (0-100)", type: "number" },
    { name: "order", label: "Order", type: "number" },
  ];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-bold text-white">Tech Stack</h1>
        <SectionHeadingEditor
          section="techstackMeta"
          initialHeading={heading}
          initialSubtitle={subtitle}
        />
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-sm font-medium text-white/70">Categories</h2>
          <p className="text-xs text-white/40">
            Add a category here first, then assign skills to it below. Deleting a category that
            still has skills in it will be blocked — move or delete those skills first.
          </p>
        </div>
        <SectionTableEditor
          section="techstackCategories"
          fields={CATEGORY_FIELDS}
          columns={["name", "order"]}
          initialRows={categories}
        />
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-sm font-medium text-white/70">Skills</h2>
        {categoryOptions.length === 0 ? (
          <p className="text-sm text-white/40">Add at least one category above before adding skills.</p>
        ) : (
          <SectionTableEditor
            section="techstack"
            fields={SKILL_FIELDS}
            columns={["name", "categoryId", "proficiency"]}
            initialRows={skills as { id: string }[]}
          />
        )}
      </div>
    </div>
  );
}
