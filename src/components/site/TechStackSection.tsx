import { readSection } from "@/lib/content/read-write";
import { resolveIcon } from "@/lib/icons";

type Skill = {
  id: string;
  name: string;
  icon: string | null;
  imageUrl: string | null;
  categoryId: string;
};

type Category = { id: string; name: string; order: number };

type TechStackMeta = { heading: string; subtitle: string };

export default async function TechStackSection() {
  const [skills, categories, meta] = await Promise.all([
    readSection("techstack") as Promise<Skill[]>,
    readSection("techstackCategories") as Promise<Category[]>,
    readSection("techstackMeta") as Promise<TechStackMeta | null>,
  ]);
  if (!skills?.length || !categories?.length || !meta) return null;

  const grouped = [...categories]
    .sort((a, b) => a.order - b.order)
    .map((category) => ({
      category,
      skills: skills.filter((s) => s.categoryId === category.id),
    }))
    .filter((group) => group.skills.length > 0);

  return (
    <section id="skills" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {grouped.map((group) => (
          <div
            key={group.category.id}
            className="rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col gap-3"
          >
            <h3 className="font-heading text-sm font-bold text-white/80 capitalize">
              {group.category.name}
            </h3>
            <ul className="flex flex-col gap-3">
              {group.skills.map((skill) => {
                const Icon = resolveIcon(skill.icon);
                return (
                  <li key={skill.id} className="flex items-center gap-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 overflow-hidden">
                      {skill.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={skill.imageUrl}
                          alt={skill.name}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <Icon size={15} className="text-teal-400" />
                      )}
                    </span>
                    <span className="text-sm text-white/70 font-body">{skill.name}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
