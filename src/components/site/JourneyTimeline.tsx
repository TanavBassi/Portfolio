"use client";

import { resolveIcon } from "@/lib/icons";
import { useScrollReveal } from "@/lib/scroll-reveal";

type Experience = {
  id: string;
  title: string;
  era: string;
  description: string;
  year: string;
  icon: string;
  skillsGained: string[];
};

// Tailwind v4 can't generate `bg-${dot}` from a runtime string via JIT,
// so each cycling color is spelled out as a full literal class name here
// rather than built with string interpolation.
const DOT_CLASSES = [
  "bg-accent-blue shadow-accent-blue/60",
  "bg-accent-purple shadow-accent-purple/60",
  "bg-accent-pink shadow-accent-pink/60",
  "bg-accent-orange shadow-accent-orange/60",
  "bg-accent-teal shadow-accent-teal/60",
  "bg-accent-amber shadow-accent-amber/60",
];

function TimelineEntry({ entry, index }: { entry: Experience; index: number }) {
  const ref = useScrollReveal<HTMLDivElement>({ y: 32 });
  const Icon = resolveIcon(entry.icon);
  const dotClass = DOT_CLASSES[index % DOT_CLASSES.length];
  const dotBgOnly = dotClass.split(" ")[0];
  const alignRight = index % 2 === 1;

  return (
    <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 pb-12 last:pb-0">
      {/* connecting line + dot, centered on desktop */}
      <div className="hidden md:block absolute left-1/2 top-2 -translate-x-1/2 z-10">
        <span className={`block size-3 rounded-full shadow-[0_0_12px] ${dotClass}`} />
      </div>
      <span className={`md:hidden absolute left-4 top-2 size-3 rounded-full ${dotBgOnly}`} />

      <div className={alignRight ? "md:order-2" : "md:order-1 md:text-right"}>
        {!alignRight && (
          <div
            ref={ref}
            className="reveal pl-10 md:pl-0 rounded-xl border border-white/10 bg-white/5 p-5 inline-block w-full md:w-auto md:max-w-md"
          >
            <p className="text-[10px] uppercase tracking-wider text-white/40 font-mono mb-1">{entry.era}</p>
            <div className="flex items-center gap-2 mb-2 md:justify-end">
              <Icon size={16} className="text-white/60" />
              <h3 className="font-heading font-bold text-white">{entry.title}</h3>
            </div>
            <p className="text-sm text-white/60 font-body leading-relaxed">{entry.description}</p>
          </div>
        )}
      </div>

      <div className={alignRight ? "md:order-1" : "md:order-2"}>
        {alignRight && (
          <div
            ref={ref}
            className="reveal pl-10 md:pl-0 rounded-xl border border-white/10 bg-white/5 p-5 inline-block w-full md:w-auto md:max-w-md"
          >
            <p className="text-[10px] uppercase tracking-wider text-white/40 font-mono mb-1">{entry.era}</p>
            <div className="flex items-center gap-2 mb-2">
              <Icon size={16} className="text-white/60" />
              <h3 className="font-heading font-bold text-white">{entry.title}</h3>
            </div>
            <p className="text-sm text-white/60 font-body leading-relaxed">{entry.description}</p>
          </div>
        )}
        <span className={`block text-xs font-mono text-white/40 pl-10 md:pl-0 mt-2 ${alignRight ? "" : "md:text-right"}`}>
          {entry.year}
        </span>
      </div>
    </div>
  );
}

export default function JourneyTimeline({ entries }: { entries: Experience[] }) {
  return (
    <div className="relative">
      <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-white/10 -translate-x-1/2" />
      <div className="md:hidden absolute left-[22px] top-0 bottom-0 w-px bg-white/10" />
      {entries.map((entry, i) => (
        <TimelineEntry key={entry.id} entry={entry} index={i} />
      ))}
    </div>
  );
}
