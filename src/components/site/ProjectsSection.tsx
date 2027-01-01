import { readSection } from "@/lib/content/read-write";
import ProjectsList from "./ProjectsList";

type Project = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  tags: string[];
  keyTakeaways: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  year: string;
  status: string;
  category: string;
  icon: string | null;
  accentColor: string;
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
          <h2 className="font-heading text-[clamp(2.4rem,5vw,4rem)] leading-none font-extrabold tracking-[-0.04em] text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <ProjectsList projects={projects} />
    </section>
  );
}
