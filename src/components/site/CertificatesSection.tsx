"use client";

import { useScrollReveal } from "@/lib/scroll-reveal";

type Certificate = {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId: string | null;
  icon: string | null;
  skills: string[];
  verifyUrl: string | null;
};

function CertificateCard({ cert }: { cert: Certificate }) {
  const ref = useScrollReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className="reveal rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3"
    >
      <span className="text-2xl">{cert.icon || "🎓"}</span>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-white/40 font-mono">
          {cert.issuer}
        </p>
        <p className="text-[11px] text-white/30 font-mono">
          {cert.issueDate}
          {cert.credentialId ? ` • ID: ${cert.credentialId}` : ""}
        </p>
      </div>
      <h3 className="font-heading font-bold text-white leading-snug">{cert.title}</h3>
      {cert.skills.length > 0 && (
        <ul className="flex flex-col gap-1 mt-1">
          {cert.skills.map((skill) => (
            <li key={skill} className="text-xs text-white/60 font-body flex items-center gap-1.5">
              <span className="text-accent-teal">✓</span> {skill}
            </li>
          ))}
        </ul>
      )}
      {cert.verifyUrl && (
        <a
          href={cert.verifyUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-accent-teal hover:underline mt-auto pt-2"
        >
          Verify Credential ↗
        </a>
      )}
    </div>
  );
}

export default function CertificatesSection({
  certificates,
  meta,
}: {
  certificates: Certificate[];
  meta: { heading: string; subtitle: string } | null;
}) {
  if (!certificates?.length || !meta) return null;

  return (
    <section id="certificates" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {certificates.map((cert) => (
          <CertificateCard key={cert.id} cert={cert} />
        ))}
      </div>
    </section>
  );
}
