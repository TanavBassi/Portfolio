import Link from "next/link";
import { readSection } from "@/lib/content/read-write";

type AboutContent = {
  heading: string;
  bio: string;
  image: string | null;
  badges: { label: string; icon?: string }[];
  stats: { label: string; value: string }[];
};

type ResumeFile = { heading: string; url: string | null };

export default async function AboutSection() {
  const [about, resumeFile] = await Promise.all([
    readSection("about") as Promise<AboutContent | null>,
    readSection("resumeFile") as Promise<ResumeFile | null>,
  ]);
  if (!about) return null;

  const floating = about.stats?.slice(0, 2) ?? [];
  const rest = about.stats?.slice(2) ?? [];

  return (
    <section id="about" className="px-4 md:px-12 py-14 md:py-20">
      <div className="flex items-center gap-2 mb-10">
        <h2 className="font-heading text-3xl font-bold text-white">{about.heading}</h2>
        <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 relative flex items-center justify-center">
          <div className="relative aspect-square w-full max-w-sm rounded-full border border-white/10 bg-linear-to-br from-accent-blue/10 via-transparent to-accent-purple/10 overflow-hidden">
            {about.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={about.image} alt={about.heading} className="w-full h-full object-cover" />
            )}
          </div>
          {floating.map((stat, i) => (
            <span
              key={stat.label}
              className={`absolute rounded-full bg-white text-black text-xs font-medium px-3 py-1.5 shadow-lg ${
                i === 0 ? "top-4 right-4" : "bottom-4 left-4"
              }`}
            >
              {stat.value} {stat.label}
            </span>
          ))}
        </div>

        <div className="lg:col-span-1 flex flex-col gap-4 justify-center">
          <p className="font-body text-white/70 leading-relaxed">{about.bio}</p>
          <div className="flex flex-col gap-2">
            {about.badges?.map((badge) => (
              <span key={badge.label} className="text-sm text-white/60 font-body">
                {badge.label}
              </span>
            ))}
          </div>
          {resumeFile?.url && (
            <Link
              href={resumeFile.url}
              target="_blank"
              className="w-fit mt-2 text-sm font-medium rounded-md border border-white/10 px-4 py-2 text-white/80 hover:border-accent-teal/40 hover:text-accent-teal transition-colors"
            >
              Download CV
            </Link>
          )}
        </div>

        <div className="lg:col-span-1 grid grid-cols-2 gap-4">
          {rest.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1"
            >
              <span className="font-heading text-2xl font-bold text-accent-teal">{stat.value}</span>
              <span className="text-xs text-white/60 font-body">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
