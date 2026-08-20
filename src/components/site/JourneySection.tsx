import { readSection } from "@/lib/content/read-write";

type Experience = {
  id: string;
  title: string;
  year: string;
  icon: string;
  skillsGained: string[];
  isLatest: boolean;
};

type JourneyMeta = { heading: string; subtitle: string };

export default async function JourneySection() {
  const [entries, meta] = await Promise.all([
    readSection("journey") as Promise<Experience[]>,
    readSection("journeyMeta") as Promise<JourneyMeta | null>,
  ]);
  if (!entries?.length || !meta) return null;

  return (
    <section id="experience" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="snap-start shrink-0 w-64 rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3 relative"
          >
            {entry.isLatest && (
              <span className="absolute top-4 right-4 text-[10px] font-mono text-teal-400 border border-teal-400/40 rounded px-1.5 py-0.5">
                LATEST
              </span>
            )}
            <span className="text-xs text-white/40 font-mono">{entry.year}</span>
            <h3 className="font-heading font-bold text-white">{entry.title}</h3>
            <div className="flex flex-wrap gap-1.5 mt-auto">
              {entry.skillsGained.map((skill) => (
                <span
                  key={skill}
                  className="text-[11px] font-mono text-teal-300 bg-teal-400/10 border border-teal-400/20 rounded px-1.5 py-0.5"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
