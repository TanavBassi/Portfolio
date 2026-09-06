import { readSection } from "@/lib/content/read-write";
import SectionTableEditor, { type FieldDef } from "@/components/admin/SectionTableEditor";
import SectionHeadingEditor from "@/components/admin/SectionHeadingEditor";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "issuer", label: "Issuer", type: "text" },
  { name: "issueDate", label: "Issue date (free text)", type: "text" },
  { name: "credentialId", label: "Credential ID", type: "text" },
  { name: "icon", label: "Icon (emoji)", type: "text" },
  { name: "skills", label: "Skills / topics covered", type: "tags" },
  { name: "verifyUrl", label: "Verify URL", type: "text" },
  { name: "order", label: "Order", type: "number" },
];

export default async function AdminCertificatesPage() {
  const [rows, meta] = await Promise.all([
    readSection("certificates"),
    readSection("certificatesMeta"),
  ]);
  const { heading, subtitle } = (meta as { heading: string; subtitle: string } | null) ?? {
    heading: "",
    subtitle: "",
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-bold text-white">Certificates</h1>
        <SectionHeadingEditor
          section="certificatesMeta"
          initialHeading={heading}
          initialSubtitle={subtitle}
        />
      </div>

      <SectionTableEditor
        section="certificates"
        fields={FIELDS}
        columns={["title", "issuer"]}
        initialRows={rows as { id: string }[]}
      />
    </div>
  );
}
