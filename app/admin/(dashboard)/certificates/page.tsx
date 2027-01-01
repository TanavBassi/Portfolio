import { readSection } from "@/lib/content/read-write";
import type { Heading } from "@/lib/content/types";
import SectionTableEditor, { type FieldDef } from "@/components/admin/SectionTableEditor";
import SectionHeadingEditor from "@/components/admin/SectionHeadingEditor";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "issuer", label: "Issued by", type: "text" },
  { name: "issueDate", label: "Date, for example: 2025", type: "text" },
  { name: "skills", label: "Skills covered", type: "tags" },
  { name: "credentialId", label: "Credential ID (optional)", type: "text" },
  { name: "verifyUrl", label: "Link to the certificate (optional)", type: "text" },
  { name: "order", label: "Order (0 is first)", type: "number" },
];

export default async function AdminCertificatesPage() {
  const [rows, meta] = await Promise.all([readSection("certificates"), readSection("certificatesMeta")]);
  const { heading, subtitle } = meta as Heading;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-bold text-white">Certificates</h1>
        <SectionHeadingEditor section="certificatesMeta" initialHeading={heading} initialSubtitle={subtitle} />
      </div>
      <SectionTableEditor
        section="certificates"
        fields={FIELDS}
        columns={["title", "issuer", "issueDate"]}
        initialRows={rows as { id: string }[]}
      />
    </div>
  );
}
