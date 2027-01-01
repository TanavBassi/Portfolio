import { readSection } from "@/lib/content/read-write";
import JourneyTimeline from "./JourneyTimeline";

type Experience = {
  id: string;
  title: string;
  era: string;
  description: string;
  year: string;
  icon: string;
  skillsGained: string[];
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
          <h2 className="font-heading text-[clamp(2.4rem,5vw,4rem)] leading-none font-extrabold tracking-[-0.04em] text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <JourneyTimeline entries={entries} />
    </section>
  );
}
