import { readSection } from "@/lib/content/read-write";

type Skill = { id: string; name: string };

export default async function TechTicker() {
  const skills = (await readSection("techstack")) as Skill[];
  if (!skills?.length) return null;

  const names = skills.map((s) => s.name);

  return (
    <div className="marquee-row border-y border-white/10 py-3">
      <div className="marquee-track gap-8">
        {[...names, ...names].map((name, i) => (
          <span key={`${name}-${i}`} className="flex items-center gap-8 text-sm text-white/40 font-mono shrink-0">
            {name}
            <span className="text-accent-teal">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
