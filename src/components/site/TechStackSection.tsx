import type { CSSProperties } from "react";
import { readSection } from "@/lib/content/read-write";
import { resolveIcon } from "@/lib/icons";
import SkillBar from "./SkillBar";

type Skill = {
  id: string;
  name: string;
  icon: string | null;
  imageUrl: string | null;
  categoryId: string;
  proficiency: number;
};

type Category = { id: string; name: string; order: number };

type TechStackMeta = { heading: string; subtitle: string };

function SkillCard({ skill, categoryName }: { skill: Skill; categoryName: string }) {
  const Icon = resolveIcon(skill.icon);
  return (
    <div className="shrink-0 w-56 rounded-xl border border-white/8 bg-secondary p-4 flex flex-col gap-3 transition-colors hover:border-white/20">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 overflow-hidden">
          {skill.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={skill.imageUrl} alt={skill.name} className="w-full h-full object-contain p-1.5" />
          ) : (
            <Icon size={18} className="text-accent-teal" />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-white truncate">{skill.name}</p>
          <p className="text-[10px] uppercase tracking-wide text-white/40 font-mono truncate">
            {categoryName}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <SkillBar proficiency={skill.proficiency} />
        <span className="text-[11px] text-white/50 font-mono w-8 text-right">
          {skill.proficiency}%
        </span>
      </div>
    </div>
  );
}

function MarqueeRow({ skills, categories }: { skills: Skill[]; categories: Category[] }) {
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  // Repeat the set enough times to fill a wide viewport before it loops, so the
  // seam isn't just "the same handful of cards twice" — then loop by exactly
  // 1/repeat of the track width so the animation is seamless at any length.
  const repeat = Math.max(2, Math.ceil(12 / (skills.length || 1)));
  const items = Array.from({ length: repeat }, () => skills).flat();
  const shiftPercent = 100 / repeat;

  return (
    <div className="marquee-row">
      <div
        className="marquee-track gap-4 py-1"
        style={
          {
            "--marquee-shift": `-${shiftPercent}%`,
            "--marquee-duration": `${repeat * 18}s`,
          } as CSSProperties
        }
      >
        {items.map((skill, i) => (
          <SkillCard key={`${skill.id}-${i}`} skill={skill} categoryName={categoryName(skill.categoryId)} />
        ))}
      </div>
    </div>
  );
}

export default async function TechStackSection() {
  const [skills, categories, meta] = await Promise.all([
    readSection("techstack") as Promise<Skill[]>,
    readSection("techstackCategories") as Promise<Category[]>,
    readSection("techstackMeta") as Promise<TechStackMeta | null>,
  ]);
  if (!skills?.length || !categories?.length || !meta) return null;

  const ordered = [...categories]
    .sort((a, b) => a.order - b.order)
    .flatMap((category) => skills.filter((s) => s.categoryId === category.id));

  return (
    <section id="skills" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-[clamp(2.4rem,5vw,4rem)] leading-none font-extrabold tracking-[-0.04em] text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <MarqueeRow skills={ordered} categories={categories} />
    </section>
  );
}
