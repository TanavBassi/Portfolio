import { readSection } from "@/lib/content/read-write";

type ResumeEntry = {
  id: string;
  role: string;
  company: string;
  startDate: string;
  endDate: string | null;
  description: string | null;
};

function formatRange(start: string, end: string | null) {
  const startLabel = new Date(start).getFullYear();
  const endLabel = end ? new Date(end).getFullYear() : "Present";
  return `${startLabel} — ${endLabel}`;
}

type ResumeFile = { heading: string; url: string | null };

export default async function ResumeSection() {
  const [entries, resumeFile] = await Promise.all([
    readSection("resume") as Promise<ResumeEntry[]>,
    readSection("resumeFile") as Promise<ResumeFile | null>,
  ]);
  if (!entries?.length || !resumeFile) return null;

  return (
    <section id="resume" className="px-4 md:px-12 py-14 md:py-20">
      <div className="flex items-center justify-between mb-10 flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <h2 className="font-heading text-[clamp(2.4rem,5vw,4rem)] leading-none font-extrabold tracking-[-0.04em] text-white">{resumeFile.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
        </div>
        {resumeFile?.url && (
          <a
            href={resumeFile.url}
            download
            className="text-sm font-body font-medium text-white/80 border border-white/20 rounded-full px-6 py-3 hover:border-white/50 hover:text-white transition-colors"
          >
            Download CV
          </a>
        )}
      </div>

      <div className="flex flex-col">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-2 md:gap-8 py-6 border-t border-white/10 first:border-t-0"
          >
            <span className="text-sm text-teal-400 font-mono">
              {formatRange(entry.startDate, entry.endDate)}
            </span>
            <div>
              <h3 className="font-heading font-bold text-white">{entry.role}</h3>
              <p className="text-sm text-white/50 font-body">{entry.company}</p>
              {entry.description && (
                <p className="text-sm text-white/60 font-body mt-2">{entry.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
