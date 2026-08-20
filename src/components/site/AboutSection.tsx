import { readSection } from "@/lib/content/read-write";

type AboutContent = {
  heading: string;
  bio: string;
  image: string | null;
  badges: { label: string; icon?: string }[];
  stats: { label: string; value: string }[];
};

export default async function AboutSection() {
  const about = (await readSection("about")) as AboutContent | null;
  if (!about) return null;

  return (
    <section id="about" className="px-4 md:px-12 py-14 md:py-20">
      <div className="flex items-center gap-2 mb-10">
        <h2 className="font-heading text-3xl font-bold text-white">{about.heading}</h2>
        <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 aspect-square rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
          {about.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={about.image} alt={about.heading} className="w-full h-full object-cover" />
          )}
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
        </div>

        <div className="lg:col-span-1 grid grid-cols-2 gap-4">
          {about.stats?.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1"
            >
              <span className="font-heading text-2xl font-bold text-teal-400">{stat.value}</span>
              <span className="text-xs text-white/60 font-body">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
