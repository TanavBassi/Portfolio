import { readSection } from "@/lib/content/read-write";
import SectionTableEditor, { type FieldDef } from "@/components/admin/SectionTableEditor";
import { ARTS, TONES, type JsonContent } from "@/lib/content/types";
import SectionHeadingEditor from "@/components/admin/SectionHeadingEditor";

const TONE_LABELS = { pine: "Stone grey or ocean green", rose: "Matte black", sky: "Lighter", marigold: "A touch of lime or red" };

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "featured", label: "Big stacked card (No = one of the smaller projects)", type: "boolean" },
  { name: "order", label: "Order (0 is first)", type: "number" },
  { name: "kind", label: "Kind, for example: HR system, MERN stack", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "points", label: "What you did", type: "lines" },
  { name: "imageUrl", label: "Screenshot", type: "image" },
  { name: "art", label: "Drawing (replaces the screenshot)", type: "select", options: [{ label: "None", value: "" }, ...ARTS] },
  { name: "tone", label: "Card colour", type: "select", options: TONES.map((value) => ({ value, label: TONE_LABELS[value] })) },
  { name: "tags", label: "Tags", type: "tags" },
  { name: "liveUrl", label: "Live URL", type: "text" },
  { name: "repoUrl", label: "Repo URL", type: "text" },
];

export default async function AdminProjectsPage() {
  const [rows, meta] = await Promise.all([
    readSection("projects"),
    readSection("projectsMeta"),
  ]);
  const { heading, subtitle, note } = meta as JsonContent["projectsMeta"];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-bold text-white">Projects</h1>
        <SectionHeadingEditor
          section="projectsMeta"
          initialHeading={heading}
          initialSubtitle={subtitle}
          initialNote={note}
          subtitleLabel="Heading above the smaller projects"
        />
      </div>

      <SectionTableEditor
        section="projects"
        fields={FIELDS}
        columns={["title", "featured", "order"]}
        initialRows={rows as { id: string }[]}
      />
    </div>
  );
}
