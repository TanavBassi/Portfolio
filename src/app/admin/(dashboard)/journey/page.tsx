import { readSection } from "@/lib/content/read-write";
import SectionTableEditor, { type FieldDef } from "@/components/admin/SectionTableEditor";
import SectionHeadingEditor from "@/components/admin/SectionHeadingEditor";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "era", label: "Era / context label", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "year", label: "Year", type: "text" },
  { name: "icon", label: "Icon (lucide name)", type: "text" },
  { name: "skillsGained", label: "Skills Gained", type: "tags" },
  { name: "isLatest", label: "Latest", type: "boolean" },
  { name: "order", label: "Order", type: "number" },
];

export default async function AdminJourneyPage() {
  const [rows, meta] = await Promise.all([
    readSection("journey"),
    readSection("journeyMeta"),
  ]);
  const { heading, subtitle } = (meta as { heading: string; subtitle: string } | null) ?? {
    heading: "",
    subtitle: "",
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-bold text-white">Journey</h1>
        <SectionHeadingEditor
          section="journeyMeta"
          initialHeading={heading}
          initialSubtitle={subtitle}
        />
      </div>

      <SectionTableEditor
        section="journey"
        fields={FIELDS}
        columns={["title", "year", "isLatest"]}
        initialRows={rows as { id: string }[]}
      />
    </div>
  );
}
