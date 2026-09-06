import { readSection } from "@/lib/content/read-write";
import SectionTableEditor, { type FieldDef } from "@/components/admin/SectionTableEditor";
import SectionHeadingEditor from "@/components/admin/SectionHeadingEditor";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "subtitle", label: "Subtitle (e.g. role @ company)", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "imageUrl", label: "Image URL", type: "text" },
  { name: "tags", label: "Tech stack tags", type: "tags" },
  { name: "keyTakeaways", label: "Key takeaways / skills mastered", type: "tags" },
  { name: "liveUrl", label: "Live URL", type: "text" },
  { name: "repoUrl", label: "Repo URL", type: "text" },
  { name: "year", label: "Year", type: "text" },
  { name: "status", label: "Status (e.g. Production, Completed)", type: "text" },
  {
    name: "category",
    label: "Category",
    type: "select",
    options: [
      { label: "Professional", value: "professional" },
      { label: "Personal", value: "personal" },
    ],
  },
  { name: "icon", label: "Icon (emoji)", type: "text" },
  {
    name: "accentColor",
    label: "Accent color",
    type: "select",
    options: ["blue", "purple", "pink", "orange", "teal", "amber"],
  },
  { name: "featured", label: "Featured", type: "boolean" },
  { name: "order", label: "Order", type: "number" },
];

export default async function AdminProjectsPage() {
  const [rows, meta] = await Promise.all([
    readSection("projects"),
    readSection("projectsMeta"),
  ]);
  const { heading, subtitle } = (meta as { heading: string; subtitle: string } | null) ?? {
    heading: "",
    subtitle: "",
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-bold text-white">Projects</h1>
        <SectionHeadingEditor
          section="projectsMeta"
          initialHeading={heading}
          initialSubtitle={subtitle}
        />
      </div>

      <SectionTableEditor
        section="projects"
        fields={FIELDS}
        columns={["title", "category", "featured"]}
        initialRows={rows as { id: string }[]}
      />
    </div>
  );
}
