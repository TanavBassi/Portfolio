import Link from "next/link";
import { readSection } from "@/lib/content/read-write";

type Project = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  tags: string[];
  liveUrl: string | null;
  repoUrl: string | null;
};

type ProjectsMeta = { heading: string; subtitle: string };

export default async function ProjectsSection() {
  const [projects, meta] = await Promise.all([
    readSection("projects") as Promise<Project[]>,
    readSection("projectsMeta") as Promise<ProjectsMeta | null>,
  ]);
  if (!projects?.length || !meta) return null;

  return (
    <section id="projects" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className="rounded-xl border border-white/10 bg-white/5 overflow-hidden flex flex-col"
          >
            <div className="aspect-video bg-white/5">
              {project.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-4 flex flex-col gap-2 flex-1">
              <h3 className="font-heading font-bold text-white">{project.title}</h3>
              <p className="text-xs text-white/60 font-body line-clamp-2">{project.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-mono text-blue-300 bg-blue-400/10 border border-blue-400/20 rounded px-1.5 py-0.5"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {(project.liveUrl || project.repoUrl) && (
                <Link
                  href={project.liveUrl ?? project.repoUrl ?? "#"}
                  className="text-xs text-teal-400 hover:underline mt-1"
                >
                  View →
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
