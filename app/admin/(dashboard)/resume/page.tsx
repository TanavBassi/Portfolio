import { readSection } from "@/lib/content/read-write";
import SectionTableEditor, { type FieldDef } from "@/components/admin/SectionTableEditor";
import ResumeFileEditor from "@/components/admin/ResumeFileEditor";

const FIELDS: FieldDef[] = [
  { name: "role", label: "Role", type: "text" },
  { name: "company", label: "Company", type: "text" },
  { name: "startDate", label: "Start Date", type: "date" },
  { name: "endDate", label: "End Date (leave blank for Present)", type: "date" },
  { name: "description", label: "What you did, one point per line", type: "textarea" },
  { name: "order", label: "Order", type: "number" },
];

export default async function AdminResumePage() {
  const [rows, resumeFile] = await Promise.all([
    readSection("resume"),
    readSection("resumeFile"),
  ]);
  const { heading, url } = (resumeFile as { heading: string; url: string | null } | null) ?? {
    heading: "",
    url: null,
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-bold text-white">Experience and CV</h1>

        <div className="flex flex-col gap-2">
          <p className="text-xs text-white/60">
            The section heading, and the CV file that &quot;Download CV&quot; opens in the contact section.
          </p>
          <ResumeFileEditor initialHeading={heading} initialUrl={url} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-sm font-medium text-white/70">Career timeline</h2>
        <SectionTableEditor
          section="resume"
          fields={FIELDS}
          columns={["role", "company", "startDate", "endDate"]}
          initialRows={rows as { id: string }[]}
          titleField="role"
        />
      </div>
    </div>
  );
}
